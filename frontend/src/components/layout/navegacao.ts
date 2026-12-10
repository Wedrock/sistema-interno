// Itens do menu lateral, agrupados por seção. Fonte única para menu, títulos e rotas.

import type { NomeIcone } from '@/components/ui/Icone'

export interface ItemMenu {
  caminho: string
  titulo: string
  icone: NomeIcone
  contador?: 'funcionarios' | 'departamentos'
}

export interface SecaoMenu {
  titulo: string
  soAdmin?: boolean
  itens: ItemMenu[]
}

export const MENU: SecaoMenu[] = [
  { titulo: 'Geral', itens: [{ caminho: '/', titulo: 'Dashboard', icone: 'painel' }] },
  {
    titulo: 'Cadastros',
    itens: [
      { caminho: '/funcionarios', titulo: 'Funcionários', icone: 'pessoas', contador: 'funcionarios' },
      { caminho: '/departamentos', titulo: 'Departamentos', icone: 'predio', contador: 'departamentos' },
    ],
  },
  {
    titulo: 'Operação',
    itens: [
      { caminho: '/atividades', titulo: 'Atividades', icone: 'tarefa' },
      { caminho: '/atestados', titulo: 'Atestados', icone: 'atestado' },
      { caminho: '/compras', titulo: 'Compras', icone: 'carrinho' },
      { caminho: '/perifericos', titulo: 'Periféricos', icone: 'monitor' },
    ],
  },
  {
    titulo: 'Administração',
    soAdmin: true,
    itens: [
      { caminho: '/usuarios', titulo: 'Usuários', icone: 'escudo' },
      { caminho: '/historico', titulo: 'Histórico', icone: 'relogio' },
    ],
  },
]
