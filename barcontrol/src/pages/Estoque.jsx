import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Modal from '../components/Modal'
import Btn from '../components/Btn'
import { toast } from '../components/Toast'

function todayISO() { return new Date().toISOString().slice(0, 10) }

const empty = { nome: '', categoria: 'bebida', quantidade: '', preco: '' }

export default function Estoque({ produtos }) {
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)

  const filtered = produtos.filter(p => {
    const m = p.nome.toLowerCase().includes(search.toLowerCase())
    const c = !catFilter || p.categoria === catFilter
    return m && c
  })

  function openAdd() { setForm(empty); setEditId(null); setModal(true) }
  function openEdit(p) { setForm({ nome: p.nome, categoria: p.categoria, quantidade: p.quantidade, preco: p.preco || '' }); setEditId(p.id); setModal(true) }

  async function salvar() {
    if (!form.nome.trim()) return toast('Informe o nome do produto', 'err')
    if (form.quantidade === '' || Number(form.quantidade) < 0) return toast('Quantidade inválida', 'err')
    setLoading(true)
    const data = { nome: form.nome.trim(), categoria: form.categoria, quantidade: Number(form.quantidade), preco: Number(form.preco) || 0, data: todayISO() }
    const { error } = editId
      ? await supabase.from('produtos').update(data).eq('id', editId)
      : await supabase.from('produtos').insert(data)
    setLoading(false)
    if (error) return toast('Erro ao salvar: ' + error.message, 'err')
    toast(editId ? 'Produto atualizado!' : 'Produto adicionado!')
    setModal(false)
  }

  async function remover(id) {
    if (!confirm('Remover este produto?')) return
    const { error } = await supabase.from('produtos').delete().eq('id', id)
    if (error) return toast('Erro ao remover', 'err')
    toast('Produto removido!')
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '.75rem' }}>
        <h1 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Controle de <span style={{ color: 'var(--amber)' }}>Estoque</span></h1>
        <Btn variant="primary" icon="ti-plus" onClick={openAdd}>Adicionar</Btn>
      </div>

      <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '1rem', marginBottom: '1rem', display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
          <i className="ti ti-search" aria-hidden="true" style={{ position: 'absolute', left: '.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar produto..." style={{ paddingLeft: '2.25rem' }} />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ width: 'auto', minWidth: 140 }}>
          <option value="">Todas categorias</option>
          <option value="bebida">Bebida</option>
          <option value="comida">Comida</option>
          <option value="geral">Geral</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty"><i className="ti ti-package-off" aria-hidden="true" />Nenhum produto encontrado</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Produto</th><th>Categoria</th><th>Qtd</th><th>Preço</th><th>Entrada</th><th>Ações</th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>{p.nome}</td>
                  <td><span className={`cat-tag cat-${p.categoria}`}>{p.categoria}</span></td>
                  <td><span className={`badge ${p.quantidade <= 4 ? 'badge-red' : 'badge-green'}`}>{p.quantidade} un</span></td>
                  <td style={{ color: 'var(--amber)' }}>R$ {Number(p.preco || 0).toFixed(2).replace('.', ',')}</td>
                  <td style={{ color: 'var(--text3)' }}>{p.data ? new Date(p.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Btn size="sm" variant="ghost" icon="ti-edit" onClick={() => openEdit(p)} title="Editar" />
                      <Btn size="sm" variant="danger" icon="ti-trash" onClick={() => remover(p.id)} title="Remover" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar produto' : 'Adicionar produto'} icon="ti-package"
        footer={<><Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn><Btn variant="primary" icon="ti-check" onClick={salvar} disabled={loading}>{loading ? 'Salvando...' : 'Salvar'}</Btn></>}>
        <div style={{ display: 'grid', gap: '.75rem' }}>
          <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Nome *</label>
            <input value={form.nome} onChange={set('nome')} placeholder="Ex: Cerveja Heineken 600ml" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
            <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Categoria</label>
              <select value={form.categoria} onChange={set('categoria')}><option value="bebida">Bebida</option><option value="comida">Comida</option><option value="geral">Geral</option></select></div>
            <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Quantidade *</label>
              <input type="number" value={form.quantidade} onChange={set('quantidade')} placeholder="0" min="0" /></div>
          </div>
          <div><label style={{ display: 'block', fontSize: '.75rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.35rem' }}>Preço unitário (R$)</label>
            <input type="number" value={form.preco} onChange={set('preco')} placeholder="0.00" min="0" step="0.01" /></div>
        </div>
      </Modal>
    </div>
  )
}
