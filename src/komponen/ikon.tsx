import type { CSSProperties } from "react";
export function Ikon({ nama }: { nama: string }) {
  return (
    <i
      data-i={nama}
      aria-hidden="true"
      style={{ "--icon": `url(/aset/ikon/${nama}.svg)` } as CSSProperties}
    />
  );
}
