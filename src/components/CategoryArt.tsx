interface Props {
  category: string;
  className?: string;
}

/** Ilustração da categoria. O id no arquivo é a primeira palavra dela ("Home & Garden" vira "Home"). */
export default function CategoryArt({ category, className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      <use href={`/categorias.svg#${category.split(' ')[0]}`} />
    </svg>
  );
}
