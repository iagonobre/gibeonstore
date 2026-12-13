const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { chamar, codigoNovo } = require('./cliente');

describe('API: estoque inicial e reajuste', () => {
  it('POST /loja/produto com estoque inicial', async () => {
    const codigo = codigoNovo();
    const cadastro = await chamar('POST', '/produto', { codigo, preco: 59.9, tipo: 'NORMAL', estoque: 20 });
    assert.equal(cadastro.status, 201);
    assert.deepEqual(cadastro.corpo, { codigo, preco: 59.9, estoque: 20 });
    const consulta = await chamar('GET', `/produto/${codigo}/estoque`);
    assert.deepEqual(consulta.corpo, { codigo, estoque: 20 });
  });

  it('POST /loja/produto com estoque inicial negativo responde 400', async () => {
    const { status } = await chamar('POST', '/produto', { codigo: codigoNovo(), preco: 10, estoque: -1 });
    assert.equal(status, 400);
  });

  it('PUT /loja/produto/reajuste responde 200 com a lista dos importados', async () => {
    await chamar('POST', '/produto', { codigo: codigoNovo(), preco: 100, tipo: 'IMPORTADO' });
    const { status, corpo } = await chamar('PUT', '/produto/reajuste', { taxa: 0 });
    assert.equal(status, 200);
    assert.ok(Array.isArray(corpo) && corpo.length > 0);
  });
});
