// 큐비 음성 재생기: public/voice/<이름>.mp3(한국어) 또는 public/voice/en/<이름>.mp3(영어)를 순서대로 틀고,
// 마지막으로 한 말을 기억해 다시 들려준다. 파일이 없거나 재생이 막히면 조용히 넘어간다.
// 큐비 목소리를 꺼 두면(이 기기에 기억) 저절로 하는 말은 멈추고, 아이가 큐비를 직접 눌렀을 때만 말한다.
import { useCallback, useSyncExternalStore } from 'react';
import { useI18n } from '../i18n';

export interface SayOptions {
  /** 지금 나오는 말을 끊고 바로 말한다 (기본 true). false면 말하는 중일 땐 건너뛴다 */
  interrupt?: boolean;
  /** 말하는 중이면 끊지 않고 뒤에 이어서 말한다 */
  enqueue?: boolean;
  /** 같은 말을 이 시간(ms) 안에 이미 했다면 건너뛴다 (카메라 안내처럼 자주 바뀌는 말용) */
  cooldown?: number;
  /** 목소리를 꺼 놨어도 말한다 (아이가 큐비를 직접 눌러 들을 때) */
  force?: boolean;
}

const MUTE_KEY = 'cube-mate-voice-off';
const muteListeners = new Set<() => void>();
let muted = readMuted();

// 이 기기에 저장된 '큐비 목소리 끄기' 설정을 읽는다
function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

// 큐비 목소리를 끄거나 켠다 (이 기기에 기억, 끄면 지금 하던 말도 멈춘다)
export function setVoiceMuted(on: boolean): void {
  muted = on;
  try {
    if (on) localStorage.setItem(MUTE_KEY, '1');
    else localStorage.removeItem(MUTE_KEY);
  } catch {
    // 저장소를 못 쓰면 이번에만 적용한다
  }
  if (on) stopVoice();
  muteListeners.forEach((listener) => listener());
}

// 끄기 설정이 바뀔 때 알려 받는다 (useVoiceMuted용)
function subscribeMuted(listener: () => void): () => void {
  muteListeners.add(listener);
  return () => muteListeners.delete(listener);
}

// 큐비 목소리를 꺼 놨는지 화면에서 지켜본다 (바뀌면 다시 그린다)
export function useVoiceMuted(): boolean {
  return useSyncExternalStore(subscribeMuted, () => muted);
}

/** 대기열에 넣으면 소리 대신 잠깐 쉬는 표시 (한 템포 쉬고 다음 말) */
export const PAUSE = '_pause';
const PAUSE_MS = 1000;

/** 음성 파일 하나가 재생을 시작할 때 알려 받는 함수 (이름, 재생 중인 오디오) */
type StartListener = (name: string, audio: HTMLAudioElement) => void;
const startListeners = new Set<StartListener>();

/** 음성 파일 폴더: 한국어는 public/voice/, 영어는 public/voice/en/ */
let voiceDir = '';
let current: HTMLAudioElement | null = null;
let currentName: string | null = null;
let pauseTimer: ReturnType<typeof setTimeout> | null = null;
let queue: string[] = [];
/** 앱을 내려서 말을 잠시 멈춰 둔 상태인지 (돌아오면 이어서 말한다) */
let paused = false;
/** 큐비를 누르면 다시 들려줄 마지막 말 */
let lastSaid: string[] = [];
const lastAt = new Map<string, number>();
/** 마지막으로 새 말을 시작한 시각 */
let lastStart = 0;
/** 말 묶음(say 한 번에 시킨 말들) 번호, 묶음 안 말 수, 그중 끝난 말 수 — 설명이 얼마나 나왔는지 셀 때 쓴다 */
let batchId = 0;
let batchTotal = 0;
let batchDone = 0;

// 앱이 뒤로 가 있거나 화면이 꺼져 있는지 알려준다
function appHidden(): boolean {
  return typeof document !== 'undefined' && document.hidden;
}

// 대기열의 다음 파일을 튼다
function playNext(): void {
  // 앞 말이 끝나서 불린 거면 묶음 안 끝난 말 수를 센다
  if (currentName) batchDone += 1;
  const name = queue.shift();
  currentName = name ?? null;
  pauseTimer = null;
  if (!name) {
    current = null;
    return;
  }
  if (name === PAUSE) {
    pauseTimer = setTimeout(playNext, PAUSE_MS);
    return;
  }
  lastAt.set(name, Date.now());
  try {
    const audio = new Audio(`/voice/${voiceDir}${name}.mp3`);
    current = audio;
    startListeners.forEach((listener) => listener(name, audio));
    audio.onended = playNext;
    audio.onerror = playNext;
    // 앱이 내려가 있는 동안 시작되는 말은 틀지 않고, 돌아왔을 때 튼다
    if (appHidden()) {
      paused = true;
      return;
    }
    audio.play().catch((e: unknown) => {
      // 브라우저가 자동 재생을 막음: 이번 말은 글자로만 보여준다 (파일이 없을 때는 onerror가 다음으로 넘긴다)
      if (e instanceof DOMException && e.name === 'NotAllowedError' && current === audio) {
        current = null;
        queue = [];
      }
    });
  } catch {
    current = null;
    queue = [];
  }
}

// 음성 파일 하나가 재생을 시작할 때마다 알려 받는다 (돌려받은 함수를 부르면 그만 받는다)
export function onVoiceStart(listener: StartListener): () => void {
  startListeners.add(listener);
  return () => startListeners.delete(listener);
}

