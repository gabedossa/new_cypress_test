// Importado diretamente (cy.fixture falha quando o caminho do projeto tem colchetes, ex: "[EBAC]")
import contato from '../fixtures/contato.json'
import { sel, API_CONTATOS } from '../support/seletores'

describe('Agenda de contatos', () => {
  beforeEach(() => {
    // Garante que não sobrou lixo de execuções anteriores
    cy.removerContatosPorNome(contato.name, contato.editado.name)
    cy.visitarAgenda()
  })

  after(() => {
    cy.removerContatosPorNome(contato.name, contato.editado.name)
  })

  it('exibe o título, o contador e o formulário', () => {
    cy.get(sel.titulo).should('contain.text', 'Agenda de').and('contain.text', 'contatos')
    cy.get(sel.contador).should('contain.text', 'contatos na agenda')
    cy.get(sel.inputNome).should('be.visible')
    cy.get(sel.inputEmail).should('have.attr', 'type', 'email')
    cy.get(sel.inputTelefone).should('have.attr', 'type', 'tel')
    cy.get(sel.btnAdicionar).should('contain.text', 'Adicionar')
  })

  it('o contador corresponde à quantidade de contatos listados', () => {
    cy.get(sel.contato).its('length').then((qtd) => {
      cy.get(sel.contador).should('have.text', `${qtd} contatos na agenda`)
    })
  })

  it('não adiciona contato com campos vazios', () => {
    cy.get(sel.contato).its('length').then((qtd) => {
      cy.get(sel.btnAdicionar).click()
      cy.get(`${sel.inputNome}:invalid`).should('exist')
      cy.get(sel.contato).should('have.length', qtd)
    })
  })

  it('não adiciona contato com e-mail inválido', () => {
    cy.preencherFormulario({ ...contato, email: 'email-invalido' })
    cy.get(sel.btnAdicionar).click()
    cy.get(`${sel.inputEmail}:invalid`).should('exist')
    cy.contains(sel.contatoInfo, contato.name).should('not.exist')
  })

  it('adiciona um novo contato', () => {
    cy.get(sel.contato).its('length').then((qtd) => {
      cy.adicionarContato(contato)

      cy.get(sel.contato).should('have.length', qtd + 1)
      cy.get(sel.contador).should('have.text', `${qtd + 1} contatos na agenda`)
      cy.contatoPorNome(contato.name).within(() => {
        cy.contains('li', contato.email)
        cy.contains('li', contato.phone)
      })
      // Formulário é limpo após o envio
      cy.get(sel.inputNome).should('have.value', '')
    })
  })

  it('edita um contato existente', () => {
    cy.adicionarContato(contato)

    cy.contatoPorNome(contato.name).find(sel.btnEditar).click()

    // Formulário entra em modo de edição com os dados do contato
    cy.get(sel.inputNome).should('have.value', contato.name)
    cy.get(sel.inputEmail).should('have.value', contato.email)
    cy.get(sel.btnSalvar).should('contain.text', 'Salvar')
    cy.get(sel.btnCancelar).should('contain.text', 'Cancelar')
    cy.get(sel.btnAdicionar).should('not.exist')

    cy.intercept('PUT', API_CONTATOS).as('alterar')
    cy.preencherFormulario(contato.editado)
    cy.get(sel.btnSalvar).click()
    cy.wait('@alterar')

    cy.contatoPorNome(contato.editado.name).within(() => {
      cy.contains('li', contato.editado.email)
      cy.contains('li', contato.editado.phone)
    })
    cy.contains(sel.contatoInfo, contato.name).should('not.exist')
    cy.get(sel.btnAdicionar).should('be.visible')
  })

  it('cancela a edição sem alterar o contato', () => {
    cy.adicionarContato(contato)

    cy.contatoPorNome(contato.name).find(sel.btnEditar).click()
    cy.get(sel.inputNome).clear().type('Nome que não deve ser salvo')
    cy.get(sel.btnCancelar).click()

    cy.get(sel.inputNome).should('have.value', '')
    cy.get(sel.btnAdicionar).should('be.visible')
    cy.contatoPorNome(contato.name).should('exist')
    cy.contains(sel.contatoInfo, 'Nome que não deve ser salvo').should('not.exist')
  })

  it('remove um contato', () => {
    cy.adicionarContato(contato)

    cy.get(sel.contato).its('length').then((qtd) => {
      cy.intercept('DELETE', API_CONTATOS).as('remover')
      cy.contatoPorNome(contato.name).find(sel.btnDeletar).click()
      cy.wait('@remover')

      cy.get(sel.contato).should('have.length', qtd - 1)
      cy.contains(sel.contatoInfo, contato.name).should('not.exist')
    })
  })
})
