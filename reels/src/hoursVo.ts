// Measured length in frames of each voice line for the hours Reel, once a voice is recorded
// (cut with cut_vo.py into public/vo/hours-<voice>/01.wav ...).
export type HoursVoice = "holden";
export const HOURS_VOICES: Partial<Record<HoursVoice, number[]>> = {};
