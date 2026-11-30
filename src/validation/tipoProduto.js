const { badRequest } = require('../errors/AppError');

const TIPOS = ['NORMAL', 'DESTAQUE', 'IMPORTADO'];

function tipoProduto(valor) {
  if (valor === undefined || valor === null) return 'NORMAL';
  if (!TIPOS.includes(valor)) {
    throw badRequest("Campo 'tipo' deve ser NORMAL, DESTAQUE ou IMPORTADO");
  }
  return valor;
}

module.exports = { tipoProduto, TIPOS };
