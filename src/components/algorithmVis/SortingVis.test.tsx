import { act, fireEvent, render, screen } from '@testing-library/react';
import SortingVis from './SortingVis';

// The worker factory uses import.meta.url, which only Vite understands; jsdom has no Worker anyway.
jest.mock('../../algorithms/sorting/bench/createBenchWorker', () => ({
  createBenchWorker: () => null,
}));

beforeAll(() => {
  // jsdom has no canvas implementation: return null so the canvas simply skips drawing.
  jest
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(() => null);
});

afterAll(() => {
  jest.restoreAllMocks();
});

describe('SortingVis', () => {
  test('renders single mode with metadata, controls and counters', () => {
    render(<SortingVis />);
    expect(screen.getByRole('tab', { name: 'Single' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByLabelText('Algorithm')).toHaveValue('quickHoare');
    expect(
      screen.getByRole('img', { name: /Quicksort \(Hoare/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Play|Pause/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('Comparisons')).toBeInTheDocument();
    expect(screen.getByText('Stable')).toBeInTheDocument();
  });

  test('step executes one operation and updates the counters', () => {
    render(<SortingVis />);
    fireEvent.change(screen.getByLabelText('Algorithm'), {
      target: { value: 'bubble' },
    });
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Step' }));
    });
    expect(screen.getByText('Total ops').nextSibling).toHaveTextContent('1');
    expect(screen.getByText('Comparisons').nextSibling).toHaveTextContent('1');
  });

  test('stepping to completion announces the result', () => {
    render(<SortingVis />);
    fireEvent.change(screen.getByLabelText('Algorithm'), {
      target: { value: 'bubble' },
    });
    fireEvent.change(screen.getByLabelText('Input'), {
      target: { value: 'reversed' },
    });
    fireEvent.change(screen.getByLabelText(/^Size/, { selector: 'input' }), {
      target: { value: '8' },
    });
    for (
      let i = 0;
      i < 100 && screen.queryByText(/Bubble sort finished/) === null;
      i++
    ) {
      fireEvent.click(screen.getByRole('button', { name: 'Step' }));
    }
    expect(
      screen.getByText(/Bubble sort finished: 28 comparisons, 56 operations/),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Replay' })).toBeInTheDocument();
  });

  test('tabs support arrow-key navigation and show race lanes', () => {
    render(<SortingVis />);
    const single = screen.getByRole('tab', { name: 'Single' });
    single.focus();
    fireEvent.keyDown(single, { key: 'ArrowRight' });
    const race = screen.getByRole('tab', { name: 'Race' });
    expect(race).toHaveAttribute('aria-selected', 'true');
    expect(race).toHaveFocus();
    expect(screen.getAllByRole('img', { name: /lane$/ })).toHaveLength(5);
  });

  test('benchmark mode explains that workers are unavailable in this environment', () => {
    render(<SortingVis />);
    fireEvent.click(screen.getByRole('tab', { name: 'Benchmark' }));
    expect(
      screen.getByRole('button', { name: 'Run benchmark' }),
    ).toBeDisabled();
    expect(screen.getByText(/can’t run Web Workers/)).toBeInTheDocument();
  });

  test('restores the view from a shared link', () => {
    window.history.replaceState(null, '', '/projects?sv=race&algos=heap,tim');
    render(<SortingVis />);
    expect(screen.getByRole('tab', { name: 'Race' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      [...document.querySelectorAll('.sv-lane-name')].map((n) => n.textContent),
    ).toEqual(['Heapsort', 'Timsort']);
    window.history.replaceState(null, '', '/');
  });

  test('copy link puts the current view on the clipboard', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<SortingVis />);
    fireEvent.click(screen.getByRole('tab', { name: 'Race' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy link/ }));
    });
    expect(writeText).toHaveBeenCalledWith(
      expect.stringMatching(/\?sv=race&algos=.+#sorting$/),
    );
    expect(
      screen.getByRole('button', { name: /Link copied/ }),
    ).toBeInTheDocument();
    window.history.replaceState(null, '', '/');
  });
});
