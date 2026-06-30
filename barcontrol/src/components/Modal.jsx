export default function Modal({ open, onClose, title, icon, children, footer }) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" role="dialog" aria-modal="true">
        <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          {icon && <i className={`ti ${icon}`} style={{ color: 'var(--amber)' }} aria-hidden="true" />}
          {title}
        </div>
        {children}
        {footer && (
          <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
