# Nexus PS4

Catálogo responsivo para jogos, temas e homebrews de PlayStation 4, com painel administrativo e robô de descoberta de projetos públicos.

## Recursos

- Interface responsiva para computador e celular.
- Catálogo com busca, filtros por categoria, ordenação e páginas de detalhes.
- Painel administrativo protegido por senha.
- Cadastro, edição, publicação e exclusão de itens.
- Links de download e fonte oficial.
- Robô que consulta repositórios públicos do GitHub, remove duplicados e envia achados para uma fila de aprovação.
- Aprovação e publicação em um clique.
- Descoberta automática em segundo plano, com intervalo configurável.
- Histórico das buscas do robô.
- Armazenamento local em JSON e persistência na nuvem com Vercel Blob.
- Configuração pronta para deploy na Vercel, incluindo cron do robô.

## Executando localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

O painel fica em `http://localhost:3000/admin`.

### Acesso de demonstração

- Senha: `admin123`

Para alterar a senha, defina a variável de ambiente `ADMIN_PASSWORD`. Copie `.env.example` para `.env.local` e ajuste os valores.

## Variáveis de ambiente

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_PASSWORD=admin123
ADMIN_SESSION_SECRET=troque-por-um-segredo-longo-e-aleatorio
BLOB_READ_WRITE_TOKEN=
CRON_SECRET=troque-por-um-segredo-longo-e-aleatorio
GITHUB_TOKEN=
```

- `NEXT_PUBLIC_SITE_URL`: URL pública usada nas metas de compartilhamento.
- `ADMIN_PASSWORD`: senha do painel.
- `ADMIN_SESSION_SECRET`: segredo usado para assinar o cookie de sessão.
- `BLOB_READ_WRITE_TOKEN`: token do Vercel Blob usado para salvar o catálogo na nuvem.
- `CRON_SECRET`: segredo que protege a rota de cron na Vercel.
- `GITHUB_TOKEN`: opcional; aumenta o limite de consultas à API do GitHub.

## Como o robô funciona

O worker consulta estas fontes públicas:

- `ps4 homebrew`
- `ps4 theme`
- `ps4 game open source`

Os resultados passam por um filtro de relevância e controle de duplicidade. Quando existe uma release pública, o robô tenta identificar o link de download. Todos os achados entram como **Aguardando revisão** e só aparecem no site depois que o administrador aprova.

Em execução local, a verificação automática roda alguns segundos após o servidor iniciar e depois a cada 15 minutos, respeitando o intervalo configurado no painel. Também é possível executar uma busca manual.

Na Vercel, o worker em segundo plano é desativado e o robô é executado por um Cron Job diário às **03:00 UTC**, protegido por `CRON_SECRET`. O arquivo `vercel.json` já contém essa configuração. O plano Hobby da Vercel permite uma execução diária; no Pro é possível reduzir o intervalo no arquivo `vercel.json`.

## Armazenamento

Fora da Vercel, os dados ficam em `data/store.json`. O arquivo `data/seed.json` contém o catálogo inicial usado para restaurar o projeto.

Na Vercel, o projeto usa **Vercel Blob** no modo privado quando a variável `BLOB_READ_WRITE_TOKEN` existe. Assim, cadastros, aprovações e configurações continuam salvos após cada execução da função serverless.

## Deploy na Vercel

O projeto já contém o arquivo `vercel.json` com:

- Framework Next.js;
- Região `gru1` (São Paulo);
- Limite de 60 segundos para as rotas de descoberta;
- Cron diário do robô.

Passos para publicar:

1. Envie o branch para o GitHub.
2. Na Vercel, clique em **Add New → Project** e importe o repositório.
3. Mantenha a detecção automática de **Next.js**.
4. Vá em **Storage → Create → Blob** e conecte o Blob Store ao projeto. A Vercel adiciona `BLOB_READ_WRITE_TOKEN` automaticamente.
5. Configure as variáveis:
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
   - `CRON_SECRET`
   - `NEXT_PUBLIC_SITE_URL` com o domínio final
   - `GITHUB_TOKEN` (opcional)
6. Clique em **Deploy**.
7. Após o deploy, abra **Settings → Cron Jobs** e confirme que o cron está ativo.

Para gerar segredos fortes:

```bash
openssl rand -hex 32
```

## Build

```bash
npm run build
npm start
```

## Aviso

O Nexus PS4 é um catálogo de links e não hospeda arquivos. O robô foi criado para descobrir projetos públicos e open source. Publique apenas conteúdo legal e ao qual você tem direito.
