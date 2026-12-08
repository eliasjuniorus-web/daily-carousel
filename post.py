# Publishes one carousel to Instagram through the official Instagram API (content publishing).
# Usage: python -I post.py posts/<date>/carousel.json --base-url https://.../posts/<date> [--dry-run]
# Needs environment variables (never write them to a file):
#   IG_USER_ID       the Instagram professional account id
#   IG_ACCESS_TOKEN  a long-lived token with instagram_business_content_publish
# Optional: IG_GRAPH_HOST (default graph.facebook.com/v21.0, which the Unified-login system-user token needs)
import json, os, pathlib, sys, time, urllib.error, urllib.parse, urllib.request

args = sys.argv[1:]
src = pathlib.Path(args[0])
base = args[args.index("--base-url") + 1].rstrip("/") if "--base-url" in args else None
dry = "--dry-run" in args
folder = src.parent
done = folder / "posted.json"

def stop(msg):
    print("NOT POSTED:", msg); sys.exit(1)

if done.exists(): stop("posted.json already exists for this date; never post twice")
if not base or not base.startswith("https://"): stop("--base-url https://... is required")
d = json.loads(src.read_text(encoding="utf-8"))
images = sorted(folder.glob("slide-*.jpg"), key=lambda f: int(f.stem.split("-")[1]))
if len(images) != len(d["slides"]) or not 2 <= len(images) <= 10: stop(f"{len(images)} images for {len(d['slides'])} slides")
caption = d["caption"].rstrip() + "\n\n" + " ".join(d["hashtags"])
urls = [f"{base}/{f.name}" for f in images]

for u in urls[:1] + urls[-1:]:
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, method="HEAD"), timeout=20)
        if r.status != 200: stop(f"image not public yet: {u} ({r.status})")
    except urllib.error.URLError as ex:
        stop(f"image not reachable: {u} ({ex})")

if dry:
    print(json.dumps({"would_post": urls, "caption": caption}, indent=1)); sys.exit(0)

uid, tok = os.environ.get("IG_USER_ID"), os.environ.get("IG_ACCESS_TOKEN")
if (not uid or not tok) and sys.platform == "win32":
    # on Windows, fall back to the values saved in the user environment (registry), so a
    # process started before they were saved still finds them
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
        def reg(n):
            try: return winreg.QueryValueEx(k, n)[0]
            except OSError: return None
        uid, tok = uid or reg("IG_USER_ID"), tok or reg("IG_ACCESS_TOKEN")
if not uid or not tok: stop("IG_USER_ID or IG_ACCESS_TOKEN is not set")
host = os.environ.get("IG_GRAPH_HOST", "graph.facebook.com/v21.0")

def call(method, path, **params):
    params["access_token"] = tok
    data = urllib.parse.urlencode(params).encode()
    url = f"https://{host}/{path}"
    req = urllib.request.Request(url if method == "POST" else url + "?" + data.decode(),
                                 data=data if method == "POST" else None, method=method)
    try:
        return json.loads(urllib.request.urlopen(req, timeout=60).read())
    except urllib.error.HTTPError as ex:
        body = ex.read().decode("utf-8", "replace").replace(tok, "***")
        stop(f"Instagram API {ex.code} on {path.split('?')[0]}: {body[:500]}")

def wait_ready(cid):
    for _ in range(30):
        st = call("GET", cid, fields="status_code").get("status_code")
        if st == "FINISHED": return
        if st in ("ERROR", "EXPIRED"): stop(f"container {st}")
        time.sleep(5)
    stop("container not ready after 150 s")

children = []
for u in urls:
    c = call("POST", f"{uid}/media", image_url=u, is_carousel_item="true")["id"]
    wait_ready(c); children.append(c)
parent = call("POST", f"{uid}/media", media_type="CAROUSEL", children=",".join(children), caption=caption)["id"]
wait_ready(parent)
pub = call("POST", f"{uid}/media_publish", creation_id=parent)["id"]
link = call("GET", pub, fields="permalink").get("permalink", "")
done.write_text(json.dumps({"date": d["date"], "media_id": pub, "permalink": link,
                            "posted_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, indent=1), encoding="utf-8")
print("POSTED", link)
