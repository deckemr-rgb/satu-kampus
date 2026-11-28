// Mesin hitung harus murni (§11.2): tanpa I/O, jam, acak, DB, atau implementasi konektor.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const folder = path.resolve("src/lib/simulator");
const sumber = readdirSync(folder)
  .filter(
    (n) =>
      n.endsWith(".ts") && !n.endsWith(".test.ts") && n !== "contoh.uji.ts",
  )
  .map((n) => [n, readFileSync(path.join(folder, n), "utf8")] as const);

describe("kemurnian mesin hitung", () => {
  it("tidak memakai jam, acak, berkas, jaringan, atau DB", () => {
    expect(sumber.length).toBeGreaterThan(5);
    for (const [n, isi] of sumber) {
      expect(isi, n).not.toMatch(
        /\bDate\b|Math\.random|randomUUID|performance\./,
      );
      expect(isi, n).not.toMatch(/from "node:|\bfetch\(|process\.env/);
      expect(isi, n).not.toMatch(
        /@\/lib\/db|konektor\/(dummy|csv|rest|pabrik)|@\/data\/seed/,
      );
    }
  });
});
