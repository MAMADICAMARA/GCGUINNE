'use strict';

jest.mock('../../config/db', () => ({ query: jest.fn() }));

const pool = require('../../config/db');
const { AppError } = require('../../middlewares/errorHandler');
const { getEffectivePlan } = require('../../utils/planContext');

// planContext uses a single JOIN query (not two separate queries)
// Row shape: { planName, planPrice, planExpiresAt, ... }

beforeEach(() => jest.clearAllMocks());

function makePlanRow(overrides = {}) {
  return {
    planName: 'Pro',
    planPrice: '29.99',
    planExpiresAt: new Date(Date.now() + 86400000).toISOString(),
    maxUsersPerStore: 10,
    maxProductsPerStore: 500,
    allowsSupervision: true,
    allowsSuppliers: true,
    allowsPurchaseOrders: true,
    allowsStockTransfer: true,
    ...overrides,
  };
}

describe('getEffectivePlan', () => {
  test('store not found → throws AppError 404', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    await expect(getEffectivePlan(999)).rejects.toMatchObject({ statusCode: 404 });
  });

  test('no plan assigned (planName=null) → falls back to free plan', async () => {
    // First query returns store with no plan
    pool.query
      .mockResolvedValueOnce({ rows: [makePlanRow({ planName: null, planPrice: null, planExpiresAt: null })] })
      .mockResolvedValueOnce({ rows: [{ name: 'Free', maxUsersPerStore: 1, maxProductsPerStore: 50, allowsSupervision: false, allowsSuppliers: false, allowsPurchaseOrders: false, allowsStockTransfer: false }] });
    const result = await getEffectivePlan(1);
    expect(result.isEffectivelyFreemium).toBe(true);
    expect(result.planName).toBe('Free');
  });

  test('expired subscription → falls back to free plan with expired=true', async () => {
    const past = new Date(Date.now() - 86400000).toISOString();
    pool.query
      .mockResolvedValueOnce({ rows: [makePlanRow({ planName: 'Pro', planPrice: '29.99', planExpiresAt: past })] })
      .mockResolvedValueOnce({ rows: [{ name: 'Free', maxUsersPerStore: 1, maxProductsPerStore: 50, allowsSupervision: false, allowsSuppliers: false, allowsPurchaseOrders: false, allowsStockTransfer: false }] });
    const result = await getEffectivePlan(1);
    expect(result.isEffectivelyFreemium).toBe(true);
    expect(result.expired).toBe(true);
  });

  test('active paid plan (price > 0) → not freemium', async () => {
    pool.query.mockResolvedValueOnce({ rows: [makePlanRow()] });
    const result = await getEffectivePlan(1);
    expect(result.isEffectivelyFreemium).toBe(false);
    expect(result.planName).toBe('Pro');
  });

  test('active plan with price=0 → isEffectivelyFreemium=true', async () => {
    pool.query.mockResolvedValueOnce({ rows: [makePlanRow({ planName: 'Free', planPrice: '0', planExpiresAt: new Date(Date.now() + 86400000).toISOString() })] });
    const result = await getEffectivePlan(1);
    expect(result.isEffectivelyFreemium).toBe(true);
  });

  test('no free plan in DB → throws AppError 500', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [makePlanRow({ planName: null, planPrice: null, planExpiresAt: null })] })
      .mockResolvedValueOnce({ rows: [] }); // free plan missing
    await expect(getEffectivePlan(1)).rejects.toMatchObject({ statusCode: 500 });
  });
});
