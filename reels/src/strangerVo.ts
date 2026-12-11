// Measured length in frames of each voice line for Reel 3 (cut with cut_vo.py into
// public/vo/stranger-<voice>/01.wav ...). Holden: Higgsfield Seed Audio 1.5, preset voice "Holden".
export type StrangerVoice = "holden";
export const STRANGER_VOICES: Partial<Record<StrangerVoice, number[]>> = {
  holden: [76, 25, 27, 32, 78, 43, 30, 58, 42, 64, 53, 33, 24],
};
