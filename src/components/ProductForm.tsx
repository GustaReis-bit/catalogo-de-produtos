import { useState, type FormEvent, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProduct, updateProduct } from '../api/products';
import { CATEGORIES } from '../types';
import type { ProductFormData } from '../types';

type FormErrors = Partial<Record<keyof ProductFormData, string>>;

const INITIAL: ProductFormData = {
  name: '',
  description: '',
  price: 0,
  category: '',
  image: '',
  stock: 0,
};

const CATEGORY_PT: Record<string, string> = {
  Electronics: 'Eletrônicos',
  Clothing: 'Roupas',
  Books: 'Livros',
  'Home & Garden': 'Casa & Jardim',
  Sports: 'Esportes',
  Beauty: 'Beleza',
  Toys: 'Brinquedos',
  Food: 'Alimentos',
};

function validate(data: ProductFormData): FormErrors {
  const errs: FormErrors = {};
  if (!data.name.trim()) errs.name = 'Nome é obrigatório';
  else if (data.name.length < 3) errs.name = 'Nome deve ter ao menos 3 caracteres';
  if (!data.description.trim()) errs.description = 'Descrição é obrigatória';
  else if (data.description.length < 10) errs.description = 'Descrição deve ter ao menos 10 caracteres';
  if (!data.category) errs.category = 'Selecione uma categoria';
  if (data.price <= 0) errs.price = 'Preço deve ser maior que zero';
  if (data.stock < 0) errs.stock = 'Estoque não pode ser negativo';
  if (
    data.image &&
    !data.image.startsWith('blob:') &&
    !/^https?:\/\/.+\..+/.test(data.image)
  ) {
    errs.image = 'Deve ser uma URL válida';
  }
  return errs;
}

interface ProductFormProps {
  initialData?: ProductFormData;
  productId?: string;
  isEditing?: boolean;
}
interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

function Field({ label, htmlFor, error, required, children, hint }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block font-medium text-ink-200 mb-1.5">
        {label}
        {required && <span className="text-amber-400 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-sm text-ink-300">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-300">{error}</p>}
    </div>
  );
}

const inputCls = (error?: string) => `field ${error ? 'field-error' : ''}`;

export default function ProductForm({
  initialData = INITIAL,
  productId,
  isEditing = false,
}: ProductFormProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductFormData>(
    initialData || INITIAL
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState('');
  const [, setSelectedFile] = useState<File | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
    if (errors[name as keyof ProductFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setSelectedFile(file);

    const preview = URL.createObjectURL(file);

    setPreviewImage(preview);

    setForm((prev) => ({
      ...prev,
      image: preview,
    }));

    if (errors.image) {
      setErrors((prev) => ({
        ...prev,
        image: undefined,
      }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const errs = validate(form);

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    setApiError(null);

    try {
      let saved;

      if (isEditing && productId) {
        saved = await updateProduct(productId, form);
      } else {
        saved = await createProduct(form);
      }

      navigate(`/product/${saved.id}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Erro ao salvar produto';

      setApiError(message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fade-up" style={{ opacity: 0 }} noValidate>

      {apiError && (
        <div className="p-3 bg-red-950 border border-red-800 rounded-[3px] text-red-200 animate-fade-in">
          {apiError}
        </div>
      )}

      {/* Nome */}
      <Field label="Nome do produto" htmlFor="name" error={errors.name} required>
        <input
          type="text"
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="ex: Fone de Ouvido Bluetooth"
          className={inputCls(errors.name)}
        />
      </Field>

      {/* Descrição */}
      <Field label="Descrição" htmlFor="description" error={errors.description} required>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Descreva o produto em detalhes…"
          rows={4}
          className={`${inputCls(errors.description)} resize-none`}
        />
      </Field>

      {/* Preço + Estoque */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Preço (R$)" htmlFor="price" error={errors.price} required>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-700 pointer-events-none">
              R$
            </span>
            <input
              type="number"
              id="price"
              name="price"
              value={form.price || ''}
              onChange={handleChange}
              placeholder="0,00"
              min={0}
              step={0.01}
              className={`${inputCls(errors.price)} pl-11`}
            />
          </div>
        </Field>
        <Field label="Qtd. em estoque" htmlFor="stock" error={errors.stock} required>
          <input
            type="number"
            id="stock"
          name="stock"
            value={form.stock || ''}
            onChange={handleChange}
            placeholder="0"
            min={0}
            className={inputCls(errors.stock)}
          />
        </Field>
      </div>

      {/* Categoria */}
      <Field label="Categoria" htmlFor="category" error={errors.category} required>
        <select
          id="category"
          name="category"
          value={form.category}
          onChange={handleChange}
          className={inputCls(errors.category)}
        >
          <option value="">Selecione uma categoria…</option>
          {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
            <option key={cat} value={cat}>{CATEGORY_PT[cat] ?? cat}</option>
          ))}
        </select>
      </Field>

      {/* URL da imagem */}
      <Field
        label="Imagem do Produto"
        htmlFor="image"
        error={errors.image}
        hint="Você pode informar uma URL ou selecionar uma imagem do computador."
      >
        <div className="space-y-3">
          <input
            type="url"
            id="image"
            name="image"
            value={form.image.startsWith('blob:') ? '' : form.image}
            onChange={handleChange}
            placeholder="https://exemplo.com/imagem.jpg"
            className={inputCls(errors.image)}
          />

          <div className="text-center text-sm text-ink-300">
            ou
          </div>

          <input
            type="file"
            accept="image/*"
            aria-label="Selecionar imagem do computador"
            onChange={handleImageUpload}
            className={inputCls()}
          />
        </div>
      </Field>

      {/* Preview da imagem */}
      {(previewImage || (form.image && !errors.image)) && (
        <div className="rounded-[3px] overflow-hidden border border-ink-800 h-56 animate-fade-in">
          <img
            src={previewImage || form.image}
            alt="Pré-visualização"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Ações */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="btn btn-outline flex-1"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary flex-1"
        >
          {submitting
            ? isEditing
              ? 'Salvando...'
              : 'Criando...'
            : isEditing
              ? 'Salvar Alterações'
              : 'Criar Produto'}
        </button>
      </div>
    </form>
  );
}