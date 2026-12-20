BEGIN;

-- 1. Tabel layanan & tarif dinamis
CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  base_price INTEGER NOT NULL DEFAULT 0,
  duration_hours INTEGER NOT NULL DEFAULT 48,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Penyesuaian tabel orders untuk multi-item & DP (1 kolom per statement)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(30);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'DITERIMA';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20) NOT NULL DEFAULT 'TUNAI';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) NOT NULL DEFAULT 'LUNAS';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_price INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS dp_amount INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_amount INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS remaining_amount INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS estimated_pickup_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS picked_up_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_status_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_total_price_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_dp_amount_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_paid_amount_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_remaining_amount_check;

ALTER TABLE orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('DITERIMA', 'DICUCI', 'SIAP_DIAMBIL', 'SUDAH_DIAMBIL'));

ALTER TABLE orders
  ADD CONSTRAINT orders_payment_status_check
  CHECK (payment_status IN ('BELUM_BAYAR', 'DP', 'LUNAS'));

ALTER TABLE orders
  ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IN ('TUNAI', 'QRIS'));

ALTER TABLE orders ADD CONSTRAINT orders_total_price_check CHECK (total_price >= 0);
ALTER TABLE orders ADD CONSTRAINT orders_dp_amount_check CHECK (dp_amount >= 0);
ALTER TABLE orders ADD CONSTRAINT orders_paid_amount_check CHECK (paid_amount >= 0);
ALTER TABLE orders ADD CONSTRAINT orders_remaining_amount_check CHECK (remaining_amount >= 0);

-- 3. Tabel detail sepatu per pesanan (multi-sepatu)
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
  service_name_snapshot VARCHAR(100) NOT NULL,
  shoe_brand VARCHAR(80) NOT NULL,
  shoe_color VARCHAR(50),
  shoe_size VARCHAR(20),
  shoe_notes TEXT,
  unit_price INTEGER NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);

COMMIT;