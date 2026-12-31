import gsap from 'gsap';
import type {WordTimestamp} from '../types';

/**
 * Deterministic easing helper driven strictly by Remotion frame progress (0..1).
 * Uses GSAP's pure easing functions instead of real-time RAF tweens so exported frames are 100% reproducible.
 */
export function gsapEase(t: number, ease = 'power3.out'): number {
  const clamped = Math.max(0, Math.min(1, t));
  const fn = gsap.parseEase(ease);
  return typeof fn === 'function' ? fn(clamped) : clamped;
}

/**
 * Evaluate a deterministic paused GSAP timeline at a specific normalized or second offset.
 */
export function evalDeterministic(
  localSec: number,
  startSec: number,
  durationSec: number,
  ease = 'power3.out'
): number {
  if (durationSec <= 0) return localSec >= startSec ? 1 : 0;
  const raw = (localSec - startSec) / durationSec;
  return gsapEase(raw, ease);
}

/**
 * Group word-level timestamps into balanced subtitle lines for Reels/Shorts readability.
 */
export interface SubtitleChunk {
  words: WordTimestamp[];
  start: number;
  end: number;
}

export function chunkWords(words: WordTimestamp[], maxWords = 4): SubtitleChunk[] {
  if (!words.length) return [];
  const chunks: SubtitleChunk[] = [];
  let current: WordTimestamp[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    current.push(w);
    const endsSentence = /[.!?।,]$/.test(w.word);
    const nextPause = i < words.length - 1 ? words[i + 1].start - w.end : 0;

    if (current.length >= maxWords || endsSentence || nextPause > 0.45 || i === words.length - 1) {
      chunks.push({
        words: current,
        start: current[0].start,
        end: current[current.length - 1].end,
      });
      current = [];
    }
  }
  return chunks;
}

/**
 * Returns whether any trigger keyword is currently being spoken within a short window.
 */
export function getActiveKeyword(
  words: WordTimestamp[],
  currentTimeSec: number,
  keywords: string[] = []
): string | null {
  if (!keywords.length || !words.length) return null;
  const lowerKeys = keywords.map((k) => k.toLowerCase());
  for (const w of words) {
    if (currentTimeSec >= w.start - 0.15 && currentTimeSec <= w.end + 0.35) {
      const clean = w.word.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/gi, '');
      const hit = lowerKeys.find((k) => clean.includes(k) || k.includes(clean));
      if (hit && clean.length >= 2) return w.word;
    }
  }
  return null;
}

export function formatTimecode(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  const ms = Math.floor((s % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}.${ms}`;
}
