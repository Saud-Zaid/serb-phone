import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PHOTO_ASSET_MAP } from "@/data/serbData";

describe("gallery photos", () => {
  it("come from files that are in the repo", () => {
    const urls = Object.values(PHOTO_ASSET_MAP).flat();
    expect(urls).toHaveLength(7);
    expect(urls.filter((url) => !existsSync(join(process.cwd(), url)))).toEqual([]);
  });
});
