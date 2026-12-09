'use strict';

const jwt = require('jsonwebtoken');

// Mocks must be declared before requires
jest.mock('../../config/db', () => ({ query: jest.fn() }));
jest.mock('../../config/env', () => ({
  jwt: { secret: 'test-secret', expiresIn: '8h' },
  bcryptSaltRounds: 1,
  nodeEnv: 'test',
}));

const pool = require('../../config/db');
const env = require('../../config/env');
const {
  requireAuth,
  requireRole,
  requireActiveStore,
  requireSuperAdmin,
} = require('../../middlewares/auth');
const { AppError } = require('../../middlewares/errorHandler');

// ─── helpers ────────────────────────────────────────────────────────────────

function makeToken(payload, secret = env.jwt.secret) {
  return jwt.sign(payload, secret, { expiresIn: '1h' });
}

function mockReq(overrides = {}) {
  return { headers: {}, method: 'GET', auth: null, ...overrides };
}

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

// next() captures the error passed to it (if any)
function makeNext() {
  const fn = jest.fn();
  return fn;
}

beforeEach(() => jest.clearAllMocks());

// ─── requireAuth ────────────────────────────────────────────────────────────

describe('requireAuth', () => {
  test('no Authorization header → next(AppError 401)', async () => {
    const next = makeNext();
    await requireAuth(mockReq(), mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  test('malformed Bearer token → next(AppError 401)', async () => {
    const next = makeNext();
    const req = mockReq({ headers: { authorization: 'Bearer not.a.jwt' } });
    await requireAuth(req, mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  test('token signed with wrong secret → next(AppError 401)', async () => {
    const next = makeNext();
    const token = makeToken({ userId: 1, tokenVersion: 1 }, 'wrong-secret');
    await requireAuth(mockReq({ headers: { authorization: `Bearer ${token}` } }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  test('tokenVersion mismatch → next(AppError 401)', async () => {
    const next = makeNext();
    const token = makeToken({ userId: 1, tokenVersion: 1, storeId: 10, roleCode: 'OWNER', isSuperAdmin: false });
    pool.query.mockResolvedValueOnce({ rows: [{ tokenVersion: 2 }] });
    await requireAuth(mockReq({ headers: { authorization: `Bearer ${token}` } }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  test('user not found in DB → next(AppError 401)', async () => {
    const next = makeNext();
    const token = makeToken({ userId: 99, tokenVersion: 1, storeId: 10, roleCode: 'OWNER', isSuperAdmin: false });
    pool.query.mockResolvedValueOnce({ rows: [] });
    await requireAuth(mockReq({ headers: { authorization: `Bearer ${token}` } }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  test('valid token + matching tokenVersion → next() without error, req.auth populated', async () => {
    const next = makeNext();
    const payload = { userId: 1, tokenVersion: 3, storeId: 10, roleCode: 'OWNER', isSuperAdmin: false };
    const token = makeToken(payload);
    pool.query.mockResolvedValueOnce({ rows: [{ tokenVersion: 3 }] });
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } });
    await requireAuth(req, mockRes(), next);
    expect(next).toHaveBeenCalledWith(); // called with no args = success
    expect(req.auth).toMatchObject({ userId: 1, storeId: 10, roleCode: 'OWNER' });
  });
});

// ─── requireRole ────────────────────────────────────────────────────────────

describe('requireRole', () => {
  test('no auth → next(AppError 401)', async () => {
    const next = makeNext();
    requireRole(['OWNER'])(mockReq({ auth: null }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  test('role not in allowed list → next(AppError 403)', () => {
    const next = makeNext();
    requireRole('OWNER')(mockReq({ auth: { roleCode: 'SELLER', isSuperAdmin: false } }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(403);
  });

  test('matching role → next() without error', () => {
    const next = makeNext();
    requireRole('OWNER', 'SELLER')(mockReq({ auth: { roleCode: 'OWNER', isSuperAdmin: false } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith();
  });
});

// ─── requireSuperAdmin ──────────────────────────────────────────────────────

describe('requireSuperAdmin', () => {
  test('isSuperAdmin=false → next(AppError 403)', () => {
    const next = makeNext();
    requireSuperAdmin(mockReq({ auth: { isSuperAdmin: false } }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(403);
  });

  test('isSuperAdmin=true → next() without error', () => {
    const next = makeNext();
    requireSuperAdmin(mockReq({ auth: { isSuperAdmin: true } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith();
  });
});

// ─── requireActiveStore ─────────────────────────────────────────────────────

describe('requireActiveStore', () => {
  test('no storeId → next(AppError 400)', async () => {
    const next = makeNext();
    await requireActiveStore(mockReq({ method: 'POST', auth: { storeId: null, roleCode: 'OWNER', isSuperAdmin: false } }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });

  test('GET request bypasses plan check → next() without error', async () => {
    const next = makeNext();
    await requireActiveStore(mockReq({ method: 'GET', auth: { storeId: 5, roleCode: 'SELLER', isSuperAdmin: false } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith();
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('OWNER write → next() without plan check', async () => {
    const next = makeNext();
    await requireActiveStore(mockReq({ method: 'POST', auth: { storeId: 5, roleCode: 'OWNER', isSuperAdmin: false } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith();
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('SELLER write on FREEMIUM (price=0) → next(AppError 403)', async () => {
    const next = makeNext();
    // Single JOIN query returns store + plan in one row
    pool.query.mockResolvedValueOnce({
      rows: [{ planName: 'Free', planPrice: '0', planExpiresAt: null, maxUsersPerStore: 1, maxProductsPerStore: 50, allowsSupervision: false, allowsSuppliers: false, allowsPurchaseOrders: false, allowsStockTransfer: false }],
    });
    await requireActiveStore(mockReq({ method: 'POST', auth: { storeId: 5, roleCode: 'SELLER', isSuperAdmin: false } }), mockRes(), next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(next.mock.calls[0][0].statusCode).toBe(403);
  });

  test('SELLER write on paid plan → next() without error', async () => {
    const next = makeNext();
    const future = new Date(Date.now() + 86400000).toISOString();
    pool.query.mockResolvedValueOnce({
      rows: [{ planName: 'Pro', planPrice: '29.99', planExpiresAt: future, maxUsersPerStore: 10, maxProductsPerStore: 500, allowsSupervision: true, allowsSuppliers: true, allowsPurchaseOrders: true, allowsStockTransfer: true }],
    });
    await requireActiveStore(mockReq({ method: 'POST', auth: { storeId: 5, roleCode: 'SELLER', isSuperAdmin: false } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith();
  });
});
