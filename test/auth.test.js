const request = require('supertest');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { app, jwtSecret, resetSqlMock, sql } = require('./test-helpers');

beforeEach(() => resetSqlMock());

describe('Authentication APIs', () => {
  test('POST /api/login trả 400 khi thiếu mật khẩu', async () => {
    const response = await request(app)
      .post('/api/login')
      .send({ phone: '0912345678' });

    expect(response.status).toBe(400);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/login trả token khi thông tin hợp lệ', async () => {
    const passwordHash = await bcrypt.hash('correct-password', 4);
    sql.__testState.taggedResults.push(
      {
        recordset: [{
          id: 7,
          phone: '0912345678',
          Password: passwordHash,
          chuc_vu: 'Khách hàng',
        }],
      },
      { recordset: [] },
      { recordset: [], rowsAffected: [1] },
    );

    const response = await request(app)
      .post('/api/login')
      .send({ phone: '0912345678', password: 'correct-password' });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Đăng nhập thành công');
    expect(jwt.verify(response.body.token, jwtSecret).id).toBe(7);
  });

  test('POST /api/register trả 409 khi số điện thoại đã tồn tại', async () => {
    sql.__testState.taggedResults.push({ recordset: [{ id: 1 }] });

    const response = await request(app)
      .post('/api/register')
      .send({ phone: '0912345678', password: 'password123' });

    expect(response.status).toBe(409);
    expect(response.body.error).toMatch(/đã được đăng ký/);
  });

  test('POST /api/register tạo tài khoản khi số điện thoại chưa tồn tại', async () => {
    sql.__testState.taggedResults.push(
      { recordset: [] },
      { recordset: [], rowsAffected: [1] },
      { recordset: [], rowsAffected: [1] },
    );

    const response = await request(app)
      .post('/api/register')
      .send({ phone: '0912345678', password: 'password123' });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Đăng ký thành công');
  });

  test('POST /api/change-password trả 400 khi thiếu thông tin', async () => {
    const response = await request(app)
      .post('/api/change-password')
      .send({ phone: '0912345678', oldPassword: 'old-password' });

    expect(response.status).toBe(400);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/change-password từ chối mật khẩu cũ không đúng', async () => {
    const passwordHash = await bcrypt.hash('correct-password', 4);
    sql.__testState.taggedResults.push({
      recordset: [{ phone: '0912345678', Password: passwordHash }],
    });

    const response = await request(app)
      .post('/api/change-password')
      .send({
        phone: '0912345678',
        oldPassword: 'wrong-password',
        newPassword: 'new-password',
      });

    expect(response.status).toBe(401);
    expect(response.body.error).toMatch(/không đúng/);
  });
});