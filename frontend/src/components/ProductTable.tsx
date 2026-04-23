import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { IProduct } from '../types/product';
import { useAdjustStock, useAdjustPrice, useDeleteProduct } from '../hooks/useProducts';

const STATUS_BADGE: Record<string, { bg: string; color: string; label: string }> = {
  'in-stock':     { bg: '#EAF3DE', color: '#3B6D11', label: 'In stock' },
  'low-stock':    { bg: '#FAEEDA', color: '#854F0B', label: 'Low stock' },
  'out-of-stock': { bg: '#FCEBEB', color: '#A32D2D', label: 'Out of stock' },
};

// Price discount popover — rendered via portal so it floats above the table
function PriceDiscountCell({ product }: { product: IProduct }) {
  const [open, setOpen] = useState(false);
  const [discountType, setDiscountType] = useState<'flat' | 'percent'>('flat');
  const [rawVal, setRawVal] = useState('');
  const [err, setErr] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const adjustPrice = useAdjustPrice(product._id);

  // Recompute position whenever the popover opens or the page scrolls/resizes
  useEffect(() => {
    if (!open) return;
    const update = () => {
      if (!btnRef.current) return;
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + window.scrollY + 4, left: r.right + window.scrollX - 210 });
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) {
        const popover = document.getElementById(`discount-popover-${product._id}`);
        if (popover && !popover.contains(e.target as Node)) setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, product._id]);

  const previewPrice = () => {
    const v = parseFloat(rawVal);
    if (isNaN(v) || v <= 0) return null;
    const result = discountType === 'flat'
      ? product.price - v
      : product.price * (1 - v / 100);
    return Math.max(0, Math.round(result * 100) / 100);
  };

  const apply = async () => {
    setErr('');
    const value = parseFloat(rawVal);
    if (isNaN(value) || value <= 0) { setErr('Enter a positive number'); return; }
    if (discountType === 'percent' && value > 100) { setErr('Percentage cannot exceed 100'); return; }
    try {
      await adjustPrice.mutateAsync({ type: discountType, value });
      setOpen(false);
      setRawVal('');
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? 'Failed to apply discount');
    }
  };

  const preview = previewPrice();

  const popover = open ? createPortal(
    <div
      id={`discount-popover-${product._id}`}
      style={{
        position: 'absolute',
        top: pos.top,
        left: pos.left,
        zIndex: 9999,
        background: 'white',
        border: '0.5px solid #e0e0e0',
        borderRadius: 10,
        padding: 12,
        width: 210,
        boxShadow: '0 4px 20px rgba(0,0,0,0.13)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8 }}>Apply discount</div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
        {(['flat', 'percent'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setDiscountType(t)}
            style={{
              flex: 1, height: 26, fontSize: 11, borderRadius: 6, cursor: 'pointer',
              border: discountType === t ? 'none' : '0.5px solid #ddd',
              background: discountType === t ? '#7F77DD' : 'transparent',
              color: discountType === t ? 'white' : '#555',
            }}
          >
            {t === 'flat' ? '$ Off' : '% Off'}
          </button>
        ))}
      </div>

      <input
        type="number"
        min={0}
        step={discountType === 'flat' ? '0.01' : '1'}
        value={rawVal}
        placeholder={discountType === 'flat' ? 'e.g. 2.50' : 'e.g. 10'}
        onChange={(e) => setRawVal(e.target.value)}
        onFocus={(e) => { if (e.target.value === '0') setRawVal(''); }}
        style={{
          width: '100%', height: 30, padding: '0 8px', fontSize: 12,
          border: '0.5px solid #ddd', borderRadius: 6,
          boxSizing: 'border-box', marginBottom: 6,
        }}
      />

      {err && <div style={{ fontSize: 11, color: '#A32D2D', marginBottom: 6 }}>{err}</div>}

      <div style={{ fontSize: 11, color: '#aaa', marginBottom: 8 }}>
        Current: ${product.price.toFixed(2)}
        {preview !== null && (
          <> → <strong style={{ color: '#3B6D11' }}>${preview.toFixed(2)}</strong></>
        )}
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={() => setOpen(false)}
          style={{ flex: 1, height: 26, fontSize: 11, border: '0.5px solid #ccc', borderRadius: 6, background: 'transparent', cursor: 'pointer' }}>
          Cancel
        </button>
        <button onClick={apply} disabled={adjustPrice.isPending}
          style={{ flex: 1, height: 26, fontSize: 11, border: 'none', borderRadius: 6, background: '#7F77DD', color: 'white', cursor: 'pointer', opacity: adjustPrice.isPending ? 0.7 : 1 }}>
          {adjustPrice.isPending ? '...' : 'Apply'}
        </button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <button
        ref={btnRef}
        onClick={() => { setOpen((o) => !o); setErr(''); setRawVal(''); }}
        style={{
          height: 26, padding: '0 8px', fontSize: 12,
          border: '0.5px solid #c7c2f5', borderRadius: 6,
          color: '#7F77DD', background: 'transparent', cursor: 'pointer',
        }}>
        % Discount
      </button>
      {popover}
    </>
  );
}

