import { useState } from 'react';
import Star from './ui/Star';
import { rateProduct } from '../api/ratings';
import type { Product } from '../types';

/** Cada clique já envia a nota; clicar em outra estrela troca o voto. */
export default function RatingInput({ productId, onRated }: { productId: string; onRated: (product: Product) => void }) {
  const [stars, setStars] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  const handleRate = async (value: number) => {
    if (sending) return;
    setSending(true);
    setMessage('');
    try {
      onRated(await rateProduct(productId, value));
      setStars(value);
      setMessage('Obrigado! Para mudar a nota, clique em outra estrela.');
    } catch {
      setMessage('Não foi possível enviar a nota. Confira a conexão e tente de novo.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mb-8">
      <div role="group" aria-labelledby="sua-nota" className="flex flex-wrap items-center gap-x-3">
        <span id="sua-nota" className="font-medium">Sua nota</span>
        <div className="flex" onPointerLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} onClick={() => handleRate(value)} onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(value)}
              aria-label={value === 1 ? '1 estrela' : `${value} estrelas`} aria-pressed={stars === value}
              className="w-11 h-11 grid place-items-center rounded-[3px]">
              <Star className={`w-7 h-7 transition-colors ${value <= (hovered || stars) ? 'text-amber-500' : 'text-ink-600'}`} />
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="text-ink-300 min-h-[1.5em]">{message}</p>
    </div>
  );
}
