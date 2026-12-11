// Measured length in frames of each voice line for Reel 4 (cut with cut_vo.py into
// public/vo/form-<voice>/01.wav ...). Holden: Higgsfield Seed Audio 1.5, preset voice "Holden".
export type FormVoice = "holden";
export const FORM_VOICES: Partial<Record<FormVoice, number[]>> = {
  holden: [63, 18, 19, 17, 23, 18, 41, 93, 77, 19, 50, 32, 55, 37, 32, 32, 23],
};
