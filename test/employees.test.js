const request = require('supertest');
const jwt = require('jsonwebtoken');
const { app, jwtSecret, resetSqlMock, sql } = require('./test-helpers');

beforeEach(() => resetSqlMock());

function tokenFor(role) {
  return jwt.sign({ id: 42, chuc_vu: role }, jwtSecret);
}

describe('Employee APIs and access control', () => {
  test('POST /api/nhanvien từ chối request không có token', async () => {
    const response = await request(app).post('/api/nhanvien').send({});

    expect(response.status).toBe(403);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/nhanvien từ chối token không hợp lệ', async () => {
    const response = await request(app)
      .post('/api/nhanvien')
      .set('Authorization', 'Bearer invalid-token')
      .send({});

    expect(response.status).toBe(401);
  });

  test('POST /api/nhanvien từ chối người không có vai trò quản lí', async () => {
    const response = await request(app)
      .post('/api/nhanvien')
      .set('Authorization', `Bearer ${tokenFor('Khách hàng')}`)
      .send({});

    expect(response.status).toBe(403);
  });

  test('POST /api/nhanvien cho quản lí đi tiếp đến bước kiểm tra dữ liệu', async () => {
    const response = await request(app)
      .post('/api/nhanvien')
      .set('Authorization', `Bearer ${tokenFor('Quản lí')}`)
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/đầy đủ thông tin/);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/nhanvien tạo nhân viên cho quản lí với dữ liệu hợp lệ', async () => {
    sql.__testState.requestResults.push(
      { recordset: [] },
      { recordset: [], rowsAffected: [1] },
      { recordset: [], rowsAffected: [1] },
    );

    const response = await request(app)
      .post('/api/nhanvien')
      .set('Authorization', `Bearer ${tokenFor('Quản lí')}`)
      .send({
        ho_ten: 'Nguyen Van A',
        ngay_sinh: '1990-01-01',
        cccd: '012345678901',
        dia_chi: 'Ha Noi',
        sdt: '0912345678',
        email: 'test.employee@gmail.com',
        chuc_vu: 'Nhân viên',
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/thành công/);
  });
});