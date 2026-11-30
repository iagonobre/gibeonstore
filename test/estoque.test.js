require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const estoqueService = require('../src/service/estoqueService');

function criarProduto(codigo, preco, estoque) {
  produtoRepository.inserir(codigo, preco);
  produtoRepository.atualizarEstoque(codigo, estoque);
}

beforeEach(limparBanco);

describe('Entrada de Estoque', () => {
  it('soma a quantidade ao estoque', () => {
    criarProduto(123, 59.9, 15);
    assert.deepEqual(estoqueService.entradaEstoque(123, { quantidade: 10 }), { codigo: 123, estoque: 25 });
  });

  it('dá erro para produto inexistente', () => {
    assert.throws(() => estoqueService.entradaEstoque(777, { quantidade: 1 }), { status: 404 });
  });
});

describe('Saída de Estoque', () => {
  it('subtrai a quantidade do estoque', () => {
    criarProduto(123, 59.9, 15);
    assert.deepEqual(estoqueService.saidaEstoque(123, { quantidade: 10 }), { codigo: 123, estoque: 5 });
  });

  it('dá erro para produto inexistente', () => {
    assert.throws(() => estoqueService.saidaEstoque(777, { quantidade: 1 }), { status: 404 });
  });

  it('permite saída maior que o estoque, deixando o estoque negativo', () => {
    criarProduto(123, 59.9, 5);
    assert.deepEqual(estoqueService.saidaEstoque(123, { quantidade: 8 }), { codigo: 123, estoque: -3 });
    assert.equal(produtoRepository.buscarPorCodigo(123).estoque, -3);
  });
});
