import { Link } from 'react-router-dom';
import EmptyShelf from './EmptyShelf';

export default function ProductNotFound() {
  return (
    <EmptyShelf headingLevel="h1" lit={false} title="Não achamos este produto"
      text="Ele pode ter sido excluído, ou a conexão falhou.">
      <Link to="/catalogo" className="btn btn-primary">Voltar ao catálogo</Link>
    </EmptyShelf>
  );
}
