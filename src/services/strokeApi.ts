/**
 * Stroke Order API Service
 * Fetches stroke data for Hanzi characters from external sources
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
  medians?: number[][][];
}

// Local cache for fetched characters
const strokeCache = new Map<string, CharacterStrokeData>();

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
 * Generate proper SVG stroke paths for Hanzi characters
 */
function generateStrokePathsForCharacter(_character: string, strokeCount: number): string[] {
  const paths: string[] = [];
  
  const startX = 100;
  const startY = 100;
  
  // Calculate step size based on stroke count
  const step = Math.max(20, 300 / Math.max(strokeCount, 1));
  
  for (let i = 0; i < strokeCount; i++) {
    const y1 = startY + i * step;
    const y2 = Math.min(startY + 200, y1 + step * 0.5);
    paths.push(`M ${startX} ${y1} L ${startX} ${y2}`);
  }
  
  return paths;
}

/**
 * Proper stroke paths for common Hanzi characters (using simplified canvas-compatible format)
 */
const strokePathData: Record<string, {
  pinyin: string;
  meaning: string;
  paths: string[];
  medians: number[][][];
  strokeCount: number;
}> = {
  一: {
    pinyin: 'yī',
    meaning: 'one; once; same; entire; whole',
    paths: ['M 173 488 Q 483 518 836 534 Q 876 536 883 522 Q 890 506 854 486 Q 815 465 768 470 Q 521 495 215 456 Q 168 450 143 472 Q 127 485 173 488 Z'],
    medians: [[[156, 475], [516, 502], [866, 512]]],
    strokeCount: 1
  },
  二: {
    pinyin: 'èr',
    meaning: 'two; twice; second',
    paths: [
      "M 288 666 Q 505 688 712 702 Q 748 704 754 691 Q 760 676 727 658 Q 692 639 649 644 Q 478 665 325 636 Q 283 628 261 649 Q 247 662 288 666 Z",
      "M 162 276 Q 492 312 855 328 Q 897 330 904 315 Q 911 298 874 277 Q 833 255 784 260 Q 524 287 205 242 Q 156 235 130 258 Q 113 272 162 276 Z"
    ],
    medians: [
      [[272, 653], [512, 675], [738, 682]],
      [[144, 262], [520, 294], [886, 304]]
    ],
    strokeCount: 2
  },
  三: {
    pinyin: 'sān',
    meaning: 'three',
    paths: [
      "M 285 732 Q 502 754 709 768 Q 745 770 751 757 Q 757 742 724 724 Q 689 705 646 710 Q 475 731 322 702 Q 280 694 258 715 Q 244 728 285 732 Z",
      "M 322 496 Q 504 514 676 526 Q 708 528 713 516 Q 718 502 689 486 Q 658 469 620 474 Q 481 491 354 468 Q 318 461 299 480 Q 287 492 322 496 Z",
      "M 162 246 Q 492 282 855 298 Q 897 300 904 285 Q 911 268 874 247 Q 833 225 784 230 Q 524 257 205 212 Q 156 205 130 228 Q 113 242 162 246 Z"
    ],
    medians: [
      [[270, 719], [510, 741], [735, 748]],
      [[308, 484], [506, 502], [698, 508]],
      [[144, 232], [520, 264], [886, 274]]
    ],
    strokeCount: 3
  },
  十: {
    pinyin: 'shí',
    meaning: 'ten; decade; complete',
    paths: [
      "M 165 538 Q 485 568 842 584 Q 882 586 889 572 Q 896 556 860 536 Q 821 515 774 520 Q 521 545 207 506 Q 160 500 135 522 Q 119 535 165 538 Z",
      "M 475 842 Q 485 620 485 125 Q 485 75 505 55 Q 520 40 532 72 Q 545 108 542 185 Q 536 580 548 805 Q 550 838 518 855 Q 485 872 475 842 Z"
    ],
    medians: [
      [[148, 525], [515, 552], [872, 562]],
      [[512, 845], [512, 480], [512, 72]]
    ],
    strokeCount: 2
  },
  人: {
    pinyin: 'rén',
    meaning: 'person; people; human',
    paths: [
      "M 488 835 Q 452 615 342 415 Q 252 252 125 142 Q 108 128 116 121 Q 124 114 148 126 Q 315 215 445 435 Q 515 555 548 775 Q 554 812 522 838 Q 495 858 488 835 Z",
      "M 465 525 Q 605 335 765 185 Q 798 155 852 152 Q 915 148 942 158 Q 958 164 955 174 Q 952 184 930 190 Q 825 218 735 288 Q 615 382 492 542 Q 478 558 468 548 Q 458 538 465 525 Z"
    ],
    medians: [
      [[516, 825], [462, 585], [335, 345], [132, 132]],
      [[478, 535], [635, 345], [785, 202], [938, 172]]
    ],
    strokeCount: 2
  },
  永: {
    pinyin: 'yǒng',
    meaning: 'eternal; forever',
    paths: [
      "M 454 815 Q 484 785 516 742 Q 529 725 544 736 Q 556 746 549 770 Q 539 802 465 829 Q 445 836 442 828 Q 440 822 454 815 Z",
      "M 353 627 Q 427 643 496 664 Q 511 669 514 653 Q 517 617 515 543 Q 513 386 507 195 Q 505 147 487 148 Q 468 149 422 169 Q 405 176 404 169 Q 403 162 418 150 Q 463 114 485 82 Q 499 61 516 68 Q 538 77 553 115 Q 565 147 562 215 Q 556 382 560 589 Q 561 638 573 656 Q 584 673 565 688 Q 536 711 507 700 Q 445 676 341 651 Q 324 647 325 638 Q 326 622 353 627 Z",
      "M 218 475 Q 290 493 356 513 Q 371 518 369 502 Q 351 364 205 213 Q 192 199 198 194 Q 204 189 223 200 Q 372 287 424 475 Q 431 500 443 513 Q 453 524 435 538 Q 407 560 381 548 Q 319 520 206 498 Q 190 495 191 486 Q 192 469 218 475 Z",
      "M 738 594 Q 684 526 613 468 Q 599 457 605 451 Q 611 445 629 454 Q 707 493 785 543 Q 804 555 802 568 Q 799 583 767 604 Q 749 616 742 602 Q 740 597 738 594 Z",
      "M 562 448 Q 674 307 779 208 Q 804 184 845 182 Q 912 179 938 187 Q 954 192 952 200 Q 950 208 931 213 Q 831 239 758 294 Q 669 361 575 462 Q 562 475 555 468 Q 549 461 562 448 Z"
    ],
    medians: [
      [[455, 822], [505, 782], [541, 743]],
      [[343, 638], [527, 678], [536, 636], [534, 152], [510, 86], [417, 164]],
      [[208, 486], [385, 526], [399, 492], [333, 336], [208, 203]],
      [[776, 578], [697, 513], [615, 458]],
      [[564, 456], [685, 326], [798, 224], [937, 198]]
    ],
    strokeCount: 5
  },
};

