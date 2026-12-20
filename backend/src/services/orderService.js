import pool from "../config/db.js";
import {
  calculateEstimatedPickup,
  generateOrderCode,
} from "./businessLogic.js";

// function untuk membuat pesanan
export async function createOrder(payload) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const serviceRes = await client.query(
      "SELECT id, code, name, price, duration_hours FROM service_types WHERE id = $1",
      [payload.service_type_id],
    );

    if (serviceRes.rows.length === 0) {
      const err = new Error("Tipe layanan tidak ditemukan");
      err.statusCode = 404;
      throw err;
    }

    const service = serviceRes.rows[0];
    const receivedAt = new Date();
    const estimatedPickupAt = calculateEstimatedPickup(
      receivedAt,
      service.duration_hours,
    );

    const countRes = await client.query(
      `SELECT COUNT(*)::int AS total FROM orders WHERE DATE(received_at AT TIME ZONE 'Asia/Jakarta') = DATE($1 AT TIME ZONE 'Asia/Jakarta')`,
      [receivedAt.toISOString()],
    );

    const nextSeq = countRes.rows[0].total + 1;
    const orderCode = generateOrderCode(nextSeq, receivedAt);

    const insertRes = await client.query(
      `INSERT INTO orders (
        code,
        customer_name,
        customer_phone,
        shoe_brand,
        shoe_color,
        shoe_size,
        shoe_notes,
        service_type_id,
        total_price,
        payment_method,
        payment_status,
        order_status,
        received_at,
        estimated_pickup_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'LUNAS', 'DITERIMA', $11, $12)
      RETURNING *`,
      [
        orderCode,
        payload.customer_name,
        payload.customer_phone || null,
        payload.shoe_brand,
        payload.shoe_color || null,
        payload.shoe_size || null,
        payload.shoe_notes || null,
        service.id,
        service.price,
        payload.payment_method,
        receivedAt.toISOString(),
        estimatedPickupAt.toISOString(),
      ],
    );

    await client.query("COMMIT");
    const created = insertRes.rows[0];

    return {
      ...created,
      order_code: created.code,
      service_name: service.name,
      service_code: service.code,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// function untuk listOrder
export async function listOrders(searchQuery = "") {
  let queryText = `
    SELECT
      o.id,
      o.code,
      o.code AS order_code,
      o.customer_name,
      o.customer_phone,
      o.shoe_brand,
      o.shoe_color,
      o.shoe_size,
      o.shoe_notes,
      o.service_type_id,
      s.name AS service_name,
      s.code AS service_code,
      o.total_price,
      o.payment_method,
      o.payment_status,
      o.order_status,
      o.received_at,
      o.estimated_pickup_at,
      o.picked_up_at
    FROM orders o
    JOIN service_types s ON o.service_type_id = s.id
  `;

  const params = [];

  if (searchQuery.trim() !== "") {
    params.push(`%${searchQuery.trim()}%`);
    queryText += ` WHERE o.code ILIKE $1 OR o.customer_name ILIKE $1`;
  }

  queryText += ` ORDER BY o.received_at DESC`;

  const result = await pool.query(queryText, params);
  return result.rows;
}

// function untuk meng-Update status pesanan
export async function updateOrderStatus(orderId, nextStatus) {
  const pickedUpAtClause =
    nextStatus === "SUDAH_DIAMBIL"
      ? "COALESCE(picked_up_at, NOW())"
      : "picked_up_at";

  const result = await pool.query(
    `UPDATE orders SET order_status = $1, picked_up_at = ${pickedUpAtClause} WHERE id = $2 RETURNING *`,
    [nextStatus, orderId],
  );

  // validasi pesanan
  if (result.rows.length === 0) {
    const err = new Error("Pesanan tidak ditemukan");
    err.statusCode = 404;
    throw err;
  }

  const updated = result.rows[0];
  return {
    ...updated,
    order_code: updated.code,
  };
}
