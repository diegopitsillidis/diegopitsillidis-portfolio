import { PATHFINDING_URL } from '../../config';
import { useEmbedHeight } from './useEmbedHeight';

/**
 * The pathfinding visualizer is a separate Angular 18 app, embedded here to show
 * cross-framework integration. It posts its document height so the frame never scrolls.
 */
export default function AngularPathfindingEmbed() {
  const { frameRef, height } = useEmbedHeight(
    PATHFINDING_URL,
    'pathfinding:height',
  );

  return (
    <div
      className="embed"
      style={height ? { height } : undefined}
      data-sized={height !== null}
    >
      <iframe
        ref={frameRef}
        src={PATHFINDING_URL}
        title="Angular pathfinding visualizer"
        loading="lazy"
        className="embed__frame"
      />
    </div>
  );
}
