const produtoRepository = require('../db/produtoRepository');
const { badRequest } = require('../errors/AppError');
const { arredondar } = require('../utils/dinheiro');

function validarTaxa(taxa) {
  if (taxa === undefined || taxa === null) {
    throw badRequest("Campo 'taxa' é obrigatório");
  }
  if (typeof taxa !== 'number' || !Number.isFinite(taxa)) {
    throw badRequest("Campo 'taxa' deve ser um número");
  }
  if (taxa < -100) {
    throw badRequest("Campo 'taxa' deve ser maior ou igual a -100");
  }
  return taxa;
}

function reajustarImportados({ taxa } = {}) {
  validarTaxa(taxa);

  return produtoRepository.emTransacao(() =>
    produtoRepository.listarPorTipo('IMPORTADO').map(({ codigo, preco }) => {
      const novoPreco = arredondar(preco * (1 + taxa / 100));
      produtoRepository.atualizarPreco(codigo, novoPreco);
      return { codigo, preco: novoPreco };
    }),
  );
}

module.exports = { reajustarImportados };
