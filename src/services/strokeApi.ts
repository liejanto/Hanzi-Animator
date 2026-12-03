/**
 * Stroke Order API Service
 * Provides stroke data for Hanzi characters
 */

export interface StrokeInfo {
  number: number;
  description: string;
}

export interface CharacterStrokeData {
  character: string;
  pinyin: string;
  meaning: string;
  strokes: StrokeInfo[];
  strokeCount: number;
  paths?: string[];
}

// Local cache for fetched characters
const strokeCache = new Map<string, CharacterStrokeData>();

// Proper SVG stroke paths for common Hanzi characters
const strokePathData: Record<string, {
  pinyin: string;
  meaning: string;
  paths: string[];
}> = {
  // Basic characters with proper stroke paths
  一: {
    pinyin: 'yī',
    meaning: 'one; once; same; entire; whole',
    paths: ['M 20 50 L 80 50']
  },
  二: {
    pinyin: 'èr',
    meaning: 'two; twice; second',
    paths: ['M 20 30 L 80 30', 'M 25 70 L 75 70']
  },
  三: {
    pinyin: 'sān',
    meaning: 'three',
    paths: ['M 20 25 L 80 25', 'M 25 50 L 75 50', 'M 20 75 L 80 75']
  },
  我: {
    pinyin: 'wǒ',
    meaning: 'I, me, my; oneself',
    // 6 strokes for 我
    paths: [
      'M 20 25 L 65 25',
      'M 45 20 L 45 60',
      'M 45 20 L 20 40',
      'M 45 40 L 75 60',
      'M 45 60 L 75 60 L 75 75',
      'M 75 75 L 35 75 L 35 95'
    ]
  },
  上: {
    pinyin: 'shàng',
    meaning: 'up; above; higher; senior',
    paths: ['M 50 30 L 50 80', 'M 35 80 L 65 80', 'M 25 35 L 75 35']
  },
  下: {
    pinyin: 'xià',
    meaning: 'down; below; lower; beneath',
    paths: ['M 25 35 L 75 35', 'M 50 80 L 50 30', 'M 35 80 L 65 80']
  },
  十: {
    pinyin: 'shí',
    meaning: 'ten; decade; complete',
    paths: ['M 50 20 L 50 80', 'M 20 50 L 80 50']
  },
  人: {
    pinyin: 'rén',
    meaning: 'person; people; human',
    paths: ['M 50 20 L 50 80', 'M 50 80 L 20 95', 'M 50 20 L 80 95']
  },
  大: {
    pinyin: 'dà',
    meaning: 'big; large; great',
    paths: ['M 50 20 L 50 80', 'M 20 45 L 80 45', 'M 20 45 L 80 95']
  },
  小: {
    pinyin: 'xiǎo',
    meaning: 'small; little; few',
    paths: ['M 50 20 L 50 70', 'M 35 45 L 20 65', 'M 65 45 L 80 65']
  },
  中: {
    pinyin: 'zhōng',
    meaning: 'middle; China; inside',
    // 4 strokes: top horiz, vertical, left+bottom box, right side
    paths: ['M 20 35 L 80 35', 'M 50 15 L 50 85', 'M 20 35 L 20 70 L 80 70', 'M 80 35 L 80 70']
  },
  文: {
    pinyin: 'wén',
    meaning: 'literature; culture; Chinese',
    paths: ['M 50 20 L 50 35', 'M 25 40 L 75 40', 'M 50 35 L 20 80', 'M 50 35 L 80 80']
  },
  字: {
    pinyin: 'zì',
    meaning: 'character; letter; word',
    paths: ['M 30 20 L 70 20', 'M 50 20 L 50 40', 'M 25 40 L 75 40', 'M 50 40 L 50 60', 'M 25 60 L 25 85', 'M 25 85 L 75 85']
  },
  你: {
    pinyin: 'nǐ',
    meaning: 'you (informal)',
    paths: [
      'M 25 30 L 25 80',
      'M 25 30 L 40 45 L 40 60',
      'M 25 60 L 45 60',
      'M 55 30 L 55 70',
      'M 55 30 L 75 45',
      'M 55 45 L 55 70',
      'M 45 70 L 65 70',
      'M 45 85 L 65 85'
    ]
  },
  好: {
    pinyin: 'hǎo',
    meaning: 'good; well; fine',
    paths: [
      'M 20 35 L 50 35',
      'M 35 35 L 35 85',
      'M 35 85 L 50 75 L 50 85',
      'M 60 30 L 80 30',
      'M 60 30 L 60 55',
      'M 80 30 L 80 55',
      'M 60 55 L 80 55',
      'M 60 55 L 60 75',
      'M 80 55 L 80 75',
      'M 60 75 L 80 75'
    ]
  },
  是: {
    pinyin: 'shì',
    meaning: 'to be; yes; indeed',
    paths: [
      'M 40 25 L 40 55',
      'M 25 40 L 55 40',
      'M 25 55 L 55 55',
      'M 40 55 L 25 75',
      'M 40 55 L 55 75',
      'M 55 75 L 55 95',
      'M 55 95 L 75 80'
    ]
  },
  不: {
    pinyin: 'bù',
    meaning: 'not; no',
    paths: [
      'M 50 20 L 50 75',
      'M 50 20 L 70 35',
      'M 30 45 L 70 45',
      'M 30 70 L 70 70'
    ]
  },
  吃: {
    pinyin: 'chī',
    meaning: 'to eat; to bite',
    paths: [
      'M 25 35 L 55 35',
      'M 40 35 L 40 85',
      'M 40 85 L 55 75 L 55 85',
      'M 65 30 L 85 30',
      'M 65 30 L 65 55',
      'M 85 30 L 85 55',
      'M 65 55 L 85 55'
    ]
  },
  学: {
    pinyin: 'xué',
    meaning: 'to learn; study; school',
    paths: [
      'M 50 20 L 50 35',
      'M 30 40 L 70 40',
      'M 40 40 L 40 70',
      'M 60 40 L 60 70',
      'M 35 70 L 65 70',
      'M 50 70 L 50 95',
      'M 35 95 L 65 95',
      'M 45 95 L 45 115',
      'M 55 95 L 55 115'
    ]
  },
};

