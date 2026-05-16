import * as Schema from "effect/Schema";

export class IOError extends Schema.TaggedErrorClass<IOError>()(
  "IoError",
  {},
) {}
