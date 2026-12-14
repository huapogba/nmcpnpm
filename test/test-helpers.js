jest.mock('mssql', () => {
  const state = {
    taggedResults: [],
    requestResults: [],
  };

  const emptyResult = () => ({ recordset: [], rowsAffected: [1] });

  class MockRequest {
    input() {
      return this;
    }

    query = jest.fn(async () => state.requestResults.shift() || emptyResult());
  }

  class MockPool {
    connect() {
      return Promise.resolve(this);
    }

    request() {
      return new MockRequest();
    }
  }

  class MockTransaction {
    async begin() {}
    async commit() {}
    async rollback() {}

    request() {
      return new MockRequest();
    }
  }

  const pool = new MockPool();
  const type = (name) => (length) => ({ name, length });

  return {
    ConnectionPool: MockPool,
    Request: MockRequest,
    Transaction: MockTransaction,
    NVarChar: type('NVarChar'),
    VarChar: type('VarChar'),
    Date: { name: 'Date' },
    Float: { name: 'Float' },
    Int: { name: 'Int' },
    Decimal: (precision, scale) => ({ name: 'Decimal', precision, scale }),
    MAX: -1,
    connect: jest.fn(async () => pool),
    query: jest.fn(async () => state.taggedResults.shift() || emptyResult()),
    close: jest.fn(async () => {}),
    __testState: state,
  };
});

const app = require('../web');
const sql = require('mssql');

const jwtSecret = 'chuoi_bi_mat_cua_ban';

function resetSqlMock() {
  sql.__testState.taggedResults.length = 0;
  sql.__testState.requestResults.length = 0;
  sql.connect.mockClear();
  sql.query.mockClear();
  sql.close.mockClear();
}

module.exports = { app, jwtSecret, resetSqlMock, sql };