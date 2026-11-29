"use client";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { laporan } from "@/fitur/contoh-s0";
import { miliar, rupiah } from "@/lib/format";
import { useDetail } from "./detail";
export type LabelAngka = "Resmi" | "Estimasi" | "Simulasi" | "Asumsi";
export type JejakAngka = {
  nilai: number;
  label: LabelAngka;
  rumus: string;
  sumber: { judul: string; url?: string };
  snapshot: string;
};
export function Lencana({ label }: { label: LabelAngka }) {
  return (
    <Badge
      variant="outline"
      className={`label ${label === "Resmi" ? "" : "sim"}`}
    >
      {label}
    </Badge>
  );
}
export function jejakContoh(
  nilai: number,
  label: LabelAngka,
  rumus: string,
  tahun: number,
): JejakAngka {
  return {
    nilai,
    label,
    rumus,
    snapshot: `Desain S0 · basis ${tahun}`,
    sumber:
      label === "Resmi"
        ? { judul: "Laporan Keuangan Konsolidasian UGM 2024", url: laporan }
        : { judul: "Asumsi desain S0 · agregat ilustratif" },
  };
}
export function Angka({
  judul,
  angka,
  tampilan,
  tampilanDetail,
  children,
  className = "",
  labelTerpisah = false,
}: {
  judul: string;
  angka: JejakAngka;
  tampilan?: string;
  tampilanDetail?: string;
  children?: ReactNode;
  className?: string;
  labelTerpisah?: boolean;
}) {
  const buka = useDetail();
  const ringkas = tampilan ?? miliar(angka.nilai);
  return (
    <button
      type="button"
      className={className}
      aria-label={
        judul +
        ", " +
        ringkas +
        ", " +
        angka.label +
        ". Cara angka ini dihitung"
      }
      onClick={() =>
        buka({
          judul,
          isi: (
            <>
              <Lencana label={angka.label} />
              <div className="big">{tampilanDetail ?? rupiah(angka.nilai)}</div>
              <h3>Cara angka ini dihitung</h3>
              <p>{angka.rumus}</p>
              <p>
                {angka.sumber.url ? (
                  <a href={angka.sumber.url} target="_blank" rel="noreferrer">
                    {angka.sumber.judul}
                  </a>
                ) : (
                  angka.sumber.judul
                )}
              </p>
              <p>{angka.snapshot}</p>
            </>
          ),
        })
      }
    >
      {children ?? ringkas}
      {!labelTerpisah && <Lencana label={angka.label} />}
    </button>
  );
}
