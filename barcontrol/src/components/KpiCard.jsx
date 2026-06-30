const colors = {
  amber: 'var(--amber)',
  green: 'var(--green)',
  red: 'var(--red)',
  blue: 'var(--blue)',
}

export default function KpiCard({ label, value, sub, icon, color = 'amber' }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem',
      position: 'relative', overflow: 'hidden',
      borderTop: `3px solid ${colors[color]}`,
    }}>
      <div style={{ fontSize: '.7rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: '.5rem' }}>{label}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text)' }}>{value}</div>
      {sub && <div style={{ fontSize: '.75rem', color: 'var(--text2)', marginTop: '.25rem' }}>{sub}</div>}
      {icon && <i className={`ti ${icon}`} aria-hidden="true" style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.8rem', opacity: .12 }} />}
    </div>
  )
}
