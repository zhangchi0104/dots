import os from "node:os";
import p from "node:path";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import { InvalidSourcePath } from "@/errors/invalid-source-path.error.js";

interface PathSegment {
  path: string;
  pos: number;
  len: number;
}

interface FileNameMatchRule {
  matches: (s: PathSegment) => boolean;
  transform: (s: PathSegment) => Effect.Effect<string, InvalidSourcePath>;
  precedence: number;
}

/**
 * The default fallback strategy matches any string and does not transform it.
 */
const DefaultFallbackStrategy: FileNameMatchRule = {
  matches: (_s: PathSegment) => true,
  transform: (s: PathSegment) => Effect.succeed(s.path),
  precedence: 0,
};

/**
 * The at prefix strategy matches strings that start with "@" and does not transform them.
 */
const AtPrefixStrategy: FileNameMatchRule = {
  matches: (s: PathSegment) => s.path.startsWith("@"),
  transform: (s: PathSegment) => Effect.sync(() => s.path.replace(/^@/, "")),
  precedence: 1,
};

/**
 * The _config_ directory strategy matches strings that are "_config_" and transforms them to the XDG config directory.
 */
const ConfigDirStrategy: FileNameMatchRule = {
  matches: (s: PathSegment) => s.path === "_config_" && s.pos === 0,
  transform: (_s: PathSegment) =>
    Effect.gen(function* () {
      return yield* Config.string("XDG_CONFIG_HOME").pipe(
        Config.withDefault(p.join(os.homedir(), ".config")),
      );
    }).pipe(
      Effect.catchTag("ConfigError", (e) =>
        Effect.fail(
          new InvalidSourcePath({
            message: `Config Error:	${e.message}`,
            error: e,
          }),
        ),
      ),
    ),
  precedence: 2,
};

const AllStrategies: FileNameMatchRule[] = [
  DefaultFallbackStrategy,
  AtPrefixStrategy,
  ConfigDirStrategy,
].sort((a, b) => b.precedence - a.precedence);

export const transformWithDefaultStrategies = Effect.fn(
  "transformWithDefaultStrategies",
)(function* (s: PathSegment) {
  for (const strategy of AllStrategies) {
    if (strategy.matches(s)) {
      return yield* strategy.transform(s);
    }
  }
  return yield* new InvalidSourcePath({
    message: `No matching strategy found for "${s}"`,
    error: undefined,
  });
});
