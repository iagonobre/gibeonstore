process.env.DB_PATH = ':memory:';

const db = require('../src/db/connection');

function limparBanco() {
  db.exec('DELETE FROM produto');
}

module.exports = { limparBanco };
