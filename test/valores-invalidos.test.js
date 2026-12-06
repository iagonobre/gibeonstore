require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const produtoService = require('../src/service/produtoService');
const estoqueService = require('../src/service/estoqueService');
const vendaService = require('../src/service/vendaService');

const estoque = (codigo) => produtoRepository.buscarPorCodigo(codigo).estoque;

beforeEach(() => {
  limparBanco();
  produtoRepository.inserir(1, 10);
  produtoRepository.atualizarEstoque(1, 20);
  produtoRepository.inserir(2, 10);
  produtoRepository.atualizarEstoque(2, 20);
});

describe('Valores inválidos', () => {
  for (const quantidade of [0, -1]) {
    it(`entrada com quantidade ${quantidade} retorna 400 sem alterar o estoque`, () => {
      assert.throws(() => estoqueService.entradaEstoque(1, { quantidade }), { status: 400 });
      assert.equal(estoque(1), 20);
    });

    it(`saída com quantidade ${quantidade} retorna 400 sem alterar o estoque`, () => {
      assert.throws(() => estoqueService.saidaEstoque(1, { quantidade }), { status: 400 });
      assert.equal(estoque(1), 20);
    });
  }

  it('venda com um item de quantidade 0 retorna 400 sem alterar nenhum estoque', () => {
    assert.throws(
      () => vendaService.realizarVenda({ itens: [{ codigo: 1, quantidade: 5 }, { codigo: 2, quantidade: 0 }] }),
      { status: 400 },
    );
    assert.equal(estoque(1), 20);
    assert.equal(estoque(2), 20);
  });

  it('cadastro com preço negativo retorna 400 e não cria o produto', () => {
    assert.throws(() => produtoService.cadastrarProduto({ codigo: 3, preco: -1 }), { status: 400 });
    assert.equal(produtoRepository.buscarPorCodigo(3), null);
  });

  it('cadastro com preço 0 é aceito', () => {
    assert.deepEqual(produtoService.cadastrarProduto({ codigo: 3, preco: 0 }), { codigo: 3, preco: 0, estoque: 0 });
  });
});
