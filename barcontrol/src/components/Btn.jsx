const styles = {
  base: {
    display: 'inline-flex', alignItems: 'center', gap: '.4rem',
    padding: '.55rem 1.1rem', borderRadius: 'var(--radius)',
    border: 'none', cursor: 'pointer', fontSize: '.85rem',
    fontWeight: 600, transition: '.2s', fontFamily: 'inherit',
  },
  sm: { padding: '.35rem .75rem', fontSize: '.78rem' },
  primary: { background: 'var(--amber)', color: '#000' },
  ghost: { background: 'transparent', color: 'var(--text2)', border: '1px solid var(--border2)' },
  danger: { background: 'var(--red-bg)', color: '#f87171', border: '1px solid #7f1d1d' },
  success: { background: 'var(--green-bg)', color: '#4ade80', border: '1px solid #14532d' },
}

export default function Btn({ variant = 'ghost', size, icon, children, onClick, disabled, title }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        ...styles.base,
        ...(size === 'sm' ? styles.sm : {}),
        ...styles[variant],
        opacity: disabled ? .5 : 1,
      }}
    >
      {icon && <i className={`ti ${icon}`} aria-hidden="true" style={{ fontSize: size === 'sm' ? '1rem' : '1.05rem' }} />}
      {children}
    </button>
  )
}
