// Voiceover lines for the phone-checks reel, cut at the pauses into public/vo/<voice>/01.wav … 12.wav.
// `lines` is each clip's length in frames at 30 fps. `slams` is when "Your website", "looks fine"
// and "on a laptop." start inside clip 01, in frames, so the hook's words can hit on the voice.
//
// 01 Your website looks fine on a laptop.   07 Send yourself the form.
// 02 Now open it on your phone.             08 Make sure it arrives.
// 03 Tap your number.                       09 Check your hours match Google.
// 04 It should call in one tap.             10 Not sure where your site stands?
// 05 Read it without zooming.               11 Send me a message.
// 06 Find the main button fast.             12 I'll take a look.
export type VoiceName = "holden" | "reid";

export const VOICES: Record<VoiceName, { lines: number[]; slams: [number, number, number] }> = {
  holden: { lines: [62, 44, 28, 50, 40, 56, 41, 43, 57, 50, 31, 24], slams: [1, 13, 27] },
  reid: { lines: [84, 54, 35, 70, 52, 70, 49, 50, 71, 64, 38, 32], slams: [1, 19, 40] },
};
