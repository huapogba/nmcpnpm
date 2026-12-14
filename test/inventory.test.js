const request = require('supertest');
const { app, resetSqlMock, sql } = require('./test-helpers');

beforeEach(() => resetSqlMock());

describe('Inventory APIs', () => {
  test('POST /api/kho trả 400 khi thiếu dữ liệu', async () => {
    const response = await request(app)
      .post('/api/kho')
      .send({ tenNguyenLieu: 'Bot mi' });

    expect(response.status).toBe(400);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/kho thêm nguyên liệu khi dữ liệu hợp lệ', async () => {
    const response = await request(app)
      .post('/api/kho')
      .send({
        tenNguyenLieu: 'Bot mi test',
        mucToiThieu: 2,
        donVi: 'kg',
        soLuongHienTai: 10,
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/lưu thành công/);
  });

  test('PUT /api/kho/update từ chối số lượng không hợp lệ', async () => {
    const response = await request(app)
      .put('/api/kho/update')
      .send({ tenNguyenLieu: 'Bot mi', soLuongHienTai: 'khong-phai-so' });

    expect(response.status).toBe(400);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('POST /api/kho/delete trả 400 khi thiếu tên nguyên liệu', async () => {
    const response = await request(app).post('/api/kho/delete').send({});

    expect(response.status).toBe(400);
    expect(sql.connect).not.toHaveBeenCalled();
  });

  test('GET /api/kho trả danh sách từ mock database', async () => {
    sql.__testState.requestResults.push({
      recordset: [{ id: 1, tenNguyenLieu: 'Bot mi test' }],
    });

    const response = await request(app).get('/api/kho');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      expect.objectContaining({ tenNguyenLieu: 'Bot mi test' }),
    ]);
  });
});