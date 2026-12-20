import { useState } from 'react';
import { formatRupiah } from '../utils/formatters';

const INITIAL_FORM = {
  customer_name: '',
  customer_phone: '',
  shoe_brand: '',
  shoe_color: '',
  shoe_size: '',
  shoe_notes: '',
  service_type_id: '',
  payment_method: 'TUNAI',
};

export default function OrderForm({
  services,
  selectedServiceId,
  onSelectService,
  onSubmitOrder,
  isSubmitting,
}) {
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    service_type_id: selectedServiceId || '',
  });
  const [localError, setLocalError] = useState('');

  const activeServiceId = selectedServiceId || form.service_type_id;

  function handleChange(e) {
    const { name, value } = e.target;
    setLocalError('');
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'service_type_id') {
      onSelectService(Number(value));
    }
  }

  function handleServiceCardPick(id) {
    setLocalError('');
    setForm((prev) => ({ ...prev, service_type_id: id }));
    onSelectService(id);
  }

  function handlePaymentPick(method) {
    setLocalError('');
    setForm((prev) => ({ ...prev, payment_method: method }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.customer_name.trim() || !form.shoe_brand.trim() || !activeServiceId) {
      setLocalError('Nama pemilik, merek/identitas sepatu, dan tipe layanan wajib diisi.');
      return;
    }

    try {
      await onSubmitOrder({
        ...form,
        service_type_id: Number(activeServiceId),
      });
      setForm((prev) => ({
        ...INITIAL_FORM,
        service_type_id: activeServiceId,
        payment_method: prev.payment_method,
      }));
    } catch (err) {
      setLocalError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="brutal-box p-5 md:p-6 space-y-6">
      <div className="flex items-center justify-between border-b-2 border-black pb-3">
        <h2 className="text-xl font-black uppercase tracking-tight">
          1. Input Pesanan Baru
        </h2>
        <span className="bg-[#FFE600] border-2 border-black px-2.5 py-0.5 text-xs font-extrabold uppercase">
          1 Sepatu / Order
        </span>
      </div>

      {localError && (
        <div className="bg-[#FF90E8] border-2 border-black p-3 text-sm font-bold shadow-[3px_3px_0px_#000]">
          {localError}
        </div>
      )}

      {/* Identitas Pemilik */}
      <div className="space-y-3">
        <p className="text-xs font-black uppercase tracking-wider text-neutral-700">
          Identitas Pemilik
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">
              Nama Pemilik <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              name="customer_name"
              value={form.customer_name}
              onChange={handleChange}
              placeholder="Contoh: Raka Pratama"
              className="brutal-input"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              No. HP / WhatsApp
            </label>
            <input
              type="text"
              name="customer_phone"
              value={form.customer_phone}
              onChange={handleChange}
              placeholder="Contoh: 081234567890"
              className="brutal-input"
            />
          </div>
        </div>
      </div>

      {/* Identitas Sepatu */}
      <div className="space-y-3">
        <p className="text-xs font-black uppercase tracking-wider text-neutral-700">
          Identitas Sepatu
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-bold mb-1">
              Merek / Model Sepatu <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              name="shoe_brand"
              value={form.shoe_brand}
              onChange={handleChange}
              placeholder="Contoh: Nike Air Force 1"
              className="brutal-input"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Ukuran</label>
            <input
              type="text"
              name="shoe_size"
              value={form.shoe_size}
              onChange={handleChange}
              placeholder="Contoh: 42"
              className="brutal-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">Warna</label>
            <input
              type="text"
              name="shoe_color"
              value={form.shoe_color}
              onChange={handleChange}
              placeholder="Contoh: Putih / Hitam"
              className="brutal-input"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              Catatan Kondisi / Keluhan
            </label>
            <input
              type="text"
              name="shoe_notes"
              value={form.shoe_notes}
              onChange={handleChange}
              placeholder="Contoh: Noda lumpur di midsole"
              className="brutal-input"
            />
          </div>
        </div>
      </div>

      {/* Tipe Layanan: Biasa vs Express */}
      <div className="space-y-3">
        <p className="text-xs font-black uppercase tracking-wider text-neutral-700">
          Pilih Tipe Cuci <span className="text-red-600">*</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {services.map((srv) => {
            const isSelected = Number(activeServiceId) === Number(srv.id);
            return (
              <button
                type="button"
                key={srv.id}
                onClick={() => handleServiceCardPick(srv.id)}
                className={`text-left p-4 border-2 border-black transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFE600] shadow-[4px_4px_0px_#000] -translate-x-0.5 -translate-y-0.5'
                    : 'bg-white shadow-[2px_2px_0px_#000] hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-black uppercase">{srv.name}</span>
                  <span className="text-xs font-extrabold border border-black bg-white px-2 py-0.5">
                    {srv.duration_hours} Jam Kerja
                  </span>
                </div>
                <p className="mt-2 text-lg font-black">{formatRupiah(srv.price)}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pembayaran Manual: QRIS atau TUNAI (Langsung LUNAS di v1.0) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-black uppercase tracking-wider text-neutral-700">
            Pembayaran Manual (v1.0)
          </p>
          <span className="bg-[#A3E635] border-2 border-black px-2 py-0.5 text-xs font-black uppercase">
            Status: LUNAS
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {['QRIS', 'TUNAI'].map((method) => {
            const active = form.payment_method === method;
            return (
              <button
                type="button"
                key={method}
                onClick={() => handlePaymentPick(method)}
                className={`py-3 px-4 border-2 border-black font-black uppercase text-sm cursor-pointer ${
                  active
                    ? 'bg-[#93C5FD] shadow-[4px_4px_0px_#000]'
                    : 'bg-white shadow-[2px_2px_0px_#000] hover:bg-neutral-100'
                }`}
              >
                {method}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="brutal-btn w-full py-3.5 px-5 bg-[#FFE600] text-black text-base cursor-pointer"
      >
        {isSubmitting ? 'Menyimpan Pesanan...' : 'Simpan Order & Buat ID Pesanan'}
      </button>
    </form>
  );
}