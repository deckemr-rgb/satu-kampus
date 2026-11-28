import { describe, expect, it } from "vitest";
import { bulatkanBagian } from "./jejak";

describe("bulatkanBagian", () => {
  it("jumlah bagian sama dengan total, sisa ke pecahan terbesar", () => {
    expect(bulatkanBagian([1.4, 1.4, 1.2], 4)).toEqual([2, 1, 1]);
    expect(bulatkanBagian([0.5, 0.5], 1)).toEqual([1, 0]);
    expect(bulatkanBagian([3, 4], 7)).toEqual([3, 4]);
    expect(bulatkanBagian([], 0)).toEqual([]);
  });

  it("mengurangi bagian bila total lebih kecil dari jumlah pembulatan ke bawah", () => {
    expect(bulatkanBagian([2.9, 2.1], 4)).toEqual([2, 2]);
  });
});
