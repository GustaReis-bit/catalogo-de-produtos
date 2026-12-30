import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CategoryArt from './CategoryArt';
import ProductCard from './ProductCard';
import { shrinkPhoto, uploadImage } from '../api/images';
import { createProduct, hasBackend, updateProduct } from '../api/products';
import { isUnauthorized } from '../api/session';
import { rememberPhoto } from '../hooks/useExpandingPhoto';
import { CATEGORIES, CATEGORY_PT } from '../types';
import type { Product, ProductFormData } from '../types';

// Preço e estoque ficam como texto enquanto a pessoa digita; virando número a cada tecla, "0,5" seria impossível.
type FormState = Record<keyof ProductFormData, string>;
type FormErrors = Partial<FormState>;

const toData = (form: FormState): ProductFormData => ({
  ...form,
  name: form.name.trim(),
  description: form.description.trim(),
  image: form.image.trim(),
  price: Number(form.price),
  stock: Number(form.stock),
});

/** Foto escolhida agora (blob:) ou já guardada na API; o resto é endereço digitado. */
const isPhotoFile = (image: string) => image.startsWith('blob:') || image.startsWith('/api/images/');

/** Mesmas regras do backend (ProductRequest.java). */
function validate(form: FormState): FormErrors {
  const { name, description, price, stock, image } = toData(form);
  const errs: FormErrors = {};
  if (name.length < 3) errs.name = 'Escreva um nome com ao menos 3 letras';
  if (description.length < 10) errs.description = 'Escreva uma descrição com ao menos 10 letras';
  if (!form.category) errs.category = 'Escolha uma categoria';
  if (!(price > 0)) errs.price = 'Informe um preço maior que zero';
  else if (price >= 1e8) errs.price = 'O preço máximo é R$ 99.999.999,99';
  else if (price !== Number(price.toFixed(2))) errs.price = 'Use no máximo 2 casas decimais';
  if (!form.stock) errs.stock = 'Informe a quantidade; pode ser 0';
  else if (!Number.isInteger(stock) || stock < 0 || stock > 2147483647) errs.stock = 'Use um número inteiro, de 0 em diante';
  if (image && !isPhotoFile(image) && !/^https?:\/\/.+\..+/.test(image)) errs.image = 'O endereço deve começar com http:// ou https://';
  return errs;
}

// ─── Campo com rótulo, dica e erro ────────────────────────────────────────────

/** A mensagem tem o id "<campo>-msg", que o campo usa em aria-describedby. */
function Field({ label, name, error, hint, children }: {
  label: string; name: string; error?: string; hint?: string; children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="block font-medium text-ink-200 mb-1.5">{label}</label>
      {children}
      <p id={`${name}-msg`} className={`mt-1 ${error ? 'text-red-300' : 'text-ink-300'}`}>{error ?? hint}</p>
    </div>
  );
}

// ─── Formulário ───────────────────────────────────────────────────────────────