// Stroke order descriptions mapping
const strokeDescriptions: Record<number, string> = {
  1: '横',
  2: '竖',
  3: '撇',
  4: '捺',
  5: '横折',
  6: '横折钩',
  7: '竖钩',
  8: '竖弯',
  9: '横撇',
  10: '横斜钩',
  11: '竖提',
  12: '斜钩',
  13: '卧钩',
  14: '横折弯',
  15: '竖折折',
};

/**
 * Generate stroke order data for any Hanzi character
 */
export async function fetchStrokeData(character: string): Promise<CharacterStrokeData | null> {
  // Check cache first
  if (strokeCache.has(character)) {
    return strokeCache.get(character)!;
  }

  // Use predefined data if available
  const charData = strokePathData[character];
  
  if (charData) {
    const result: CharacterStrokeData = {
      character,
      pinyin: charData.pinyin,
      meaning: charData.meaning,
      strokes: charData.paths.map((_, i) => ({
        number: i + 1,
        description: strokeDescriptions[i + 1] || ''
      })),
      strokeCount: charData.paths.length,
      paths: charData.paths
    };
    
    strokeCache.set(character, result);
    return result;
  }

  // Fallback for unknown characters
  console.warn(`No stroke data found for '${character}', generating placeholder`);
  
  const fallbackStrokeCount = getFallbackStrokeCount(character);
  const fallbackData: CharacterStrokeData = {
    character,
    pinyin: character,
    meaning: 'Unknown Hanzi character',
    strokes: Array.from({ length: fallbackStrokeCount }, (_, i) => ({
      number: i + 1,
      description: 'Unknown'
    })),
    strokeCount: fallbackStrokeCount,
    paths: generatePlaceholderPaths(fallbackStrokeCount)
  };
  
  strokeCache.set(character, fallbackData);
  return fallbackData;
}

/**
 * Generate placeholder paths for unknown characters
 */
function generatePlaceholderPaths(strokeCount: number): string[] {
  const paths: string[] = [];
  const cols = Math.min(3, strokeCount);
  
  for (let i = 0; i < strokeCount; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    
    const startX = 20 + col * 25;
    const startY = 20 + row * 30;
    const endX = startX + 20;
    const endY = startY + (i % 2 === 0 ? 0 : 20);
    
    paths.push(`M ${startX} ${startY} L ${endX} ${endY}`);
  }
  
  return paths;
}

/**
 * Get stroke count for fallback characters
 */
function getFallbackStrokeCount(character: string): number {
  // Common Hanzi stroke counts
  const strokeCounts: Record<string, number> = {
    我: 6, 中: 4, 文: 10, 字: 6, 你: 8,
    好: 12, 是: 7, 不: 4, 吃: 7, 学: 8,
    他: 7, 她: 7, 它: 7,
    这: 8, 那: 10, 什: 12, 么: 5, 妈: 7,
    日: 4, 本: 5, 见: 8,
    言: 7, 语: 11, 读: 11, 写: 11,
  };

  return strokeCounts[character] || Math.max(1, Math.floor(Math.random() * 8) + 2);
}

/**
 * Check if a character is a valid Hanzi character
 */
export function isValidHanzi(character: string): boolean {
  return character.length === 1 &&
    /^[\u4e00-\u9fff]$/.test(character);
}

/**
 * Clear the stroke cache
 */
export function clearCache(): void {
  strokeCache.clear();
}

/**
 * Get cache size
 */
export function getCacheSize(): number {
  return strokeCache.size;
}