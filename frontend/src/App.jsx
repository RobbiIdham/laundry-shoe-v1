import { useEffect, useMemo, useState } from "react";
import { createNewOrder, fetchServiceTypes } from "./services/orderApi";
import OrderForm from "./components/OrderForm";
import OrderSummaryCard from "./components/OrderSummaryCard";
import OrderReceiptModal from "./components/OrderReceiptModal";
import OrderList from "./components/OrderList";

export default function App() {
  const [activeTab, setActiveTab] = useState("kasir"); // 'kasir' | 'orders'
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [ordersRefreshKey, setOrdersRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadServices() {
      try {
        setLoadingServices(true);
        const data = await fetchServiceTypes();
        if (!active) return;
        setServices(data);
        if (data.length > 0) {
          setSelectedServiceId(data[0].id);
        }
      } catch (err) {
        if (active) setLoadError(err.message);
      } finally {
        if (active) setLoadingServices(false);
      }
    }
    loadServices();
    return () => {
      active = false;
    };
  }, []);

  const selectedService = useMemo(
    () =>
      services.find((s) => Number(s.id) === Number(selectedServiceId)) || null,
    [services, selectedServiceId],
  );

  async function handleCreateOrder(payload) {
    setIsSubmitting(true);
    try {
      const savedOrder = await createNewOrder(payload);
      setCreatedOrder(savedOrder);
      setOrdersRefreshKey((prev) => prev + 1);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen py-8 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="brutal-box p-5 md:p-6 bg-[#FF90E8] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-block bg-black text-white text-xs font-black uppercase px-2.5 py-1">
              Versi 1.0 • Kasir Cuci Sepatu
            </span>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight mt-2">
              Kasir Order Cuci Sepatu
            </h1>
          </div>
          <div className="bg-white border-2 border-black px-3.5 py-2 text-xs font-extrabold shadow-[3px_3px_0px_#000]">
            BUKA SETIAP HARI • 08:00 – 20:00
          </div>
        </header>

        {/* Navigasi Tab */}
        <nav className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("kasir")}
            className={`border-2 border-black px-4 py-2 text-sm font-black uppercase shadow-[4px_4px_0px_#000] ${
              activeTab === "kasir" ? "bg-[#FFE600]" : "bg-white"
            }`}
          >
            1. Input Pesanan Baru
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`border-2 border-black px-4 py-2 text-sm font-black uppercase shadow-[4px_4px_0px_#000] ${
              activeTab === "orders" ? "bg-[#A3E635]" : "bg-white"
            }`}
          >
            2. List Pesanan
          </button>
        </nav>

        {loadError && (
          <div className="brutal-box p-4 bg-[#FF6B6B] font-bold text-sm">
            Gagal memuat layanan dari backend: {loadError}. Pastikan server
            Node.js di port 5000 sudah berjalan.
          </div>
        )}

        {activeTab === "kasir" ? (
          loadingServices ? (
            <div className="brutal-box p-8 text-center font-black uppercase">
              Memuat data layanan...
            </div>
          ) : (
            <main className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2">
                <OrderForm
                  services={services}
                  selectedServiceId={selectedServiceId}
                  onSelectService={setSelectedServiceId}
                  onSubmitOrder={handleCreateOrder}
                  isSubmitting={isSubmitting}
                />
              </div>

              <div className="space-y-6">
                <OrderSummaryCard service={selectedService} />
              </div>
            </main>
          )
        ) : (
          <OrderList
            refreshKey={ordersRefreshKey}
            onSelectReceipt={(order) => setCreatedOrder(order)}
          />
        )}
      </div>

      <OrderReceiptModal
        order={createdOrder}
        onClose={() => setCreatedOrder(null)}
      />
    </div>
  );
}