/** Sem `product`, cadastra um novo; com ele, edita. */
export default function ProductForm({ product }: { product?: Product }) {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>({
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    category: product?.category ?? '',
    image: product?.image ?? '',
    stock: product ? String(product.stock) : '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState('');
  // Foto escolhida no computador; só é enviada ao salvar.
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const setImage = (image: string, newPhoto: Blob | null = null) => {
    setPhoto(newPhoto);
    setForm((prev) => ({ ...prev, image }));
    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handlePhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite escolher o mesmo arquivo de novo
    if (!file) return;
    setPreparingPhoto(true); // salvar agora perderia a foto
    try {
      const small = await shrinkPhoto(file);
      setImage(URL.createObjectURL(small), small);
    } catch {
      setErrors((prev) => ({ ...prev, image: 'Não conseguimos abrir este arquivo. Use uma foto JPG, PNG ou WebP.' }));
    } finally {
      setPreparingPhoto(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      // Leva ao primeiro campo com erro, na ordem da tela.
      const fields = Array.from(e.currentTarget.elements) as HTMLInputElement[];
      fields.find((field) => field.name in errs)?.focus();
      return;
    }

    setSubmitting(true);
    setSaveError('');

    try {
      const data = toData(form);
      if (photo) data.image = await uploadImage(photo);
      const saved = product ? await updateProduct(product.id, data) : await createProduct(data);
      rememberPhoto(saved.id, previewRef.current?.querySelector('[data-photo]') ?? null);
      navigate(`/product/${saved.id}`, {
        state: { product: saved, notice: product ? 'Alterações salvas' : 'Produto criado' },
      });
    } catch (err) {
      setSaveError(isUnauthorized(err)
        ? 'Sua sessão terminou. O que você escreveu continua aqui: entre de novo em outra aba e salve.'
        : 'Não foi possível salvar. O que você escreveu continua aqui; confira a conexão e tente de novo.');
      setSubmitting(false);
    }
  };

  const field = (name: keyof FormState) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': !!errors[name],
    'aria-describedby': `${name}-msg`,
    className: `field ${errors[name] ? 'field-error' : ''}`,
  });

  const preview: Product = {
    ...toData(form),
    id: product?.id ?? '',
    createdAt: product?.createdAt ?? '',
    rating: product?.rating ?? 0,
    name: form.name || 'Nome do produto',
    description: form.description || 'A descrição aparece aqui enquanto você escreve.',
    category: form.category || 'Categoria',
    // Antes de preencher o estoque, a prévia não deve dizer que o produto acabou.
    stock: form.stock ? Number(form.stock) : 99,
  };

  return (
    <div className="grid lg:grid-cols-[1fr_22rem] gap-12 lg:gap-20 items-start">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Field label="Nome do produto" name="name" error={errors.name}>
          <input type="text" maxLength={255} placeholder="Fone de ouvido sem fio" {...field('name')} />
        </Field>

        <Field label="Descrição" name="description" error={errors.description}>
          <textarea rows={4} placeholder="O que é, do que é feito e para quem serve" {...field('description')} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Preço em reais" name="price" error={errors.price}>
            <input type="number" min={0} step={0.01} placeholder="0,00" {...field('price')} />
          </Field>
          <Field label="Quantidade em estoque" name="stock" error={errors.stock}>
            <input type="number" min={0} step={1} placeholder="0" {...field('stock')} />
          </Field>
        </div>

        <fieldset aria-describedby="category-msg">
          <legend className="font-medium text-ink-200 mb-1.5">Categoria</legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.filter((c) => c !== 'All').map((c) => (
              <label key={c} className={`category-option ${errors.category ? 'ring-2 ring-red-500' : ''}`}>
                <input type="radio" name="category" value={c} checked={form.category === c}
                  onChange={handleChange} className="sr-only" />
                <CategoryArt category={c} className="w-14 h-14" />
                {CATEGORY_PT[c]}
              </label>
            ))}
          </div>
          <p id="category-msg" className="mt-1 text-red-300">{errors.category}</p>
        </fieldset>

        {hasBackend && (
          <div>
            <span className="block font-medium text-ink-200 mb-1.5">Foto (opcional)</span>
            {/* O campo de arquivo cobre a área toda: clicar e arrastar funcionam sem código extra. */}
            <div className="photo-drop">
              <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Escolher foto do computador"
                onChange={handlePhoto} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <span className="font-semibold">
                {isPhotoFile(form.image) ? 'Trocar a foto' : 'Escolha uma foto ou arraste até aqui'}
              </span>
              <span className="text-ink-300">JPG, PNG ou WebP</span>
            </div>
          </div>
        )}

        {isPhotoFile(form.image) ? (
          <div>
            <button type="button" onClick={() => setImage('')} className="btn btn-outline">Remover foto</button>
            <p role="alert" className="mt-1 text-red-300">{errors.image}</p>
          </div>
        ) : (
          <Field label={hasBackend ? 'Ou cole o endereço de uma foto' : 'Endereço da foto (opcional)'} name="image"
            error={errors.image} hint="Sem foto, ou se ela não abrir, aparece o desenho da categoria.">
            <input type="url" maxLength={2048} placeholder="https://exemplo.com/foto.jpg" {...field('image')} />
          </Field>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
          <Link to={product ? `/product/${product.id}` : '/catalogo'} className="btn btn-outline flex-1">Cancelar</Link>
          <button type="submit" disabled={submitting || preparingPhoto} className="btn btn-primary flex-1">
            {submitting ? 'Salvando...' : preparingPhoto ? 'Preparando a foto...' : product ? 'Salvar alterações' : 'Criar produto'}
          </button>
        </div>
        <p role="alert" className="text-red-300">
          {saveError}
        </p>
      </form>

      <aside className="lg:sticky lg:top-24" aria-label="Prévia do cartão">
        <h2 className="font-display font-bold text-3xl mb-4">Como vai ficar</h2>
        {/* inert: a prévia é só para olhar, sem clique nem foco */}
        <div ref={previewRef} className="card-preview" inert>
          <ProductCard product={preview} />
        </div>
      </aside>
    </div>
  );
}
