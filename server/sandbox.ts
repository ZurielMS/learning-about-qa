import { Router } from 'express';

interface SandboxProduct {
  id: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

interface SandboxOrder {
  id: number;
  productId: number;
  quantity: number;
  coupon: string | null;
  subtotal: number;
  discount: number;
  total: number;
  status: 'pending' | 'paid' | 'shipped';
  createdAt: string;
}

const PRODUCTS: SandboxProduct[] = [
  { id: 1, sku: 'QA-KB-01', name: 'Teclado Mecánico Testing Pro', category: 'hardware', price: 89.99, stock: 12 },
  { id: 2, sku: 'QA-BK-02', name: 'Guía Práctica de Automatización E2E', category: 'books', price: 34.5, stock: 40 },
  { id: 3, sku: 'QA-MN-03', name: 'Monitor 27" IPS para DevTools', category: 'hardware', price: 249.0, stock: 5 },
  { id: 4, sku: 'QA-ST-04', name: 'Pack Stickers "It Works on My Machine"', category: 'merch', price: 9.99, stock: 0 },
];

const ordersStore: SandboxOrder[] = [
  {
    id: 101,
    productId: 2,
    quantity: 1,
    coupon: null,
    subtotal: 34.5,
    discount: 0,
    total: 34.5,
    status: 'paid',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
];
let nextOrderId = 102;

export function createSandboxRouter(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Learning About QA - Sandbox REST API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/products', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.toLowerCase() : '';
    const items = category
      ? PRODUCTS.filter((p) => p.category.toLowerCase() === category)
      : PRODUCTS;
    res.json({ count: items.length, items });
  });

  router.get('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'INVALID_ID', message: 'El parámetro id debe ser un entero positivo.' });
      return;
    }
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({ error: 'PRODUCT_NOT_FOUND', message: `No existe producto con id ${id}.` });
      return;
    }
    res.json(product);
  });

  router.get('/orders', (_req, res) => {
    res.json({ count: ordersStore.length, items: ordersStore });
  });

  router.post('/orders', (req, res) => {
    const { productId, quantity, coupon } = req.body ?? {};
    const errors: string[] = [];

    if (typeof productId !== 'number' || !Number.isInteger(productId)) {
      errors.push('productId es requerido y debe ser un número entero.');
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      errors.push('quantity debe ser un entero entre 1 y 50.');
    }
    if (errors.length > 0) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: errors });
      return;
    }

    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'PRODUCT_NOT_FOUND', message: 'El producto solicitado no existe.' });
      return;
    }
    if (product.stock < quantity) {
      res.status(409).json({
        error: 'OUT_OF_STOCK',
        message: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}.`,
      });
      return;
    }

    const subtotal = Number((product.price * quantity).toFixed(2));
    const normalizedCoupon = typeof coupon === 'string' ? coupon.trim().toUpperCase() : null;
    let discount = 0;
    if (normalizedCoupon === 'QA10') {
      discount = Number((subtotal * 0.1).toFixed(2));
    } else if (normalizedCoupon && normalizedCoupon.length > 0) {
      res.status(422).json({
        error: 'INVALID_COUPON',
        message: `El cupón "${normalizedCoupon}" no es válido. Prueba con "QA10" o déjalo vacío.`,
      });
      return;
    }

    const order: SandboxOrder = {
      id: nextOrderId++,
      productId,
      quantity,
      coupon: normalizedCoupon,
      subtotal,
      discount,
      total: Number((subtotal - discount).toFixed(2)),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    ordersStore.push(order);
    res.status(201).json(order);
  });

  router.put('/orders/:id', (req, res) => {
    const id = Number(req.params.id);
    const order = ordersStore.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'ORDER_NOT_FOUND', message: `Orden ${id} no encontrada.` });
      return;
    }
    const { status } = req.body ?? {};
    if (status !== 'pending' && status !== 'paid' && status !== 'shipped') {
      res.status(400).json({
        error: 'INVALID_STATUS',
        message: 'status debe ser "pending", "paid" o "shipped".',
      });
      return;
    }
    order.status = status;
    res.json(order);
  });

  router.delete('/orders/:id', (req, res) => {
    const id = Number(req.params.id);
    const idx = ordersStore.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'ORDER_NOT_FOUND', message: `Orden ${id} no encontrada.` });
      return;
    }
    const [removed] = ordersStore.splice(idx, 1);
    res.json({ deleted: true, orderId: removed.id });
  });

  router.get('/auth-check', (req, res) => {
    const header = req.headers.authorization;
    if (header !== 'Bearer qa-secret-token') {
      res.status(401).json({
        error: 'UNAUTHORIZED',
        hint: 'Envía el header Authorization: Bearer qa-secret-token',
      });
      return;
    }
    res.json({
      authorized: true,
      role: 'qa_engineer',
      scopes: ['read:orders', 'write:orders'],
    });
  });

  // Read-only in-memory SQL QA sandbox
  router.post('/sql', async (req, res) => {
    const rawSql = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!rawSql) {
      res.status(400).json({ error: 'Escribe una consulta SQL SELECT para ejecutar.' });
      return;
    }

    const normalized = rawSql.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '').trim();
    if (!/^(SELECT|WITH)\b/i.test(normalized)) {
      res.status(400).json({
        error: 'Por seguridad del laboratorio, solo se permiten consultas de lectura (SELECT / WITH).',
      });
      return;
    }
    if (normalized.includes(';') && normalized.indexOf(';') < normalized.length - 1) {
      res.status(400).json({ error: 'Ejecuta una sola sentencia SQL por consulta.' });
      return;
    }

    try {
      const { DatabaseSync } = await import('node:sqlite');
      const mem = new DatabaseSync(':memory:');
      mem.exec(`
        CREATE TABLE users (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          plan TEXT NOT NULL,
          active INTEGER NOT NULL
        );
        CREATE TABLE orders (
          id INTEGER PRIMARY KEY,
          user_id INTEGER NOT NULL,
          total REAL NOT NULL,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
        CREATE TABLE payments (
          id INTEGER PRIMARY KEY,
          order_id INTEGER NOT NULL,
          amount REAL NOT NULL,
          method TEXT NOT NULL,
          approved INTEGER NOT NULL
        );

        INSERT INTO users VALUES
          (1, 'Ana López', 'ana@tienda.dev', 'pro', 1),
          (2, 'Carlos Ruiz', 'carlos@tienda.dev', 'free', 1),
          (3, 'Carlos Ruiz Dup', 'carlos@tienda.dev', 'free', 0),
          (4, 'Sofía Méndez', 'sofia@tienda.dev', 'enterprise', 1);

        INSERT INTO orders VALUES
          (101, 1, 120.00, 'paid', '2026-11-28'),
          (102, 2, 45.50, 'paid', '2026-11-29'),
          (103, 99, 89.00, 'paid', '2026-11-30'),
          (104, 4, -25.00, 'refunded', '2026-12-01'),
          (105, 1, 200.00, 'pending', '2026-12-02');

        INSERT INTO payments VALUES
          (501, 101, 120.00, 'card', 1),
          (502, 102, 40.00, 'card', 1),
          (503, 103, 89.00, 'paypal', 1),
          (504, 105, 200.00, 'card', 0);
      `);

      const rows = mem.prepare(normalized.replace(/;$/, '')).all() as Record<string, unknown>[];
      const limited = rows.slice(0, 100);
      const columns = limited.length > 0 ? Object.keys(limited[0]) : [];
      mem.close();
      res.json({ columns, rows: limited, totalRows: rows.length });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error ejecutando consulta SQL.';
      res.status(400).json({ error: message });
    }
  });

  return router;
}
