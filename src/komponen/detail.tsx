"use client";
import {
  createContext,
  type ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from "react";
import { Ikon } from "./ikon";

type Rincian = { judul: string; isi: ReactNode };
const BukaDetail = createContext<((r: Rincian) => void) | null>(null);
export function useDetail() {
  const buka = useContext(BukaDetail);
  if (!buka) throw new Error("Dialog detail membutuhkan ruang kerja.");
  return buka;
}
export function PenyediaDetail({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null),
    judulId = useId();
  const [r, set] = useState<Rincian | null>(null);
  function buka(detail: Rincian) {
    set(detail);
    ref.current?.showModal();
  }
  return (
    <BukaDetail.Provider value={buka}>
      {children}
      <dialog ref={ref} aria-labelledby={judulId}>
        <h2 id={judulId}>{r?.judul}</h2>
        {r?.isi}
        <button
          type="button"
          className="close"
          aria-label="Tutup dialog"
          onClick={() => ref.current?.close()}
        >
          <Ikon nama="x" />
        </button>
      </dialog>
    </BukaDetail.Provider>
  );
}
