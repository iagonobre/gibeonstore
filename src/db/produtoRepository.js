const db = require('./connection');

const sqlBuscar = db.prepare('SELECT codigo, preco, estoque FROM produto WHERE codigo = ?');
const sqlBuscarCompleto = db.prepare(
  'SELECT codigo, preco, estoque, tipo, pontuacao FROM produto WHERE codigo = ?',
);
const sqlInserir = db.prepare(
  'INSERT INTO produto (codigo, preco, estoque, tipo, pontuacao) VALUES (?, ?, ?, ?, ?)',
);
const sqlAtualizarEstoque = db.prepare('UPDATE produto SET estoque = ? WHERE codigo = ?');
const sqlSomarPontuacao = db.prepare('UPDATE produto SET pontuacao = pontuacao + ? WHERE codigo = ?');
const sqlListarPorTipo = db.prepare('SELECT codigo, preco FROM produto WHERE tipo = ? ORDER BY codigo');
const sqlAtualizarPreco = db.prepare('UPDATE produto SET preco = ? WHERE codigo = ?');

function buscarPorCodigo(codigo) {
  return sqlBuscar.get(codigo) ?? null;
}

function buscarCompleto(codigo) {
  return sqlBuscarCompleto.get(codigo) ?? null;
}

function inserir(codigo, preco, tipo = 'NORMAL', pontuacao = null, estoque = 0) {
  sqlInserir.run(codigo, preco, estoque, tipo, pontuacao);
  return buscarPorCodigo(codigo);
}

function atualizarEstoque(codigo, estoque) {
  sqlAtualizarEstoque.run(estoque, codigo);
  return buscarPorCodigo(codigo);
}

function somarPontuacao(codigo, pontos) {
  sqlSomarPontuacao.run(pontos, codigo);
}

function listarPorTipo(tipo) {
  return sqlListarPorTipo.all(tipo);
}

function atualizarPreco(codigo, preco) {
  sqlAtualizarPreco.run(preco, codigo);
}

function emTransacao(fn) {
  return db.transaction(fn)();
}

module.exports = {
  buscarPorCodigo,
  buscarCompleto,
  inserir,
  atualizarEstoque,
  somarPontuacao,
  listarPorTipo,
  atualizarPreco,
  emTransacao,
};
