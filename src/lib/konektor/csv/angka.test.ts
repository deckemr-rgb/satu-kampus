import { describe, expect, it } from "vitest";
import { dariRupiah, keBulat, keRupiah } from "./angka";

const ok = (x: ReturnType<typeof keRupiah>) => (x.ok ? x.nilai : x.pesan);

describe("keRupiah", () => {
  it("format id-ID: titik ribuan, koma desimal, satuan juta", () => {
    expect(ok(keRupiah("1.096.612,658187", "juta", "id-ID"))).toBe(
      1_096_612_658_187,
    );
    expect(ok(keRupiah("1.234.567", "rupiah", "id-ID"))).toBe(1_234_567);
    expect(ok(keRupiah("12,5", "juta", "id-ID"))).toBe(12_500_000);
    expect(ok(keRupiah("Rp 1.500", "ribu", "id-ID"))).toBe(1_500_000);
    expect(ok(keRupiah("-2.500,5", "ribu", "id-ID"))).toBe(-2_500_500);
  });

  it("format polos: tanpa pemisah ribuan, titik desimal", () => {
    expect(ok(keRupiah("1096612.658187", "juta", "polos"))).toBe(
      1_096_612_658_187,
    );
    expect(ok(keRupiah("17500000", "rupiah", "polos"))).toBe(17_500_000);
  });

  it("menolak angka yang tidak menghasilkan rupiah utuh", () => {
    expect(keRupiah("1,5", "rupiah", "id-ID").ok).toBe(false);
    expect(keRupiah("0,0000001", "juta", "id-ID").ok).toBe(false);
  });

  it("menolak campuran format dengan pesan yang membantu", () => {
    const a = keRupiah("1.234.567", "rupiah", "polos");
    expect(a.ok).toBe(false);
    if (!a.ok) expect(a.pesan).toContain("id-ID");
    const b = keRupiah("12.5", "juta", "id-ID");
    expect(b.ok).toBe(false);
    if (!b.ok) expect(b.pesan).toContain("koma");
    expect(keRupiah("1.23.456", "rupiah", "id-ID").ok).toBe(false);
    expect(keRupiah("abc", "rupiah", "id-ID").ok).toBe(false);
    expect(keRupiah("", "rupiah", "id-ID").ok).toBe(false);
  });

  it("menolak nilai di atas 9×10¹⁵ rupiah", () => {
    expect(keRupiah("9.000.000.001", "juta", "id-ID").ok).toBe(false);
  });

  it("ekspor lalu impor kembali menghasilkan nilai yang sama untuk semua satuan dan format", () => {
    const nilai = [
      0, 1, 999, 1_000, 1_000_001, 12_345_678_901, -7_654_321,
      3_463_213_969_077, 8_999_999_999_999_999,
    ];
    for (const n of nilai)
      for (const s of ["rupiah", "ribu", "juta", "miliar"] as const)
        for (const f of ["id-ID", "polos"] as const)
          expect(
            ok(keRupiah(dariRupiah(n, s, f), s, f)),
            `${n} ${s} ${f}`,
          ).toBe(n);
  });
});

describe("keBulat", () => {
  it("menerima pemisah ribuan pada id-ID dan menolak desimal", () => {
    expect(keBulat("8.728", "id-ID")).toEqual({ ok: true, nilai: 8728 });
    expect(keBulat("8728", "polos")).toEqual({ ok: true, nilai: 8728 });
    expect(keBulat("8,5", "id-ID").ok).toBe(false);
    expect(keBulat("8.728", "polos").ok).toBe(false);
  });
});
