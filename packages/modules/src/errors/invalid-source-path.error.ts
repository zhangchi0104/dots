import * as Schema from "effect/Schema";
export class InvalidSourcePath extends Schema.TaggedErrorClass<InvalidSourcePath>()(
  "InvalidSourcePath",
  {
    message: Schema.String,
    error: Schema.Defect,
  },
) {}
