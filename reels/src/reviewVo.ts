// Measured length in frames of each voice line for Reel 6 (cut with cut_vo.py into
// public/vo/review-<voice>/01.wav ...). Holden: Higgsfield Seed Audio 1.5, preset voice "Holden".
export type ReviewVoice = "holden";
export const REVIEW_VOICES: Partial<Record<ReviewVoice, number[]>> = {
  holden: [47, 37, 51, 37, 65, 38, 54, 25, 25, 36, 30, 23],
};
