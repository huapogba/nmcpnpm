const request = require('supertest');
const jwt = require('jsonwebtoken');
const { app, jwtSecret, resetSqlMock, sql } = require('./test-helpers');

beforeEach(() => resetSqlMock());

describe('Order APIs', () => {
  test('POST /api/orders từ chối request thiếu token', async () => {
    const response = await request(app).post('/api/orders').send({});

    expect(response.status).toBe(403);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/orders từ chối token hết hạn hoặc sai', async () => {
    const response = await request(app)
      .post('/api/orders')
      .set('Authorization', 'Bearer invalid-token')
      .send({});

    expect(response.status).toBe(401);
  });

  test('POST /api/orders lưu đơn cho người dùng đã xác thực', async () => {
    const token = jwt.sign({ id: 5, phone: '0912345678' }, jwtSecret);

    const response = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        orderCode: 'TEST-ORDER-1',
        orderDate: '2026-12-14',
        total: 100000,
        payment: 'Tiền mặt',
        status: 'Đang xử lý',
        foodList: 'Mon an test',
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test('GET /api/orders trả danh sách đơn từ mock database', async () => {
    sql.__testState.requestResults.push({
      recordset: [{ OrderCode: 'TEST-ORDER-1' }],
    });

    const response = await request(app).get('/api/orders');

    expect(response.status).toBe(200);
    expect(response.body.orders).toEqual([
      expect.objectContaining({ OrderCode: 'TEST-ORDER-1' }),
    ]);
  });
});