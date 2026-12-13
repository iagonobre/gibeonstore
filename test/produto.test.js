require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const produtoService = require('../src/service/produtoService');

beforeEach(limparBanco);

describe('Cadastrar Produto', () => {
  it('cria o produto com o código e o preço informados e estoque zero', () => {
    const produto = produtoService.cadastrarProduto({ codigo: 123, preco: 59.9 });
    assert.deepEqual(produto, { codigo: 123, preco: 59.9, estoque: 0 });
    assert.deepEqual(produtoRepository.buscarPorCodigo(123), { codigo: 123, preco: 59.9, estoque: 0 });
  });

  it('rejeita código já cadastrado', () => {
    produtoService.cadastrarProduto({ codigo: 123, preco: 59.9 });
    assert.throws(() => produtoService.cadastrarProduto({ codigo: 123, preco: 10 }), { status: 409 });
  });
});

describe('Consultar Estoque', () => {
  it('retorna o estoque correto', () => {
    produtoRepository.inserir(123, 59.9);
    produtoRepository.atualizarEstoque(123, 15);
    assert.deepEqual(produtoService.consultarEstoque(123), { codigo: 123, estoque: 15 });
  });

  it('dá erro para produto inexistente', () => {
    assert.throws(() => produtoService.consultarEstoque(777), { status: 404 });
  });
});
