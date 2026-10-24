export interface Segment {
  text: string;
  /** True for words; false for spaces and punctuation. */
  word: boolean;
}

/**
 * Splits text into words and the gaps between them. Intl.Segmenter handles
 * languages written without spaces (Japanese, Chinese, Thai). Run this on the
 * server only: browsers ship different ICU data, and segmenting on both sides
 * can produce different markup and break hydration.
 */
export function segmentWords(text: string): Segment[] {
  return [...new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)].map((s) => ({
    text: s.segment,
    word: s.isWordLike ?? false,
  }));
}

/**
 * The sentence containing the nth occurrence (0-based) of `word` in `text`,
 * matched on whole words. Undefined if there is no such occurrence.
 */
export function sentenceAround(text: string, word: string, occurrence: number): string | undefined {
  let offset = 0;
  let seen = 0;
  let found: number | undefined;
  for (const seg of segmentWords(text)) {
    if (seg.word && seg.text === word && seen++ === occurrence) {
      found = offset;
      break;
    }
    offset += seg.text.length;
  }
  if (found === undefined) return undefined;
  for (const s of new Intl.Segmenter(undefined, { granularity: "sentence" }).segment(text)) {
    if (found < s.index + s.segment.length) return s.segment.trim();
  }
}
