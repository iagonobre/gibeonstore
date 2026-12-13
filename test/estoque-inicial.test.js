require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const produtoService = require('../src/service/produtoService');

beforeEach(() => {
  limparBanco();
});

describe('Estoque inicial no cadastro', () => {
  it('cadastra com estoque inicial 20', () => {
    const resposta = produtoService.cadastrarProduto({ codigo: 1, preco: 10, estoque: 20 });
    assert.deepEqual(resposta, { codigo: 1, preco: 10, estoque: 20 });
    assert.equal(produtoRepository.buscarPorCodigo(1).estoque, 20);
  });

  it('sem estoque, o produto nasce com 0', () => {
    const resposta = produtoService.cadastrarProduto({ codigo: 1, preco: 10 });
    assert.equal(resposta.estoque, 0);
    assert.equal(produtoRepository.buscarPorCodigo(1).estoque, 0);
  });

  it('aceita estoque inicial 0', () => {
    const resposta = produtoService.cadastrarProduto({ codigo: 1, preco: 10, estoque: 0 });
    assert.equal(resposta.estoque, 0);
  });

  it('estoque negativo responde 400 e não cria o produto', () => {
    assert.throws(() => produtoService.cadastrarProduto({ codigo: 1, preco: 10, estoque: -1 }), { status: 400 });
    assert.equal(produtoRepository.buscarPorCodigo(1), null);
  });

  it('estoque decimal ou em texto responde 400', () => {
    assert.throws(() => produtoService.cadastrarProduto({ codigo: 1, preco: 10, estoque: 2.5 }), { status: 400 });
    assert.throws(() => produtoService.cadastrarProduto({ codigo: 2, preco: 10, estoque: '20' }), { status: 400 });
  });

  it('produto DESTAQUE recebe o estoque inicial e a pontuação 10', () => {
    produtoService.cadastrarProduto({ codigo: 1, preco: 10, tipo: 'DESTAQUE', estoque: 20 });
    const produto = produtoRepository.buscarCompleto(1);
    assert.equal(produto.estoque, 20);
    assert.equal(produto.pontuacao, 10);
  });
});
