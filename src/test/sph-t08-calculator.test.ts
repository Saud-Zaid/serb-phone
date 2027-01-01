import { describe, expect, it } from "vitest";
import { press } from "@/components/apps/system/CalculatorApp";

type State = Parameters<typeof press>[0];

/** Presses each space-separated key, starting from a cleared calculator. */
function run(keys: string): string {
  const cleared = press({} as State, "AC");
  return keys.split(" ").reduce(press, cleared).display;
}

describe("SPH-T08 calculator plus/minus", () => {
  it("condition 1: 8 × ± 2 = gives -16", () => {
    expect(run("8 × ± 2 =")).toBe("-16");
  });

  it("condition 2: ± still negates a typed number", () => {
    expect(run("5 ±")).toBe("-5");
    expect(run("5 ± ±")).toBe("5");
    expect(run("8 × 2 ±")).toBe("-2");
    expect(run("8 × 2 ± =")).toBe("-16");
  });

  it("condition 2: ± still negates a result", () => {
    expect(run("2 + 3 = ±")).toBe("-5");
  });

  it("condition 2: 8 × ± = does not crash", () => {
    expect(Number.isFinite(Number(run("8 × ± =")))).toBe(true);
  });
});
