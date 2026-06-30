import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Modal from '../components/Modal'
import Btn from '../components/Btn'
import KpiCard from '../components/KpiCard'
import { toast } from '../components/Toast'

function fmt(v) { return 'R$ ' + Number(v).toFixed(2).replace('.', ',') }
function todayISO() { return new Date().toISOString().slice(0, 10) }

export default function Vendas({ vendas, produtos }) {
  const [search, setSearch] = useState('')
  const [dataFilter, setDataFilter] = useState('')
  const [modal, setModal] = useState(false)
  const [prodId, setProdId] = useState('')
  const [qtd, setQtd] = useState('')
  const [preco, setPreco] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const hoje = todayISO()
  const mes = hoje.slice(0, 7)
  const vendasHoje = vendas.filter(v => v.data === hoje).reduce((s, v) => s + Number(v.total), 0)
  const vendasMes = vendas.filter(v => v.data?.startsWith(mes)).reduce((s, v) => s + Number(v.total), 0)

  const filtered = vendas.filter(v => {
    const m = v.produto_nome?.toLowerCase().includes(search.toLowerCase())
    const d = !dataFilter || v.data === dataFilter
    return m && d
  }).slice().reverse()

  const prodSelecionado = produtos.find(p => p.id === prodId)
  const total = (Number(qtd) || 0) * (Number(preco) || 0)

  function handleProdChange(e) {
    const pid = e.target.value
    setProdId(pid)
    const p = produtos.find(x => x.id === pid)
    if (p && p.preco) setPreco(p.preco)
    setErro('')
  }

  function openModal() { setProdId(''); setQtd(''); setPreco(''); setErro(''); setModal(true) }

  async function salvar() {
    setErro('')
    if (!prodId) return setErro('Selecione um produto')
    const q = Number(qtd)
    if (!q || q <= 0) return setErro('Informe a quantidade')
    if (!preco || Number(preco) <= 0) return setErro('Informe o preço')
    const prod = produtos.find(x => x.id === prodId)
    if (!prod) return setErro('Produto não encontrado')
    if (q > prod.quantidade) return setErro(`Estoque insuficiente! Disponível: ${prod.quantidade} un`)
    setLoading(true)
    const novaQtd = prod.quantidade - q
    const { error: eVenda } = await supabase.from('vendas').insert({
      produto_id: prod.id, produto_nome: prod.nome,
      quantidade: q, preco: Number(preco), total: q * Number(preco), data: todayISO()
    })
    if (eVenda) { setLoading(false); return setErro('Erro ao registrar venda') }
    const { error: eEstoque } = await supabase.from('produtos').update({ quantidade: novaQtd }).eq('id', prod.id)
    if (eEstoque) { setLoading(false); return setErro('Erro ao atualizar estoque') }
    setLoading(false)
    toast('Venda registrada!')
    setModal(false)
  }

  async function excluir(id) {
    if (!confirm('Excluir esta venda? O estoque NÃO será restaurado.')) return
    const { error } = await supabase.from('vendas').delete().eq('id', id)
    if (error) return toast('Erro ao excluir', 'err')
    toast('Venda excluída!')
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '.75rem' }}>
        <h1 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Controle de <span style={{ color: 'var(--amber)' }}>Vendas</span></h1>
        <Btn variant="primary" icon="ti-plus" onClick={openModal}>Nova venda</Btn>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.75rem', marginBottom: '1rem' }}>
        <KpiCard label="Hoje" value={fmt(vendasHoje)} icon="ti-sun" color="amber" />
        <KpiCard label="Este mês" value={fmt(vendasMes)} icon="ti-calendar" color="green" />
        <KpiCard label="Total de vendas" value={vendas.length} icon="ti-receipt" color="blue" />
      </div>

      <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '1rem', marginBottom: '1rem', display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
          <i className="ti ti-search" aria-hidden="true" style={{ position: 'absolute', left: '.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar venda..." style={{ paddingLeft: '2.25rem' }} />
        </div>
        <input type="date" value={dataFilter} onChange={e => setDataFilter(e.target.value)} style={{ width: 'auto' }} />
      </div>

      {filtered.length === 0 ? (
        <div className="empty"><i className="ti ti-receipt-off" aria-hidden="true" />Nenhuma venda registrada</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Produto</th><th>Qtd</th><th>Preço unit.</th><th>Total</th><th>Data</th><th>Ações</th></tr></thead>
            <tbody>
              {filtered.map(v => (
                <tr key={v.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>{v.produto_nome}</td>
                  <td>{v.quantidade} un</td>
                  <td>{fmt(v.preco)}</td>
                  <td style={{ color: 'var(--amber)', fontWeight: 700 }}>{fmt(v.total)}</td>
                  <td style={{ color: 'var(--text3)' }}>{v.data ? new Date(v.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}</td>
                  <td><Btn size="sm" variant="danger" icon="ti-trash" onClick={() => excluir(v.id)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Registrar venda" icon="ti-cash-register"
        footer={<><Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn><Btn variant="primary" icon="ti-check" onClick={salvar} disabled={loading}>{loading ? 'Registrando...' : 'Registrar'}</Btn></>}>
        {erro && <div className="alert alert-red">{erro}</div>}
        <div style={{ display: 'grid', gap: '.75rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Produto *</label>
            <select value={prodId} onChange={handleProdChange}>
              <option value="">Selecione um produto...</option>
              {produtos.filter(p => p.quantidade > 0).map(p => (
                <option key={p.id} value={p.id}>{p.nome} ({p.quantidade} em estoque)</option>
              ))}
            </select>
          </div>
          {prodSelecionado && (
            <div style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '.65rem 1rem', fontSize: '.82rem', color: 'var(--text2)' }}>
              Estoque disponível: <strong style={{ color: 'var(--amber)' }}>{prodSelecionado.quantidade} un</strong>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Quantidade *</label>
              <input type="number" value={qtd} onChange={e => setQtd(e.target.value)} placeholder="1" min="1" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Preço unitário (R$) *</label>
              <input type="number" value={preco} onChange={e => setPreco(e.target.value)} placeholder="0.00" min="0" step="0.01" />
            </div>
          </div>
          {total > 0 && (
            <div style={{ background: 'var(--bg3)', border: '1px solid var(--border-amber, #92400e)', borderRadius: 'var(--radius)', padding: '.65rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '.85rem', color: 'var(--text2)' }}>Total da venda:</span>
              <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--amber)' }}>{fmt(total)}</span>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
