import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import { transformWithDefaultStrategies } from "./map-strategy.js";

describe("transformWithDefaultStrategies", () => {
  it.effect("should parse _config_ to ~/.config", () =>
    Effect.gen(function* () {
      const result = yield* transformWithDefaultStrategies({
        path: "_config_",
        pos: 0,
        len: 1,
      });
      expect(result).toEqual(path.join(os.homedir(), ".config"));
    }),
  );
  it.effect("should parse /tmp/_config_ as is", () =>
    Effect.gen(function* () {
      const inputPath = path.join("/tmp", "_config_");
      const result = yield* transformWithDefaultStrategies({
        path: inputPath,
        pos: 0,
        len: 1,
      });
      expect(result).toEqual(path.join(inputPath));
    }),
  );

  it.effect("should parse @data to data", () =>
    Effect.gen(function* () {
      const result = yield* transformWithDefaultStrategies({
        path: "@data",
        pos: 0,
        len: 1,
      });
      expect(result).toEqual("data");
    }),
  );
  it.effect("should treat fallback to as is", () =>
    Effect.gen(function* () {
      const result = yield* transformWithDefaultStrategies({
        path: "data",
        pos: 0,
        len: 1,
      });
      expect(result).toEqual("data");
    }),
  );
});
