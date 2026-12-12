import { act, render, screen } from '@testing-library/react';
import Minesweeper from './Minesweeper';

jest.mock('../../config');

describe('Minesweeper Component', () => {
  test('renders Minesweeper game preview', () => {
    render(<Minesweeper />);
    expect(screen.getByTestId('minesweeper-preview')).toBeInTheDocument();
    expect(screen.getByTitle('React Minesweeper')).toHaveAttribute(
      'src',
      'https://example.test/minesweeper/',
    );
  });
});

describe('Minesweeper height message', () => {
  test('sizes the frame from its own height message and ignores others', () => {
    render(<Minesweeper />);
    const frame = screen.getByTitle('React Minesweeper') as HTMLIFrameElement;
    const box = screen.getByTestId('minesweeper-preview');
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          origin: 'https://evil.test',
          source: frame.contentWindow,
          data: { type: 'minesweeper:height', height: 900 },
        }),
      );
    });
    expect(box).toHaveAttribute('data-sized', 'false');
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          origin: 'https://example.test',
          source: frame.contentWindow,
          data: { type: 'minesweeper:height', height: 812.4 },
        }),
      );
    });
    expect(box).toHaveStyle({ height: '813px' });
  });
});
