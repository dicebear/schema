# @dicebear/schema

JSON Schema definitions for [DiceBear](https://dicebear.com) avatar styles and options.

## Schemas

This package exports two JSON Schemas (Draft 07):

### `definition.json`

Validates avatar style definitions: the files that describe how a DiceBear avatar style is structured. A definition includes:

- **`canvas`** _(required)_: The SVG canvas dimensions and root element tree
- **`components`**: Named, reusable SVG components with variants. At render time, a PRNG selects one variant per component. Components can also be declared as aliases of another component via `extends`, producing an independently-randomized instance. A variant can hide other components with `hides`, for example a headscarf that hides the beard.
- **`colors`**: Named colors. A color is a palette that a PRNG picks from, or it is calculated from another color with `derivedFrom`. Palettes can define constraints such as `notEqualTo` (must differ from another color), `contrastTo` (picks the highest-contrast value) or `minContrast` (keeps a minimum contrast ratio to other colors). A derived color keeps the hue of its source and changes `lightness` and `chroma`, for example for a pale tone of the same color.
- **`attributes`**: Global SVG attributes applied to the root `<svg>` element
- **`meta`**: License, creator, and source metadata

Only a safe subset of SVG elements and attributes is permitted. Event handlers, external URL references, and CSS injection patterns are explicitly blocked.

#### Additional documentation

https://www.dicebear.com/create-styles/definition-schema/

### `options.json`

Validates the options object passed by users when generating an avatar. Supported properties include:

| Property                        | Type                           | Description                                                                            |
| ------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `seed`                          | `string`                       | PRNG seed for reproducible avatars                                                     |
| `size`                          | `integer`                      | Output size in pixels (1 to 4096)                                                      |
| `idRandomization`               | `boolean`                      | SVG ID randomization to avoid conflicts                                                |
| `title`                         | `string`                       | Accessible title rendered as `<title>` and `aria-label`                                |
| `flip`                          | `string \| array`              | Mirror direction: `none`, `horizontal`, `vertical`, or `both`                          |
| `rotate`                        | `number \| [min, max]`         | Rotation in degrees (−360 to 360)                                                      |
| `scale`                         | `number \| [min, max]`         | Scaling factor (0 to 10, 1 = original size)                                            |
| `translateX`                    | `number \| [min, max]`         | Horizontal offset (−1000 to 1000)                                                      |
| `translateY`                    | `number \| [min, max]`         | Vertical offset (−1000 to 1000)                                                        |
| `borderRadius`                  | `number \| [min, max]`         | Corner radius (0 = sharp, 50 = circle)                                                 |
| `fontFamily`                    | `string \| array`              | Font family for text rendering                                                         |
| `fontWeight`                    | `integer \| array`             | Font weight (1 to 1000)                                                                |
| `tags`                          | `string \| string[]`           | Keep only variants carrying these tags (`category` or `category:value`, `!` disallows) |
| `animation`                     | `boolean`                      | Plays the style's animations, off by default                                           |
| `animationSpeed`                | `number \| [min, max]`         | Playback speed multiplier (0.1 to 10, 1 = as authored)                                 |
| `animationDelay`                | `number \| [min, max]`         | Start offset in seconds (-3600 to 3600), added after the speed applies                 |
| `animationRespectReducedMotion` | `boolean`                      | Respects the viewer's `prefers-reduced-motion` setting, on by default                  |
| `*Animation`                    | `boolean`                      | Switches one animation by name, wins over `animation`                                  |
| `*AnimationSpeed`               | `number \| [min, max]`         | Playback speed of one animation by name, wins over `animationSpeed`                    |
| `*AnimationDelay`               | `number \| [min, max]`         | Start offset of one animation by name, wins over `animationDelay`                      |
| `*Variant`                      | `string \| string[] \| object` | Component variant filter and weights                                                   |
| `*Probability`                  | `number`                       | Component display probability (0 to 100)                                               |
| `*Color`                        | `string \| array`              | Hex colors                                                                             |
| `*ColorFill`                    | `string \| array`              | Color fill: `solid`, `linear`, or `radial`                                             |
| `*ColorFillStops`               | `integer \| [min, max]`        | Gradient color stops (min 2)                                                           |
| `*ColorAngle`                   | `number \| [min, max]`         | Gradient angle (−360 to 360)                                                           |
| `*ColorOrder`                   | `string`                       | `random` shuffles the colors per seed, `fixed` keeps the given order                   |

When an option accepts an array, the PRNG either picks from the list (for discrete values) or picks a value within the range (for numeric min/max pairs).

## Usage

**JavaScript**

```bash
npm install @dicebear/schema
```

```js
import definitionSchema from "@dicebear/schema/definition.json" with { type: "json" };
import optionsSchema from "@dicebear/schema/options.json" with { type: "json" };
```

**PHP**

```bash
composer require dicebear/schema
```

```php
$basePath = \Composer\InstalledVersions::getInstallPath('dicebear/schema');

$definition = json_decode(file_get_contents($basePath . '/src/definition.json'), true);
$options    = json_decode(file_get_contents($basePath . '/src/options.json'), true);
```

**Python**

```bash
pip install dicebear-schema
```

```python
import json
from importlib.resources import files

definition = json.loads(files("dicebear_schema").joinpath("definition.json").read_text("utf-8"))
options    = json.loads(files("dicebear_schema").joinpath("options.json").read_text("utf-8"))
```

**Rust**

```bash
cargo add dicebear-schema
```

The schemas are embedded at compile time and exposed as raw JSON (`&'static str`). Parse them with `serde_json` and validate with the [`jsonschema`](https://crates.io/crates/jsonschema) crate:

```rust
use dicebear_schema::{DEFINITION, OPTIONS};

let definition: serde_json::Value = serde_json::from_str(DEFINITION)?;
let options: serde_json::Value = serde_json::from_str(OPTIONS)?;

// Or look one up by name (None if unknown); all() lists the names:
let schema = dicebear_schema::get("definition");
let all = dicebear_schema::all();
```

**Go**

```bash
go get github.com/dicebear/schema/v3
```

The schemas are embedded at compile time and exposed as raw JSON (`string`). Parse them with `encoding/json` and validate with a library such as [`jsonschema`](https://github.com/santhosh-tekuri/jsonschema):

```go
import (
	"encoding/json"

	"github.com/dicebear/schema/v3"
)

var definition map[string]any
_ = json.Unmarshal([]byte(schema.Definition), &definition)

var options map[string]any
_ = json.Unmarshal([]byte(schema.Options), &options)

// Or look one up by name (ok is false if unknown); All() lists the names:
raw, ok := schema.Get("definition")
all := schema.All()
```

**Dart**

```bash
dart pub add dicebear_schema
```

The schemas are embedded as Dart string constants. Parse them with `dart:convert` and validate with a package such as [`json_schema`](https://pub.dev/packages/json_schema):

```dart
import 'dart:convert';

import 'package:dicebear_schema/dicebear_schema.dart' as schema;

final definitionSchema = jsonDecode(schema.definition);
final optionsSchema = jsonDecode(schema.options);

// Or look one up by name (null if unknown); `all` lists the names:
final raw = schema.get('definition');
final names = schema.all;
```

**C#**

```bash
dotnet add package DiceBear.Schema
```

The schemas are embedded in the assembly and exposed as raw JSON (`string`). Parse them with `System.Text.Json` and validate with a library such as [`JsonSchema.Net`](https://www.nuget.org/packages/JsonSchema.Net):

```csharp
using System.Text.Json.Nodes;

var definitionSchema = JsonNode.Parse(DiceBear.Schema.Definition);
var optionsSchema = JsonNode.Parse(DiceBear.Schema.Options);

// Or look one up by name (null if unknown). All() lists the names:
var raw = DiceBear.Schema.Get("definition");
var names = DiceBear.Schema.All();
```

**CDN**

The schemas are available directly via CDN, so no installation is required. We recommend using a specific version to ensure stability:

```
https://cdn.hopjs.net/npm/@dicebear/schema@3.3.0-rc.1/dist/definition.min.json
https://cdn.hopjs.net/npm/@dicebear/schema@3.3.0-rc.1/dist/options.min.json
```

## Contributing

See [CONTRIBUTING.md](https://github.com/dicebear/schema/blob/main/CONTRIBUTING.md) for local development, testing,
and the release process.

## Sponsors

Advertisement: Many thanks to our sponsors who provide us with free or discounted products.

<a href="https://bunny.net/" target="_blank" rel="noopener noreferrer">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://www.dicebear.com/sponsors/bunny-light.svg">
        <source media="(prefers-color-scheme: light)" srcset="https://www.dicebear.com/sponsors/bunny-dark.svg">
        <img alt="bunny.net" src="https://www.dicebear.com/sponsors/bunny-dark.svg" height="64">
    </picture>
</a>
