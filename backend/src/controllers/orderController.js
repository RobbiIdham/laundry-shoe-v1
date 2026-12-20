import {
  createOrder,
  listOrders,
  updateOrderStatus,
} from "../services/orderService.js";

export async function storeOrder(req, res, next) {
  try {
    const order = await createOrder(req.validatedBody);
    res.status(201).json({ data: order });
  } catch (error) {
    next(error);
  }
}

export async function indexOrders(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const orders = await listOrders(q);
    res.json({ data: orders });
  } catch (error) {
    next(error);
  }
}

export async function patchOrderStatus(req, res, next) {
  try {
    const updated = await updateOrderStatus(
      req.validatedParams.id,
      req.validatedBody.order_status,
    );
    res.json({ data: updated });
  } catch (error) {
    next(error);
  }
}
