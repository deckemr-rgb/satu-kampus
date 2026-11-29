export function hitungSubsidiSilang(celah: number, ukt: number) {
  const saldo = ukt - celah;
  return { saldo, untukOperasional: Math.max(0, saldo) };
}

export function opsiOperasional(defisit: number) {
  if (defisit <= 0) return [];

  const separuhBelanja = Math.ceil(defisit / 2);
  return [
    {
      nama: "Reprioritaskan belanja",
      uraian:
        "Tinjau pengadaan nonprioritas yang belum terikat. Gunakan pengurangan belanja tahun berjalan di luar efisiensi yang sudah dihitung.",
      belanja: defisit,
      penerimaan: 0,
    },
    {
      nama: "Tambah penerimaan non-UKT",
      uraian:
        "Uji penerimaan bersih dari kegiatan baru, seperti pelatihan profesi atau pemanfaatan fasilitas. Kurangi biaya pelaksanaan dan keluarkan penerimaan yang sudah masuk paket.",
      belanja: 0,
      penerimaan: defisit,
    },
    {
      nama: "Gabungkan keduanya",
      uraian:
        "Bagi target antara pengurangan belanja dan penerimaan bersih baru agar kebutuhan tiap sumber lebih kecil.",
      belanja: separuhBelanja,
      penerimaan: defisit - separuhBelanja,
    },
  ];
}
