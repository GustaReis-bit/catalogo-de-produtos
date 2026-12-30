interface Props {
  /** Começa em 1 */
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, pageCount, onChange }: Props) {
  if (pageCount <= 1) return null;

  return (
    <nav className="flex items-center justify-center gap-4 mt-12" aria-label="Páginas do catálogo">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} className="btn btn-outline">Anterior</button>
      <span className="font-medium">Página {page} de {pageCount}</span>
      <button onClick={() => onChange(page + 1)} disabled={page >= pageCount} className="btn btn-outline">Próxima</button>
    </nav>
  );
}
