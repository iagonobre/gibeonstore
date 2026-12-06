require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const vendaService = require('../src/service/vendaService');

const pontuacao = (codigo) => produtoRepository.buscarCompleto(codigo).pontuacao;

beforeEach(() => {
  limparBanco();
  produtoRepository.inserir(5, 10, 'DESTAQUE', 10);
  produtoRepository.atualizarEstoque(5, 100);
  produtoRepository.inserir(6, 10);
  produtoRepository.atualizarEstoque(6, 100);
});

describe('Pontuação do Produto Destaque', () => {
  it('ganha 1 ponto a cada 10 unidades vendidas (54 unidades = 5 pontos)', () => {
    vendaService.realizarVenda({ itens: [{ codigo: 5, quantidade: 54 }] });
    assert.equal(pontuacao(5), 15);
  });

  it('junta as linhas do mesmo produto na venda (5 + 5 = 1 ponto)', () => {
    vendaService.realizarVenda({ itens: [{ codigo: 5, quantidade: 5 }, { codigo: 5, quantidade: 5 }] });
    assert.equal(pontuacao(5), 11);
  });

  it('venda com menos de 10 unidades não pontua', () => {
    vendaService.realizarVenda({ itens: [{ codigo: 5, quantidade: 9 }] });
    assert.equal(pontuacao(5), 10);
  });

  it('produto NORMAL não tem pontuação', () => {
    vendaService.realizarVenda({ itens: [{ codigo: 6, quantidade: 50 }] });
    assert.equal(pontuacao(6), null);
  });

  it('venda com produto inexistente não altera a pontuação', () => {
    assert.throws(
      () => vendaService.realizarVenda({ itens: [{ codigo: 5, quantidade: 20 }, { codigo: 777, quantidade: 1 }] }),
      { status: 404 },
    );
    assert.equal(pontuacao(5), 10);
  });

  it('venda com estoque insuficiente não altera a pontuação', () => {
    assert.throws(
      () => vendaService.realizarVenda({ itens: [{ codigo: 5, quantidade: 20 }, { codigo: 6, quantidade: 999 }] }),
      { status: 409 },
    );
    assert.equal(pontuacao(5), 10);
  });
});
