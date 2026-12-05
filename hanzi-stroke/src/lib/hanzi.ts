/**
 * Hanzi data layer.
 *
 * Stroke geometry comes from `hanzi-writer-data` (jsdelivr CDN). Each character
 * carries two parallel arrays:
 *   - strokes: filled outline paths (SVG path strings, closed shapes)
 *   - medians: polylines running down the centre of each stroke
 *
 * Coordinate space is 1024 x 1024 with the origin at the BOTTOM-LEFT and the
 * baseline at y = 900. A data point maps to the screen with:
 *   screenX = PAD + x * SCALE
 *   screenY = PAD + (BASELINE - y) * SCALE
 */

export const VIEW = 1024;
export const PAD = 64;
export const BASELINE = 900;
/** Uniform scale that fits the 1024 data box inside the padded viewport. */
export const SCALE = (VIEW - PAD * 2) / VIEW; // 0.875

export interface CharacterData {
  character: string;
  strokes: string[];
  medians: number[][][];
  strokeCount: number;
}

export interface CharInfo {
  pinyin: string;
  meaning: string;
}

export interface PresetEntry {
  char: string;
  pinyin: string;
  meaning: string;
}

/**
 * Curated metadata for the characters featured in the picker. The meanings are
 * intentionally short and friendly; the generated dictionary covers everything
 * else with fuller definitions.
 */
export const CHAR_INFO: Record<string, CharInfo> = {
  永: { pinyin: 'yǒng', meaning: 'forever · eternal' },
  学: { pinyin: 'xué', meaning: 'to study · learn' },
  學: { pinyin: 'xué', meaning: 'to study · learn' },
  爱: { pinyin: 'ài', meaning: 'love' },
  愛: { pinyin: 'ài', meaning: 'love' },
  汉: { pinyin: 'hàn', meaning: 'Han · Chinese' },
  漢: { pinyin: 'hàn', meaning: 'Han · Chinese' },
  你: { pinyin: 'nǐ', meaning: 'you' },
  好: { pinyin: 'hǎo', meaning: 'good · well' },
  水: { pinyin: 'shuǐ', meaning: 'water' },
  火: { pinyin: 'huǒ', meaning: 'fire' },
  山: { pinyin: 'shān', meaning: 'mountain' },
  心: { pinyin: 'xīn', meaning: 'heart · mind' },
  中: { pinyin: 'zhōng', meaning: 'middle · China' },
  文: { pinyin: 'wén', meaning: 'writing · culture' },
  国: { pinyin: 'guó', meaning: 'country · nation' },
  國: { pinyin: 'guó', meaning: 'country · nation' },
  龙: { pinyin: 'lóng', meaning: 'dragon' },
  龍: { pinyin: 'lóng', meaning: 'dragon' },
  我: { pinyin: 'wǒ', meaning: 'I · me' },
  日: { pinyin: 'rì', meaning: 'sun · day' },
  月: { pinyin: 'yuè', meaning: 'moon · month' },
  花: { pinyin: 'huā', meaning: 'flower' },
  天: { pinyin: 'tiān', meaning: 'sky · heaven' },
  人: { pinyin: 'rén', meaning: 'person' },
  大: { pinyin: 'dà', meaning: 'big · great' },
  小: { pinyin: 'xiǎo', meaning: 'small' },
  风: { pinyin: 'fēng', meaning: 'wind' },
  風: { pinyin: 'fēng', meaning: 'wind' },
  雨: { pinyin: 'yǔ', meaning: 'rain' },
  电: { pinyin: 'diàn', meaning: 'electricity' },
  電: { pinyin: 'diàn', meaning: 'electricity' },
  车: { pinyin: 'chē', meaning: 'vehicle · car' },
  車: { pinyin: 'chē', meaning: 'vehicle · car' },
  书: { pinyin: 'shū', meaning: 'book · to write' },
  書: { pinyin: 'shū', meaning: 'book · to write' },
  笔: { pinyin: 'bǐ', meaning: 'writing brush' },
  筆: { pinyin: 'bǐ', meaning: 'writing brush' },
  字: { pinyin: 'zì', meaning: 'character · word' },
  家: { pinyin: 'jiā', meaning: 'home · family' },
  春: { pinyin: 'chūn', meaning: 'spring' },
  夏: { pinyin: 'xià', meaning: 'summer' },
  秋: { pinyin: 'qiū', meaning: 'autumn' },
  冬: { pinyin: 'dōng', meaning: 'winter' },
  福: { pinyin: 'fú', meaning: 'fortune · blessing' },
  道: { pinyin: 'dào', meaning: 'way · path' },
  德: { pinyin: 'dé', meaning: 'virtue' },
  梦: { pinyin: 'mèng', meaning: 'dream' },
  夢: { pinyin: 'mèng', meaning: 'dream' },
  诗: { pinyin: 'shī', meaning: 'poetry' },
  詩: { pinyin: 'shī', meaning: 'poetry' },
  茶: { pinyin: 'chá', meaning: 'tea' },
  酒: { pinyin: 'jiǔ', meaning: 'wine · liquor' },
  和: { pinyin: 'hé', meaning: 'harmony · peace' },
  平: { pinyin: 'píng', meaning: 'flat · peaceful' },
  安: { pinyin: 'ān', meaning: 'peace · safety' },
  明: { pinyin: 'míng', meaning: 'bright · clear' },
  光: { pinyin: 'guāng', meaning: 'light · ray' },
  星: { pinyin: 'xīng', meaning: 'star' },
  云: { pinyin: 'yún', meaning: 'cloud' },
  雲: { pinyin: 'yún', meaning: 'cloud' },
  雪: { pinyin: 'xuě', meaning: 'snow' },
  石: { pinyin: 'shí', meaning: 'stone · rock' },
  田: { pinyin: 'tián', meaning: 'field · farmland' },
  木: { pinyin: 'mù', meaning: 'tree · wood' },
  林: { pinyin: 'lín', meaning: 'forest' },
  森: { pinyin: 'sēn', meaning: 'dense forest' },
  鸟: { pinyin: 'niǎo', meaning: 'bird' },
  鳥: { pinyin: 'niǎo', meaning: 'bird' },
  鱼: { pinyin: 'yú', meaning: 'fish' },
  魚: { pinyin: 'yú', meaning: 'fish' },
  马: { pinyin: 'mǎ', meaning: 'horse' },
  馬: { pinyin: 'mǎ', meaning: 'horse' },
  牛: { pinyin: 'niú', meaning: 'cow · ox' },
  羊: { pinyin: 'yáng', meaning: 'sheep · goat' },
  虎: { pinyin: 'hǔ', meaning: 'tiger' },
  兔: { pinyin: 'tù', meaning: 'rabbit' },
  蛇: { pinyin: 'shé', meaning: 'snake' },
  鼠: { pinyin: 'shǔ', meaning: 'rat · mouse' },
  金: { pinyin: 'jīn', meaning: 'gold · metal' },
  玉: { pinyin: 'yù', meaning: 'jade' },
  王: { pinyin: 'wáng', meaning: 'king' },
  皇: { pinyin: 'huáng', meaning: 'emperor · royal' },
  帝: { pinyin: 'dì', meaning: 'emperor' },
  神: { pinyin: 'shén', meaning: 'god · spirit' },
  仙: { pinyin: 'xiān', meaning: 'immortal · fairy' },
  佛: { pinyin: 'fó', meaning: 'Buddha' },
  禅: { pinyin: 'chán', meaning: 'Zen · meditation' },
  禪: { pinyin: 'chán', meaning: 'Zen · meditation' },
  剑: { pinyin: 'jiàn', meaning: 'sword' },
  劍: { pinyin: 'jiàn', meaning: 'sword' },
  琴: { pinyin: 'qín', meaning: 'zither · lute' },
  棋: { pinyin: 'qí', meaning: 'chess · board game' },
  画: { pinyin: 'huà', meaning: 'picture · to paint' },
  畫: { pinyin: 'huà', meaning: 'picture · to paint' },
  墨: { pinyin: 'mò', meaning: 'ink' },
  纸: { pinyin: 'zhǐ', meaning: 'paper' },
  紙: { pinyin: 'zhǐ', meaning: 'paper' },
  砚: { pinyin: 'yàn', meaning: 'inkstone' },
  硯: { pinyin: 'yàn', meaning: 'inkstone' },
};

