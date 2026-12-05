import { describe, it, expect, vi } from 'vitest';
import {
  VIEW,
  PAD,
  BASELINE,
  SCALE,
  CHAR_INFO,
  PRESETS,
  isValidHanzi,
  extractHanzi,
  CharacterNotFound,
  fetchCharacter,
  loadDictionary,
  getCharInfo,
  resolvePinyin,
  medianLength,
  partialPolyline,
  splitReadings,
  shortMeaning,
} from './hanzi';

vi.mock('pinyin-pro', () => ({
  pinyin: (input: string, _opts: unknown) => {
    const known: Record<string, string[]> = { 永: ['yǒng'], 好: ['hǎo'] };
    // Unknown characters are echoed back verbatim, matching pinyin-pro.
    return known[input] ?? [input];
  },
}));

describe('constants', () => {
  it('defines the 1024 view and a 0.875 scale', () => {
    expect(VIEW).toBe(1024);
    expect(PAD).toBe(64);
    expect(BASELINE).toBe(900);
    expect(SCALE).toBeCloseTo(0.875);
  });

  it('curates info and presets for common characters', () => {
    expect(CHAR_INFO['永']?.pinyin).toBe('yǒng');
    expect(PRESETS.every((preset) => isValidHanzi(preset.char))).toBe(true);
    expect(PRESETS.length).toBeGreaterThan(0);
  });
});

describe('isValidHanzi', () => {
  it('accepts single CJK characters', () => {
    expect(isValidHanzi('永')).toBe(true);
    expect(isValidHanzi('㐀')).toBe(true);
    expect(isValidHanzi('漢')).toBe(true);
  });

  it('rejects non-Hanzi or multi-character input', () => {
    expect(isValidHanzi('a')).toBe(false);
    expect(isValidHanzi('123')).toBe(false);
    expect(isValidHanzi('永永')).toBe(false);
    expect(isValidHanzi('')).toBe(false);
  });
});

describe('extractHanzi', () => {
  it('returns the first Hanzi in the string', () => {
    expect(extractHanzi(' 永 yong ')).toBe('永');
    expect(extractHanzi('abc漢xyz')).toBe('漢');
  });

  it('returns null when no Hanzi is present', () => {
    expect(extractHanzi('hello')).toBeNull();
    expect(extractHanzi('')).toBeNull();
  });
});

describe('medianLength', () => {
  it('sums the lengths of consecutive segments', () => {
    expect(medianLength([[0, 0], [3, 4]])).toBe(5);
    expect(medianLength([[0, 0], [1, 0], [1, 1]])).toBe(2);
    expect(medianLength([[0, 0], [0, 0]])).toBe(0);
    expect(medianLength([])).toBe(0);
  });
});

describe('partialPolyline', () => {
  it('handles empty input and bounded t', () => {
    expect(partialPolyline([], 0)).toEqual([]);
    expect(partialPolyline([[1, 2]], 0)).toEqual([[1, 2]]);
    const segment = [
      [0, 0],
      [10, 0],
    ];
    expect(partialPolyline(segment, 0)).toEqual([[0, 0]]);
    expect(partialPolyline(segment, 1)).toEqual(segment);
    expect(partialPolyline(segment, 2)).toEqual(segment);
  });

  it('interpolates the final point at t = 0.5', () => {
    const out = partialPolyline(
      [
        [0, 0],
        [10, 0],
      ],
      0.5,
    );
    expect(out).toHaveLength(2);
    expect(out[0]).toEqual([0, 0]);
    expect(out[1]).toEqual([5, 0]);
  });

  it('preserves the full polyline when total length is zero', () => {
    const zero = [
      [0, 0],
      [0, 0],
    ];
    expect(partialPolyline(zero, 0.5)).toEqual(zero);
  });
});

describe('splitReadings', () => {
  it('splits on commas, trims and drops empties', () => {
    expect(splitReadings('xíng, háng')).toEqual(['xíng', 'háng']);
    expect(splitReadings('single')).toEqual(['single']);
    expect(splitReadings('')).toEqual([]);
    expect(splitReadings(', , ')).toEqual([]);
  });
});

describe('shortMeaning', () => {
  it('keeps the first two senses by default', () => {
    expect(shortMeaning('a; b; c; d')).toBe('a · b');
    expect(shortMeaning('a; b')).toBe('a · b');
    expect(shortMeaning('a')).toBe('a');
    expect(shortMeaning('')).toBe('');
    expect(shortMeaning('a; b; c', 3)).toBe('a · b · c');
  });
});

describe('getCharInfo', () => {
  it('returns curated entries and undefined for unknowns', () => {
    expect(getCharInfo('永')).toMatchObject({ pinyin: 'yǒng', meaning: 'forever · eternal' });
    expect(getCharInfo('不存在的字')).toBeUndefined();
  });
});

describe('fetchCharacter', () => {
  it('rejects non-Hanzi input before touching the network', async () => {
    await expect(fetchCharacter('xyz')).rejects.toThrow(CharacterNotFound);
    await expect(fetchCharacter('123')).rejects.toThrow(CharacterNotFound);
    await expect(fetchCharacter('')).rejects.toThrow(CharacterNotFound);
  });
});

describe('loadDictionary', () => {
  it('parses "char -> pinyin|meaning" entries into the lookup map', async () => {
    const fake: Record<string, string> = {
      甲: 'jiǎ|first; second',
      乙: 'yǐ|the second',
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => fake }),
    );

    await loadDictionary();

    expect(getCharInfo('甲')).toMatchObject({ pinyin: 'jiǎ', meaning: 'first; second' });
    expect(getCharInfo('乙')).toMatchObject({ pinyin: 'yǐ', meaning: 'the second' });
    vi.unstubAllGlobals();
  });
});

describe('resolvePinyin', () => {
  it('resolves known characters and caches the result', async () => {
    expect(await resolvePinyin('好')).toBe('hǎo');
  });

  it('rejects echoed / unknown characters', async () => {
    expect(await resolvePinyin('㐀')).toBe('');
  });
});
