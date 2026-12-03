export interface Stroke {
  number: number;
  description: string;
}

export interface CharacterData {
  character: string;
  pinyin: string;
  meaning: string;
  strokes: Stroke[];
  strokeCount: number;
}

// Stroke order data for common Hanzi characters
export const strokeData: Record<string, CharacterData> = {
  我: {
    character: '我',
    pinyin: 'wǒ',
    meaning: 'I, me, my; oneself',
    strokeCount: 6,
    strokes: [
      { number: 1, description: '横' },
      { number: 2, description: '竖' },
      { number: 3, description: '撇' },
      { number: 4, description: '捺' },
      { number: 5, description: '横折' },
      { number: 6, description: '竖钩' },
    ],
  },
  爱: {
    character: '爱',
    pinyin: 'ài',
    meaning: 'love, like; to love; affection',
    strokeCount: 13,
    strokes: [
      { number: 1, description: '横' },
      { number: 2, description: '竖' },
      { number: 3, description: '横折' },
      { number: 4, description: '捺' },
      { number: 5, description: '横' },
      { number: 6, description: '竖' },
      { number: 7, description: '横折钩' },
      { number: 8, description: '横' },
      { number: 9, description: '竖' },
      { number: 10, description: '横折' },
      { number: 11, description: '捺' },
      { number: 12, description: '横' },
      { number: 13, description: '竖' },
    ],
  },
  中: {
    character: '中',
    pinyin: 'zhōng',
    meaning: 'middle; Chinese; in; middle school',
    strokeCount: 4,
    strokes: [
      { number: 1, description: '横' },
      { number: 2, description: '竖' },
      { number: 3, description: '横折' },
      { number: 4, description: '捺' },
    ],
  },
  文: {
    character: '文',
    pinyin: 'wén',
    meaning: 'literature; culture; Chinese; script; text',
    strokeCount: 10,
    strokes: [
      { number: 1, description: '横' },
      { number: 2, description: '横' },
      { number: 3, description: '竖' },
      { number: 4, description: '横折上挑' },
      { number: 5, description: '横' },
      { number: 6, description: '竖' },
      { number: 7, description: '横' },
      { number: 8, description: '横' },
      { number: 9, description: '竖' },
      { number: 10, description: '竖' },
    ],
  },
  字: {
    character: '字',
    pinyin: 'zì',
    meaning: 'character; letter; Chinese character; written character',
    strokeCount: 6,
    strokes: [
      { number: 1, description: '横' },
      { number: 2, description: '横' },
      { number: 3, description: '竖' },
      { number: 4, description: '横折钩' },
      { number: 5, description: '横' },
      { number: 6, description: '竖' },
    ],
  },
  你: {
    character: '你',
    pinyin: 'nǐ',
    meaning: 'you (informal; subject of sentence)',
    strokeCount: 8,
    strokes: [
      { number: 1, description: '竖' },
      { number: 2, description: '横折' },
      { number: 3, description: '捺' },
      { number: 4, description: '横' },
      { number: 5, description: '横' },
      { number: 6, description: '竖' },
      { number: 7, description: '横折' },
      { number: 8, description: '捺' },
    ],
  },
  好: {
    character: '好',
    pinyin: 'hǎo',
    meaning: 'good; well; fine; well-behaved; to like',
    strokeCount: 12,
    strokes: [
      { number: 1, description: '横' },
      { number: 2, description: '横' },
      { number: 3, description: '竖' },
      { number: 4, description: '横折钩' },
      { number: 5, description: '横' },
      { number: 6, description: '横' },
      { number: 7, description: '竖' },
      { number: 8, description: '横折' },
      { number: 9, description: '撇' },
      { number: 10, description: '捺' },
      { number: 11, description: '横' },
      { number: 12, description: '竖' },
    ],
  },
  是: {
    character: '是',
    pinyin: 'shì',
    meaning: 'to be; yes; indeed; correct; to exist',
    strokeCount: 7,
    strokes: [
      { number: 1, description: '竖' },
      { number: 2, description: '横' },
      { number: 3, description: '横' },
      { number: 4, description: '撇' },
      { number: 5, description: '捺' },
      { number: 6, description: '横折钩' },
      { number: 7, description: '竖' },
    ],
  },
  不: {
    character: '不',
    pinyin: 'bù',
    meaning: 'not; no; non-; superfluous; unneeded; none',
    strokeCount: 4,
    strokes: [
      { number: 1, description: '竖' },
      { number: 2, description: '横折' },
      { number: 3, description: '横' },
      { number: 4, description: '横' },
    ],
  },
};

// Stroke order diagrams as SVG path data for each character
// This is a simplified representation for visualization
export const strokePaths: Record<string, string[][]> = {
  我: [
    ['M 10 10 L 50 10'],                    // 横
    ['M 30 10 L 30 50'],                    // 竖
    ['M 30 10 L 10 30'],                    // 撇
    ['M 30 30 L 50 50'],                    // 捺
    ['M 30 50 L 50 50 L 50 60'],            // 横折
    ['M 50 60 L 30 60 L 30 80'],            // 竖钩
  ],
  中: [
    ['M 10 10 L 50 10'],                    // 横
    ['M 30 10 L 30 50'],                    // 竖
    ['M 30 10 L 50 30'],                    // 横折
    ['M 30 30 L 50 50'],                    // 捺
  ],
  好: [
    ['M 10 10 L 50 10'],                    // 横
    ['M 10 20 L 50 20'],                    // 横
    ['M 30 10 L 30 40'],                    // 竖
    ['M 30 40 L 50 20'],                    // 横折钩
    ['M 10 40 L 50 40'],                    // 横
    ['M 10 40 L 30 40'],                    // 横 (second)
    ['M 10 40 L 10 70'],                    // 竖
    ['M 10 55 L 30 70'],                    // 横折
    ['M 10 55 L 5 70'],                     // 撇
    ['M 5 70 L 25 80'],                     // 捺
    ['M 5 80 L 35 80'],                     // 横
    ['M 35 80 L 35 100'],                   // 竖
  ],
};

export default strokeData;