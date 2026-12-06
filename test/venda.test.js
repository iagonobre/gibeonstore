require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const vendaService = require('../src/service/vendaService');

function criarProduto(codigo, preco, estoque) {
  produtoRepository.inserir(codigo, preco);
  produtoRepository.atualizarEstoque(codigo, estoque);
}

const estoque = (codigo) => produtoRepository.buscarPorCodigo(codigo).estoque;

beforeEach(() => {
  limparBanco();
  criarProduto(123, 59.9, 15);
  criarProduto(456, 69.9, 8);
});

describe('Venda', () => {
  it('baixa o estoque de todos os itens e calcula o total', () => {
    const venda = vendaService.realizarVenda({
      itens: [{ codigo: 123, quantidade: 2 }, { codigo: 456, quantidade: 1 }],
    });
    assert.deepEqual(venda, {
      total: 189.7,
      itens: [
        { codigo: 123, quantidade: 2, subtotal: 119.8, estoque: 13 },
        { codigo: 456, quantidade: 1, subtotal: 69.9, estoque: 7 },
      ],
    });
    assert.equal(estoque(123), 13);
    assert.equal(estoque(456), 7);
  });

  it('com produto inexistente não altera o estoque de nenhum item', () => {
    assert.throws(
      () => vendaService.realizarVenda({ itens: [{ codigo: 123, quantidade: 2 }, { codigo: 777, quantidade: 1 }] }),
      { status: 404 },
    );
    assert.equal(estoque(123), 15);
    assert.equal(estoque(456), 8);
  });

  it('com estoque insuficiente responde 409 e não altera o estoque de nenhum item', () => {
    assert.throws(
      () => vendaService.realizarVenda({ itens: [{ codigo: 123, quantidade: 2 }, { codigo: 456, quantidade: 99 }] }),
      { status: 409, message: 'Estoque insuficiente para o produto 456' },
    );
    assert.equal(estoque(123), 15);
    assert.equal(estoque(456), 8);
  });

  it('soma as linhas do mesmo produto ao conferir o estoque', () => {
    assert.throws(
      () => vendaService.realizarVenda({ itens: [{ codigo: 123, quantidade: 10 }, { codigo: 123, quantidade: 10 }] }),
      { status: 409 },
    );
    assert.equal(estoque(123), 15);
  });
});
