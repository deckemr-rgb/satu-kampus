const bilangan = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
export const persen = (nilai: number) => bilangan.format(nilai) + "%";
export const rupiah = (nilai: number) =>
  "Rp" + new Intl.NumberFormat("id-ID").format(nilai);
export const miliar = (nilai: number) =>
  "Rp" + bilangan.format(nilai / 1_000_000_000) + " M";
