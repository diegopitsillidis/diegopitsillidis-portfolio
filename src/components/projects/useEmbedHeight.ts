import { useEffect, useRef, useState } from 'react';

const MAX_HEIGHT = 2400;

/**
 * Listens for `{ type, height }` messages from an embedded app so its frame can be sized to fit
 * and never scrolls. Only messages from the frame's own window and origin are accepted.
 */
export function useEmbedHeight(url: string, messageType: string) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    let origin: string;
    try {
      origin = new URL(url).origin;
    } catch {
      return;
    }
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== frameRef.current?.contentWindow)
        return;
      const data = e.data as { type?: string; height?: number } | null;
      if (
        data?.type === messageType &&
        typeof data.height === 'number' &&
        data.height > 0
      ) {
        setHeight(Math.min(Math.ceil(data.height), MAX_HEIGHT));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [url, messageType]);

  return { frameRef, height };
}
