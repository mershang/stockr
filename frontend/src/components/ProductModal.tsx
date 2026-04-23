import { useState } from 'react';
import type { CreateProductDTO } from '../types/product';

interface Props {
  onClose: () => void;
  onSubmit: (data: CreateProductDTO) => void;
  loading?: boolean;
  error?: string | null;
}

const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Tools'] as const;

const EMPTY: CreateProductDTO = { name: '', category: 'Electronics', price: 0, stock: 0 };

// NumericInput that allows clearing the field before typing a new value
function NumericInput({
  value,
  min = 0,
  step = '1',
  onChange,
  style,
}: {
  value: number;
  min?: number;
  step?: string;
  onChange: (val: number) => void;
  style?: React.CSSProperties;
}) {
  const [raw, setRaw] = useState<string>(String(value));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const str = e.target.value;
    setRaw(str);
    const n = parseFloat(str);
    if (!isNaN(n) && n >= min) onChange(n);
  };

  const handleBlur = () => {
    const n = parseFloat(raw);
    if (isNaN(n) || n < min) {
      setRaw(String(min));
      onChange(min);
    } else {
      setRaw(String(n));
    }
  };

  return (
    <input
      type="number"
      min={min}
      step={step}
      value={raw}
      onChange={handleChange}
      onBlur={handleBlur}
      onFocus={(e) => { if (e.target.value === '0') { setRaw(''); } }}
      style={style}
    />
  );
}

export default function ProductModal({ onClose, onSubmit, loading, error }: Props) {
  const [form, setForm] = useState<CreateProductDTO>(EMPTY);

  const set = <K extends keyof CreateProductDTO>(key: K, val: CreateProductDTO[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', height: 34, padding: '0 10px',
    fontSize: 13, border: '0.5px solid #ddd', borderRadius: 8,
    boxSizing: 'border-box',
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'white', borderRadius: 12, padding: 24, width: 400,
          border: '0.5px solid #e0e0e0',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>Add product</h3>
        <p style={{ fontSize: 12, color: '#aaa', marginBottom: 16 }}>SKU is generated automatically.</p>

        {error && (
          <div style={{
            background: '#FCEBEB', color: '#A32D2D', fontSize: 12,
            padding: '8px 10px', borderRadius: 8, marginBottom: 12,
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#888', marginBottom: 4 }}>Product name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Category */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#888', marginBottom: 4 }}>Category</label>
            <select
              value={form.category}
              onChange={(e) => set('category', e.target.value as CreateProductDTO['category'])}
              style={{ ...inputStyle, padding: '0 8px' }}
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Price & Stock */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#888', marginBottom: 4 }}>Price ($)</label>
              <NumericInput
                value={form.price}
                min={0}
                step="0.01"
                onChange={(v) => set('price', v)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: '#888', marginBottom: 4 }}>Initial stock</label>
              <NumericInput
                value={form.stock}
                min={0}
                step="1"
                onChange={(v) => set('stock', Math.floor(v))}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" onClick={onClose}
              style={{ height: 34, padding: '0 14px', fontSize: 13, border: '0.5px solid #ccc', borderRadius: 8, background: 'transparent', cursor: 'pointer' }}>
              Cancel
            </button>
            <button type="submit" disabled={loading}
              style={{ height: 34, padding: '0 14px', fontSize: 13, border: 'none', borderRadius: 8, background: '#7F77DD', color: 'white', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Saving...' : 'Add product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
