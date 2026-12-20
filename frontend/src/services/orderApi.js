import { API_BASE_URL } from "../config/api.js";

async function parseResponse(res) {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      Array.isArray(json.details) && json.details.length > 0
        ? json.details.join(", ")
        : json.error || "Terjadi kesalahan pada server";

    throw new Error(message);
  }
  return json.data;
}

export async function fetchServiceTypes() {
  const res = await fetch(`${API_BASE_URL}/services`);
  return parseResponse(res);
}

export async function createNewOrder(payload) {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}
export async function fetchOrders(query = "") {
  const trimmed = typeof query === "string" ? query.trim() : "";
  const url = trimmed
    ? `${API_BASE_URL}/orders?q=${encodeURIComponent(trimmed)}`
    : `${API_BASE_URL}/orders`;

  const res = await fetch(url);
  return parseResponse(res);
}

export async function updateOrderStatus(orderId, orderStatus) {
  const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ order_status: orderStatus }),
  });

  return parseResponse(res);
}
