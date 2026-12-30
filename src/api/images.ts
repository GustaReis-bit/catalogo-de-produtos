import api from './products';

/** Endereço completo da foto: as enviadas pelo site vêm da API como "/api/images/...". */
export const imageSrc = (image: string) =>
  image.startsWith('/api/images/')
    ? new URL(image, new URL(api.defaults.baseURL!, window.location.origin)).href
    : image;

/** A MockAPI, usada em produção enquanto o backend não é hospedado, não recebe arquivos. */
export const canUpload = !!import.meta.env.VITE_API_URL;

const MAX_SIDE = 1600;

/** Reduz a foto antes do envio. Refazer o arquivo também remove dados como o local onde ela foi tirada. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const ctx = canvas.getContext('2d')!;
  // JPEG não tem transparência; sem isto, o fundo ficaria preto.
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao gerar a foto'))), 'image/jpeg', 0.85),
  );
}

/** Envia a foto e devolve o endereço para guardar no produto. */
export async function uploadImage(photo: Blob): Promise<string> {
  const { data } = await api.postForm<{ url: string }>('/images', { file: photo }, { timeout: 60000 });
  return data.url;
}
