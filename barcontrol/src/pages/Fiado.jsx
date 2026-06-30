import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Modal from '../components/Modal'
import Btn from '../components/Btn'
import KpiCard from '../components/KpiCard'
import { toast } from '../components/Toast'

function fmt(v) { return 'R$ ' + Number(v).toFixed(2).replace('.', ',') }
function todayISO() { return new Date().toISOString().slice(0, 10) }

const empty = { cliente: '', itens: '', valor: '', status: 'pendente' }

export default function Fiado({ fiados }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)

  const pendente = fiados.filter(f => f.status === 'pendente').reduce((s, f) => s + Number(f.valor), 0)
  const pago = fiados.filter(f => f.status === 'pago').reduce((s, f) => s + Number(f.valor), 0)
  const qtdPend = fiados.filter(f => f.status === 'pendente').length

  const filtered = fiados.filter(f => {
    const m = f.cliente?.toLowerCase().includes(search.toLowerCase())
    const s = !statusFilter || f.status === statusFilter
    return m && s
  }).slice().reverse()

  function openAdd() { setForm(empty); setEditId(null); setModal(true) }
  function openEdit(f) { setForm({ cliente: f.cliente, itens: f.itens, valor: f.valor, status: f.status }); setEditId(f.id); setModal(true) }

  async function salvar() {
    if (!form.cliente.trim()) return toast('Informe o nome do cliente', 'err')
    if (!form.itens.trim()) return toast('Informe os itens consumidos', 'err')
    if (!form.valor || Number(form.valor) <= 0) return toast('Informe o valor', 'err')
    setLoading(true)
    const data = { cliente: form.cliente.trim(), itens: form.itens.trim(), valor: Number(form.valor), status: form.status, data: todayISO() }
    const { error } = editId
      ? await supabase.from('fiados').update(data).eq('id', editId)
      : await supabase.from('fiados').insert(data)
    setLoading(false)
    if (error) return toast('Erro ao salvar: ' + error.message, 'err')
    toast(editId ? 'Fiado atualizado!' : 'Fiado registrado!')
    setModal(false)
  }

  async function marcarPago(id) {
    const { error } = await supabase.from('fiados').update({ status: 'pago' }).eq('id', id)
    if (error) return toast('Erro ao atualizar', 'err')
    toast('Marcado como pago!')
  }

  async function excluir(id) {
    if (!confirm('Excluir este fiado?')) return
    const { error } = await supabase.from('fiados').delete().eq('id', id)
    if (error) return toast('Erro ao excluir', 'err')
    toast('Fiado excluído!')
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '.75rem' }}>
        <h1 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Controle de <span style={{ color: 'var(--amber)' }}>Fiado</span></h1>
        <Btn variant="primary" icon="ti-plus" onClick={openAdd}>Novo fiado</Btn>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.75rem', marginBottom: '1rem' }}>
        <KpiCard label="Total pendente" value={fmt(pendente)} icon="ti-clock" color="red" />
        <KpiCard label="Total recebido" value={fmt(pago)} icon="ti-check" color="green" />
        <KpiCard label="Clientes devedores" value={qtdPend} icon="ti-users" color="amber" />
      </div>

      <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '1rem', marginBottom: '1rem', display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
          <i className="ti ti-search" aria-hidden="true" style={{ position: 'absolute', left: '.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar cliente..." style={{ paddingLeft: '2.25rem' }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 'auto', minWidth: 130 }}>
          <option value="">Todos status</option>
          <option value="pendente">Pendente</option>
          <option value="pago">Pago</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty"><i className="ti ti-user-off" aria-hidden="true" />Nenhum fiado registrado</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Cliente</th><th>Itens</th><th>Valor</th><th>Data</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
              {filtered.map(f => (
                <tr key={f.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>{f.cliente}</td>
                  <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text2)' }} title={f.itens}>{f.itens}</td>
                  <td style={{ color: 'var(--amber)', fontWeight: 700 }}>{fmt(f.valor)}</td>
                  <td style={{ color: 'var(--text3)' }}>{f.data ? new Date(f.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}</td>
                  <td><span className={`badge ${f.status === 'pago' ? 'badge-green' : 'badge-red'}`}>{f.status === 'pago' ? 'Pago' : 'Pendente'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {f.status === 'pendente' && <Btn size="sm" variant="success" icon="ti-check" onClick={() => marcarPago(f.id)} title="Marcar como pago" />}
                      <Btn size="sm" variant="ghost" icon="ti-edit" onClick={() => openEdit(f)} title="Editar" />
                      <Btn size="sm" variant="danger" icon="ti-trash" onClick={() => excluir(f.id)} title="Excluir" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar fiado' : 'Novo fiado'} icon="ti-id-badge-2"
        footer={<><Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn><Btn variant="primary" icon="ti-check" onClick={salvar} disabled={loading}>{loading ? 'Salvando...' : 'Salvar'}</Btn></>}>
        <div style={{ display: 'grid', gap: '.75rem' }}>
          <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Nome do cliente *</label>
            <input value={form.cliente} onChange={set('cliente')} placeholder="Ex: João Silva" /></div>
          <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Itens consumidos *</label>
            <textarea value={form.itens} onChange={set('itens')} rows={2} placeholder="Ex: 3 cervejas, 1 porção de batata frita..." /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
            <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Valor (R$) *</label>
              <input type="number" value={form.valor} onChange={set('valor')} placeholder="0.00" min="0" step="0.01" /></div>
            <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Status</label>
              <select value={form.status} onChange={set('status')}><option value="pendente">Pendente</option><option value="pago">Pago</option></select></div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
