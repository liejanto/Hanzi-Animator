/**
 * Stroke Order Data Module
 * Re-exports from stroke API service
 */

export type { CharacterStrokeData, StrokeInfo } from '../services/strokeApi';

// Legacy export for backwards compatibility
export const strokeData: Record<string, import('../services/strokeApi').CharacterStrokeData> = {};

export default import('../services/strokeApi');