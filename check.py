# Checks posts/<date>/carousel.json against the rules a script can check. Prints PASS or FAIL + reasons.
# Exit code 0 = pass, 1 = fail. Usage: python -I check.py posts/<date>/carousel.json
import json, pathlib, re, sys

p = pathlib.Path(sys.argv[1])
d = json.loads(p.read_text(encoding="utf-8"))
bad = []
slides = d.get("slides", [])
kinds = [s.get("kind") for s in slides]

if not 5 <= len(slides) <= 7: bad.append(f"{len(slides)} slides (need 5-7)")
if not kinds or kinds[0] != "cover": bad.append("first slide must be the cover")
if not kinds or kinds[-1] != "end": bad.append("last slide must be the end slide")
if kinds.count("cover") != 1 or kinds.count("end") != 1: bad.append("exactly one cover and one end slide")

LIMITS = {"cover": (8, 14), "point": (9, 30), "end": (8, 20)}
words = lambda t: len(re.findall(r"\S+", t or ""))
for i, s in enumerate(slides, 1):
    tl, bl = LIMITS.get(s.get("kind"), (9, 30))
    if words(s.get("title")) > tl: bad.append(f"slide {i}: title over {tl} words")
    if words(s.get("body")) > bl: bad.append(f"slide {i}: body over {bl} words")
    if not (s.get("title") or "").strip(): bad.append(f"slide {i}: empty title")
    if "!" in (s.get("title", "") + s.get("body", "")): bad.append(f"slide {i}: exclamation mark")

cap = d.get("caption", "")
if len(cap) > 1500: bad.append("caption over 1,500 characters")
tags = d.get("hashtags", [])
if not 3 <= len(tags) <= 5: bad.append(f"{len(tags)} hashtags (need 3-5)")
if any(not re.fullmatch(r"#[A-Za-z0-9_]{2,40}", t) for t in tags): bad.append("malformed hashtag")
if re.search(r"#\w", cap): bad.append("hashtags belong in the hashtags list, not the caption")
srcs = d.get("sources", [])
if not srcs: bad.append("no sources")
if any(not str(s.get("url", "")).startswith("https://") for s in srcs): bad.append("source without an https link")

# sources are for checking only and must never show in the post
post_text = " ".join([cap] + [s.get("title", "") + " " + s.get("body", "") + " " + s.get("kicker", "") for s in slides])
if re.search(r"(?im)^\s*sources?\s*:|\bsource:|according to|help page|\bnewsletter\b|reported by|\bper (google|meta|instagram)\b", post_text):
    bad.append("mentions a source in the caption or slides (sources go only in carousel.json)")
for s in srcs:
    host = re.sub(r"^https://(www\.)?", "", str(s.get("url", ""))).split("/")[0].split(".")[0]
    if len(host) > 3 and host not in ("google", "support", "business", "blog") and host.lower() in post_text.lower():
        bad.append(f'names the source site "{host}" in the post')
text = " ".join([cap] + [s.get("title", "") + " " + s.get("body", "") + " " + s.get("kicker", "") for s in slides]).lower()

BANNED = ["craftsmanship", "game-changer", "game changer", "unlock", "leverage", "supercharge", "fast-paced",
          "elevate", "seamless", "revolutionize", "skyrocket", "guarantee", "guaranteed", "free audit",
          "free consultation", "limited time", "act now", "dm me now", "link in bio", "best in", "#1",
          "agency", "our team", "we've helped", "clients love", "5-star", "five-star"]
for w in BANNED:
    if w in text: bad.append(f'banned phrase "{w}"')

if re.search(r"[$€£]\s?\d|\b\d+\s?(usd|dollars?|bucks)\b|\bfrom \$|\bper month\b|/mo\b|% off|\bdiscount", text):
    bad.append("looks like a price or discount")

# numbers in slides must be backed by a source: flag any percent/large number so the agent double-checks
nums = re.findall(r"\b\d+(?:[.,]\d+)?\s?%|\b\d{3,}\b", " ".join(s.get("title", "") + " " + s.get("body", "") for s in slides))
nums = [n for n in nums if not re.fullmatch(r"20\d\d", n.strip())]
if nums and len(srcs) == 0: bad.append(f"numbers without sources: {nums}")

AVOID = ["election", "trump", "biden", "democrat", "republican", "war ", "shooting", "killed", "died", "lawsuit",
         "covid", "cancer", "diet", "crypto", "bitcoin", "stock tip", "invest in", "layoff", "leaked", "reportedly"]
for w in AVOID:
    if w in text: bad.append(f'off-limits subject "{w.strip()}"')

if bad:
    print("FAIL"); [print(" -", b) for b in bad]; sys.exit(1)
print("PASS" + (f" (numbers used, confirm they are in the sources: {nums})" if nums else ""))
