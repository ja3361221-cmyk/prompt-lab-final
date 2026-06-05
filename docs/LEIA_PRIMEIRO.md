# Jonatan Creative Prompt Lab PRO

Esta é uma plataforma premium de prompts com:

- site de agência/direção visual
- login com Supabase
- acesso somente para usuários aprovados
- banco de dados real
- painel admin para aprovar/bloquear usuários
- biblioteca com prompts premium
- filtros por categoria, estilo, nível e busca
- prompt completo, prompt curto, negative, variações e correções
- seed com 1200 prompts iniciais

## 1. Rodar local

Instale Node.js LTS.

Na pasta do projeto:

```bash
npm install
npm run dev
```

## 2. Configurar Supabase

1. Crie um projeto no Supabase.
2. Vá em SQL Editor.
3. Cole o arquivo `supabase/schema.sql`.
4. Clique em Run.

## 3. Criar arquivo .env

Copie `.env.example` e renomeie para `.env`.

Preencha:

```env
VITE_SUPABASE_URL=sua_url
VITE_SUPABASE_ANON_KEY=sua_anon_public_key
```

## 4. Criar o primeiro admin

1. Rode o app.
2. Clique em "Solicitar acesso".
3. Cadastre seu e-mail.
4. No Supabase SQL Editor, rode:

```sql
update public.profiles
set role = 'admin', access_status = 'approved'
where email = 'SEU_EMAIL_AQUI';
```

Depois faça login novamente.

## 5. Importar os prompts no banco

O projeto já tem seed em:

`seed/prompts_seed_1200.csv`

No Supabase:
1. Abra Table Editor.
2. Clique na tabela `prompts`.
3. Clique em Import data from CSV.
4. Envie `seed/prompts_seed_1200.csv`.

Se não importar, o site ainda usa os prompts locais como demo.

## 6. Publicar online

Recomendado: Vercel.

1. Envie o projeto para GitHub.
2. Conecte na Vercel.
3. Configure variáveis:
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
4. Deploy.

## Segurança

O usuário público não acessa os prompts.
Quem cadastra fica como `pending`.
Só admin aprova.
Prompts no banco só aparecem para `approved`.
