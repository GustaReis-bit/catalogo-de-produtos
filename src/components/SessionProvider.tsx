import { useEffect, useState, type ReactNode } from 'react';
import { fetchSession } from '../api/session';
import { SessionContext } from '../hooks/useSession';

export default function SessionProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState<string | null | undefined>();

  useEffect(() => {
    fetchSession().then(setUsername).catch(() => setUsername(null));
  }, []);

  return <SessionContext value={{ username, setUsername, canEdit: !!username }}>{children}</SessionContext>;
}
