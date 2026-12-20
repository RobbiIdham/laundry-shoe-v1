import { formatRupiah } from "../utils/formatters";

export default function OrderSummaryCard({ service }) {
  return (
    <div className="brutal-box p-5 md:p-6 bg-[#FFFDF7] space-y-4">
      <div className="border-b-2 border-black pb-3">
        <h2 className="text-lg font-black uppercase">
          2. Ringkasan & Estimasi
        </h2>
        <p className="text-xs font-semibold text-neutral-700 mt-1">
          Jam operasional toko: 08:00 – 20:00 WIB. Waktu selesai dihitung
          otomatis oleh server saat order dibuat.
        </p>
      </div>

      {service ? (
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="font-bold">Tipe Layanan</span>
            <span className="font-black uppercase">{service.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold">Durasi Kerja Efektif</span>
            <span className="font-extrabold">{service.duration_hours} jam</span>
          </div>
          <div className="flex justify-between items-center border-t-2 border-dashed border-black pt-3">
            <span className="text-base font-black uppercase">
              Total Bayar (LUNAS)
            </span>
            <span className="text-xl font-black bg-[#A3E635] border-2 border-black px-2.5 py-0.5">
              {formatRupiah(service.price)}
            </span>
          </div>
        </div>
      ) : (
        <p className="text-sm font-semibold text-neutral-600">
          Pilih tipe layanan (Biasa atau Express) untuk melihat rincian harga.
        </p>
      )}
    </div>
  );
}
