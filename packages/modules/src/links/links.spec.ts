import os from "node:os";
import path from "node:path";
import { BunPath } from "@effect/platform-bun";
import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { toSymLinkPath } from "./links.js";

describe("toSymLinkPath", () => {
  it.effect(
    "should convert simple path to a path relative to home directory",
    () =>
      Effect.gen(function* () {
        const homeDir = os.homedir();
        const inputPath = path.join("foo", "bar");
        expect(yield* toSymLinkPath(inputPath)).toBe(
          path.join(homeDir, "foo", "bar"),
        );
      }).pipe(Effect.provide(BunPath.layer)),
  );

  it.effect("should strip leading @ from path", () =>
    Effect.gen(function* () {
      const homeDir = os.homedir();
      const inputPath = path.join("@foo");
      expect(yield* toSymLinkPath(inputPath)).toBe(path.join(homeDir, "foo"));
    }).pipe(Effect.provide(BunPath.layer)),
  );

  it.effect("should treat _config_ to ~/.config/", () =>
    Effect.gen(function* () {
      const homeDir = os.homedir();
      const inputPath = path.join("_config_", "foo");
      expect(yield* toSymLinkPath(inputPath)).toBe(
        path.join(homeDir, ".config", "foo"),
      );
    }).pipe(Effect.provide(BunPath.layer)),
  );
  it.effect("should not parse config in the middle", () =>
    Effect.gen(function* () {
      const inputPath = path.join("/tmp", "_config_");
      expect(yield* toSymLinkPath(inputPath)).toBe(
        path.join(os.homedir(), inputPath),
      );
    }),
  );

  it.effect("should follow two rules at the same time", () =>
    Effect.gen(function* () {
      const homeDir = os.homedir();
      const inputPath = path.join("_config_", "@foo");
      expect(yield* toSymLinkPath(inputPath)).toBe(
        path.join(homeDir, ".config", "foo"),
      );
    }).pipe(Effect.provide(BunPath.layer)),
  );
});
