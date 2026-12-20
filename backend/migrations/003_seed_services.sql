INSERT INTO services (code, name, base_price, duration_hours)
VALUES
  ('FAST_CLEAN', 'Fast Clean', 25000, 24),
  ('DEEP_CLEAN', 'Deep Clean', 45000, 72),
  ('UNYELLOWING', 'Unyellowing', 55000, 96),
  ('EXPRESS', 'Express Service', 65000, 12)
ON CONFLICT (code) DO UPDATE
SET
  name = EXCLUDED.name,
  base_price = EXCLUDED.base_price,
  duration_hours = EXCLUDED.duration_hours;