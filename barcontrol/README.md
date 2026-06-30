# BarControl 🍺

Sistema de gerenciamento para bar — estoque, vendas e fiado em tempo real.

---

## 🚀 Como colocar no ar (passo a passo)

### ETAPA 1 — Criar o banco de dados no Supabase (gratuito)

1. Acesse **https://supabase.com** e crie uma conta gratuita
2. Clique em **"New project"** e escolha um nome (ex: `barcontrol`)
3. Defina uma senha e clique em **"Create new project"** (aguarde ~2 min)
4. No menu lateral, clique em **"SQL Editor"**
5. Clique em **"New query"**, cole todo o conteúdo do arquivo `supabase_schema.sql` e clique em **"Run"**
6. Vá em **"Project Settings" → "API"** e copie:
   - **Project URL** (ex: `https://abc123.supabase.co`)
   - **anon / public key** (a chave longa que começa com `eyJ...`)

---

### ETAPA 2 — Configurar o projeto

1. Renomeie o arquivo `.env.example` para `.env`
2. Abra o arquivo `.env` e preencha com suas credenciais:

```
VITE_SUPABASE_URL=https://SEU_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anon_aqui
```

---

### ETAPA 3 — Testar localmente (opcional)

Se quiser testar no seu computador antes de publicar:

```bash
npm install
npm run dev
```

Acesse http://localhost:5173

---

### ETAPA 4 — Publicar no Vercel (gratuito, acesso de qualquer lugar)

**Opção A — Via GitHub (recomendado):**

1. Crie uma conta no **https://github.com** (gratuito)
2. Crie um repositório novo e faça upload de todos os arquivos desta pasta
3. Acesse **https://vercel.com** e crie uma conta (pode entrar com o GitHub)
4. Clique em **"Add New Project"** → importe o repositório do GitHub
5. Em **"Environment Variables"**, adicione as duas variáveis do seu `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Clique em **"Deploy"** — em ~1 minuto o sistema estará online!

**Opção B — Via Vercel CLI:**

```bash
npm install -g vercel
vercel
# Siga as instruções no terminal
# Adicione as variáveis de ambiente quando solicitado
```

---

## ✅ Funcionalidades

- **Painel** — KPIs em tempo real, gráfico de vendas 7 dias, estoque baixo
- **Estoque** — Adicionar, editar, remover produtos; busca e filtro por categoria
- **Vendas** — Registrar vendas com desconto automático do estoque; histórico
- **Fiado** — Controle de clientes; marcar como pago; soma de pendências
- **Tempo real** — Mudanças no celular aparecem no PC instantaneamente (Supabase Realtime)
- **Mobile-first** — Funciona perfeitamente no celular

## 🛠 Tecnologias

- React 18 + Vite
- Supabase (banco PostgreSQL + Realtime)
- Recharts (gráficos)
- Vercel (hospedagem)
