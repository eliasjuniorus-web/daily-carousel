// Measured length in frames of each voice line for the hours Reel (cut with cut_vo.py into
// public/vo/hours-<voice>/01.wav ...). Holden: Higgsfield Seed Audio 1.5, preset voice "Holden".
export type HoursVoice = "holden";
export const HOURS_VOICES: Partial<Record<HoursVoice, number[]>> = {
  holden: [29, 18, 24, 36, 57, 40, 54, 62, 34, 37, 20, 24, 24, 24, 25, 36, 31, 22],
};
