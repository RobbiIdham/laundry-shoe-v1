import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatDateTimeID, formatRupiah } from "../utils/formatters";

export default function OrderReceiptModal({ order, onClose }) {
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    if (!order) return undefined;

    function handleAfterPrint() {
      setIsPrinting(false);
    }

    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [order]);

  if (!order) return null;

  const orderCode = order.code || order.order_code;

  function handlePrintTwoSheets() {
    setIsPrinting(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 print:hidden">
        <div className="brutal-box max-h-[90vh] w-full max-w-md space-y-5 overflow-y-auto bg-white p-6">
          <div className="flex items-start justify-between border-b-2 border-black pb-3">
            <div>
              <span className="border-2 border-black bg-[#A3E635] px-2 py-0.5 text-xs font-black uppercase">
                Order Tersimpan • {order.payment_status}
              </span>
              <h3 className="mt-2 text-xl font-black uppercase">
                Bukti & ID Pesanan
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="brutal-btn cursor-pointer bg-white px-2.5 py-1 text-sm"
            >
              ✕
            </button>
          </div>

          <div className="border-2 border-black bg-[#FFE600] p-4 text-center shadow-[3px_3px_0px_#000]">
            <p className="text-xs font-extrabold uppercase">
              Nomor / ID Pesanan
            </p>
            <p className="mt-1 font-mono text-2xl font-black tracking-wider">
              {orderCode}
            </p>
          </div>

          <div className="space-y-2 border-y-2 border-black py-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-bold text-neutral-700">Pemilik:</span>
              <span className="text-right font-black">
                {order.customer_name}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-bold text-neutral-700">Sepatu:</span>
              <span className="text-right font-black">
                {order.shoe_brand}
                {order.shoe_color ? ` • ${order.shoe_color}` : ""}
                {order.shoe_size ? ` (Size ${order.shoe_size})` : ""}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-bold text-neutral-700">Layanan:</span>
              <span className="text-right font-black uppercase">
                {order.service_name || "-"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-bold text-neutral-700">Pembayaran:</span>
              <span className="text-right font-black">
                {order.payment_method} ({formatRupiah(order.total_price)})
              </span>
            </div>
            <div className="flex justify-between gap-2 pt-1">
              <span className="font-bold text-neutral-700">Bisa Diambil:</span>
              <span className="border border-black bg-[#93C5FD] px-2 py-0.5 text-right font-black">
                {formatDateTimeID(order.estimated_pickup_at)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handlePrintTwoSheets}
              className="brutal-btn w-full cursor-pointer bg-[#93C5FD] py-2.5 text-sm"
            >
              Print 2 Lembar (Bukti & Sepatu)
            </button>

            <button
              type="button"
              onClick={onClose}
              className="brutal-btn w-full cursor-pointer bg-[#FFE600] py-3 text-sm"
            >
              Selesai & Lanjut Order Baru
            </button>
          </div>
        </div>
      </div>

      {createPortal(
        <div
          id="receipt-print-root"
          className={
            isPrinting ? "receipt-print-active" : "receipt-print-hidden"
          }
        >
          <section className="print-sheet">
            <p className="sheet-label">Lembar 1/2 • Bukti Pegangan Pelanggan</p>
            <h4 className="sheet-title">Kasir Cuci Sepatu</h4>
            <p className="sheet-code">{orderCode}</p>
            <div className="sheet-body">
              <p>
                <strong>Pemilik:</strong> {order.customer_name}
              </p>
              <p>
                <strong>Sepatu:</strong> {order.shoe_brand}
                {order.shoe_size ? ` (Size ${order.shoe_size})` : ""}
              </p>
              <p>
                <strong>Layanan:</strong> {order.service_name || "-"}
              </p>
              <p>
                <strong>Pembayaran:</strong> {order.payment_method} •{" "}
                {order.payment_status} ({formatRupiah(order.total_price)})
              </p>
              <p>
                <strong>Estimasi Ambil:</strong>{" "}
                {formatDateTimeID(order.estimated_pickup_at)}
              </p>
            </div>
          </section>

          <section className="print-sheet">
            <p className="sheet-label">Lembar 2/2 • Label Identitas Sepatu</p>
            <p className="sheet-code">{orderCode}</p>
            <div className="sheet-body">
              <p>
                <strong>Pemilik:</strong> {order.customer_name}
                {order.customer_phone ? ` (${order.customer_phone})` : ""}
              </p>
              <p>
                <strong>Merek:</strong> {order.shoe_brand}
              </p>
              <p>
                <strong>Warna / Ukuran:</strong> {order.shoe_color || "-"} /{" "}
                {order.shoe_size || "-"}
              </p>
              <p>
                <strong>Layanan:</strong> {order.service_name || "-"}
              </p>
              <p>
                <strong>Catatan:</strong> {order.shoe_notes || "-"}
              </p>
              <p>
                <strong>Estimasi Ambil:</strong>{" "}
                {formatDateTimeID(order.estimated_pickup_at)}
              </p>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
