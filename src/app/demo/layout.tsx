import type { ReactNode } from "react";
import { RuangKerja } from "@/komponen/ruang-kerja";
export default function DemoLayout({ children }: { children: ReactNode }) {
  return <RuangKerja>{children}</RuangKerja>;
}
