// Measured length in frames of each voice line for Reel 5 (cut with cut_vo.py into
// public/vo/profile-<voice>/01.wav ...). Holden: Higgsfield Seed Audio 1.5, preset voice "Holden".
export type ProfileVoice = "holden";
export const PROFILE_VOICES: Partial<Record<ProfileVoice, number[]>> = {
  holden: [63, 52, 33, 57, 39, 36, 27, 28, 27, 49, 32, 35, 32, 24],
};