// 어느 언어 녹음을 틀지 정한다 (화면 언어를 따른다)
export function setVoiceLang(lang: 'ko' | 'en'): void {
  voiceDir = lang === 'en' ? 'en/' : '';
}

// 지금 말하는 중인지 알려준다
export function isSpeaking(): boolean {
  return paused || current !== null || pauseTimer !== null;
}

// 최소 minMs가 지나고 큐비 말도 끝나면 next를 부른다 (말이 길어도 maxMs가 지나면 부른다). 정리 함수를 돌려준다
// 다음 화면으로 넘어가며 새 말을 시작해 하던 말이 중간에 끊기지 않게 할 때 쓴다
export function afterVoice(next: () => void, minMs: number, maxMs = 12000): () => void {
  let passed = 0;
  let last = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    // 앱을 내려 말을 멈춰 둔 동안은 시간을 세지 않는다 (돌아왔을 때 하던 말이 잘리지 않게)
    if (!paused) passed += now - last;
    last = now;
    if (passed < minMs || (isSpeaking() && passed < maxMs)) return;
    clearInterval(timer);
    next();
  }, 100);
  return () => clearInterval(timer);
}

// 지금 말 묶음 번호를 알려준다 (say 바로 뒤에 불러 그 말이 얼마나 나왔는지 voiceProgress로 지켜본다)
export function voiceBatch(): number {
  return batchId;
}

// batch번 말 묶음이 얼마나 나왔는지 0~1로 알려준다. 다 끝났거나 다른 말로 바뀌었으면 1
export function voiceProgress(batch: number): number {
  if (batch !== batchId || !isSpeaking() || !batchTotal) return 1;
  const audio = current;
  const part = audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration : 0;
  return Math.min(0.99, (batchDone + part) / batchTotal);
}

// 말하던 것을 멈추고 대기열을 비운다
export function stopVoice(): void {
  if (current) {
    current.onended = null;
    current.onerror = null;
    current.pause();
  }
  if (pauseTimer) clearTimeout(pauseTimer);
  pauseTimer = null;
  current = null;
  currentName = null;
  queue = [];
  paused = false;
  // 멈춘 뒤 곧바로 같은 말을 다시 시켜도 '연달아 시킨 말'로 보고 건너뛰지 않게 한다
  lastStart = 0;
}

// 앱을 내리거나 화면을 끄면 하던 말을 그 자리에서 잠시 멈춘다
function pauseVoice(): void {
  if (paused || !isSpeaking()) return;
  paused = true;
  if (pauseTimer) clearTimeout(pauseTimer);
  pauseTimer = null;
  current?.pause();
}

// 앱으로 돌아오면 멈춰 둔 말을 이어서 한다
function resumeVoice(): void {
  if (!paused) return;
  paused = false;
  // 말과 말 사이에 쉬던 중이었으면 바로 다음 말로 넘어간다
  if (currentName === PAUSE || !current) return playNext();
  const audio = current;
  audio.play().catch(() => {
    if (current === audio) stopVoice();
  });
}

// 앱이 뒤로 가면 멈추고 돌아오면 이어 말하도록 지켜본다 (앱이 시작될 때 한 번만 부른다)
export function setupVoiceBackground(): void {
  document.addEventListener('visibilitychange', () => (appHidden() ? pauseVoice() : resumeVoice()));
}

// 음성 파일 이름(확장자 없이) 하나 또는 여러 개를 차례로 말한다
export function say(names: string | string[], options: SayOptions = {}): void {
  const list = (Array.isArray(names) ? names : [names]).filter(Boolean);
  if (!list.length) return;
  const { interrupt = true, enqueue = false, cooldown = 0, force = false } = options;
  // 목소리를 꺼 놨으면 소리는 내지 않고, 큐비를 누르면 다시 들려줄 말로만 기억한다
  if (muted && !force) {
    lastSaid = enqueue ? [...lastSaid, ...list] : list;
    return;
  }
  // 화면이 두 번 그려져 같은 말을 연달아 시키면 처음부터 다시 틀지 않는다
  if (!enqueue && list.join() === lastSaid.join() && Date.now() - lastStart < 300) return;
  if (cooldown && list.some((n) => Date.now() - (lastAt.get(n) ?? 0) < cooldown)) return;
  if (enqueue && isSpeaking()) {
    // 같은 말이 이미 나오는 중이거나 기다리는 중이면 또 넣지 않는다 (두 번 재생 방지)
    if (list.every((n) => n === currentName || queue.includes(n))) return;
    queue.push(...list);
    lastSaid = [...lastSaid, ...list];
    batchTotal += list.length;
    return;
  }
  if (!interrupt && isSpeaking()) return;
  stopVoice();
  lastStart = Date.now();
  batchId += 1;
  batchTotal = list.length;
  batchDone = 0;
  queue = [...list];
  lastSaid = list;
  playNext();
}

// 마지막으로 한 말을 처음부터 다시 들려준다 (큐비를 눌렀을 때)
export function replayVoice(): void {
  if (lastSaid.length) {
    lastStart = 0;
    say(lastSaid, { force: true });
  }
}

// 화면에서 쓰는 말하기 함수: 지금 화면 언어의 녹음으로 말한다
export function useSay(): (names: string | string[], options?: SayOptions) => void {
  const { lang } = useI18n();
  return useCallback((names, options) => {
    setVoiceLang(lang);
    say(names, options);
  }, [lang]);
}
