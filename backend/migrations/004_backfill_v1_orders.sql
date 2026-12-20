BEGIN;

-- samakan nominal pembayaran untuk baris v1 yang sudah ada
UPDATE orders
SET
    paid_amount = CASE
        WHEN payment_status = 'LUNAS' THEN total_price
        ELSE COALESCE(dp_amount, 0)
    END,
    remaining_amount = GREATEST(
        total_price - CASE
            WHEN payment_status = 'LUNAS' THEN total_price
            ELSE COALESCE(dp_amount, 0)
        END,
        0
    )
WHERE total_price > 0;

-- pindahkan data sepatu lama diorders ke order_item (jika kolom lama masih ada)
INSERT INTO order_items (
    order_id,
    service_name_snapshot,
    shoe_brand,
    shoe_color,
    shoe_size,
    shoe_notes,
    unit_price
)
SELECT
    o.id,
    COALESCE(NULLIF(o.service_name, ''), 'Layanan V1'),
    COALESCE(NULLIF(o.shoe_brand, ''), 'Sepatu'),
    o.shoe_color,
    o.shoe_size,
    o.shoe_notes,
    COALESCE(o.total_price, 0)
FROM orders o
WHERE NOT EXISTS (
    SELECT 1 FROM order_items oi WHERE oi.order_id = o.id   
);

COMMIT;