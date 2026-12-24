import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  loadSchema,
  createValidator,
  withCanvas,
} from "../helpers/validator.js";

const schema = loadSchema("definition.json");
const validate = createValidator(schema);

describe("definition.json colors", () => {
  describe("valid colors", () => {
    it("accepts empty colors object", () => {
      assert.equal(validate(withCanvas({ colors: {} })), true);
    });

    it("accepts color group with values", () => {
      const data = withCanvas({
        colors: { skin: { values: ["#ff0000", "#00ff00"] } },
      });
      assert.equal(validate(data), true);
    });

    it("accepts hex with #", () => {
      const data = withCanvas({
        colors: { skin: { values: ["#ff0000"] } },
      });
      assert.equal(validate(data), true);
    });

    it("accepts notEqualTo with valid name pattern", () => {
      const data = withCanvas({
        colors: {
          skin: { values: ["#ff0000"], notEqualTo: ["hair"] },
        },
      });
      assert.equal(validate(data), true);
    });

    it("accepts contrastTo with valid name pattern", () => {
      const data = withCanvas({
        colors: {
          skin: { values: ["#ff0000"], contrastTo: "background" },
        },
      });
      assert.equal(validate(data), true);
    });

    it("accepts 4-digit hex in values", () => {
      const data = withCanvas({
        colors: { skin: { values: ["#fff0"] } },
      });
      assert.equal(validate(data), true);
    });
  });

  describe("invalid colors", () => {
    it("rejects missing values", () => {
      const data = withCanvas({
        colors: { skin: {} },
      });
      assert.equal(validate(data), false);
    });

    it("rejects color group with empty values array", () => {
      const data = withCanvas({
        colors: { skin: { values: [] } },
      });
      assert.equal(validate(data), false);
    });

    it("rejects hex without # (leading hash is required)", () => {
      const data = withCanvas({
        colors: { skin: { values: ["ff0000"] } },
      });
      assert.equal(validate(data), false);
    });

    it("rejects invalid hex in values", () => {
      const data = withCanvas({
        colors: { skin: { values: ["#xyz123"] } },
      });
      assert.equal(validate(data), false);
    });

    it("rejects invalid name in notEqualTo (starts with uppercase)", () => {
      const data = withCanvas({
        colors: {
          skin: { values: ["#ff0000"], notEqualTo: ["Uppercase"] },
        },
      });
      assert.equal(validate(data), false);
    });

    it("rejects invalid name in contrastTo (starts with uppercase)", () => {
      const data = withCanvas({
        colors: {
          skin: { values: ["#ff0000"], contrastTo: "Background" },
        },
      });
      assert.equal(validate(data), false);
    });

    it("rejects invalid name in contrastTo (contains hyphen)", () => {
      const data = withCanvas({
        colors: {
          skin: { values: ["#ff0000"], contrastTo: "back-ground" },
        },
      });
      assert.equal(validate(data), false);
    });
  });

  describe("minContrast", () => {
    const withMinContrast = (hair) =>
      withCanvas({
        colors: {
          skin: { values: ["#ffffff"] },
          hair: { values: ["#000000"], ...hair },
        },
      });

    const references = (count) =>
      Object.fromEntries(
        Array.from({ length: count }, (_, i) => [`color${i}`, 2]),
      );

    const valid = [
      ["no field", {}],
      ["a ratio with a fraction", { minContrast: { skin: 1.4 } }],
      ["a ratio just above 1", { minContrast: { skin: 1.0001 } }],
      ["the highest possible ratio", { minContrast: { skin: 21 } }],
      ["an integer", { minContrast: { skin: 2 } }],
      ["two references", { minContrast: { skin: 1.4, background: 3 } }],
      ["an unknown color group", { minContrast: { nothing: 2 } }],
      ["64 references", { minContrast: references(64) }],
    ];

    const invalid = [
      ["an empty object", { minContrast: {} }],
      ["a ratio of 1", { minContrast: { skin: 1 } }],
      ["a ratio of 0", { minContrast: { skin: 0 } }],
      ["a negative ratio", { minContrast: { skin: -2 } }],
      ["a ratio above 21", { minContrast: { skin: 21.1 } }],
      ["a string as ratio", { minContrast: { skin: "1.4" } }],
      ["null as ratio", { minContrast: { skin: null } }],
      ["null", { minContrast: null }],
      ["an array", { minContrast: ["skin"] }],
      ["a number", { minContrast: 1.4 }],
      ["a name that starts with uppercase", { minContrast: { Skin: 2 } }],
      ["a name with a trailing newline", { minContrast: { "skin\n": 2 } }],
      ["65 references", { minContrast: references(65) }],
    ];

    for (const [name, hair] of valid) {
      it(`accepts ${name}`, () => {
        assert.equal(validate(withMinContrast(hair)), true);
      });
    }

    for (const [name, hair] of invalid) {
      it(`rejects ${name}`, () => {
        assert.equal(validate(withMinContrast(hair)), false);
      });
    }
  });

  describe("derived colors", () => {
    const withDerived = (light) =>
      withCanvas({
        colors: { icon: { values: ["#a43b38"] }, light },
      });

    const valid = [
      ["the required fields", { derivedFrom: "icon", lightness: 0.5 }],
      ["an integer", { derivedFrom: "icon", lightness: 1 }],
      ["the lowest lightness", { derivedFrom: "icon", lightness: -1 }],
      ["no change", { derivedFrom: "icon", lightness: 0 }],
      ["the lowest chroma", { derivedFrom: "icon", lightness: 0.5, chroma: 0 }],
      [
        "the highest chroma",
        { derivedFrom: "icon", lightness: 0.5, chroma: 2 },
      ],
      [
        "a target",
        { derivedFrom: "icon", lightness: 0.5, toward: "background" },
      ],
      [
        "a target with a lightness of 0",
        { derivedFrom: "icon", lightness: 0, toward: "background" },
      ],
      [
        "all fields",
        {
          derivedFrom: "icon",
          toward: "background",
          lightness: 0.5,
          chroma: 0.75,
        },
      ],
      ["an unknown source", { derivedFrom: "nothing", lightness: 0.5 }],
    ];

    const invalid = [
      ["a missing lightness", { derivedFrom: "icon" }],
      ["a missing source", { lightness: 0.5 }],
      ["a lightness above 1", { derivedFrom: "icon", lightness: 1.1 }],
      ["a lightness below -1", { derivedFrom: "icon", lightness: -1.1 }],
      ["a string as lightness", { derivedFrom: "icon", lightness: "0.5" }],
      ["null as lightness", { derivedFrom: "icon", lightness: null }],
      [
        "a string as chroma",
        { derivedFrom: "icon", lightness: 0.5, chroma: "1" },
      ],
      [
        "a negative chroma",
        { derivedFrom: "icon", lightness: 0.5, chroma: -0.1 },
      ],
      [
        "a chroma above 2",
        { derivedFrom: "icon", lightness: 0.5, chroma: 2.1 },
      ],
      [
        "a negative lightness with a target",
        { derivedFrom: "icon", lightness: -0.5, toward: "background" },
      ],
      [
        "a source that starts with uppercase",
        { derivedFrom: "Icon", lightness: 0.5 },
      ],
      [
        "a target that starts with uppercase",
        { derivedFrom: "icon", lightness: 0.5, toward: "Background" },
      ],
      ["null as target", { derivedFrom: "icon", lightness: 0.5, toward: null }],
      ["a list of sources", { derivedFrom: ["icon"], lightness: 0.5 }],
      [
        "values next to a source",
        { derivedFrom: "icon", lightness: 0.5, values: ["#ff0000"] },
      ],
      [
        "a constraint on a derived color",
        {
          derivedFrom: "icon",
          lightness: 0.5,
          minContrast: { background: 2 },
        },
      ],
      ["a lightness on a palette", { values: ["#ff0000"], lightness: 0.5 }],
      [
        "an additional property",
        { derivedFrom: "icon", lightness: 0.5, hue: 1 },
      ],
    ];

    for (const [name, light] of valid) {
      it(`accepts ${name}`, () => {
        assert.equal(validate(withDerived(light)), true);
      });
    }

    for (const [name, light] of invalid) {
      it(`rejects ${name}`, () => {
        assert.equal(validate(withDerived(light)), false);
      });
    }
  });

  describe("additionalProperties", () => {
    it("rejects additional property in color group", () => {
      const data = withCanvas({
        colors: { skin: { values: ["#ff0000"], extra: "data" } },
      });
      assert.equal(validate(data), false);
    });
  });
});
