import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import { useToast, ToastContainer } from './components/Toast'
import Dashboard from './pages/Dashboard'
import Estoque from './pages/Estoque'
import Vendas from './pages/Vendas'
import Fiado from './pages/Fiado'

const TABS = [
  { id: 'dash', label: 'Painel', icon: 'ti-dashboard' },
  { id: 'estoque', label: 'Estoque', icon: 'ti-package' },
  { id: 'vendas', label: 'Vendas', icon: 'ti-cash-register' },
  { id: 'fiado', label: 'Fiado', icon: 'ti-id-badge-2' },
]

export default function App() {
  const [tab, setTab] = useState('dash')
  const [produtos, setProdutos] = useState([])
  const [vendas, setVendas] = useState([])
  const [fiados, setFiados] = useState([])
  const [loading, setLoading] = useState(true)
  const { toasts } = useToast()

  async function fetchAll() {
    const [p, v, f] = await Promise.all([
      supabase.from('produtos').select('*').order('created_at', { ascending: false }),
      supabase.from('vendas').select('*').order('created_at', { ascending: false }),
      supabase.from('fiados').select('*').order('created_at', { ascending: false }),
    ])
    setProdutos(p.data || [])
    setVendas(v.data || [])
    setFiados(f.data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchAll()

    // Realtime subscriptions
    const channel = supabase.channel('barcontrol-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'produtos' }, () => {
        supabase.from('produtos').select('*').order('created_at', { ascending: false }).then(r => setProdutos(r.data || []))
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vendas' }, () => {
        supabase.from('vendas').select('*').order('created_at', { ascending: false }).then(r => setVendas(r.data || []))
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fiados' }, () => {
        supabase.from('fiados').select('*').order('created_at', { ascending: false }).then(r => setFiados(r.data || []))
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '1rem' }}>
      <i className="ti ti-beer" style={{ fontSize: '3rem', color: 'var(--amber)', animation: 'spin 1s linear infinite' }} aria-hidden="true" />
      <span style={{ color: 'var(--text2)', fontSize: '.9rem' }}>Carregando...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* TOPBAR */}
      <header style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '0 1rem', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontWeight: 700, fontSize: '1.1rem', color: 'var(--amber)' }}>
          <i className="ti ti-beer" aria-hidden="true" style={{ fontSize: '1.4rem' }} />
          BarControl
        </div>
        <nav style={{ display: 'flex', gap: 2, background: 'var(--bg3)', padding: 3, borderRadius: 'var(--radius)', overflowX: 'auto' }} aria-label="Navegação principal">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, border: 'none', background: tab === t.id ? 'var(--amber)' : 'transparent', color: tab === t.id ? '#000' : 'var(--text2)', cursor: 'pointer', fontSize: '.8rem', fontWeight: tab === t.id ? 600 : 400, whiteSpace: 'nowrap', transition: '.2s', fontFamily: 'inherit' }}>
              <i className={`ti ${t.icon}`} aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* MAIN */}
      <main style={{ flex: 1, padding: '1.25rem', maxWidth: 1200, margin: '0 auto', width: '100%', paddingBottom: '5rem' }}>
        {tab === 'dash' && <Dashboard produtos={produtos} vendas={vendas} fiados={fiados} />}
        {tab === 'estoque' && <Estoque produtos={produtos} />}
        {tab === 'vendas' && <Vendas vendas={vendas} produtos={produtos} />}
        {tab === 'fiado' && <Fiado fiados={fiados} />}
      </main>

      {/* MOBILE BOTTOM NAV */}
      <nav style={{ display: 'none', position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--bg2)', borderTop: '1px solid var(--border)', padding: '.5rem', zIndex: 100, justifyContent: 'space-around' }}
        className="mobile-nav" aria-label="Navegação mobile">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '.4rem .8rem', borderRadius: 'var(--radius)', border: 'none', background: 'transparent', color: tab === t.id ? 'var(--amber)' : 'var(--text3)', cursor: 'pointer', fontSize: '.65rem', fontFamily: 'inherit' }}>
            <i className={`ti ${t.icon}`} style={{ fontSize: '1.3rem' }} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </nav>

      <style>{`.mobile-nav { display: none !important; } @media(max-width:700px){ .mobile-nav { display: flex !important; } header nav { display: none !important; } main { padding: .75rem; padding-bottom: 5rem; } }`}</style>

      <ToastContainer toasts={toasts} />
    </div>
  )
}
