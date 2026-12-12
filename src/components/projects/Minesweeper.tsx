import { MINESWEEPER_URL } from '../../config';
import { useEmbedHeight } from './useEmbedHeight';

/** The Minesweeper game is a separate React app; it posts its height so the frame fits the board. */
export default function Minesweeper() {
  const { frameRef, height } = useEmbedHeight(
    MINESWEEPER_URL,
    'minesweeper:height',
  );

  return (
    <div
      data-testid="minesweeper-preview"
      className="embed embed--minesweeper"
      style={height ? { height } : undefined}
      data-sized={height !== null}
    >
      <iframe
        ref={frameRef}
        src={MINESWEEPER_URL}
        title="React Minesweeper"
        loading="lazy"
        className="embed__frame"
      />
    </div>
  );
}
