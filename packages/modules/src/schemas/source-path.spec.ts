import { describe, expect, it } from "@effect/vitest";
import * as Schema from "effect/Schema";
import { SourcePath } from "./source-path.ts";

describe("SourcePath", () => {
  it("exports the source path schema", () => {
    expect(SourcePath).toBeDefined();
  });

  it("rejects paths with @-prefixed parent segments", () => {
    expect(
      Schema.decodeUnknownOption(SourcePath)("_config_/@lazyvim/init.lua")._tag,
    ).toBe("None");
  });

  it("allows an @-prefixed final segment", () => {
    expect(Schema.decodeUnknownSync(SourcePath)("_config_/@lazyvim")).toBe(
      "_config_/@lazyvim",
    );
  });

  it("supports Windows path separators", () => {
    expect(
      Schema.decodeUnknownOption(SourcePath)("_config_\\@lazyvim\\init.lua")
        ._tag,
    ).toBe("None");
    expect(Schema.decodeUnknownSync(SourcePath)("_config_\\@lazyvim")).toBe(
      "_config_\\@lazyvim",
    );
  });
});
