-- =============================================
-- BARCONTROL - Schema do Banco de Dados
-- Execute este SQL no Supabase SQL Editor
-- =============================================

-- TABELA DE PRODUTOS (ESTOQUE)
create table if not exists produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text not null check (categoria in ('bebida', 'comida', 'geral')),
  quantidade integer not null default 0,
  preco numeric(10,2) default 0,
  data date not null default current_date,
  created_at timestamptz default now()
);

-- TABELA DE VENDAS
create table if not exists vendas (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid references produtos(id) on delete set null,
  produto_nome text not null,
  quantidade integer not null,
  preco numeric(10,2) not null,
  total numeric(10,2) not null,
  data date not null default current_date,
  created_at timestamptz default now()
);

-- TABELA DE FIADOS
create table if not exists fiados (
  id uuid primary key default gen_random_uuid(),
  cliente text not null,
  itens text not null,
  valor numeric(10,2) not null,
  status text not null default 'pendente' check (status in ('pendente', 'pago')),
  data date not null default current_date,
  created_at timestamptz default now()
);

-- HABILITAR REALTIME NAS TABELAS
alter publication supabase_realtime add table produtos;
alter publication supabase_realtime add table vendas;
alter publication supabase_realtime add table fiados;

-- POLITICAS DE ACESSO (sem autenticação - acesso público)
alter table produtos enable row level security;
alter table vendas enable row level security;
alter table fiados enable row level security;

create policy "Acesso total produtos" on produtos for all using (true) with check (true);
create policy "Acesso total vendas" on vendas for all using (true) with check (true);
create policy "Acesso total fiados" on fiados for all using (true) with check (true);
