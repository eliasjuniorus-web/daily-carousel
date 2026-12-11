// Measured length in frames of each voice line for Reel 2 (cut with cut_vo.py into
// public/vo/contact-<voice>/01.wav ...). Holden: Higgsfield Seed Audio 1.5, preset voice "Holden".
export type ContactVoice = "holden";
export const CONTACT_VOICES: Partial<Record<ContactVoice, number[]>> = {
  holden: [44, 18, 60, 37, 33, 34, 63, 25, 32, 34, 81, 43, 36, 33, 23],
};
