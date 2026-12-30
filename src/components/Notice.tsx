import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** Aviso passageiro: qualquer página mostra um ao navegar com state { notice }. */
export default function Notice() {
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const notice: string | undefined = state?.notice;

  // O aviso vive no estado da rota: ao limpar, ele some e não volta ao recarregar a página.
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(
      () => navigate(pathname + search, { replace: true, state: { ...state, notice: undefined } }),
      4000,
    );
    return () => clearTimeout(t);
  }, [notice, pathname, search, state, navigate]);

  return (
    <div role="status" className="fixed bottom-6 right-6 left-6 sm:left-auto z-50 pointer-events-none">
      {notice && (
        <p className="bg-amber-500 text-ink-950 font-semibold px-5 py-3 rounded-[3px] shadow-lg break-words animate-fade-up">
          {notice}
        </p>
      )}
    </div>
  );
}
