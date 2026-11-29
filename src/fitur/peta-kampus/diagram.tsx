"use client";

import type { CSSProperties } from "react";
import { Angka, type JejakAngka } from "@/komponen/angka";

export const cacah = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
export type Sumber = {
  label: JejakAngka["label"];
  snapshot: string;
  judul: string;
  url?: string;
};

export function AngkaPeta({
  nama,
  nilai,
  tampil,
  sumber,
  rumus,
  kartu = false,
}: {
  nama: string;
  nilai: number;
  tampil: string;
  sumber: Sumber;
  rumus: string;
  kartu?: boolean;
}) {
  return (
    <Angka
      judul={nama}
      angka={{
        nilai,
        label: sumber.label,
        snapshot: sumber.snapshot,
        sumber,
        rumus,
      }}
      tampilan={tampil}
      tampilanDetail={tampil}
      className={kartu ? "peta-metrik" : "peta-angka"}
      labelTerpisah
    >
      {kartu ? (
        <>
          <small>{nama}</small>
          <strong>{tampil}</strong>
        </>
      ) : (
        tampil
      )}
    </Angka>
  );
}

export function DiagramBatang({
  judul,
  titik,
  aktif,
  pilih,
}: {
  judul: string;
  titik: { id: string; nama: string; nilai: number | null; tampil: string }[];
  aktif: string;
  pilih: (id: string) => void;
}) {
  const max = Math.max(1, ...titik.map((t) => Math.abs(t.nilai ?? 0)));
  return (
    <fieldset aria-label={judul} className="peta-batang">
      {titik.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-label={`${t.nama}, ${t.tampil}`}
          aria-pressed={t.id === aktif}
          className="peta-batang-titik"
          onClick={() => pilih(t.id)}
        >
          <span className="peta-batang-lajur">
            <i
              data-negatif={(t.nilai ?? 0) < 0}
              style={
                {
                  "--panjang": `${!t.nilai ? 0 : (100 * Math.abs(t.nilai)) / max}%`,
                } as CSSProperties
              }
            />
          </span>
          <small>{t.nama}</small>
        </button>
      ))}
    </fieldset>
  );
}
