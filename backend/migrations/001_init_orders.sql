CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code VARCHAR(40) UNIQUE NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30),
  service_name VARCHAR(100),
  shoe_brand VARCHAR(80),
  shoe_color VARCHAR(50),
  shoe_size VARCHAR(20),
  shoe_notes TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'DITERIMA',
  payment_method VARCHAR(20) NOT NULL DEFAULT 'TUNAI',
  payment_status VARCHAR(20) NOT NULL DEFAULT 'LUNAS',
  total_price INTEGER NOT NULL DEFAULT 0,
  estimated_pickup_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);