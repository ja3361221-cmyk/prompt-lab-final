# Segurança da plataforma

## O que protege o acesso

- Supabase Auth para login real
- Tabela profiles com `access_status`
- Usuários começam como `pending`
- Apenas admin aprova
- RLS bloqueia leitura dos prompts para não aprovados
- Admin controla usuários no painel

## Nunca coloque no front-end

- service_role key
- senha de banco
- chave privada
- dados sensíveis

## Pode colocar no front-end

- anon public key do Supabase

A segurança real está nas políticas RLS, não em esconder a anon key.

## Checklist antes de apresentar

[ ] Supabase configurado
[ ] schema.sql executado
[ ] primeiro admin aprovado
[ ] CSV importado
[ ] login testado
[ ] usuário pendente testado
[ ] usuário aprovado testado
[ ] site publicado com HTTPS
[ ] contas com 2FA
