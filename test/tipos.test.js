require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const produtoService = require('../src/service/produtoService');

beforeEach(limparBanco);

describe('Cadastro por tipo de produto', () => {
  it('sem tipo grava NORMAL e sem pontuação', () => {
    produtoService.cadastrarProduto({ codigo: 123, preco: 59.9 });
    const produto = produtoRepository.buscarCompleto(123);
    assert.equal(produto.tipo, 'NORMAL');
    assert.equal(produto.pontuacao, null);
  });

  it('DESTAQUE nasce com 10 pontos e estoque zero', () => {
    produtoService.cadastrarProduto({ codigo: 123, preco: 59.9, tipo: 'DESTAQUE' });
    assert.deepEqual(produtoRepository.buscarCompleto(123), {
      codigo: 123, preco: 59.9, estoque: 0, tipo: 'DESTAQUE', pontuacao: 10,
    });
  });

  it('IMPORTADO grava o tipo e fica sem pontuação', () => {
    produtoService.cadastrarProduto({ codigo: 123, preco: 59.9, tipo: 'IMPORTADO' });
    const produto = produtoRepository.buscarCompleto(123);
    assert.equal(produto.tipo, 'IMPORTADO');
    assert.equal(produto.pontuacao, null);
  });

  it('tipo inválido dá erro 400 e não cria o produto', () => {
    assert.throws(
      () => produtoService.cadastrarProduto({ codigo: 123, preco: 59.9, tipo: 'VIP' }),
      { status: 400 },
    );
    assert.equal(produtoRepository.buscarCompleto(123), null);
  });

  it('a resposta do cadastro é a mesma para os três tipos', () => {
    ['NORMAL', 'DESTAQUE', 'IMPORTADO'].forEach((tipo, i) => {
      const codigo = 100 + i;
      assert.deepEqual(
        produtoService.cadastrarProduto({ codigo, preco: 59.9, tipo }),
        { codigo, preco: 59.9, estoque: 0 },
      );
    });
  });
});
