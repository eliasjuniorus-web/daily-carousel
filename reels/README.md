# Reels for De Castro & Co.

Vertical videos (1080x1920, 30 fps) made with [Remotion](https://www.remotion.dev).
Nothing in this folder is used by the daily carousel run.

- `PhoneChecksV2` (`src/Reel2.tsx`): five things to check on your website from your phone, with an
  animated phone, motion blur and sound effects. The finished file is `out/phone-checks-v2.mp4`.
- `PhoneChecks` (`src/Reel.tsx`): the first, simpler version.

## Make a video

```
npm install
npm run studio    # preview in the browser and adjust
npm run render    # writes out/phone-checks-v2.mp4
```

In a cloud session, render with the browser that is already installed:
`npx remotion render src/index.ts PhoneChecksV2 out/phone-checks-v2.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell`

## Assets

- `public/Geist-*.woff2`: the Geist font, under the SIL Open Font License (`public/Geist-LICENSE.txt`).
- `public/icon.svg`: the De Castro & Co. mark, copied from `assets/icon.svg`.
- `public/sfx/*.wav`: sound effects synthesized with ffmpeg for this project (no third-party audio).
- The website shown on the phone is a made-up placeholder ("Your Business"), not a client.

## Licence

Remotion is free for individuals and companies with up to 3 employees, commercial use included.
See https://www.remotion.dev/docs/license before the company grows past that.
