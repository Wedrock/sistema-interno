# Frontend — Sistema Interno

React 19 + TypeScript + Vite, com React Router (rotas) e TanStack Query (dados da API).

## Rodando

```bash
cp .env.example .env   # ajuste VITE_API_URL se a API não estiver em localhost:3333
npm install
npm run dev            # http://localhost:5173
```

## Estrutura

```
src/
  app/            # montagem da aplicação: providers, rotas, queryClient, preferências (tema/menu)
  components/
    layout/       # AppLayout, Sidebar, Topo, MenuUsuario, CabecalhoPagina, navegacao.ts (itens do menu)
    ui/           # peças reutilizáveis: Modal, Tabela, Paginacao, Filtros, Tag, Avatar, Icone, Confirmar, Toast
  features/       # uma pasta por tela/domínio
    <dominio>/
      api.ts            # hooks de leitura (useQuery) e funções de escrita da API
      <Dominio>Page.tsx # a tela
      <Dominio>Form.tsx # modal de criar/editar
  hooks/          # hooks genéricos: useFiltros, useFormulario, useMutacao, useDebounce, useDadosBase…
  lib/            # funções puras: cliente HTTP, formatação, datas, CSV, cores, status
  types/api.ts    # tipos das respostas da API
  styles/         # CSS global (variáveis de tema e componentes)
```

## Convenções

- **Leituras** usam `useQuery` com chaves começando pelo domínio (`['compras', ...]`).
- **Escritas** usam `useMutacao(fn, { invalidar, sucesso, aoConcluir })`: mostra o toast,
  recarrega as chaves indicadas e fecha o modal. Erros viram toast automaticamente.
- **Confirmações** (excluir, devolver): `const confirmar = useConfirmar()`.
- Imports absolutos com `@/` (ex.: `import { api } from '@/lib/api'`).
