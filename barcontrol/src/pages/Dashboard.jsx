import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import KpiCard from '../components/KpiCard'

function fmt(v) { return 'R$ ' + Number(v).toFixed(2).replace('.', ',') }
function fmtDate(iso) { if (!iso) return ''; return new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') }
function todayISO() { return new Date().toISOString().slice(0, 10) }

export default function Dashboard({ produtos, vendas, fiados }) {
  const hoje = todayISO()
  const mes = hoje.slice(0, 7)

  const vendasHoje = vendas.filter(v => v.data === hoje).reduce((s, v) => s + Number(v.total), 0)
  const vendasMes = vendas.filter(v => v.data?.startsWith(mes)).reduce((s, v) => s + Number(v.total), 0)
  const fiadoPend = fiados.filter(f => f.status === 'pendente').reduce((s, f) => s + Number(f.valor), 0)
  const qtdPendentes = fiados.filter(f => f.status === 'pendente').length
  const prodBaixo = produtos.filter(p => p.quantidade <= 4).length

  const chartData = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const iso = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3)
      const total = vendas.filter(v => v.data === iso).reduce((s, v) => s + Number(v.total), 0)
      days.push({ label, total })
    }
    return days
  }, [vendas])

  const recent = useMemo(() => [
    ...vendas.map(v => ({ ts: v.data, tipo: 'venda', texto: `Venda: ${v.produto_nome}`, valor: v.total, id: v.id })),
    ...fiados.map(f => ({ ts: f.data, tipo: 'fiado', texto: `Fiado: ${f.cliente}`, valor: f.valor, id: f.id })),
  ].sort((a, b) => b.ts?.localeCompare(a.ts)).slice(0, 6), [vendas, fiados])

  const lowStock = produtos.filter(p => p.quantidade <= 4)

  const dateStr = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '.5rem' }}>
        <h1 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Painel <span style={{ color: 'var(--amber)' }}>Principal</span></h1>
        <span style={{ fontSize: '.75rem', color: 'var(--text3)' }}>{dateStr}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '.75rem', marginBottom: '1.25rem' }}>
        <KpiCard label="Vendas hoje" value={fmt(vendasHoje)} sub={`${vendas.filter(v => v.data === hoje).length} transações`} icon="ti-sun" color="amber" />
        <KpiCard label="Vendas do mês" value={fmt(vendasMes)} sub={`${vendas.filter(v => v.data?.startsWith(mes)).length} vendas`} icon="ti-calendar-month" color="green" />
        <KpiCard label="Produtos em estoque" value={produtos.length} sub={`${prodBaixo} com estoque baixo`} icon="ti-package" color="blue" />
        <KpiCard label="Fiado pendente" value={fmt(fiadoPend)} sub={`${qtdPendentes} clientes`} icon="ti-id-badge-2" color="red" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem', marginBottom: '1rem' }}>
        {/* Gráfico */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
          <div style={{ fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.75rem' }}>Vendas — últimos 7 dias</div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: 8, color: 'var(--text)', fontSize: '.8rem' }}
                formatter={v => [fmt(v), 'Vendas']}
              />
              <Bar dataKey="total" fill="var(--amber)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recentes */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
          <div style={{ fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.75rem' }}>Últimas movimentações</div>
          {recent.length ? recent.map(e => (
            <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '.65rem', padding: '.5rem 0', borderTop: '1px solid var(--border)' }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: e.tipo === 'venda' ? 'var(--green-bg)' : 'var(--red-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <i className={`ti ${e.tipo === 'venda' ? 'ti-cash-register' : 'ti-id-badge-2'}`} style={{ color: e.tipo === 'venda' ? '#4ade80' : '#f87171', fontSize: '.9rem' }} aria-hidden="true" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '.8rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.texto}</div>
                <div style={{ fontSize: '.7rem', color: 'var(--text3)' }}>{fmtDate(e.ts)}</div>
              </div>
              <div style={{ fontSize: '.8rem', fontWeight: 700, color: 'var(--amber)', flexShrink: 0 }}>{fmt(e.valor)}</div>
            </div>
          )) : <div style={{ color: 'var(--text3)', fontSize: '.85rem', textAlign: 'center', padding: '1rem' }}>Nenhuma movimentação ainda</div>}
        </div>
      </div>

      {/* Estoque baixo */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
        <div style={{ fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.75rem' }}>Estoque baixo (menos de 5 unidades)</div>
        {lowStock.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem' }}>
            {lowStock.map(p => (
              <div key={p.id} style={{ background: 'var(--red-bg)', border: '1px solid #7f1d1d', borderRadius: 8, padding: '.35rem .75rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <span className={`cat-tag cat-${p.categoria}`}>{p.categoria}</span>
                <span style={{ fontSize: '.82rem', color: 'var(--text)' }}>{p.nome}</span>
                <span className="badge badge-red">{p.quantidade} un</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--text3)', fontSize: '.85rem' }}>Nenhum produto com estoque baixo ✓</div>
        )}
      </div>
    </div>
  )
}
