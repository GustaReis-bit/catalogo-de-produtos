import { createContext, useContext } from 'react';

export interface Session {
  /** undefined enquanto pergunta à API; null para visitantes */
  username: string | null | undefined;
  setUsername: (username: string | null) => void;
  canEdit: boolean;
}

export const SessionContext = createContext<Session | null>(null);

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession precisa estar dentro de SessionProvider');
  return session;
}
