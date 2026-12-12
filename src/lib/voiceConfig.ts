/**
 * How the alarm announcement sounds: "<Name> kapwa".
 *
 * Bemba voices are not available in Android / iOS text-to-speech, so the app
 * uses the closest match automatically:
 *   1. A recorded clip of a Bemba speaker saying "kapwa" (best — see the guide).
 *   2. A Swahili voice (Bantu vowels, so "kapwa" sounds right: KA-pwa).
 *   3. The default English voice reading a phonetic spelling.
 */
export const VOICE = {
  /** Option 1: record "kapwa" and put the file in assets/sounds, then use:
   *  kapwaClip: require('../../assets/sounds/kapwa.m4a') as number,          */
  kapwaClip: null as number | null,

  /** Option 2: voices to try, in order (Swahili reads Bemba words naturally). */
  preferredLanguages: ['sw-KE', 'sw-TZ', 'sw'],
  useBantuVoice: true,

  /** Option 3: how the English voice should spell it out. */
  englishPhonetic: 'kahpwah',

  /** Said when a timer has no label. */
  fallbackName: 'Session',

  rate: 0.85,
  pitch: 1.0,

  /** Pause between repeats, and how many times to repeat before going quiet. */
  repeatGapMs: 3500,
  maxRepeats: 20,
} as const;