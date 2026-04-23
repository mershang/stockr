import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useProducts, useCreateProduct } from './hooks/useProducts';
import MetricCards from './components/MetricCards';
import ProductTable from './components/ProductTable';
import ProductModal from './components/ProductModal';
import type { CreateProductDTO } from './types/product';

// ── Currency Converter ────────────────────────────────────────────────────────
const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'MXN'];

// Approximate rates relative to USD (static fallback; no API key needed)
const RATES: Record<string, number> = {
  USD: 1, EUR: 0.92, GBP: 0.79, JPY: 149.5, CAD: 1.36,
  AUD: 1.53, CHF: 0.90, CNY: 7.24, INR: 83.1, MXN: 17.15,
};

function CurrencyConverter() {
  const [amount, setAmount] = useState('');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');
  const [result, setResult] = useState<number | null>(null);

  const convert = () => {
    const n = parseFloat(amount);
    if (isNaN(n)) { setResult(null); return; }
    const usd = n / RATES[from];
    setResult(Math.round(usd * RATES[to] * 10000) / 10000);
  };

  const selectStyle: React.CSSProperties = {
    height: 32, padding: '0 6px', fontSize: 12,
    border: '0.5px solid #ddd', borderRadius: 8, background: 'white',
  };

  return (
    <div style={{
      background: 'white', borderBottom: '0.5px solid #e0e0e0',
      padding: '8px 24px', display: 'flex', alignItems: 'center',
      gap: 8, flexWrap: 'wrap',
    }}>
      <span style={{ fontSize: 11, color: '#888', fontWeight: 500, marginRight: 4 }}>Currency converter</span>

      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        onFocus={(e) => { if (e.target.value === '0') setAmount(''); }}
        style={{ width: 90, height: 32, padding: '0 8px', fontSize: 12, border: '0.5px solid #ddd', borderRadius: 8 }}
      />

      <select value={from} onChange={(e) => setFrom(e.target.value)} style={selectStyle}>
        {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
      </select>

      <span style={{ fontSize: 12, color: '#aaa' }}>→</span>

      <select value={to} onChange={(e) => setTo(e.target.value)} style={selectStyle}>
        {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
      </select>

      <button
        onClick={convert}
        style={{
          height: 32, padding: '0 12px', fontSize: 12, border: 'none',
          borderRadius: 8, background: '#7F77DD', color: 'white', cursor: 'pointer',
        }}
      >Convert</button>

      {result !== null && (
        <span style={{
          fontSize: 13, fontWeight: 500, color: '#3B6D11',
          background: '#EAF3DE', padding: '2px 10px', borderRadius: 20,
        }}>
          {amount} {from} = <strong>{result.toLocaleString()} {to}</strong>
        </span>
      )}

      <span style={{ fontSize: 10, color: '#ccc', marginLeft: 'auto' }}>Indicative rates</span>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useProducts({ search, category, status });
  const createProduct = useCreateProduct();
  const qc = useQueryClient();

  // ProductTable uses a custom event to trigger refetch (avoids prop drilling)
  useEffect(() => {
    const handler = () => qc.invalidateQueries({ queryKey: ['products'] });
    window.addEventListener('stockr:refetch', handler);
    return () => window.removeEventListener('stockr:refetch', handler);
  }, [qc]);

  const handleCreate = useCallback(async (dto: CreateProductDTO) => {
    setCreateError(null);
    try {
      await createProduct.mutateAsync(dto);
      setShowModal(false);
    } catch (e: any) {
      setCreateError(e?.response?.data?.error ?? 'Failed to create product');
    }
  }, [createProduct]);

  return (
    <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: 'system-ui, sans-serif' }}>
      {/* Top bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 24px', borderBottom: '0.5px solid #e0e0e0', background: 'white',
      }}>
        <div style={{ fontSize: 20, fontWeight: 500 }}>stock<span style={{ color: '#7F77DD' }}>r</span></div>
        <div style={{ fontSize: 13, color: '#aaa' }}>inventory manager</div>
      </div>

      {/* Currency converter */}
      <CurrencyConverter />

      <div style={{ padding: 24 }}>
        {data && <MetricCards products={data.data} total={data.meta.total} />}

        {/* Toolbar */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center' }}>
          <input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, height: 34, padding: '0 10px', fontSize: 13, border: '0.5px solid #ddd', borderRadius: 8 }}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            style={{ height: 34, padding: '0 8px', fontSize: 13, border: '0.5px solid #ddd', borderRadius: 8 }}>
            <option value="">All categories</option>
            {['Electronics', 'Clothing', 'Food', 'Tools'].map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}
            style={{ height: 34, padding: '0 8px', fontSize: 13, border: '0.5px solid #ddd', borderRadius: 8 }}>
            <option value="">All statuses</option>
            <option value="in-stock">In stock</option>
            <option value="low-stock">Low stock</option>
            <option value="out-of-stock">Out of stock</option>
          </select>
          <button onClick={() => { setCreateError(null); setShowModal(true); }}
            style={{ height: 34, padding: '0 16px', fontSize: 13, background: '#7F77DD', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
            + Add product
          </button>
        </div>

        {/* Table */}
        <div style={{ background: 'white', border: '0.5px solid #e0e0e0', borderRadius: 10, overflowX: 'auto' }}>
          {isLoading && <div style={{ padding: 32, textAlign: 'center', color: '#aaa' }}>Loading...</div>}
          {isError && <div style={{ padding: 32, textAlign: 'center', color: '#dc2626' }}>Failed to load products.</div>}
          {data && <ProductTable products={data.data} />}
        </div>
      </div>

      {showModal && (
        <ProductModal
          onClose={() => setShowModal(false)}
          onSubmit={handleCreate}
          loading={createProduct.isPending}
          error={createError}
        />
      )}
    </div>
  );
}
