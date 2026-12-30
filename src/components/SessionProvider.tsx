import { useEffect, useState, type ReactNode } from 'react';
import { hasBackend } from '../api/products';
import { fetchSession } from '../api/session';
import { SessionContext } from '../hooks/useSession';

export default function SessionProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState<string | null | undefined>(hasBackend ? undefined : null);

  useEffect(() => {
    if (!hasBackend) return;
    fetchSession().then(setUsername).catch(() => setUsername(null));
  }, []);

  // A MockAPI não tem login: enquanto o site publicado usar ela, a edição continua aberta.
  const canEdit = !hasBackend || !!username;

  return <SessionContext value={{ username, setUsername, canEdit }}>{children}</SessionContext>;
}
