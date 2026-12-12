import type { Distribution } from '../../algorithms/sorting/input';

export interface VisSettings {
  readonly distribution: Distribution;
  readonly size: number;
  readonly seed: number;
  /** Speed slider position in [0, 1], mapped to ops/frame on a log scale. */
  readonly speed: number;
}

export const MIN_SIZE = 8;
export const MAX_SIZE = 512;

export const DEFAULT_SETTINGS: VisSettings = {
  distribution: 'random',
  size: 64,
  seed: 20_241_212,
  speed: 0.38,
};
