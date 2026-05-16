import * as Schema from "effect/Schema";

const sourcePathPattern = /^(?!.*(?:^|[/\\])@[^/\\]*[/\\]).*$/;

export const SourcePath = Schema.String.check(
  Schema.isPattern(sourcePathPattern),
);
