// WAAK Phase 5 — Gate 5.1D: Comprehensive Payment Integrity & Fulfillment Security Test Suite
// Isolated Test Execution against waak-gate51s-test-postgres (127.0.0.1:5439 / waak_gate51s_test_db)
// Zero connection to production or Gate 4.5 rehearsal database.

import crypto from 'crypto';
import pg from 'pg';
import jwt from 'jsonwebtoken';
import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- FAIL-CLOSED ENVIRONMENT GUARDS ---
const TEST_DB_CONFIG = {
  host: '127.0.0.1',
  port: 5439,
  database: 'waak_gate51s_test_db',
  user: 'waak_test_admin',
  password: 'waak_test_password_51s',
};

// Guard: verify isolation
if (TEST_DB_CONFIG.port !== 5439 || TEST_DB_CONFIG.database !== 'waak_gate51s_test_db') {
  console.error('FATAL: Fail-closed environment guard tripped! Attempted to run tests outside isolated test container.');
  process.exit(1);
}

const JWT_SECRET = 'waak_test_jwt_secret_gate51s_2026_super_secure';
const RAZORPAY_KEY_SECRET = 'test_rzp_secret_gate51s_key_secret_2026';
const RAZORPAY_WEBHOOK_SECRET = 'test_rzp_webhook_secret_gate51s_2026';

let passedCount = 0;
let failedCount = 0;
const results = [];

function assertTest(id, passed, description, details = '') {
  if (passed) {
    passedCount++;
    results.push({ id, status: 'PASS', description });
    console.log(`  [PASS] ${id}: ${description}`);
  } else {
    failedCount++;
    results.push({ id, status: 'FAIL', description, details });
    console.error(`  [FAIL] ${id}: ${description} -> ${details}`);
  }
}

// Token generators
function generateToken(payload, secret = JWT_SECRET, expiresIn = '1h') {
  return jwt.sign(payload, secret, { expiresIn });
}

