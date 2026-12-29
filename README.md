# Testes E2E — Agenda de Contatos (EBAC)

Testes com [Cypress](https://www.cypress.io/) para https://ebac-agenda-contatos-tan.vercel.app/

## Como rodar

```bash
npm install
npm run cy:open   # interface gráfica
npm test          # modo headless
```

## Cenários cobertos (`cypress/e2e/agenda.cy.js`)

- Título, contador e formulário são exibidos
- Contador bate com a quantidade de contatos
- Validação: campos vazios e e-mail inválido
- Adicionar, editar, cancelar edição e remover contato

Os testes usam uma API compartilhada (`api-ebac.vercel.app`), então cada execução
remove os contatos de teste que criou (veja `cy.removerContatosPorNome`).