/** Hand-picked characters that are guaranteed to exist in the data set. */
export const PRESETS: PresetEntry[] = [
  { char: '永', pinyin: 'yǒng', meaning: 'forever' },
  { char: '学', pinyin: 'xué', meaning: 'study' },
  { char: '愛', pinyin: 'ài', meaning: 'love' },
  { char: '漢', pinyin: 'hàn', meaning: 'Chinese' },
  { char: '你', pinyin: 'nǐ', meaning: 'you' },
  { char: '好', pinyin: 'hǎo', meaning: 'good' },
  { char: '水', pinyin: 'shuǐ', meaning: 'water' },
  { char: '火', pinyin: 'huǒ', meaning: 'fire' },
  { char: '山', pinyin: 'shān', meaning: 'mountain' },
  { char: '心', pinyin: 'xīn', meaning: 'heart' },
  { char: '中', pinyin: 'zhōng', meaning: 'middle' },
  { char: '文', pinyin: 'wén', meaning: 'writing' },
  { char: '國', pinyin: 'guó', meaning: 'nation' },
  { char: '龍', pinyin: 'lóng', meaning: 'dragon' },
  { char: '我', pinyin: 'wǒ', meaning: 'I / me' },
  { char: '日', pinyin: 'rì', meaning: 'sun' },
  { char: '月', pinyin: 'yuè', meaning: 'moon' },
  { char: '花', pinyin: 'huā', meaning: 'flower' },
  { char: '風', pinyin: 'fēng', meaning: 'wind' },
  { char: '福', pinyin: 'fú', meaning: 'fortune' },
];

