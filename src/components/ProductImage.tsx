import { useState } from 'react';
import CategoryArt from './CategoryArt';
import { imageSrc } from '../api/images';

interface Props {
  image?: string;
  category: string;
  alt: string;
  className?: string;
  /** Classe da ilustração, usada quando não há foto ou ela não carrega */
  artClassName?: string;
}

export default function ProductImage({ image, category, alt, className = '', artClassName = className }: Props) {
  // Guarda qual endereço falhou: se a imagem mudar, a nova é tentada.
  const [failedImage, setFailedImage] = useState<string>();

  return image && image !== failedImage ? (
    <img src={imageSrc(image)} alt={alt} loading="lazy" className={className} onError={() => setFailedImage(image)} />
  ) : (
    <CategoryArt category={category} className={artClassName} />
  );
}
