import type { IProduct } from '../types/product';

interface Props {
  products: IProduct[];
  total: number;
}

export default function MetricCards({ products, total }: Props) {
  const inStock = products.filter((p) => p.status === 'in-stock').length;
  const lowStock = products.filter((p) => p.status === 'low-stock').length;
  const value = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
      {[
        { label: 'Total products', value: total, color: '#378ADD' },
        { label: 'In stock', value: inStock, color: '#1D9E75' },
        { label: 'Low stock', value: lowStock, color: '#BA7517' },
        {
          label: 'Inventory value',
          value: `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          color: '#534AB7',
        },
      ].map((m) => (
        <div
          key={m.label}
          style={{
            background: 'var(--color-background-secondary, #f5f5f5)',
            borderRadius: 8,
            padding: '12px 14px',
          }}
        >
          <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
            {m.label}
          </div>
          <div style={{ fontSize: 22, fontWeight: 500, color: m.color }}>{m.value}</div>
        </div>
      ))}
    </div>
  );
}
