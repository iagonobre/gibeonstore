const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

async function chamar(metodo, caminho, corpo) {
  const resposta = await fetch(`${BASE_URL}/loja${caminho}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  return { status: resposta.status, corpo: await resposta.json() };
}

function codigoNovo() {
  return Math.floor(Math.random() * 1_000_000_000) + 1;
}

module.exports = { chamar, codigoNovo };