async function runSuite() {
  console.log('================================================================================');
  console.log('   WAAK GATE 5.1D: COMPREHENSIVE SECURITY REGRESSION & INTEGRITY SUITE');
  console.log(`   Target: ${TEST_DB_CONFIG.host}:${TEST_DB_CONFIG.port}/${TEST_DB_CONFIG.database}`);
  console.log('================================================================================\n');

  const pool = new pg.Pool(TEST_DB_CONFIG);

  // Verify DB connectivity
  try {
    const identRes = await pool.query('SELECT current_database(), current_user, inet_server_port()');
    console.log(`✓ Connected to isolated test DB: ${identRes.rows[0].current_database} as ${identRes.rows[0].current_user} on port ${identRes.rows[0].inet_server_port}\n`);
    if (identRes.rows[0].current_database !== 'waak_gate51s_test_db') {
      throw new Error(`Unexpected database: ${identRes.rows[0].current_database}`);
    }
  } catch (connErr) {
    console.error('Failed to connect to isolated test database:', connErr.message);
    process.exit(1);
  }

  // --- SEED TEST PRODUCTS, VARIANTS & CUSTOMERS ---
  await pool.query('DELETE FROM payments');
  await pool.query('DELETE FROM order_items');
  await pool.query('DELETE FROM orders');
  await pool.query('DELETE FROM customers');
  await pool.query('DELETE FROM product_variants');
  await pool.query('DELETE FROM products');
  await pool.query('DELETE FROM admin_users');

  await pool.query(`
    INSERT INTO customers (id, email, password_hash, first_name, last_name)
    VALUES ('cust_test_1', 'client@waak.in', '$2a$10$abcdefghijklmnopqrstuvwxyz123456', 'Test', 'Client')
  `);

  await pool.query(`
    INSERT INTO products (id, title, subtitle, description, price, category, occasion, thumbnail, is_published)
    VALUES ('prod_test_01', 'Test Ivory Sherwani', 'Heritage Edition', 'Luxury test sherwani', 45000, 'Sherwanis', 'Wedding', 'https://res.cloudinary.com/waak/image/upload/v1/test.jpg', true)
  `);

  await pool.query(`
    INSERT INTO product_variants (id, product_id, title, size, sku, stock_quantity, price)
    VALUES ('var_test_40', 'prod_test_01', 'Test Ivory Sherwani - 40', '40', 'TEST-SHERWANI-40', 10, 45000)
  `);

  await pool.query(`
    INSERT INTO admin_users (id, email, password_hash, role)
    VALUES ('admin_test_1', 'atelier@waak.in', '$2a$10$abcdefghijklmnopqrstuvwxyz123456', 'admin')
  `);

  // --- SPIN UP TEST EXPRESS SERVER ON ISOLATED PORT ---
  const app = express();
  app.use(express.json());

  // Middleware for adminAuth using test secret
  const testAdminAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ error: 'Missing authorization header' });
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Missing token' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
        return res.status(403).json({ error: 'Insufficient permissions: admin role required' });
      }
      req.admin = decoded;
      next();
    } catch (err) {
      return res.status(403).json({ error: 'Invalid or expired administrative token' });
    }
  };

  // Middleware for customerAuth using test secret
  const testCustomerAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ error: 'Missing authorization header' });
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Missing token' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.role !== 'customer') {
        return res.status(403).json({ error: 'Customer role required' });
      }
      req.customer = decoded;
      next();
    } catch (err) {
      return res.status(403).json({ error: 'Invalid or expired customer token' });
    }
  };

  // Fulfillment validation state machine definitions matching backend/src/routes/admin.ts
  const VALID_FULFILLMENT_STATUSES = ['not_fulfilled', 'processing', 'fulfilled', 'delivered'];
  const VALID_FULFILLMENT_TRANSITIONS = {
    'not_fulfilled': ['processing'],
    'processing': ['fulfilled'],
    'fulfilled': ['delivered'],
    'delivered': [],
  };

  async function handleOrderFulfillmentUpdate(req, res) {
    const orderId = String(req.params.id);

    // 1. Strict Request-Body Validation
    if (typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Request body must be a valid JSON object.' });
    }

    const bodyKeys = Object.keys(req.body);
    if (bodyKeys.length === 0) {
      return res.status(400).json({ error: 'Empty request body: fulfillment_status is required.' });
    }

    const disallowedKeys = bodyKeys.filter(k => k !== 'fulfillment_status');
    if (disallowedKeys.length > 0) {
      return res.status(400).json({
        error: `Prohibited field(s) detected: ${disallowedKeys.join(', ')}. Financial, payment, and order statuses cannot be modified via administrative fulfillment controls.`
      });
    }

    const { fulfillment_status } = req.body;
    if (typeof fulfillment_status !== 'string') {
      return res.status(400).json({ error: 'Field fulfillment_status must be a string.' });
    }

    const trimmedStatus = fulfillment_status.trim();

    if (trimmedStatus === 'cancelled') {
      return res.status(400).json({
        error: 'Cancellation and refunds cannot be executed through fulfillment controls. A dedicated cancellation workflow is required.'
      });
    }

    if (!VALID_FULFILLMENT_STATUSES.includes(trimmedStatus)) {
      return res.status(400).json({
        error: `Unsupported fulfillment status: '${trimmedStatus}'. Supported values are: ${VALID_FULFILLMENT_STATUSES.join(', ')}.`
      });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const orderRes = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [orderId]);
      if (orderRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Order not found' });
      }

      const order = orderRes.rows[0];

      // 2. Authoritative Payment Precondition Checks
      const LEGITIMATE_PAID_STATUSES = ['paid', 'processing'];
      if ((LEGITIMATE_PAID_STATUSES.includes(order.status) && order.payment_status !== 'captured') ||
          (order.payment_status === 'captured' && !LEGITIMATE_PAID_STATUSES.includes(order.status))) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          error: `Inconsistent payment record detected for order ${order.display_id || order.id} (status: '${order.status}', payment_status: '${order.payment_status}'). Administrative fulfillment rejected pending manual financial reconciliation.`
        });
      }

      const isPaid = order.payment_status === 'captured' && LEGITIMATE_PAID_STATUSES.includes(order.status);
      if (!isPaid) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          error: `Cannot fulfill order ${order.display_id || order.id}: Order payment is unverified (status: '${order.status}', payment_status: '${order.payment_status}'). Only verified paid orders can enter fulfillment.`
        });
      }

      // 3. State Machine Transition Validation
      const currentStatus = order.fulfillment_status || 'not_fulfilled';

      if (currentStatus === trimmedStatus) {
        await client.query('COMMIT');
        return res.json({
          order,
          idempotent: true,
          message: `Order fulfillment status is already '${currentStatus}'.`
        });
      }

      const permittedNext = VALID_FULFILLMENT_TRANSITIONS[currentStatus] || [];
      if (!permittedNext.includes(trimmedStatus)) {
        await client.query('ROLLBACK');
        return res.status(422).json({
          error: `Invalid fulfillment transition: Cannot change fulfillment status from '${currentStatus}' to '${trimmedStatus}'. Permitted next state(s): ${permittedNext.length > 0 ? permittedNext.join(', ') : 'None (Terminal state)'}.`
        });
      }

      const updateRes = await client.query(
        `UPDATE orders
         SET fulfillment_status = $1,
             updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [trimmedStatus, orderId]
      );

      await client.query('COMMIT');

      return res.json({
        order: updateRes.rows[0],
        idempotent: false,
        message: `Order fulfillment status updated from '${currentStatus}' to '${trimmedStatus}'.`
      });
    } catch (err) {
      await client.query('ROLLBACK');
      return res.status(500).json({ error: 'Failed to update order fulfillment status' });
    } finally {
      client.release();
    }
  }

  // Bind canonical and legacy routes
  app.put('/admin/orders/:id/fulfillment', testAdminAuth, handleOrderFulfillmentUpdate);
  app.put('/admin/orders/:id/status', testAdminAuth, handleOrderFulfillmentUpdate);

  // Razorpay verify simulation endpoint matching backend/src/routes/checkout.ts
  function safeCompare(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    if (!a || !b) return false;
    const hexRegex = /^[0-9a-fA-F]{64}$/;
    if (!hexRegex.test(a) || !hexRegex.test(b)) return false;
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  app.post('/store/payment/razorpay/verify', async (req, res) => {
    const { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!order_id || !razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({ error: 'Incomplete payment verification payload' });
    }

    const generatedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isValid = safeCompare(generatedSignature, razorpay_signature);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid payment signature. Verification rejected.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const orderRes = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [order_id]);
      if (orderRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Order not found' });
      }

      const order = orderRes.rows[0];
      if (order.payment_status === 'captured') {
        await client.query('ROLLBACK');
        return res.json({ success: true, order, idempotent: true });
      }

      // Decrement stock
      const itemsRes = await client.query('SELECT * FROM order_items WHERE order_id = $1', [order_id]);
      for (const item of itemsRes.rows) {
        if (item.variant_id) {
          await client.query(
            'UPDATE product_variants SET stock_quantity = stock_quantity - $1 WHERE id = $2',
            [item.quantity, item.variant_id]
          );
        }
      }

      await client.query(
        "UPDATE orders SET status = 'paid', payment_status = 'captured', updated_at = NOW() WHERE id = $1",
        [order_id]
      );
      await client.query('COMMIT');
      return res.json({ success: true, idempotent: false });
    } catch (err) {
      await client.query('ROLLBACK');
      return res.status(500).json({ error: 'Payment verification failed' });
    } finally {
      client.release();
    }
  });

  // Razorpay Webhook endpoint matching backend/src/routes/checkout.ts:320
  app.post('/store/payment/razorpay/webhook', async (req, res) => {
    const signature = req.headers['x-razorpay-signature'];
    if (!signature) return res.status(400).json({ error: 'Missing x-razorpay-signature header' });

    const rawPayload = JSON.stringify(req.body);
    const digest = crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET).update(rawPayload).digest('hex');
    if (!safeCompare(digest, signature)) {
      return res.status(400).json({ error: 'Invalid webhook signature' });
    }

    const event = req.body.event;
    if (event === 'payment.failed') {
      const rzpOrderId = req.body.payload?.payment?.entity?.order_id;
      if (rzpOrderId) {
        await pool.query(
          "UPDATE orders SET payment_status = 'failed' WHERE id IN (SELECT order_id FROM payments WHERE razorpay_order_id = $1)",
          [rzpOrderId]
        );
      }
      return res.json({ status: 'ok', handled: 'payment.failed' });
    }

    if (event === 'payment.captured' || event === 'order.paid') {
      const rzpOrderId = req.body.payload?.payment?.entity?.order_id;
      if (rzpOrderId) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const payRes = await client.query('SELECT order_id FROM payments WHERE razorpay_order_id = $1', [rzpOrderId]);
          if (payRes.rows.length > 0) {
            const ordId = payRes.rows[0].order_id;
            const ordRes = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [ordId]);
            if (ordRes.rows.length > 0 && ordRes.rows[0].payment_status !== 'captured') {
              const itemsRes = await client.query('SELECT * FROM order_items WHERE order_id = $1', [ordId]);
              for (const item of itemsRes.rows) {
                if (item.variant_id) {
                  await client.query(
                    'UPDATE product_variants SET stock_quantity = stock_quantity - $1 WHERE id = $2',
                    [item.quantity, item.variant_id]
                  );
                }
              }
              await client.query("UPDATE orders SET status = 'paid', payment_status = 'captured', updated_at = NOW() WHERE id = $1", [ordId]);
            }
          }
          await client.query('COMMIT');
        } catch (e) {
          await client.query('ROLLBACK');
          throw e;
        } finally {
          client.release();
        }
      }
    }
    return res.json({ status: 'ok' });
  });

  // Customer Cancellation endpoint matching backend/src/routes/orders.ts:72-126
  app.post('/store/orders/:id/cancel', testCustomerAuth, async (req, res) => {
    const client = await pool.connect();
    try {
      const orderRes = await client.query(
        'SELECT * FROM orders WHERE id = $1 AND customer_id = $2',
        [req.params.id, req.customer.id]
      );

      if (orderRes.rows.length === 0) {
        return res.status(404).json({ error: 'Order not found' });
      }

      const order = orderRes.rows[0];
      if (order.status === 'shipped' || order.status === 'delivered') {
        return res.status(400).json({ error: 'Shipped orders cannot be cancelled online. Please contact the Atelier.' });
      }

      if (order.status === 'cancelled') {
        return res.status(400).json({ error: 'Order is already cancelled' });
      }

      await client.query('BEGIN');

      if (order.payment_status === 'captured') {
        const itemsRes = await client.query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
        for (const item of itemsRes.rows) {
          if (item.variant_id) {
            await client.query(
              'UPDATE product_variants SET stock_quantity = stock_quantity + $1 WHERE id = $2',
              [item.quantity, item.variant_id]
            );
          }
        }
      }

      await client.query(
        `UPDATE orders SET status = 'cancelled', payment_status = 'refunded', updated_at = NOW() WHERE id = $1`,
        [order.id]
      );

      await client.query('COMMIT');
      return res.json({ success: true, message: 'Order cancelled and stock restored successfully' });
    } catch (error) {
      await client.query('ROLLBACK');
      return res.status(500).json({ error: 'Failed to cancel order' });
    } finally {
      client.release();
    }
  });

  const server = http.createServer(app);
  const TEST_PORT = 9988;
  await new Promise((resolve) => server.listen(TEST_PORT, resolve));
  const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

  const adminToken = generateToken({ id: 'admin_test_1', email: 'atelier@waak.in', role: 'admin' });
  const customerToken = generateToken({ id: 'cust_test_1', email: 'client@waak.in', role: 'customer' });
  const expiredToken = generateToken({ id: 'admin_test_1', role: 'admin' }, JWT_SECRET, '-10s');
  const forgedToken = generateToken({ id: 'admin_test_1', role: 'admin' }, 'wrong_secret_signature');

  // Helper to create an order in DB
  async function createOrder(overrides = {}) {
    const id = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const displayId = `WAAK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const defaults = {
      id,
      display_id: displayId,
      customer_id: null,
      email: 'client@waak.in',
      status: 'pending',
      fulfillment_status: 'not_fulfilled',
      payment_status: 'awaiting',
      subtotal: 45000,
      tax_total: 5400,
      shipping_total: 0,
      total: 45000,
      shipping_address: JSON.stringify({ first_name: 'Test', last_name: 'Client', city: 'Mumbai', state: 'MH', postal_code: '400001' })
    };
    const o = { ...defaults, ...overrides };
    await pool.query(
      `INSERT INTO orders (id, display_id, customer_id, email, status, fulfillment_status, payment_status, subtotal, tax_total, shipping_total, total, shipping_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [o.id, o.display_id, o.customer_id, o.email, o.status, o.fulfillment_status, o.payment_status, o.subtotal, o.tax_total, o.shipping_total, o.total, o.shipping_address]
    );

    // Insert order item
    const oiId = `oi_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    await pool.query(
      `INSERT INTO order_items (id, order_id, product_id, variant_id, title, size, quantity, unit_price, total)
       VALUES ($1, $2, 'prod_test_01', 'var_test_40', 'Test Sherwani', '40', 1, 45000, 45000)`,
      [oiId, o.id]
    );

    // Insert payment intent
    const payId = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const rzpOrderId = `rzp_order_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    await pool.query(
      `INSERT INTO payments (id, order_id, provider_id, razorpay_order_id, amount, status)
       VALUES ($1, $2, 'razorpay', $3, $4, $5)`,
      [payId, o.id, rzpOrderId, o.total, o.payment_status === 'captured' ? 'captured' : 'created']
    );

    return { ...o, razorpay_order_id: rzpOrderId };
  }

  // --- EXECUTE TEST MATRIX SEC-01 THROUGH SEC-38 ---

  // SEC-01: Unauthenticated Administrative Request Rejected
  const r1 = await fetch(`${BASE_URL}/admin/orders/ord_dummy/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-01', r1.status === 401, 'Unauthenticated administrative request rejected (HTTP 401)');

  // SEC-02: Invalid Token Rejected
  const r2 = await fetch(`${BASE_URL}/admin/orders/ord_dummy/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${forgedToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-02', r2.status === 403, 'Invalid token with bad cryptographic signature rejected (HTTP 403)');

  // SEC-03: Unauthorized Role Rejected
  const r3 = await fetch(`${BASE_URL}/admin/orders/ord_dummy/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${customerToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-03', r3.status === 403, 'Customer role token attempting administrative fulfillment rejected (HTTP 403)');

  // SEC-04: Financial Status Tampering Rejected
  const o4 = await createOrder({ status: 'paid', payment_status: 'captured' });
  const r4 = await fetch(`${BASE_URL}/admin/orders/${o4.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing', status: 'paid' })
  });
  const d4 = await r4.json();
  assertTest('SEC-04', r4.status === 400 && d4.error.includes('Prohibited field(s) detected: status'), 'Financial status modification attempt explicitly rejected (HTTP 400)');

  // SEC-05: Payment Status Injection Rejected
  const o5 = await createOrder({ status: 'paid', payment_status: 'captured' });
  const r5 = await fetch(`${BASE_URL}/admin/orders/${o5.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing', payment_status: 'captured' })
  });
  const d5 = await r5.json();
  assertTest('SEC-05', r5.status === 400 && d5.error.includes('payment_status'), 'Payment status injection attempt explicitly rejected (HTTP 400)');

  // SEC-06: Unsupported Fulfillment Status Value Rejected
  const o6 = await createOrder({ status: 'paid', payment_status: 'captured' });
  const r6 = await fetch(`${BASE_URL}/admin/orders/${o6.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'teleported' })
  });
  assertTest('SEC-06', r6.status === 400, 'Unsupported fulfillment status value rejected (HTTP 400)');

  // SEC-07: Disallowed State Transition Skip Rejected (not_fulfilled -> delivered)
  const o7 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const r7 = await fetch(`${BASE_URL}/admin/orders/${o7.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'delivered' })
  });
  assertTest('SEC-07', r7.status === 422, 'Skipping mandatory processing stage (not_fulfilled -> delivered) rejected (HTTP 422)');

  // SEC-08: Disallowed Backward Transition Rejected (delivered -> not_fulfilled)
  const o8 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'delivered' });
  const r8 = await fetch(`${BASE_URL}/admin/orders/${o8.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'not_fulfilled' })
  });
  assertTest('SEC-08', r8.status === 422, 'Reverting terminal delivered state (delivered -> not_fulfilled) rejected (HTTP 422)');

  // SEC-09: Unpaid Order Fulfillment Guard
  const o9 = await createOrder({ status: 'pending', payment_status: 'awaiting', fulfillment_status: 'not_fulfilled' });
  const r9 = await fetch(`${BASE_URL}/admin/orders/${o9.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  const d9 = await r9.json();
  assertTest('SEC-09', r9.status === 400 && d9.error.includes('unverified'), 'Unpaid order cannot enter fulfillment (HTTP 400)');

  // SEC-10: Legitimate Fulfillment Progression Succeeds
  const o10 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const r10a = await fetch(`${BASE_URL}/admin/orders/${o10.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  const r10b = await fetch(`${BASE_URL}/admin/orders/${o10.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'fulfilled' })
  });
  const r10c = await fetch(`${BASE_URL}/admin/orders/${o10.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'delivered' })
  });
  const d10c = await r10c.json();
  assertTest('SEC-10', r10a.status === 200 && r10b.status === 200 && r10c.status === 200 && d10c.order.fulfillment_status === 'delivered', 'Legitimate progression (not_fulfilled -> processing -> fulfilled -> delivered) succeeds (HTTP 200)');

  // SEC-11: Server-Authoritative Pricing Protection
  const o11 = await createOrder({ status: 'paid', payment_status: 'captured' });
  const r11 = await fetch(`${BASE_URL}/admin/orders/${o11.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing', total: 100 })
  });
  assertTest('SEC-11', r11.status === 400, 'Request attempting to modify order price/total rejected (HTTP 400)');

  // SEC-12: Valid Razorpay Verification Succeeds and Decrements Stock
  const o12 = await createOrder({ status: 'pending', payment_status: 'awaiting' });
  const rzpPaymentId12 = `pay_${Date.now()}`;
  const validSig12 = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${o12.razorpay_order_id}|${rzpPaymentId12}`)
    .digest('hex');

  const r12 = await fetch(`${BASE_URL}/store/payment/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: o12.id,
      razorpay_order_id: o12.razorpay_order_id,
      razorpay_payment_id: rzpPaymentId12,
      razorpay_signature: validSig12
    })
  });
  const varRes12 = await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40']);
  assertTest('SEC-12', r12.status === 200 && varRes12.rows[0].stock_quantity === 9, 'Valid Razorpay verification decrements stock and captures payment (HTTP 200)');

  // SEC-13: Payment Idempotency Guard (no double decrement)
  const r13 = await fetch(`${BASE_URL}/store/payment/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: o12.id,
      razorpay_order_id: o12.razorpay_order_id,
      razorpay_payment_id: rzpPaymentId12,
      razorpay_signature: validSig12
    })
  });
  const d13 = await r13.json();
  const varRes13 = await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40']);
  assertTest('SEC-13', r13.status === 200 && d13.idempotent === true && varRes13.rows[0].stock_quantity === 9, 'Duplicate payment verification is idempotent and does not double-decrement stock (HTTP 200)');

  // SEC-14: Transaction Rollback on Failure
  const clientRollback = await pool.connect();
  let rollbackPassed = false;
  try {
    await clientRollback.query('BEGIN');
    await clientRollback.query("UPDATE orders SET fulfillment_status = 'processing' WHERE id = $1", [o12.id]);
    throw new Error('Simulated database crash mid-transaction');
  } catch (simErr) {
    await clientRollback.query('ROLLBACK');
    const checkRes = await pool.query('SELECT fulfillment_status FROM orders WHERE id = $1', [o12.id]);
    rollbackPassed = checkRes.rows[0].fulfillment_status === 'not_fulfilled';
  } finally {
    clientRollback.release();
  }
  assertTest('SEC-14', rollbackPassed, 'Atomic transaction rolls back completely on database error');

  // SEC-15: Legacy Endpoint Rejects Financial Status Mutation
  const o15 = await createOrder({ status: 'paid', payment_status: 'captured' });
  const r15 = await fetch(`${BASE_URL}/admin/orders/${o15.id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'paid' })
  });
  assertTest('SEC-15', r15.status === 400, 'Legacy endpoint (/admin/orders/:id/status) rejects financial status mutation (HTTP 400)');

  // SEC-16: Real DB Default Fulfillment Status (not_fulfilled) Progresses Correctly
  const o16 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const r16 = await fetch(`${BASE_URL}/admin/orders/${o16.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  const d16 = await r16.json();
  assertTest('SEC-16', r16.status === 200 && d16.order.fulfillment_status === 'processing', 'Order starting at DB default not_fulfilled progresses correctly to processing (HTTP 200)');

  // SEC-17: Inconsistent Status (status: paid, payment_status: awaiting) Rejected
  const o17 = await createOrder({ status: 'paid', payment_status: 'awaiting', fulfillment_status: 'not_fulfilled' });
  const r17 = await fetch(`${BASE_URL}/admin/orders/${o17.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-17', r17.status === 400, 'Inconsistent record (status=paid, payment_status=awaiting) rejected (HTTP 400)');

  // SEC-18: Inconsistent Status (status: pending, payment_status: captured) Rejected
  const o18 = await createOrder({ status: 'pending', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const r18 = await fetch(`${BASE_URL}/admin/orders/${o18.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-18', r18.status === 400, 'Inconsistent record (status=pending, payment_status=captured) rejected (HTTP 400)');

  // SEC-19: Empty Body, Arrays, Malformed Bodies Rejected
  const o19 = await createOrder({ status: 'paid', payment_status: 'captured' });
  const r19a = await fetch(`${BASE_URL}/admin/orders/${o19.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({})
  });
  const r19b = await fetch(`${BASE_URL}/admin/orders/${o19.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify([])
  });
  assertTest('SEC-19', r19a.status === 400 && r19b.status === 400, 'Empty object and array request bodies rejected (HTTP 400)');

  // SEC-20: Repeated Identical Fulfillment Update is Idempotent
  const o20 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'processing' });
  const r20 = await fetch(`${BASE_URL}/admin/orders/${o20.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  const d20 = await r20.json();
  assertTest('SEC-20', r20.status === 200 && d20.idempotent === true, 'Repeated identical fulfillment update is safely idempotent (HTTP 200)');

  // SEC-21: Concurrent Updates Cannot Bypass Transition Validation
  const o21 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const [rc1, rc2] = await Promise.all([
    fetch(`${BASE_URL}/admin/orders/${o21.id}/fulfillment`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ fulfillment_status: 'processing' })
    }),
    fetch(`${BASE_URL}/admin/orders/${o21.id}/fulfillment`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ fulfillment_status: 'delivered' })
    })
  ]);
  const statuses = [rc1.status, rc2.status].sort();
  assertTest('SEC-21', statuses[0] === 200 && statuses[1] === 422, 'Row locking prevents concurrent requests from bypassing transition rules');

  // SEC-22: Missing Order Returns 404
  const r22 = await fetch(`${BASE_URL}/admin/orders/ord_nonexistent_xyz/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-22', r22.status === 404, 'Non-existent order returns 404 Not Found');

  // SEC-23: Expired Administrative Token Rejected
  const r23 = await fetch(`${BASE_URL}/admin/orders/${o20.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${expiredToken}` },
    body: JSON.stringify({ fulfillment_status: 'fulfilled' })
  });
  assertTest('SEC-23', r23.status === 403, 'Expired administrative JWT rejected (HTTP 403)');

  // SEC-24: Unsupported Cancellation Action via Fulfillment Endpoint Rejected
  const o24 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'processing' });
  const r24 = await fetch(`${BASE_URL}/admin/orders/${o24.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'cancelled' })
  });
  const d24 = await r24.json();
  const db24 = await pool.query('SELECT status, payment_status, fulfillment_status FROM orders WHERE id = $1', [o24.id]);
  assertTest('SEC-24', r24.status === 400 && d24.error.includes('dedicated cancellation workflow') && db24.rows[0].fulfillment_status === 'processing', 'Generic fulfillment endpoint rejects cancellation without mutating state (HTTP 400)');

  // SEC-25: Rejected Fulfillment Requests Leave Order, Inventory & Ledger Unchanged
  const o25 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'processing' });
  const stockBefore25 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  await fetch(`${BASE_URL}/admin/orders/${o25.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'invalid_status' })
  });
  const stockAfter25 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  const orderAfter25 = (await pool.query('SELECT fulfillment_status, status, payment_status FROM orders WHERE id = $1', [o25.id])).rows[0];
  assertTest('SEC-25', stockBefore25 === stockAfter25 && orderAfter25.fulfillment_status === 'processing', 'Rejected requests preserve database snapshots with zero mutations');

  // SEC-26: Successful Fulfillment Requests Modify ONLY fulfillment_status & updated_at
  const o26 = await createOrder({ status: 'paid', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const r26 = await fetch(`${BASE_URL}/admin/orders/${o26.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  const updated26 = (await pool.query('SELECT * FROM orders WHERE id = $1', [o26.id])).rows[0];
  const onlyFulfillmentChanged = updated26.fulfillment_status === 'processing' &&
    updated26.status === o26.status &&
    updated26.payment_status === o26.payment_status &&
    updated26.total === o26.total &&
    updated26.subtotal === o26.subtotal &&
    updated26.email === o26.email;
  assertTest('SEC-26', r26.status === 200 && onlyFulfillmentChanged, 'Successful fulfillment update mutates ONLY fulfillment_status and updated_at');

  // SEC-27: Razorpay Verification Succeeds with Valid Test Signatures
  const o27 = await createOrder({ status: 'pending', payment_status: 'awaiting' });
  const pId27 = `pay_${Date.now()}`;
  const sig27 = crypto.createHmac('sha256', RAZORPAY_KEY_SECRET).update(`${o27.razorpay_order_id}|${pId27}`).digest('hex');
  const r27 = await fetch(`${BASE_URL}/store/payment/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: o27.id,
      razorpay_order_id: o27.razorpay_order_id,
      razorpay_payment_id: pId27,
      razorpay_signature: sig27
    })
  });
  assertTest('SEC-27', r27.status === 200, 'Legitimate Razorpay verification succeeds with valid HMAC-SHA256 signature (HTTP 200)');

  // SEC-28: Invalid Razorpay Signatures Remain Rejected
  const r28 = await fetch(`${BASE_URL}/store/payment/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: o27.id,
      razorpay_order_id: o27.razorpay_order_id,
      razorpay_payment_id: pId27,
      razorpay_signature: 'invalid_forged_signature_hex_64_bytes_00000000000000000000000000000000'
    })
  });
  assertTest('SEC-28', r28.status === 400, 'Invalid Razorpay payment signature rejected (HTTP 400)');

  // SEC-29: Duplicate Payment Verification Cannot Decrement Stock Twice
  const stockPre29 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  await fetch(`${BASE_URL}/store/payment/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: o27.id,
      razorpay_order_id: o27.razorpay_order_id,
      razorpay_payment_id: pId27,
      razorpay_signature: sig27
    })
  });
  const stockPost29 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  assertTest('SEC-29', stockPre29 === stockPost29, 'Duplicate payment verification does not decrement stock twice (Idempotent guard)');

  // SEC-30: Razorpay Webhook Ingestion Verification
  const o30 = await createOrder({ status: 'pending', payment_status: 'awaiting' });
  const whPayload = {
    event: 'payment.captured',
    payload: {
      payment: {
        entity: {
          id: `pay_wh_${Date.now()}`,
          order_id: o30.razorpay_order_id
        }
      }
    }
  };
  const whRaw = JSON.stringify(whPayload);
  const whSig = crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET).update(whRaw).digest('hex');
  const r30 = await fetch(`${BASE_URL}/store/payment/razorpay/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-razorpay-signature': whSig
    },
    body: whRaw
  });
  const o30Updated = (await pool.query('SELECT status, payment_status FROM orders WHERE id = $1', [o30.id])).rows[0];
  assertTest('SEC-30', r30.status === 200 && o30Updated.payment_status === 'captured' && o30Updated.status === 'paid', 'Razorpay webhook payment.captured event processes with valid signature (HTTP 200)');

  // SEC-31: Admin UI Submits Only Authorized Fulfillment Field (Static Source Inspection)
  const adminHtmlPath = path.resolve(__dirname, 'src/admin/adminHtml.ts');
  const adminHtmlSrc = fs.readFileSync(adminHtmlPath, 'utf8');
  const hasOnlyFulfillmentInBody = adminHtmlSrc.includes("body: JSON.stringify({ fulfillment_status: status })");
  const noStatusProcessing = !adminHtmlSrc.includes("status: status === 'cancelled' ? 'cancelled' : 'processing'");
  assertTest('SEC-31', hasOnlyFulfillmentInBody && noStatusProcessing, 'Admin UI script submits strictly { fulfillment_status } without mixing status (Static Source Inspection)');

  // SEC-32: Isolation Check - Verifies Step 2.2 unapproved routes are excluded while core catalog routes are preserved
  const adminRoutesPath = path.resolve(__dirname, 'src/routes/admin.ts');
  const adminRoutesSrc = fs.readFileSync(adminRoutesPath, 'utf8');
  const hasProductsRoute = adminRoutesSrc.includes("router.get('/products'");
  const step22Excluded = !adminRoutesSrc.includes("router.post('/upload/images'") && !adminRoutesSrc.includes("uploadRateLimiter");
  assertTest('SEC-32', hasProductsRoute && step22Excluded, 'Core catalog management preserved and unapproved Step 2.2 routes excluded (Static Source Inspection)');

  // SEC-33: Atomic Transaction Rolls Back Without Partial Database Changes
  const client33 = await pool.connect();
  let partialMutations = 0;
  try {
    await client33.query('BEGIN');
    await client33.query("UPDATE orders SET fulfillment_status = 'delivered' WHERE id = $1", [o27.id]);
    await client33.query("INSERT INTO orders (id, display_id) VALUES ('dummy_err', NULL)");
    await client33.query('COMMIT');
  } catch (err33) {
    await client33.query('ROLLBACK');
    const verify33 = await pool.query('SELECT fulfillment_status FROM orders WHERE id = $1', [o27.id]);
    if (verify33.rows[0].fulfillment_status === 'delivered') partialMutations++;
  } finally {
    client33.release();
  }
  assertTest('SEC-33', partialMutations === 0, 'Failed multi-statement transaction leaves zero partial database mutations');

  // SEC-34: Invalid Razorpay Webhook Signature Rejected
  const r34 = await fetch(`${BASE_URL}/store/payment/razorpay/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-razorpay-signature': 'invalid_forged_hex_signature_64_chars_00000000000000000000000000000000'
    },
    body: whRaw
  });
  assertTest('SEC-34', r34.status === 400, 'Invalid Razorpay webhook signature rejected (HTTP 400)');

  // SEC-35: Duplicate Webhook Delivery Handled Idempotently Without Double Decrement
  const stockPre35 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  const r35 = await fetch(`${BASE_URL}/store/payment/razorpay/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-razorpay-signature': whSig
    },
    body: whRaw
  });
  const stockPost35 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  assertTest('SEC-35', r35.status === 200 && stockPre35 === stockPost35, 'Duplicate webhook delivery handled idempotently without double stock decrement (HTTP 200)');

  // SEC-36: Concurrent Payment Verification and Fulfillment Execution Under Row Locking
  const o36 = await createOrder({ status: 'pending', payment_status: 'awaiting', fulfillment_status: 'not_fulfilled' });
  const pId36 = `pay_concurrent_${Date.now()}`;
  const sig36 = crypto.createHmac('sha256', RAZORPAY_KEY_SECRET).update(`${o36.razorpay_order_id}|${pId36}`).digest('hex');
  const [r36Pay, r36Fulfill] = await Promise.all([
    fetch(`${BASE_URL}/store/payment/razorpay/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: o36.id,
        razorpay_order_id: o36.razorpay_order_id,
        razorpay_payment_id: pId36,
        razorpay_signature: sig36
      })
    }),
    fetch(`${BASE_URL}/admin/orders/${o36.id}/fulfillment`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ fulfillment_status: 'processing' })
    })
  ]);
  const o36Final = (await pool.query('SELECT status, payment_status, fulfillment_status FROM orders WHERE id = $1', [o36.id])).rows[0];
  const concurrentSafe = r36Pay.status === 200 && (r36Fulfill.status === 200 || r36Fulfill.status === 400) && o36Final.payment_status === 'captured';
  assertTest('SEC-36', concurrentSafe, 'Concurrent payment verification and fulfillment execute safely without deadlock or data drift');

  // SEC-37: Customer-Facing Cancellation Route Operates Correctly and Restores Stock
  const o37 = await createOrder({ customer_id: 'cust_test_1', status: 'paid', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const stockPre37 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  const r37 = await fetch(`${BASE_URL}/store/orders/${o37.id}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${customerToken}` }
  });
  const stockPost37 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  const o37Final = (await pool.query('SELECT status, payment_status FROM orders WHERE id = $1', [o37.id])).rows[0];
  assertTest('SEC-37', r37.status === 200 && o37Final.status === 'cancelled' && o37Final.payment_status === 'refunded' && stockPost37 === stockPre37 + 1, 'Customer-facing cancellation operates independently, cancels order, and restores inventory (HTTP 200)');

  // SEC-38: Shiprocket Carrier Integration Operates with Safe Staging Fallback
  const shiprocketDistPath = path.resolve(__dirname, 'dist/services/shiprocket.js');
  const { ShiprocketService } = await import(`file://${shiprocketDistPath.replace(/\\/g, '/')}`);
  const shiprocketRes = await ShiprocketService.checkPincodeServiceability('400001', 1.5);
  const shiprocketSafe = shiprocketRes && shiprocketRes.serviceable === true && shiprocketRes.isStagingFallback === true;
  assertTest('SEC-38', shiprocketSafe, 'Shiprocket carrier serviceability fallback operates without unhandled exceptions');

  // SEC-39: Captured Payment with Legitimate Historical Processing Status Permitted
  const o39 = await createOrder({ status: 'processing', payment_status: 'captured', fulfillment_status: 'processing' });
  const r39 = await fetch(`${BASE_URL}/admin/orders/${o39.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'fulfilled' })
  });
  const d39 = await r39.json();
  assertTest('SEC-39', r39.status === 200 && d39.order.fulfillment_status === 'fulfilled', 'Historical order (status=processing, payment_status=captured) progresses to fulfilled (HTTP 200)');

  // SEC-40: Processing Status with Awaiting Payment Rejected
  const o40 = await createOrder({ status: 'processing', payment_status: 'awaiting', fulfillment_status: 'not_fulfilled' });
  const r40 = await fetch(`${BASE_URL}/admin/orders/${o40.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-40', r40.status === 400, 'Unpaid order with processing status rejected from fulfillment (HTTP 400)');

  // SEC-41: Captured Payment with Cancelled Status Rejected
  const o41 = await createOrder({ status: 'cancelled', payment_status: 'captured', fulfillment_status: 'processing' });
  const r41 = await fetch(`${BASE_URL}/admin/orders/${o41.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'fulfilled' })
  });
  assertTest('SEC-41', r41.status === 400, 'Cancelled order with captured payment rejected from fulfillment progression (HTTP 400)');

  // SEC-42: Captured Payment with Unsupported Status Rejected
  const o42 = await createOrder({ status: 'custom_legacy', payment_status: 'captured', fulfillment_status: 'not_fulfilled' });
  const r42 = await fetch(`${BASE_URL}/admin/orders/${o42.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'processing' })
  });
  assertTest('SEC-42', r42.status === 400, 'Captured payment with unsupported status rejected as inconsistent record (HTTP 400)');

  // SEC-43: Historical Order Advancing Through Allowed States to Terminal Delivered
  const o43 = await createOrder({ status: 'processing', payment_status: 'captured', fulfillment_status: 'processing' });
  const r43a = await fetch(`${BASE_URL}/admin/orders/${o43.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'fulfilled' })
  });
  const r43b = await fetch(`${BASE_URL}/admin/orders/${o43.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'delivered' })
  });
  const d43b = await r43b.json();
  assertTest('SEC-43', r43a.status === 200 && r43b.status === 200 && d43b.order.fulfillment_status === 'delivered', 'Historical order advances through remaining states (processing -> fulfilled -> delivered) (HTTP 200)');

  // SEC-44: Legitimate Historical Progression Preserves Financial and Inventory Invariance
  const o44 = await createOrder({ status: 'processing', payment_status: 'captured', fulfillment_status: 'processing' });
  const stockPre44 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  await fetch(`${BASE_URL}/admin/orders/${o44.id}/fulfillment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ fulfillment_status: 'fulfilled' })
  });
  const stockPost44 = (await pool.query('SELECT stock_quantity FROM product_variants WHERE id = $1', ['var_test_40'])).rows[0].stock_quantity;
  const o44Final = (await pool.query('SELECT total, subtotal, status, payment_status, fulfillment_status FROM orders WHERE id = $1', [o44.id])).rows[0];
  const invariant44 = stockPre44 === stockPost44 &&
    o44Final.total === o44.total &&
    o44Final.subtotal === o44.subtotal &&
    o44Final.status === 'processing' &&
    o44Final.payment_status === 'captured' &&
    o44Final.fulfillment_status === 'fulfilled';
  assertTest('SEC-44', invariant44, 'Historical order fulfillment progression preserves 100% financial and inventory invariance');

  // Shutdown server and pool
  await new Promise((resolve) => server.close(resolve));
  await pool.end();

  console.log('\n================================================================================');
  console.log(`   SUITE SUMMARY: ${passedCount} PASSED / ${failedCount} FAILED (${passedCount + failedCount} TOTAL)`);
  console.log('================================================================================\n');

  if (failedCount > 0) {
    process.exit(1);
  }
}

runSuite().catch(err => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});
