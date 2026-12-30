import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Anima os filhos de uma lista quando ela muda: quem fica desliza até o novo
 * lugar e quem entra cresce. Cada filho precisa de um data-id único.
 */
export function useReorderAnimation(listRef: RefObject<HTMLElement | null>, items: unknown) {
  const previous = useRef({ width: 0, positions: new Map<string, { x: number; y: number }>() });

  useLayoutEffect(() => {
    const list = listRef.current;
    const width = list?.clientWidth ?? 0;
    const positions = new Map<string, { x: number; y: number }>();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const old = previous.current;
    let entering = 0;

    for (const child of (list?.children ?? []) as Iterable<HTMLElement>) {
      const id = child.dataset.id ?? '';
      const now = { x: child.offsetLeft, y: child.offsetTop };
      const before = old.positions.get(id);
      positions.set(id, now);
      if (calm) continue;

      if (!before) {
        child.animate(
          [{ opacity: 0, transform: 'translateY(24px) scale(0.92)' }, { opacity: 1, transform: 'none' }],
          { duration: 450, delay: Math.min(entering++, 8) * 45, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)', fill: 'backwards' },
        );
      } else if (width === old.width && (before.x !== now.x || before.y !== now.y)) {
        // composite "add" soma com um movimento ainda em curso, sem dar tranco ao digitar rápido.
        child.animate(
          [{ transform: `translate(${before.x - now.x}px, ${before.y - now.y}px)` }, { transform: 'translate(0, 0)' }],
          { duration: 500, easing: 'cubic-bezier(0.3, 1.2, 0.4, 1)', composite: 'add' },
        );
      }
    }

    previous.current = { width, positions };
  }, [listRef, items]);
}
