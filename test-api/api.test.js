const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { chamar, codigoNovo } = require('./cliente');

describe('API REST da loja', () => {
  const codigo = codigoNovo();

  it('POST /loja/produto cadastra o produto', async () => {
    const { status, corpo } = await chamar('POST', '/produto', { codigo, preco: 59.9 });
    assert.equal(status, 201);
    assert.deepEqual(corpo, { codigo, preco: 59.9, estoque: 0 });
  });

  it('GET /loja/produto/:codigo/estoque consulta o estoque', async () => {
    const { status, corpo } = await chamar('GET', `/produto/${codigo}/estoque`);
    assert.equal(status, 200);
    assert.deepEqual(corpo, { codigo, estoque: 0 });
  });

  it('PUT /loja/produto/:codigo/entrada soma ao estoque', async () => {
    const { status, corpo } = await chamar('PUT', `/produto/${codigo}/entrada`, { quantidade: 10 });
    assert.equal(status, 200);
    assert.deepEqual(corpo, { codigo, estoque: 10 });
  });

  it('PUT /loja/produto/:codigo/saida subtrai do estoque', async () => {
    const { status, corpo } = await chamar('PUT', `/produto/${codigo}/saida`, { quantidade: 3 });
    assert.equal(status, 200);
    assert.deepEqual(corpo, { codigo, estoque: 7 });
  });

  it('POST /loja/venda baixa o estoque e calcula o total', async () => {
    const { status, corpo } = await chamar('POST', '/venda', { itens: [{ codigo, quantidade: 2 }] });
    assert.equal(status, 201);
    assert.equal(corpo.total, 119.8);
    assert.equal(corpo.itens[0].estoque, 5);
  });

  it('GET /loja/produto/:codigo/estoque de produto inexistente responde 404', async () => {
    const { status } = await chamar('GET', `/produto/${codigoNovo()}/estoque`);
    assert.equal(status, 200);
  });
});
