# Reels for De Castro & Co.

Vertical videos (1080x1920, 30 fps) made with [Remotion](https://www.remotion.dev).
Nothing in this folder is used by the daily carousel run.

- `PhoneChecksV2` (`src/Reel2.tsx`): five things to check on your website from your phone, with an
  animated phone, motion blur and sound effects. The finished file is `out/phone-checks-v2.mp4`.
- `PhoneChecksVoiceHolden` and `PhoneChecksVoiceReid`: the same reel with a voiceover and music. Each
  voice line plays on its own scene, and the scenes stretch to fit it (`timeline()` in `src/Reel2.tsx`).
  The music is turned down while the voice talks. Finished files: `out/voice-holden.mp4` and
  `out/voice-reid.mp4`. Holden is the one picked for posting (`npm run render:voice`). These are AI
  voices, so turn on Instagram's AI label when posting one.
- `PhoneChecks` (`src/Reel.tsx`): the first, simpler version.
- `CheckHours` (`src/Hours.tsx`): "Do your hours match?", the first Reel in the new navy and
  Baskerville look and the first of the "Check yours" series planned in `SERIES.md`. The words and
  timing are in `src/hoursTimeline.ts`; `CheckHoursHolden` stretches each scene to Holden's measured lines
  (`src/hoursVo.ts`, `public/vo/hours-holden/`). Finished file: `out/check-hours-holden.mp4`, rebuilt with
  `npm run render:hours`. Cover, caption and posting notes: `posts/check-hours.md`.
- `CheckContact` (`src/Contact.tsx`): Reel 2, "Can customers reach you?", in the isometric 3D style: one
  model town the camera moves around. Words and timing in `src/contactTimeline.ts`; `CheckContactHolden` fits
  each beat to Holden's lines (`src/contactVo.ts`, `public/vo/contact-holden/`). Finished file:
  `out/check-contact-holden.mp4`, rebuilt with `npm run render:contact`. Post notes: `posts/check-contact.md`.
  The 3D pieces (boxes, labels pinned to points in the town) are in `src/iso.tsx`; the end card the
  series shares is in `src/endcard.tsx`.
- `CheckStranger` (`src/Stranger.tsx`): Reel 3, "What a stranger sees first", in the blueprint style: a
  demo home page drawn as a technical drawing, with the fold marked and callouts for what must sit above it.
  Words and timing in `src/strangerTimeline.ts`; `CheckStrangerHolden` fits each beat to Holden's lines
  (`src/strangerVo.ts`, `public/vo/stranger-holden/`). Finished file: `out/check-stranger-holden.mp4`,
  rebuilt with `npm run render:stranger`. Post notes: `posts/check-stranger.md`.
- `CheckForm` (`src/Form.tsx`): Reel 4, "Your form has too many boxes", in the paper cut-out style: a
  contact form made of torn paper, moved on twos like stop motion. Boxes are counted on a tag, scissors cut
  the extras and the short form folds into a paper plane. Words and timing in `src/formTimeline.ts`;
  `CheckFormHolden` fits each beat to Holden's lines (`src/formVo.ts`, `public/vo/form-holden/`). Finished
  file: `out/check-form-holden.mp4`, rebuilt with `npm run render:form`. Post notes: `posts/check-form.md`.
- `CheckProfile` (`src/Profile.tsx`): Reel 5, "Your Google profile: fill these in first", in the particles
  style: a business profile card made of light. A "?" glows in each empty spot, then particles stream into
  each row as Holden names it while a ring counts to 5/5. Words and timing in `src/profileTimeline.ts`;
  `CheckProfileHolden` fits each beat to Holden's lines (`src/profileVo.ts`, `public/vo/profile-holden/`).
  Finished file: `out/check-profile-holden.mp4`, rebuilt with `npm run render:profile`. Post notes:
  `posts/check-profile.md`.
- `CheckReviews` (`src/Review.tsx`): Reel 6, "Asking for reviews without the awkward part", in the
  kinetic type style: big words rise from masks on hard navy and brass cuts, a text message types itself
  ("Hi Sam, thanks for having us out today.") with one review link, nine more get sent for "every
  customer", "anything" is struck out, and a recap ticks off the three steps. Words and timing in
  `src/reviewTimeline.ts`; `CheckReviewsHolden` fits each beat to Holden's lines (`src/reviewVo.ts`,
  `public/vo/review-holden/`). Finished file: `out/check-reviews-holden.mp4`, rebuilt with
  `npm run render:reviews`. Post notes: `posts/check-reviews.md`.
- `StyleSampler` (`src/Sampler.tsx`): a 25-second test, not for posting. It says one line, "Can customers
  reach you?", in five motion styles (kinetic type, blueprint line drawing, isometric 3D, particles,
  paper cut-out), then asks which style to use. It has music but no voice. Build it with `npm run render:sampler`.
- `src/brand.tsx`: the shared look (colours, fonts, the navy blueprint ground, kinetic headlines,
  ticks). New Reels should build on it.

## Make a video

```
npm install
npm run studio    # preview in the browser and adjust
npm run render    # writes out/phone-checks-v2.mp4
```

In a cloud session, render with the browser that is already installed:
`npx remotion render src/index.ts PhoneChecksV2 out/phone-checks-v2.mp4 --preferred-effect-backend=webgl2 --browser-executable=/opt/pw-browsers/chromium_headless_shell`

Always render with `--preferred-effect-backend=webgl2` (the npm scripts do). Without it, the motion blur
tries the GPU path, and on a machine without a GPU some frames come out blank white or half black.

The voice versions are then brought to Instagram's loudness (-14 LUFS, peak -1.5 dB) without touching
the picture: `./master.sh out/voice-holden-raw.mp4 out/voice-holden.mp4`. It first checks every frame
and stops if it finds a blank or broken one.

### Changing the voice or the words

1. Generate the new read as one file, with a short pause between sentences.
2. Cut it into one file per sentence: `python3 cut_vo.py new.wav public/vo/<name> 12`. It prints each
   line's length in frames. If a comma inside a sentence made its own pause, the count comes out one
   too many: add the number of the first half to join it to the next, e.g. `... 15 11` (used for Reel 2).
3. Add those lengths to `src/vo.ts`, with when "Your website", "looks fine" and "on a laptop." start
   inside line 01, then add a composition for the new voice in `src/Root.tsx`.

## Assets

- `public/Geist-*.woff2`: the Geist font, under the SIL Open Font License (`public/Geist-LICENSE.txt`).
  Only the older phone-checks Reels use it.
- `public/fonts/`: Baskervville, Libre Baskerville (italic) and Libre Franklin, from Fontsource, each
  under the SIL Open Font License (licence files alongside).
- `public/mark-navy.svg`: the mark recoloured for navy grounds.
- `public/icon.svg`: the De Castro & Co. mark, copied from `assets/icon.svg`.
- `public/sfx/*.wav`: sound effects synthesized with ffmpeg for this project (no third-party audio).
- `public/vo/<voice>/*.wav`: the voiceover, generated with Higgsfield (Seed Audio 1.5, preset voices
  "Holden" and "Reid") and cut at the pauses into one file per line.
- `public/music/bed.wav`: an instrumental generated with Higgsfield (ElevenLabs Music v2.5), with four
  bars looped on the beat so it runs 33 seconds.
- The website shown on the phone is a made-up placeholder ("Your Business"), not a client. The hours
  Reel uses "Example Plumbing", also made up.

## Licence

Remotion is free for individuals and companies with up to 3 employees, commercial use included.
See https://www.remotion.dev/docs/license before the company grows past that.
