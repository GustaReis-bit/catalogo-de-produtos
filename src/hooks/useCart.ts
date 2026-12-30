import { useMemo, useSyncExternalStore } from 'react';

/** Quantidade por id de produto. Nome e preço não ficam aqui: vêm sempre da API, para não envelhecer. */
export type Cart = Record<string, number>;

const KEY = 'carrinho';

const listeners = new Set<() => void>();
let raw = load();

function load() {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return ''; // navegador que bloqueia o armazenamento: o carrinho dura só enquanto a página estiver aberta
  }
}

/** O conteúdo guardado pode ter sido alterado: só passa o que é quantidade de verdade. */
function parse(text: string): Cart {
  try {
    return Object.fromEntries(
      Object.entries(JSON.parse(text) as Cart).filter(([, n]) => Number.isSafeInteger(n) && n > 0),
    );
  } catch {
    return {};
  }
}

function save(cart: Cart) {
  raw = JSON.stringify(cart);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // Mesmo caso do load.
  }
  listeners.forEach((notify) => notify());
}

// Mantém iguais as abas abertas.
window.addEventListener('storage', () => {
  raw = load();
  listeners.forEach((notify) => notify());
});

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

/** Zero tira o produto do carrinho. */
export const setQuantity = (id: string, quantity: number) => save({ ...parse(raw), [id]: quantity });

export const emptyCart = () => save({});

export function useCart() {
  const text = useSyncExternalStore(subscribe, () => raw);
  return useMemo(() => {
    const cart = parse(text);
    return { cart, count: Object.values(cart).reduce((sum, n) => sum + n, 0) };
  }, [text]);
}
