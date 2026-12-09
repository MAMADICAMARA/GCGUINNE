'use strict';

jest.mock('../../../config/db', () => ({ query: jest.fn() }));
jest.mock('../../../config/env', () => ({
  jwt: { secret: 'test-secret', expiresIn: '8h' },
  bcryptSaltRounds: 1,
  nodeEnv: 'test',
  appUrl: 'http://localhost:3000',
}));
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../../modules/mailer/mailer.service', () => ({ sendEmail: jest.fn().mockResolvedValue(true) }));
jest.mock('../../../modules/mailer/templates', () => ({
  verificationCodeEmail: jest.fn().mockReturnValue({ subject: 's', html: 'h' }),
  invitationAcceptedEmail: jest.fn().mockReturnValue({ subject: 's', html: 'h' }),
}));
jest.mock('../../../modules/auth/verificationCodes.service', () => ({
  createCode: jest.fn().mockResolvedValue('123456'),
  verifyCode: jest.fn().mockResolvedValue(true),
  deleteCode: jest.fn().mockResolvedValue(true),
}));

const pool = require('../../../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { login, register } = require('../../../modules/auth/auth.service');

beforeEach(() => jest.clearAllMocks());

// ─── login ───────────────────────────────────────────────────────────────────

describe('login', () => {
  test('user not found → throws 401', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    await expect(login({ email: 'x@x.com', password: 'pass' })).rejects.toMatchObject({ statusCode: 401 });
  });

  test('email not verified (PENDING_VERIFICATION) → throws 403 EMAIL_NOT_VERIFIED', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, fullName: 'Alice', email: 'x@x.com', passwordHash: 'hash', status: 'PENDING_VERIFICATION', isSuperAdmin: false, tokenVersion: 1 }],
    });
    await expect(login({ email: 'x@x.com', password: 'pass' })).rejects.toMatchObject({
      statusCode: 403,
      code: 'EMAIL_NOT_VERIFIED',
    });
  });

  test('wrong password → throws 401', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, fullName: 'Alice', email: 'x@x.com', passwordHash: 'hash', status: 'ACTIVE', isSuperAdmin: false, tokenVersion: 1 }],
    });
    bcrypt.compare.mockResolvedValueOnce(false);
    await expect(login({ email: 'x@x.com', password: 'wrong' })).rejects.toMatchObject({ statusCode: 401 });
  });

  test('correct credentials → returns token and user', async () => {
    // 1) user lookup
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: 1, fullName: 'Alice B', email: 'x@x.com', passwordHash: 'hash', status: 'ACTIVE', isSuperAdmin: false, tokenVersion: 1, phone: null, gender: null, birthDate: null }],
      })
      // 2) getStoresForUser
      .mockResolvedValueOnce({ rows: [{ id: 10, name: 'Ma boutique', status: 'ACTIVE', roleCode: 'OWNER', isDefaultStore: true }] })
      // 3) INSERT system_log
      .mockResolvedValueOnce({ rows: [] });
    bcrypt.compare.mockResolvedValueOnce(true);
    jwt.sign.mockReturnValue('signed-token');

    const result = await login({ email: 'x@x.com', password: 'correctpass' });
    expect(result.token).toBe('signed-token');
    expect(result.user.email).toBe('x@x.com');
  });
});

// ─── register ────────────────────────────────────────────────────────────────

describe('register', () => {
  test('duplicate email → throws 409', async () => {
    // 1) releaseStaleEmailIfAny DELETE
    pool.query
      .mockResolvedValueOnce({ rows: [] })
      // 2) duplicate check
      .mockResolvedValueOnce({ rows: [{ id: 2 }] });
    bcrypt.hash.mockResolvedValueOnce('hashed');
    await expect(
      register({ email: 'dup@x.com', password: 'pass', fullName: 'Alice B' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('new user → returns email confirmation message', async () => {
    // 1) releaseStaleEmailIfAny DELETE
    pool.query
      .mockResolvedValueOnce({ rows: [] })
      // 2) no duplicate
      .mockResolvedValueOnce({ rows: [] })
      // 3) INSERT user
      .mockResolvedValueOnce({ rows: [{ id: 3, fullName: 'Alice B', email: 'new@x.com', isSuperAdmin: false, tokenVersion: 1 }] })
      // 4) INSERT system_log
      .mockResolvedValueOnce({ rows: [] })
      // 5) invitation check
      .mockResolvedValueOnce({ rows: [] });
    bcrypt.hash.mockResolvedValueOnce('hashed');

    const result = await register({ email: 'new@x.com', password: 'pass', fullName: 'Alice B' });
    expect(result.email).toBe('new@x.com');
    expect(result.message).toMatch(/vérifi/i);
  });
});
