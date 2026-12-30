import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';
import { changePassword, isUnauthorized } from '../api/session';
import { useSession } from '../hooks/useSession';

const MIN_LENGTH = 12; // mesmo mínimo da API (SessionController.java)
const MAX_BYTES = 72; // limite do bcrypt, que protege a senha no banco

function validate(next: string, repeat: string) {
  if (next.length < MIN_LENGTH) return `A nova senha precisa de pelo menos ${MIN_LENGTH} caracteres.`;
  if (new TextEncoder().encode(next).length > MAX_BYTES) return 'A nova senha é longa demais. Use até 72 caracteres; os acentuados contam como dois.';
  if (next !== repeat) return 'As duas senhas novas não são iguais.';
  return '';
}

function failureMessage(err: unknown) {
  const status = isAxiosError(err) ? err.response?.status : undefined;
  if (status === 422) return 'A senha atual não confere.';
  if (status === 429) return 'Muitas tentativas. Espere 15 minutos e tente de novo.';
  if (isUnauthorized(err)) return 'Sua sessão terminou. Recarregue a página e entre de novo.';
  return 'Não foi possível trocar a senha. Confira a conexão e tente de novo.';
}

const fields = [
  { name: 'current', label: 'Senha atual', autoComplete: 'current-password' },
  { name: 'next', label: 'Nova senha', autoComplete: 'new-password', hint: `Pelo menos ${MIN_LENGTH} caracteres.` },
  { name: 'repeat', label: 'Repita a nova senha', autoComplete: 'new-password' },
];

export default function PasswordPage() {
  const { username } = useSession();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const next = String(form.get('next'));
    const invalid = validate(next, String(form.get('repeat')));
    setError(invalid);
    if (invalid) return;

    setSending(true);
    try {
      await changePassword(String(form.get('current')), next);
      navigate('/catalogo', { state: { notice: 'Senha trocada. Os outros aparelhos precisam entrar de novo.' } });
    } catch (err) {
      setError(failureMessage(err));
      setSending(false);
    }
  };

  return (
    <main className="closed-store py-10">
      <div className="shutter" aria-hidden="true"><span style={{ fontSize: 'clamp(7rem, 30vw, 28rem)' }}>Senha</span></div>

      <form onSubmit={handleSubmit} className="closed-sign w-full">
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-none mb-6">Trocar senha</h1>
        {/* Diz ao gerenciador de senhas do navegador de quem é a senha nova. */}
        <input type="text" name="username" value={username ?? ''} readOnly hidden autoComplete="username" />
        <div className="space-y-4 text-left">
          {fields.map(({ name, label, autoComplete, hint }) => (
            <div key={name}>
              <label htmlFor={name} className="block font-medium mb-1.5">{label}</label>
              <input id={name} name={name} type="password" required autoComplete={autoComplete}
                aria-describedby={hint && `${name}-hint`} className="field !bg-white !border-ink-700" />
              {hint && <p id={`${name}-hint`} className="mt-1 text-sm">{hint}</p>}
            </div>
          ))}
        </div>
        <p role="alert" className="min-h-[1.5rem] my-3 font-medium text-red-700">{error}</p>
        <button type="submit" disabled={sending} className="btn bg-ink-950 text-cream hover:bg-ink-800 w-full">
          {sending ? 'Trocando...' : 'Trocar senha'}
        </button>
      </form>
    </main>
  );
}