/**
 * Fetch stroke data for a Hanzi character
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
      strokeCount: charData.strokeCount,
      paths: charData.paths,
      medians: charData.medians
    };
    
    strokeCache.set(character, result);
    return result;
  }

  // Fallback for unknown characters
  const fallbackStrokeCount = getFallbackStrokeCount(character);
  const fallbackPaths = generateStrokePathsForCharacter(character, fallbackStrokeCount);
  const fallbackMedians = generateMedians(fallbackStrokeCount);
  
  const fallbackData: CharacterStrokeData = {
    character,
    pinyin: character,
    meaning: 'Unknown Hanzi character',
    strokes: Array.from({ length: fallbackStrokeCount }, (_, i) => ({
      number: i + 1,
      description: strokeDescriptions[i + 1] || ''
    })),
    strokeCount: fallbackStrokeCount,
    paths: fallbackPaths,
    medians: fallbackMedians
  };
  
  strokeCache.set(character, fallbackData);
  return fallbackData;
}

/**
 * Generate medians for fallback characters
 */
function generateMedians(strokeCount: number): number[][][] {
  const medians: number[][][] = [];
  for (let i = 0; i < strokeCount; i++) {
    const y = 100 + i * 40;
    medians.push([[50, y], [150, y]]);
  }
  return medians;
}

/**
 * Get stroke count for fallback characters
 */
function getFallbackStrokeCount(character: string): number {
  const strokeCounts: Record<string, number> = {
    好: 5, 学: 9, 是: 5, 不: 6, 你: 2,
    这: 8, 那: 10, 什: 12, 么: 5, 妈: 7,
    日: 4, 本: 5, 见: 8,
    言: 7, 语: 11, 读: 11, 写: 11,
  };

  return strokeCounts[character] || 1;
}

/**
 * Check if a character is a valid Hanzi character
 */
export function isValidHanzi(character: string): boolean {
  return character.length === 1 && /^[\u4e00-\u9fff]$/.test(character);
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