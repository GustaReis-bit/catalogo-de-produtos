import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import { fetchProductById } from '../api/products';
import EmptyShelf from '../components/EmptyShelf';
import ProductImage from '../components/ProductImage';
import { emptyCart, setQuantity, useCart } from '../hooks/useCart';
import type { Product } from '../types';

// Sem número configurado, o WhatsApp deixa a pessoa escolher para quem enviar.
const STORE_PHONE = import.meta.env.VITE_WHATSAPP ?? '';

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** null: o produto não existe mais. Outros erros seguem adiante, para dar para tentar de novo. */
const fetchOrNull = (id: string) =>
  fetchProductById(id).catch((err) => {
    if (isAxiosError(err) && [400, 404].includes(err.response?.status ?? 0)) return null;
    throw err;
  });

function orderLink(lines: { product: Product; quantity: number }[], total: number) {
  const text = [
    'Olá! Quero fazer este pedido:',
    '',
    ...lines.map(({ product, quantity }) => `${quantity}x ${product.name}: ${money(product.price * quantity)}`),
    '',
    `Total: ${money(total)}`,
  ].join('\n');
  return `https://wa.me/${STORE_PHONE}?text=${encodeURIComponent(text)}`;
}

export default function CartPage() {
  const { cart } = useCart();
  const [products, setProducts] = useState<Record<string, Product | null>>({});
  const [failed, setFailed] = useState(false);

  const missing = Object.keys(cart).filter((id) => !(id in products)).join();

  useEffect(() => {
    if (!missing || failed) return;
    let cancelled = false;
    const ids = missing.split(',');
    Promise.all(ids.map(fetchOrNull))
      .then((found) => {
        if (!cancelled) setProducts((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id, i) => [id, found[i]])) }));
      })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [missing, failed]);

  const rows = Object.entries(cart).map(([id, wanted]) => {
    const product = products[id];
    // O estoque pode ter diminuído depois que o produto entrou no carrinho.
    return { id, product, quantity: Math.min(wanted, product?.stock ?? 0) };
  });
  const lines = rows.flatMap(({ product, quantity }) => (product && quantity ? [{ product, quantity }] : []));
  const total = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="page-title mb-8">Carrinho</h1>

      {rows.length === 0 ? (
        <EmptyShelf title="Seu carrinho está vazio" text="Escolha um produto e coloque no carrinho para montar o pedido.">
          <Link to="/catalogo" className="btn btn-primary">Ver catálogo</Link>
        </EmptyShelf>
      ) : failed ? (
        <EmptyShelf lit={false} title="A luz caiu por aqui" text="Não conseguimos carregar o carrinho. Confira a conexão e tente de novo.">
          <button onClick={() => setFailed(false)} className="btn btn-primary">Tentar de novo</button>
        </EmptyShelf>
      ) : missing ? (
        <p role="status" className="text-ink-200">Carregando o carrinho...</p>
      ) : (
        <>
          <ul className="border-t-2 border-ink-800">
            {rows.map(({ id, product, quantity }) => (
              <li key={id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4 border-b-2 border-ink-800">
                {product ? (
                  <>
                    <div className="w-20 h-20 flex-none overflow-hidden rounded-[3px] bg-ink-900">
                      <ProductImage image={product.image} category={product.category} alt=""
                        className="w-full h-full object-cover" artClassName="w-full h-full p-3" />
                    </div>
                    <div className="flex-1 min-w-[10rem]">
                      <Link to={`/product/${id}`} className="font-display font-bold text-2xl leading-tight break-words hover:text-amber-400">
                        {product.name}
                      </Link>
                      <p className="text-ink-300">{product.stock ? `${money(product.price)} cada` : 'Sem estoque, fica fora do pedido'}</p>
                    </div>
                    {product.stock > 0 && (
                      <div role="group" aria-label={`Quantidade de ${product.name}`} className="flex items-center">
                        <button onClick={() => setQuantity(id, quantity - 1)} disabled={quantity <= 1}
                          aria-label="Diminuir" className="btn btn-outline !px-0 w-12 text-xl">−</button>
                        <span aria-live="polite" className="w-12 text-center font-semibold text-lg">{quantity}</span>
                        <button onClick={() => setQuantity(id, quantity + 1)} disabled={quantity >= product.stock}
                          aria-label="Aumentar" className="btn btn-outline !px-0 w-12 text-xl">+</button>
                      </div>
                    )}
                    {quantity > 0 && <span className="w-28 text-right font-semibold text-lg">{money(product.price * quantity)}</span>}
                  </>
                ) : <p className="flex-1 text-ink-200">Este produto saiu da loja.</p>}
                <button onClick={() => setQuantity(id, 0)} aria-label={`Tirar ${product?.name ?? 'produto'} do carrinho`}
                  className="min-h-[44px] underline underline-offset-4 text-ink-200 hover:text-cream">Tirar</button>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-6 mt-8">
            <p className="font-display font-extrabold text-4xl" aria-live="polite">Total: {money(total)}</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={emptyCart} className="btn btn-outline">Esvaziar</button>
              {lines.length > 0 && (
                <a href={orderLink(lines, total)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Pedir pelo WhatsApp
                </a>
              )}
            </div>
          </div>
          <p className="mt-4 text-ink-300 sm:text-right">O WhatsApp abre com a mensagem pronta. Nada é cobrado aqui no site.</p>
        </>
      )}
    </main>
  );
}
