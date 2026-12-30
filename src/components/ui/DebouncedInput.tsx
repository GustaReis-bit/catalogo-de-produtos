import { useEffect, useState, type InputHTMLAttributes } from 'react';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: string;
  onCommit: (value: string) => void;
}

/** Campo que só avisa quando a pessoa para de digitar, para não fazer um pedido à API por letra. */
export default function DebouncedInput({ value, onCommit, ...props }: Props) {
  const [text, setText] = useState(value);
  const [sent, setSent] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  // O valor mudou por fora (limpar filtros, por exemplo): o campo acompanha.
  if (value !== lastValue) {
    setLastValue(value);
    if (value !== sent) {
      setSent(value);
      setText(value);
    }
  }

  useEffect(() => {
    if (text === sent) return;
    const t = setTimeout(() => {
      setSent(text);
      onCommit(text);
    }, 300);
    return () => clearTimeout(t);
  }, [text, sent, onCommit]);

  return <input {...props} value={text} onChange={(e) => setText(e.target.value)} />;
}
