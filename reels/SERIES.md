# "Check yours" Reels: plan

One short teaching Reel a week for @yourbestdesignco. Each shows one thing a small-business owner
can check today, on made-up demo screens, then ends with "Send me a message. I'll take a look."

## Every Reel

- 1080x1920, 30 fps, about 25–30 seconds.
- Look (`src/brand.tsx`): navy #0F1D30 grounds with a faint blueprint grid, white #FCFDFE cards,
  brass #B08D57 / #CFAE74 / #8A6A35. Headlines in Baskervville with italic brass words, labels in
  Libre Baskerville italic, screens and small text in Libre Franklin. No ivory, no Geist.
- Motion style: one per Reel, so the series never repeats itself. The five are in the style
  sampler (`StyleSampler`, `src/Sampler.tsx`): kinetic type, blueprint line drawing, isometric 3D,
  particles and paper cut-out. Every Reel keeps the same "Check yours · 01 / 03" counter, progress
  line, ticks that pop in with a sound, and the wipe into the shared end card (`src/endcard.tsx`).
  Reel 6 (kinetic type) fills the screen with single words, so it drops the counter and ends on a
  numbered 01–03 recap with ticks instead.
- Voice: Holden (AI, Higgsfield Seed Audio 1.5), cut into one file per line so each scene stretches
  to fit it. Turn on Instagram's AI label when posting.
- Music: the bed in `public/music/bed.wav`, turned down under the voice.
- Text stays between 250 px from the top and 400 px from the bottom.
- Demo businesses are called "Example …". No prices, results, reviews, client names or invented
  numbers.
- Show a storyboard before rendering; state the credit cost before generating a voice or music.

## Cost per Reel

- Voice, one take: about 1.8–2 credits. A second take, if a line needs it: the same again.
- Music: reuse the current bed (free), or a new 30-second track: about 4.4 credits.
- Rendering here: free.

## The six

| # | Reel | Style | Hook | The visual idea | Status |
|---|------|-------|------|-----------------|--------|
| 1 | Do your hours match? (`CheckHours`) | Cards and flash cuts | "Your website. Google. Facebook. Do your hours match?" | Three listings disagree, brass lines and ≠ marks connect them; a clock rolls to 5:30 and a CLOSED sign swings on the door; a 3x3 checklist ticks off hours, phone and address; changing one card updates the others. | Finished: `out/check-hours-holden.mp4`, post notes in `posts/check-hours.md` |
| 2 | Can customers reach you? (`CheckContact`) | Isometric 3D | "Someone wants to call you. Can they?" | A small model town: the customer's house, your shop and three ways in. The call travels to the phone, an envelope flies to the mailbox, roads draw and lead to the door. When one breaks, the customer's call goes to "Someone else". | Finished: `out/check-contact-holden.mp4`, post notes in `posts/check-contact.md` |
| 3 | What a stranger sees first (`CheckStranger`) | Blueprint | "Open your home page like a stranger would." | A demo home page seen through a stranger's eyes; what they must see lights up: what you do, where, one button. | Finished: `out/check-stranger-holden.mp4`, post notes in `posts/check-stranger.md` |
| 4 | Your form has too many boxes (`CheckForm`) | Paper cut-out | "Count the boxes on your contact form." | A torn-paper form gains a box for each field Holden reads while a tag counts to six; scissors cut three away, phone and email become one box, "what do you need?" is added, the extras are kept "for the first call", and the short form folds into a paper plane. | Finished: `out/check-form-holden.mp4`, post notes in `posts/check-form.md` |
| 5 | Your Google profile: fill these in first (`CheckProfile`) | Particles | "Is your Google profile half empty?" | A profile card made of light; a "?" glows in each empty spot, then particles stream into each row as it is named (category, hours, phone, website, photos) while a ring of particles counts to 5/5. | Finished: `out/check-profile-holden.mp4`, post notes in `posts/check-profile.md` |
| 6 | Asking for reviews without the awkward part (`CheckReviews`) | Kinetic type | "Ask right after the job." | Big words on hard navy and brass cuts; a short timeline marks "job done"; a text message types itself, thanks the customer by name and adds one review link; nine more go out for every customer; "anything" is struck out; a recap ticks off the three steps. No made-up reviews on screen. | Finished: `out/check-reviews-holden.mp4`, post notes in `posts/check-reviews.md` |
