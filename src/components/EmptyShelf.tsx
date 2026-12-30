import type { ReactNode } from 'react';

/** Prateleira sem produtos, para listas vazias (luz acesa) e erros (luz apagada). */
export default function EmptyShelf({ title, text, lit = true, headingLevel: Heading = 'h2', children }: {
  title: string; text: string; lit?: boolean; headingLevel?: 'h1' | 'h2'; children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center py-10 text-center animate-fade-in">
      <div className={`empty-shelf ${lit ? '' : 'is-off'}`} aria-hidden="true" />
      <Heading className="font-display font-extrabold text-4xl sm:text-5xl leading-none mt-12 mb-3">{title}</Heading>
      <p className="text-ink-200 text-lg max-w-[45ch] mb-8">{text}</p>
      {children}
    </div>
  );
}
