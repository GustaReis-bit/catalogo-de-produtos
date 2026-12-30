import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useSession';

/** Leva visitantes ao login e depois de volta. Só organiza as telas: quem protege os dados é a API. */
export default function RequireLogin() {
  const { username, canEdit } = useSession();
  const { pathname } = useLocation();

  if (canEdit) return <Outlet />;
  if (username === undefined) return null;
  return <Navigate to="/entrar" replace state={{ from: pathname }} />;
}
