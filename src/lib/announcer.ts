import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';

import { VOICE } from './voiceConfig';

let chime: AudioPlayer | null = null;
let clip: AudioPlayer | null = null;
let bantuVoice: { id: string; language: string } | null | undefined; // undefined = not looked up yet

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export type CancelToken = { cancelled: boolean };

/** Call once at startup. */
export async function initAudio() {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true, // ring even if the phone is on silent (iOS)
      interruptionMode: 'duckOthers', // lower any music while announcing
      shouldPlayInBackground: false,
    });
  } catch (e) {
    console.warn('Audio mode not set', e);
  }
  chime = createAudioPlayer(require('../../assets/sounds/alarm.wav'));
  if (VOICE.kapwaClip != null) clip = createAudioPlayer(VOICE.kapwaClip);
}

async function findBantuVoice() {
  if (bantuVoice !== undefined || !VOICE.useBantuVoice) return bantuVoice ?? null;
  try {
    let voices = await Speech.getAvailableVoicesAsync();
    // Android's TTS engine sometimes needs a moment before listing voices.
    if (!voices.length) {
      await sleep(800);
      voices = await Speech.getAvailableVoicesAsync();
    }
    for (const lang of VOICE.preferredLanguages) {
      const v = voices.find((x) => x.language.toLowerCase().replace('_', '-').startsWith(lang.toLowerCase()));
      if (v) {
        bantuVoice = { id: v.identifier, language: v.language };
        return bantuVoice;
      }
    }
  } catch {
    // ignore — fall back to default voice
  }
  bantuVoice = null;
  return null;
}

function speak(text: string, options: Speech.SpeechOptions = {}) {
  return new Promise<void>((resolve) => {
    Speech.speak(text, {
      rate: VOICE.rate,
      pitch: VOICE.pitch,
      volume: 1,
      ...options,
      onDone: () => resolve(),
      onStopped: () => resolve(),
      onError: () => resolve(),
    });
  });
}

async function play(player: AudioPlayer | null, fallbackMs: number) {
  if (!player) return;
  try {
    await player.seekTo(0);
    player.play();
  } catch {
    return;
  }
  const dur = player.duration > 0 ? player.duration * 1000 : fallbackMs;
  await sleep(dur + 100);
}

/** What will be said, for showing in the UI. */
export const phraseFor = (name: string) => `${name.trim() || VOICE.fallbackName} kapwa`;

/** Chime + "<Name> kapwa" once. */
export async function announce(name: string, token: CancelToken = { cancelled: false }) {
  const who = name.trim() || VOICE.fallbackName;
  await play(chime, 1700);
  if (token.cancelled) return;

  const voice = await findBantuVoice();
  if (token.cancelled) return;

  if (clip) {
    // Name with TTS, then the real Bemba recording.
    await speak(who, voice ? { voice: voice.id, language: voice.language } : {});
    if (token.cancelled) return;
    await play(clip, 900);
  } else if (voice) {
    await speak(`${who}, kapwa!`, { voice: voice.id, language: voice.language });
  } else {
    await speak(`${who}... ${VOICE.englishPhonetic}!`);
  }
}

/** Repeats the announcement for every name until cancelled. */
export async function announceLoop(getNames: () => string[], token: CancelToken) {
  for (let i = 0; i < VOICE.maxRepeats && !token.cancelled; i++) {
    for (const name of getNames()) {
      if (token.cancelled) return;
      await announce(name, token);
      await sleep(600);
    }
    await sleep(VOICE.repeatGapMs);
  }
}

export function stopAnnouncements() {
  Speech.stop();
  try {
    chime?.pause();
    clip?.pause();
  } catch {
    // ignore
  }
}