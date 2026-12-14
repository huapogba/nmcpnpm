const request = require('supertest');
const { app, resetSqlMock, sql } = require('./test-helpers');

beforeEach(() => resetSqlMock());

describe('Feedback APIs', () => {
  test('POST /api/feedback trả 400 khi thiếu thông tin', async () => {
    const response = await request(app)
      .post('/api/feedback')
      .send({ name: 'Test User', email: 'test@example.com' });

    expect(response.status).toBe(400);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/feedback lưu góp ý hợp lệ', async () => {
    const response = await request(app)
      .post('/api/feedback')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        content: 'Gop y kiem thu',
        rating: 5,
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/thành công/);
  });

  test('GET /api/feedback lọc và trả dữ liệu mock theo email', async () => {
    sql.__testState.requestResults.push({
      recordset: [{ name: 'Test User', email: 'test@example.com', rating: 5 }],
    });

    const response = await request(app)
      .get('/api/feedback')
      .query({ email: 'test@example.com' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      expect.objectContaining({ email: 'test@example.com', rating: 5 }),
    ]);
  });
});