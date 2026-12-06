import type { KeyboardFontPreset } from '../types/keyboard';

/**
 * Maps ASCII letters (A-Z, a-z) and digits (0-9) to clean Mathematical Sans-Serif Unicode
 * (𝖠𝖻𝖽𝖾𝖿𝗅𝗀𝗈𝖻𝗈𝗓𝖼𝗇𝗁𝗂𝗌𝖺𝖺𝗈𝗉𝗈𝗏𝖿 · 𝟣𝟢𝟢𝟤𝟫𝟥𝟪𝟧𝟧𝟪𝟥𝟢𝟦𝟪𝟧𝟫𝟥𝟥), while keeping precomposed accented
 * characters intact so they render seamlessly in Noto Sans without broken combining marks.
 */
export function convertCharToFont(
  ch: string,
  fontPreset: KeyboardFontPreset = 'sans-math'
): string {
  if (fontPreset !== 'sans-math') return ch;

  const code = ch.charCodeAt(0);
  // A-Z -> U+1D5A0..U+1D5B9
  if (ch.length === 1 && code >= 65 && code <= 90) {
    return String.fromCodePoint(0x1d5a0 + (code - 65));
  }
  // a-z -> U+1D5BA..U+1D5D3
  if (ch.length === 1 && code >= 97 && code <= 122) {
    return String.fromCodePoint(0x1d5ba + (code - 97));
  }
  // 0-9 -> U+1D7E2..U+1D7EB
  if (ch.length === 1 && code >= 48 && code <= 57) {
    return String.fromCodePoint(0x1d7e2 + (code - 48));
  }
  return ch;
}

export function convertTextToFont(
  text: string,
  fontPreset: KeyboardFontPreset = 'sans-math'
): string {
  if (fontPreset !== 'sans-math') return text;
  return Array.from(text)
    .map((ch) => convertCharToFont(ch, fontPreset))
    .join('');
}

/**
 * Normalizes Mathematical Sans-Serif glyphs back to plain ASCII before dictionary matching or translation.
 */
export function normalizeToPlainAscii(text: string): string {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    if (cp >= 0x1d5a0 && cp <= 0x1d5b9) {
      out += String.fromCharCode(65 + (cp - 0x1d5a0));
    } else if (cp >= 0x1d5ba && cp <= 0x1d5d3) {
      out += String.fromCharCode(97 + (cp - 0x1d5ba));
    } else if (cp >= 0x1d7e2 && cp <= 0x1d7eb) {
      out += String.fromCharCode(48 + (cp - 0x1d7e2));
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Deletes the last complete Unicode grapheme cluster (prevents broken lone surrogate boxes on 𝖺, 𝟣, emojis, and symbols).
 */
export function popLastGrapheme(text: string): string {
  if (!text) return '';
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('fr', { granularity: 'grapheme' });
    const segments = Array.from(segmenter.segment(text));
    if (segments.length <= 1) return '';
    return segments
      .slice(0, -1)
      .map((s) => s.segment)
      .join('');
  }
  const chars = Array.from(text);
  chars.pop();
  return chars.join('');
}
