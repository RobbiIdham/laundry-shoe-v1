const VALID_PAYMENT_METHODS = ["QRIS", "TUNAI"];
const VALID_ORDER_STATUSES = [
  "DITERIMA",
  "DICUCI",
  "SIAP_DIAMBIL",
  "SUDAH_DIAMBIL",
];

function cleanString(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export function validateCreateOrder(req, res, next) {
  const customerName = cleanString(req.body.customer_name, 100);
  const customerPhone = cleanString(req.body.customer_phone, 30);
  const shoeBrand = cleanString(req.body.shoe_brand, 80);
  const shoeColor = cleanString(req.body.shoe_color, 40);
  const shoeSize = cleanString(req.body.shoe_size, 20);
  const shoeNotes = cleanString(req.body.shoe_notes, 500);
  const serviceTypeId = Number(req.body.service_type_id);
  const paymentMethod =
    typeof req.body.payment_method === "string"
      ? req.body.payment_method.trim().toUpperCase()
      : "";

  const errors = [];
  if (!customerName) errors.push("Nama pemilik wajib diisi");
  if (!shoeBrand) errors.push("Merek/identitas sepatu wajib diisi");
  if (!Number.isInteger(serviceTypeId) || serviceTypeId <= 0) {
    errors.push("Tipe layanan tidak valid");
  }
  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    errors.push("Metode pembayaran harus QRIS atau TUNAI");
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Validasi gagal", details: errors });
  }

  req.validatedBody = {
    customer_name: customerName,
    customer_phone: customerPhone || null,
    shoe_brand: shoeBrand,
    shoe_color: shoeColor || null,
    shoe_size: shoeSize || null,
    shoe_notes: shoeNotes || null,
    service_type_id: serviceTypeId,
    payment_method: paymentMethod,
  };

  return next();
}

export function validateUpdateStatus(req, res, next) {
  const orderId = Number(req.params.id);
  const orderStatus =
    typeof req.body.order_status === "string"
      ? req.body.order_status.trim().toUpperCase()
      : "";

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({ error: "ID pesanan tidak valid" });
  }

  if (!VALID_ORDER_STATUSES.includes(orderStatus)) {
    return res.status(400).json({ error: "Status pesanan tidak valid" });
  }

  req.validatedParams = { id: orderId };
  req.validatedBody = { order_status: orderStatus };
  return next();
}
