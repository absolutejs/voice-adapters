import { expect, test } from "bun:test";
import { Type } from "typebox";
import { Value } from "typebox/value";
import { manifest } from "../src/manifest";

// @absolutejs/manifest 0.10 validates settings and tool inputs with typebox
// 1.x, which only recognises schemas built by typebox 1.x itself.

test("the manifest settings are a typebox 1.x object schema", () => {
  expect(Type.IsObject(manifest.settings)).toBe(true);
});

test("every tool input is a typebox 1.x object or union schema", () => {
  for (const [name, tool] of Object.entries(manifest.tools ?? {})) {
    expect({
      name,
      typebox: Type.IsObject(tool.input) || Type.IsUnion(tool.input),
    }).toEqual({ name, typebox: true });
  }
});

for (const implementation of manifest.implements ?? []) {
  test(`${implementation.factory} settings are typebox 1.x and apply their defaults`, () => {
    const { settings } = implementation;
    expect(Type.IsObject(settings)).toBe(true);
    if (!Type.IsObject(settings)) return;

    const expected: Record<string, unknown> = {};
    for (const [key, property] of Object.entries(settings.properties)) {
      if ("default" in property) expected[key] = property.default;
    }
    expect(Value.Default(settings, {})).toEqual(expected);
  });
}
