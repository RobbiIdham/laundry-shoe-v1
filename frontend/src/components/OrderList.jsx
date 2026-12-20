import { useEffect, useState } from "react";
import { fetchOrders, updateOrderStatus } from "../services/orderApi.js";

const NEXT_STATUS_MAP = {
  DITERIMA: { next: "DICUCI", label: "Mulai Cuci" },
  DICUCI: { next: "SIAP_DIAMBIL", label: "Siap Diambil" },
  SIAP_DIAMBIL: { next: "SUDAH_DIAMBIL", label: "Sudah Diambil" },
};

const STATUS_BADGE_CLASS = {
  DITERIMA: "bg-[#93C5FD]",
  DICUCI: "bg-[#FFE600]",
  SIAP_DIAMBIL: "bg-[#A3E635]",
  SUDAH_DIAMBIL: "bg-[#E5E7EB]",
};

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function formatWIB(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export default function OrderList({ refreshKey = 0, onSelectReceipt }) {
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchOrders(searchQuery);
        if (active) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Gagal memuat daftar pesanan");
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, refreshKey]);

  async function handleStatusChange(orderId, nextStatus) {
    setUpdatingId(orderId);
    setError("");
    try {
      await updateOrderStatus(orderId, nextStatus);
      const latest = await fetchOrders(searchQuery);
      setOrders(Array.isArray(latest) ? latest : []);
    } catch (err) {
      setError(err.message || "Gagal memperbarui status pesanan");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="border-4 border-black bg-white p-4 shadow-[6px_6px_0px_#000]">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-black uppercase">Daftar Pesanan</h2>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari kode SH-... atau nama pelanggan"
          className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-sm font-semibold focus:outline-none sm:w-72"
        />
      </div>

      {loading && <p className="font-bold">Memuat pesanan...</p>}
      {!loading && error && (
        <div className="border-2 border-black bg-[#FF6B6B] p-3 font-bold text-black">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="border-2 border-dashed border-black p-6 text-center font-semibold">
          {searchQuery.trim()
            ? `Tidak ada pesanan untuk "${searchQuery.trim()}".`
            : "Belum ada pesanan masuk."}
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="grid gap-3">
          {orders.map((order) => {
            const nextAction = NEXT_STATUS_MAP[order.order_status];
            const badgeColor =
              STATUS_BADGE_CLASS[order.order_status] || "bg-[#A3E635]";

            return (
              <article
                key={order.id}
                className="border-2 border-black bg-[#FFFDF5] p-3 shadow-[4px_4px_0px_#000]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2">
                  <span className="border border-black bg-[#FFE600] px-2 py-0.5 font-mono text-sm font-black">
                    {order.code || order.order_code}
                  </span>
                  <span
                    className={`border border-black px-2 py-0.5 text-xs font-black uppercase ${badgeColor}`}
                  >
                    {order.order_status}
                  </span>
                </div>

                <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  <p>
                    <span className="font-bold">Pemilik:</span>{" "}
                    {order.customer_name}
                  </p>
                  <p>
                    <span className="font-bold">Sepatu:</span>{" "}
                    {order.shoe_brand}
                    {order.shoe_size ? ` (Size ${order.shoe_size})` : ""}
                  </p>
                  <p>
                    <span className="font-bold">Layanan:</span>{" "}
                    {order.service_name} —{" "}
                    <span className="font-bold">
                      {formatRupiah(order.total_price)}
                    </span>
                  </p>
                  <p>
                    <span className="font-bold">Ambil:</span>{" "}
                    {formatWIB(order.estimated_pickup_at)}
                  </p>
                </div>

                {order.picked_up_at && (
                  <p className="mt-2 text-xs font-bold text-neutral-700">
                    Diambil pada: {formatWIB(order.picked_up_at)}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectReceipt?.(order)}
                    className="border-2 border-black bg-[#93C5FD] px-3 py-1.5 text-xs font-black uppercase shadow-[3px_3px_0px_#000] transition-transform active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    Struk / Print
                  </button>

                  {nextAction ? (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() =>
                        handleStatusChange(order.id, nextAction.next)
                      }
                      className="border-2 border-black bg-[#FFE600] px-3 py-1.5 text-xs font-black uppercase shadow-[3px_3px_0px_#000] transition-transform active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-50"
                    >
                      {updatingId === order.id
                        ? "Menyimpan..."
                        : nextAction.label}
                    </button>
                  ) : (
                    <span className="border border-black bg-[#E5E7EB] px-2.5 py-1 text-xs font-black uppercase">
                      Selesai Diambil
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}