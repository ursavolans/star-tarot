import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import {
  ACCESS_PASSCODE_PREFIX,
  hashAccessPasscode,
  normalizeAccessHash,
  sha256Hex,
  verifyAccessPasscode,
} from "./access.ts";

describe("access passcode hashing", () => {
  it("matches standard SHA-256 vectors and node:crypto for ASCII, Cyrillic, and multi-block strings", () => {
    expect(sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );

    const samples = [
      "synthetic-passcode-123",
      "звездное-таро-2027",
      "a".repeat(200),
      "with spaces & symbols !@#$%",
    ];
    for (const sample of samples) {
      const expected = createHash("sha256")
        .update(`${ACCESS_PASSCODE_PREFIX}${sample}`, "utf8")
        .digest("hex");
      expect(hashAccessPasscode(sample)).toBe(expected);
      expect(verifyAccessPasscode(sample, expected)).toBe(true);
      expect(verifyAccessPasscode(`${sample}x`, expected)).toBe(false);
    }
  });

  it("normalizes valid hex hashes and rejects malformed values", () => {
    const hash = hashAccessPasscode("demo-pass");
    expect(normalizeAccessHash(`  ${hash.toUpperCase()}  `)).toBe(hash);
    expect(normalizeAccessHash("")).toBeNull();
    expect(normalizeAccessHash("not-a-hash")).toBeNull();
    expect(verifyAccessPasscode("", hash)).toBe(false);
    expect(verifyAccessPasscode("demo-pass", "invalid")).toBe(false);
  });
});