// Stock adjust row — each row gets its own mutation instance
function StockAdjustCell({ product }: { product: IProduct }) {
  const [raw, setRaw] = useState('');
  const [err, setErr] = useState('');
  const adjustStock = useAdjustStock(product._id);

  const apply = async () => {
    const delta = parseInt(raw, 10);
    if (isNaN(delta) || delta === 0) return;
    setErr('');
    try {
      await adjustStock.mutateAsync({ delta });
      setRaw('');
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? 'Failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <input
          type="number"
          value={raw}
          placeholder="±qty"
          onChange={(e) => { setRaw(e.target.value); setErr(''); }}
          style={{ width: 56, height: 26, padding: '0 6px', fontSize: 12, border: '0.5px solid #ddd', borderRadius: 6, textAlign: 'center' }}
        />
        <button
          onClick={apply}
          disabled={adjustStock.isPending}
          style={{ height: 26, padding: '0 8px', fontSize: 12, border: '0.5px solid #ccc', borderRadius: 6, background: 'transparent', cursor: 'pointer', opacity: adjustStock.isPending ? 0.6 : 1 }}
        >Apply</button>
      </div>
      {err && <span style={{ fontSize: 10, color: '#A32D2D', maxWidth: 140 }}>{err}</span>}
    </div>
  );
}

interface Props {
  products: IProduct[];
}

export default function ProductTable({ products }: Props) {
  const deleteProduct = useDeleteProduct();

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr>
          {['Name', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Adjust Stock', 'Pricing', ''].map((h) => (
            <th key={h} style={{
              textAlign: 'left', fontWeight: 500, fontSize: 11, color: '#888',
              textTransform: 'uppercase', letterSpacing: '0.4px',
              padding: '8px 12px', borderBottom: '0.5px solid #e0e0e0',
              whiteSpace: 'nowrap',
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {products.map((p) => {
          const badge = STATUS_BADGE[p.status] ?? STATUS_BADGE['in-stock'];
          return (
            <tr key={p._id}>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0', fontWeight: 500 }}>{p.name}</td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0', fontFamily: 'monospace', color: '#888', fontSize: 11 }}>{p.sku}</td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0' }}>{p.category}</td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0' }}>${p.price.toFixed(2)}</td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0', fontWeight: 500 }}>{p.stock}</td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0' }}>
                <span style={{ background: badge.bg, color: badge.color, padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 500 }}>
                  {badge.label}
                </span>
              </td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0' }}>
                <StockAdjustCell product={p} />
              </td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0' }}>
                <PriceDiscountCell product={p} />
              </td>
              <td style={{ padding: '10px 12px', borderBottom: '0.5px solid #f0f0f0' }}>
                <button
                  onClick={() => { if (confirm(`Delete "${p.name}"?`)) deleteProduct.mutate(p._id); }}
                  style={{ height: 26, padding: '0 8px', fontSize: 12, border: '0.5px solid #fca5a5', borderRadius: 6, color: '#dc2626', background: 'transparent', cursor: 'pointer' }}
                >Delete</button>
              </td>
            </tr>
          );
        })}
        {products.length === 0 && (
          <tr>
            <td colSpan={9} style={{ padding: '32px 12px', textAlign: 'center', color: '#aaa' }}>No products found.</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}