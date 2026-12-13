require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const vendaService = require('../src/service/vendaService');

const estoque = (codigo) => produtoRepository.buscarPorCodigo(codigo).estoque;

beforeEach(() => {
  limparBanco();
  produtoRepository.inserir(123, 10);
  produtoRepository.atualizarEstoque(123, 8);
  produtoRepository.inserir(456, 10);
  produtoRepository.atualizarEstoque(456, 8);
});

describe('Venda com o mesmo produto repetido', () => {
  it('rejeita 5 + 5 com estoque 8 (409) sem alterar o estoque', () => {
    assert.throws(
      () => vendaService.realizarVenda({ itens: [{ codigo: 123, quantidade: 5 }, { codigo: 123, quantidade: 5 }] }),
      { status: 409, message: 'Estoque insuficiente para o produto 123' },
    );
    assert.equal(estoque(123), 8);
  });

  it('aceita 4 + 4 com estoque 8 e zera o estoque', () => {
    vendaService.realizarVenda({ itens: [{ codigo: 123, quantidade: 4 }, { codigo: 123, quantidade: 4 }] });
    assert.equal(estoque(123), 0);
  });

  it('com um produto repetido estourando, nenhum estoque muda', () => {
    assert.throws(
      () =>
        vendaService.realizarVenda({
          itens: [
            { codigo: 456, quantidade: 1 },
            { codigo: 123, quantidade: 5 },
            { codigo: 123, quantidade: 5 },
          ],
        }),
      { status: 409 },
    );
    assert.equal(estoque(123), 8);
    assert.equal(estoque(456), 8);
  });
});