const HANZI_RE = /^[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]$/;
const HANZI_GLOBAL_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

export function isValidHanzi(input: string): boolean {
  return HANZI_RE.test(input);
}

/** Pull the first Hanzi character out of arbitrary user input. */
export function extractHanzi(input: string): string | null {
  const match = input.match(HANZI_GLOBAL_RE);
  return match ? match[0] : null;
}

export class CharacterNotFound extends Error {}

const cache = new Map<string, CharacterData>();

/**
 * Load stroke geometry for a single Hanzi character.
 * Results are memoised for the session.
 */
export async function fetchCharacter(character: string): Promise<CharacterData> {
  if (!isValidHanzi(character)) {
    throw new CharacterNotFound('Please enter a single Chinese character.');
  }
  const cached = cache.get(character);
  if (cached) return cached;

  const url = `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(character)}.json`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  let res: Response;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch {
    throw new Error('Could not reach the stroke data server. Check your connection and try again.');
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    if (res.status === 404) {
      throw new CharacterNotFound(`No stroke data found for “${character}”.`);
    }
    throw new Error(`The stroke data server responded with ${res.status}.`);
  }

  const json = (await res.json()) as {
    strokes?: string[];
    medians?: number[][][];
  };
  if (!json.strokes || json.strokes.length === 0) {
    throw new CharacterNotFound(`No stroke data found for “${character}”.`);
  }

  const data: CharacterData = {
    character,
    strokes: json.strokes,
    medians: json.medians ?? [],
    strokeCount: json.strokes.length,
  };
  cache.set(character, data);
  return data;
}

/* -------------------------------------------------------------------------- */
/* Pinyin + meaning                                                           */
/* -------------------------------------------------------------------------- */

const DICT = new Map<string, CharInfo>();
let dictLoaded = false;
let dictPromise: Promise<void> | null = null;

/** Load the compact generated dictionary (character -> pinyin | definition). */
export function loadDictionary(): Promise<void> {
  if (dictLoaded) return Promise.resolve();
  if (dictPromise) return dictPromise;

  const url = `${import.meta.env.BASE_URL}hanzi-dict.json`;
  dictPromise = fetch(url)
    .then((res) => (res.ok ? res.json() : {}))
    .then((json: Record<string, string>) => {
      for (const [char, value] of Object.entries(json)) {
        if (CHAR_INFO[char]) continue;
        const sep = value.indexOf('|');
        const py = sep >= 0 ? value.slice(0, sep) : '';
        const meaning = sep >= 0 ? value.slice(sep + 1) : value;
        DICT.set(char, { pinyin: py, meaning });
      }
      dictLoaded = true;
    })
    .catch(() => {
      dictLoaded = true;
    })
    .finally(() => {
      dictPromise = null;
    });

  return dictPromise;
}

export function isDictionaryLoaded(): boolean {
  return dictLoaded;
}

const pinyinCache = new Map<string, string>();

/**
 * Offline pinyin for characters missing from the dictionary. `pinyin-pro` is
 * loaded lazily so it never weighs down the initial bundle.
 */
export async function resolvePinyin(character: string): Promise<string> {
  const cached = pinyinCache.get(character);
  if (cached !== undefined) return cached;

  try {
    const { pinyin } = await import('pinyin-pro');
    const result = pinyin(character, { toneType: 'symbol', type: 'array' });
    const value = result.join(', ').trim();
    // pinyin-pro echoes unknown characters back unchanged; reject those.
    if (!value || value === character || /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/.test(value)) {
      pinyinCache.set(character, '');
      return '';
    }
    pinyinCache.set(character, value);
    return value;
  } catch {
    pinyinCache.set(character, '');
    return '';
  }
}

export function getCharInfo(character: string): CharInfo | undefined {
  return CHAR_INFO[character] ?? DICT.get(character);
}

/* -------------------------------------------------------------------------- */
/* Geometry helpers                                                           */
/* -------------------------------------------------------------------------- */

export function medianLength(points: number[][]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  return total;
}

/**
 * Return the portion of a polyline from its start up to `t` (0..1) of its
 * total arc length. The final point is interpolated inside the last segment.
 */
export function partialPolyline(points: number[][], t: number): number[][] {
  if (!points.length) return [];
  if (t <= 0) return [points[0]];
  if (t >= 1) return points;

  const total = medianLength(points);
  if (total === 0) return points;

  const target = total * t;
  const out: number[][] = [points[0]];
  let accumulated = 0;

  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const segment = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (segment === 0) {
      out.push(b);
      continue;
    }
    if (accumulated + segment >= target) {
      const ratio = (target - accumulated) / segment;
      out.push([a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio]);
      return out;
    }
    accumulated += segment;
    out.push(b);
  }

  return out;
}

/** Split a dictionary pinyin field ("xíng, háng") into individual readings. */
export function splitReadings(value: string): string[] {
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/** First one or two senses of a definition, joined with middots. */
export function shortMeaning(meaning: string, senses = 2): string {
  if (!meaning) return '';
  return meaning
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, senses)
    .join(' · ');
}
