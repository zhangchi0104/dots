import os from "node:os";
import p from "node:path";
import * as Effect from "effect/Effect";
import { transformWithDefaultStrategies } from "./map-strategy.ts";

const joinToAnchor = (anchor: string, segments: ReadonlyArray<string>) =>
  p.isAbsolute(segments[0] ?? "")
    ? p.join(...segments)
    : p.join(anchor, ...segments);

export const toSymLinkPath = (
  sourcePath: string,
  anchor: string = os.homedir(),
) =>
  Effect.map(
    Effect.all(
      sourcePath
        .split(p.sep)
        .map((s, i, self) => ({ path: s, pos: i, len: self.length }))
        .map(transformWithDefaultStrategies),
    ),
    (segments) => joinToAnchor(anchor, segments),
  );
