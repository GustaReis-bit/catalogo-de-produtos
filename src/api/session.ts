import { isAxiosError } from 'axios';
import api from './products';

/** Nome de quem está conectado, ou null para visitantes. */
export async function fetchSession(): Promise<string | null> {
  const { data } = await api.get<{ username: string | null }>('/session');
  return data.username;
}

/** O servidor responde com um cookie de sessão, que o navegador guarda e o JavaScript não consegue ler. */
export async function login(username: string, password: string) {
  // Garante um token válido contra pedidos forjados: sair apaga o anterior.
  await fetchSession();
  await api.post('/login', new URLSearchParams({ username, password }));
}

export async function logout() {
  await api.post('/logout');
}

/** Os outros aparelhos conectados com a senha antiga são desconectados; este continua. */
export async function changePassword(current: string, next: string) {
  await api.put('/session/password', { current, next });
}

/** 401: não reconhece quem pede. 403: falta o token, que também some quando a sessão é encerrada. */
export const isUnauthorized = (err: unknown) =>
  isAxiosError(err) && [401, 403].includes(err.response?.status ?? 0);
