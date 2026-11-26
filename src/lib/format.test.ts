import { describe, expect, it } from "vitest";
import { miliar, persen, rupiah } from "./format";

describe("Format angka Indonesia", () => {
  it("menampilkan nominal utuh untuk jejak hitung", () =>
    expect(rupiah(233648321804)).toBe("Rp233.648.321.804"));
  it("membulatkan angka kartu dalam miliar", () =>
    expect(miliar(355200000000)).toBe("Rp355,2 M"));
  it("mempertahankan tanda defisit", () =>
    expect(miliar(-15200000000)).toBe("Rp-15,2 M"));
  it("memakai koma untuk persentase", () =>
    expect(persen(12.75)).toBe("12,8%"));
});
