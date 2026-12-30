import { useLayoutEffect, type RefObject } from 'react';

// Foto clicada por último: de onde a página do produto deve começar a expandir.
let origin: { id: string; box: DOMRect } | null = null;

export function rememberPhoto(id: string, photo: Element | null) {
  origin = photo && { id, box: photo.getBoundingClientRect() };
}

/** Ao abrir a página, leva a foto da posição do cartão clicado até o lugar dela. */
export function useExpandingPhoto(photoRef: RefObject<HTMLElement | null>, id: string) {
  useLayoutEffect(() => {
    const photo = photoRef.current;
    const from = origin?.id === id ? origin.box : null;
    origin = null;
    if (!photo || !from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const to = photo.getBoundingClientRect();
    const scale = from.width / to.width;
    // O cartão mostra a foto cortada na altura; o corte some conforme ela cresce.
    const crop = Math.max(0, (to.height - from.height / scale) / 2);

    photo.animate(
      [
        {
          transformOrigin: '0 0',
          transform: `translate(${from.left - to.left}px, ${from.top - to.top - crop * scale}px) scale(${scale})`,
          clipPath: `inset(${crop}px 0)`,
        },
        { transformOrigin: '0 0', transform: 'none', clipPath: 'inset(0 0)' },
      ],
      { duration: 650, easing: 'cubic-bezier(0.3, 0.9, 0.2, 1)' },
    );
  }, [photoRef, id]);
}
