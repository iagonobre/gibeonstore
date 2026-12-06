const { tipoProduto } = require('../validation/tipoProduto');
const produtoRepository = require('../db/produtoRepository');
const { conflict } = require('../errors/AppError');
const { requireInteiroPositivo, requireNumeroNaoNegativo, requireProduto } = require('../validation/validators');

function cadastrarProduto({ codigo, preco, tipo } = {}) {
  const tipoValidado = tipoProduto(tipo);
  requireInteiroPositivo(codigo, 'codigo');
  requireNumeroNaoNegativo(preco, 'preco');

  if (produtoRepository.buscarPorCodigo(codigo)) {
    throw conflict(`Já existe produto com o código ${codigo}`);
  }

  const pontuacao = tipoValidado === 'DESTAQUE' ? 10 : null;
  const produto = produtoRepository.inserir(codigo, preco, tipoValidado, pontuacao);
  return { codigo: produto.codigo, preco: produto.preco, estoque: produto.estoque };
}

function consultarEstoque(codigo) {
  requireInteiroPositivo(codigo, 'codigo');
  const produto = requireProduto(produtoRepository.buscarPorCodigo(codigo), codigo);
  return { codigo: produto.codigo, estoque: produto.estoque };
}

module.exports = { cadastrarProduto, consultarEstoque };
