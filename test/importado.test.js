require('./helpers');

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { limparBanco } = require('./helpers');
const produtoRepository = require('../src/db/produtoRepository');
const reajusteService = require('../src/service/reajusteService');

const preco = (codigo) => produtoRepository.buscarPorCodigo(codigo).preco;

beforeEach(() => {
  limparBanco();
  produtoRepository.inserir(1, 200);
  produtoRepository.inserir(2, 200, 'DESTAQUE', 10);
  produtoRepository.inserir(3, 200, 'IMPORTADO');
});

describe('Reajuste do Produto Importado', () => {
  it('aplica a taxa ao preço do importado (200 + 10,5% = 221)', () => {
    const resultado = reajusteService.reajustarImportados({ taxa: 10.5 });
    assert.deepEqual(resultado, [{ codigo: 3, preco: 221 }]);
    assert.equal(preco(3), 221);
  });

  it('não altera produtos NORMAL e DESTAQUE', () => {
    reajusteService.reajustarImportados({ taxa: 10.5 });
    assert.equal(preco(1), 200);
    assert.equal(preco(2), 200);
  });

  it('taxa negativa reduz o preço (200 - 20% = 160)', () => {
    reajusteService.reajustarImportados({ taxa: -20 });
    assert.equal(preco(3), 160);
  });

  it('taxa menor que -100 retorna 400 e não altera o preço', () => {
    assert.throws(() => reajusteService.reajustarImportados({ taxa: -150 }), { status: 400 });
    assert.equal(preco(3), 200);
  });

  it('sem taxa retorna 400', () => {
    assert.throws(() => reajusteService.reajustarImportados({}), { status: 400 });
  });

  it('sem produtos importados retorna lista vazia', () => {
    limparBanco();
    assert.deepEqual(reajusteService.reajustarImportados({ taxa: 10 }), []);
  });
});
