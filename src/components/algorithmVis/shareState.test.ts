import {
  DEFAULT_SHARE_STATE,
  MAX_RACERS,
  parseShareState,
  serializeShareState,
} from './shareState';

describe('shareState', () => {
  test('an empty query gives the defaults', () => {
    expect(parseShareState('')).toEqual(DEFAULT_SHARE_STATE);
  });

  test('round-trips a race configuration', () => {
    const state = {
      ...DEFAULT_SHARE_STATE,
      mode: 'race' as const,
      race: ['heap', 'tim', 'bubble'] as const,
      settings: {
        ...DEFAULT_SHARE_STATE.settings,
        size: 128,
        distribution: 'reversed' as const,
        seed: 7,
        speed: 0.5,
      },
    };
    const query = serializeShareState(state);
    expect(query).toContain('sv=race');
    expect(query).toContain('algos=heap,tim,bubble');
    expect(parseShareState(query)).toEqual(state);
  });

  test('round-trips a benchmark configuration', () => {
    const state = {
      ...DEFAULT_SHARE_STATE,
      mode: 'benchmark' as const,
      bench: ['heap', 'radixLsd'] as const,
      benchN: 100_000,
    };
    expect(parseShareState(serializeShareState(state))).toEqual(state);
  });

  test('omits values that match the defaults', () => {
    expect(serializeShareState(DEFAULT_SHARE_STATE)).toBe(
      '?sv=single&algo=quickHoare',
    );
  });

  test('ignores invalid and unknown values', () => {
    const state = parseShareState(
      '?sv=hack&algo=nope&algos=nope,,heap,heap&n=99999&dist=evil&seed=-3&speed=7&bn=12',
    );
    expect(state.mode).toBe('single');
    expect(state.single).toBe(DEFAULT_SHARE_STATE.single);
    expect(state.race).toEqual(['heap']);
    expect(state.settings).toEqual(DEFAULT_SHARE_STATE.settings);
    expect(state.benchN).toBe(DEFAULT_SHARE_STATE.benchN);
  });

  test('caps the number of racers', () => {
    const many =
      'bubble,insertion,shell,heap,tim,mergeTopDown,quickHoare,radixLsd';
    expect(parseShareState(`?sv=race&algos=${many}`).race).toHaveLength(
      MAX_RACERS,
    );
  });
});
