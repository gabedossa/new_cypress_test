import { sel, API_CONTATOS } from './seletores'

// Abre a agenda e espera a lista de contatos carregar
Cypress.Commands.add('visitarAgenda', () => {
  cy.intercept('GET', API_CONTATOS).as('listar')
  cy.visit('/')
  cy.wait('@listar')
})

// Preenche o formulário (campos vazios são ignorados)
Cypress.Commands.add('preencherFormulario', ({ name, email, phone }) => {
  if (name) cy.get(sel.inputNome).clear().type(name)
  if (email) cy.get(sel.inputEmail).clear().type(email)
  if (phone) cy.get(sel.inputTelefone).clear().type(phone)
})

// Adiciona um contato pela interface e espera a API responder
Cypress.Commands.add('adicionarContato', (contato) => {
  cy.intercept('POST', API_CONTATOS).as('adicionar')
  cy.preencherFormulario(contato)
  cy.get(sel.btnAdicionar).click()
  cy.wait('@adicionar')
})

// Retorna o card do contato com o nome informado
Cypress.Commands.add('contatoPorNome', (name) => {
  return cy.contains(sel.contatoInfo, name).parents(sel.contato)
})

// Remove via API todos os contatos com o nome informado (limpeza da API compartilhada)
Cypress.Commands.add('removerContatosPorNome', (...nomes) => {
  cy.request(API_CONTATOS).then(({ body }) => {
    body.data
      .filter((c) => nomes.includes(c.name))
      .forEach((c) => {
        cy.request({ method: 'DELETE', url: API_CONTATOS, body: JSON.stringify({ id: c.id }) })
      })
  })
})
