# Findora — MVP independente

Aplicação **não oficial e não afiliada à Albo**, baseada apenas em comportamentos públicos observados em capturas de ecrã fornecidas pelo utilizador. A identidade visual, o código e a arquitetura são próprios.

## Requisitos

Node.js 20.9+ e npm.

## Instalação

```bash
npm install
npm run dev
```

Abrir http://localhost:3000. Para produção local: `npm run build && npm start`.

### Aceder pelo telemóvel na mesma rede Wi-Fi

Iniciar o servidor para aceitar ligações da rede local:

```bash
npm run dev -- --hostname 0.0.0.0
```

No telemóvel ligado à mesma rede Wi-Fi, abrir `http://IP-DO-COMPUTADOR:3000` (substituir pelo endereço IPv4 do computador). A firewall do Windows poderá pedir autorização para permitir a ligação.

## Testes

```bash
npm test
```

## Funcionalidades implementadas

- Onboarding de sete etapas com escolhas múltiplas, perfil local e possibilidade de ignorar a extensão.
- Reinício do cadastro pela biblioteca, preservando links, notas e coleções.
- Biblioteca de links e notas; editor modal; criação, edição e eliminação.
- Pesquisa textual, filtros por categoria, coleções e associação de conteúdos a coleções.
- Validação de username e URL; atalhos Ctrl/⌘+Enter; confirmação antes de eliminar.
- Persistência em `localStorage` no navegador e layout responsivo.

## Dados e privacidade

Os dados são guardados **apenas no navegador** sob a chave `findora-v1`. Não há login, backend, sincronização ou pagamentos. Limpar os dados do site apaga a biblioteca. Não utilizar para dados sensíveis. Para exportação manual, pode-se consultar o localStorage nas ferramentas do navegador; uma exportação na UI ainda está pendente.

## Estado e evidências

| Módulo | Referência observada | Implementação | Teste automatizado |
|---|---|---|---|
| Onboarding 7 passos | Sim, visual | Sim, independente | Não (E2E pendente) |
| Home / estado vazio | Sim, visual | Sim | Não (E2E pendente) |
| Modal de notas | Abertura e campos | Sim | Não (E2E pendente) |
| Gravação de notas | Não observada | Sim, local | Não (E2E pendente) |
| Links manuais | Não observado | Sim, próprio | Validação de URL |
| Coleções | Referidas na UI | Sim, próprio | Filtro por coleção |
| Pesquisa e filtros | Controlos visíveis | Sim, próprio | Pesquisa unitária |
| Extensão | Instruções observadas | Não | Não |
| Subscrições | Ecrã visual | Apenas plano gratuito | Não |

## Arquitetura

```text
Navegador
  └── Next.js App Router (React + TypeScript)
       ├── UI e onboarding: app/page.tsx
       ├── Estilos responsivos: app/globals.css
       └── Modelo, validações e localStorage: lib/model.ts
```

A arquitetura é intencionalmente local-first. Não se afirma que a Albo utilize qualquer tecnologia semelhante.

## Próximos passos para produção

1. Separar a interface em componentes e rotas.
2. API REST própria com validação Zod e autenticação com sessões seguras.
3. PostgreSQL com migrações e restrições de unicidade para utilizadores e coleções.
4. Testes E2E Playwright, acessibilidade, proteção contra XSS e testes de autorização.
5. Exportação/importação de dados, backups, observabilidade e deploy Docker.
6. Extensão Manifest V3 com permissões mínimas, caso seja necessária.

## Implantação

Para um protótipo: alojar num serviço compatível com Next.js/Node 20.9+, executar `npm install && npm run build` e iniciar com `npm start` na porta definida pelo ambiente. Usar HTTPS. A versão atual não requer variáveis de ambiente nem base de dados.
