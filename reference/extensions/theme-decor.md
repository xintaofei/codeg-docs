---
title: Theme Decor
description: How an extension's theme dresses more than colours — a scene behind the workspace, falling particles, a look for each kind of component, and the drawings they use — with a sample to start from, the limits, and what happens to mistakes.
---

# Theme Decor

A theme in an extension ([`contributes.themes`](/reference/extensions/manifest#contributes-themes)) sets colours. Its **`decor`** adds the rest: drawings, a scene behind the workspace and a look for each kind of component. It's new in Codeg **0.61.0** (host API 1.7).

A decor holds no CSS and no SVG files, only numbers, colours and path data. Codeg writes the CSS from it. So a theme keeps working when Codeg's own markup changes, and it can't load anything, cover anything or take a click.

## A sample {#a-sample}

A whole extension in two files: fireflies over a dusky sky, a glow around menus and the main button. This is `codeg-extension.json`:

```json
{
  "format": 1,
  "id": "acme.fireflies",
  "version": "0.1.0",
  "codeg": ">=0.61.0",
  "api": 1,
  "title": { "en": "Fireflies" },
  "contributes": {
    "themes": [
      {
        "id": "fireflies",
        "title": { "en": "Fireflies" },
        "dark": {
          "primary": "#e8d06a",
          "primary-foreground": "#1c2118",
          "background": "#141a14"
        },
        "decor": {
          "art": { "firefly": "drawings/firefly.json" },
          "dark": {
            "scene": {
              "islandOpacity": 0.85,
              "layers": [
                {
                  "paint": [
                    {
                      "type": "linear",
                      "angle": 180,
                      "stops": [
                        { "color": "#0e1a1c", "at": 0 },
                        { "color": "#24361f", "at": 100 }
                      ]
                    }
                  ]
                }
              ],
              "particles": [
                {
                  "art": ["firefly"],
                  "count": 24,
                  "size": [6, 14],
                  "speed": [4, 12],
                  "sway": 60,
                  "opacity": [0.4, 1]
                }
              ]
            },
            "parts": {
              "menu": {
                "shadow": [{ "y": 8, "blur": 24, "color": "#e8d06a33" }]
              },
              "buttonPrimary": {
                "hover": { "shadow": [{ "blur": 14, "color": "#e8d06a88" }] }
              }
            }
          }
        }
      }
    ]
  }
}
```

And this is `drawings/firefly.json`, a soft round light:

```json
{
  "box": [16, 16],
  "shapes": [
    {
      "d": "M1 8a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z",
      "fill": {
        "type": "radial",
        "at": [8, 8],
        "radius": 7,
        "stops": [
          { "color": "#f6eeb0", "at": 0 },
          { "color": "#e8d06a66", "at": 35 },
          { "color": "#e8d06a00", "at": 100 }
        ]
      }
    }
  ]
}
```

Load the folder [as below](#try-it), switch Codeg to dark mode, and choose the theme.

## What a decor holds {#what-a-decor-holds}

`art` names the drawings, each a file in the package. `light` and `dark` each hold a `scene`, `parts` and `welcome`. Every field may be left out, and a mode without a decor shows the theme's colours alone.

| Field | What it is |
| --- | --- |
| `scene.layers` | Up to 10 layers behind the islands, from bottom to top. Each has `paint`, `opacity`, and, if it moves, `motion` (`sway` drifts sideways, `glow` brightens and dims) with its `period` in seconds, 4 to 120. |
| `scene.particles` | Up to 4 groups of what falls: `art` (1 to 8 drawings to pick from), `color`, `count`, `size` (1 to 48 pixels), `speed` (2 to 160 pixels a second), `sway` (0 to 80 pixels), `spin` (0 to 120 degrees a second) and `opacity`. |
| `scene.islandOpacity` | How much of the islands' colour covers the scene, 0.6 to 1. The default is 0.8. |
| `parts.<part>` | The look of one kind of component. See [Parts](#parts). |
| `welcome` | **Experimental**: the page of a new conversation, with `sky`, `backdrop`, `pile`, `particles` and a `figure` put together piece by piece. |

`size`, `speed` and `opacity` of particles are pairs: smallest and largest. `count` is for a window of 1600 × 1000 pixels and grows or shrinks with the window.

**Paint** is a list, the first on top:

| `type` | Fields |
| --- | --- |
| `linear` | `angle` in degrees (0 points up, 90 to the right) and `stops` |
| `radial` | `at` and `size` in percent of the box, and `stops` |
| `art` | `art` (a name in `decor.art`), `at` in percent, `size` in pixels, and optionally `color`, `repeat` and `flip` |

**A colour** is `#rgb`, `#rrggbb`, `#rrggbbaa`, or a complete `rgb()`, `hsl()` or `oklch()` with spaces and an optional alpha: `rgb(96 165 226 / 40%)`. Names such as `red` and the older `rgb(1, 2, 3)` aren't accepted.

`manifest.schema.json`, which the SDK ships under `schema/`, has every field with its range and a line on what it does; look for `ThemeDecor`.

## Parts {#parts}

Each part takes `paint` and `shadow`, and both again under `hover` and `active`. `paint` lies over the part's own colour and under its content. The focus ring always stays above `shadow`.

| Part | What it is | When it's `active` |
| --- | --- | --- |
| `island`, `tab` | The large panels of the workspace, and the open tab on them | – |
| `composer` | The message input | It has the focus |
| `notice` | Cards above the message input: questions, permissions, hints | – |
| `message` | The user's own messages | – |
| `buttonPrimary`, `button` | The main button; outlined and secondary ones | Pressed, or its menu is open |
| `field` | Inputs, text areas, selects | It has the focus |
| `menu`, `menuItem` | Everything that opens, such as menus, lists and popovers; their rows | The highlighted or chosen row |
| `dialog` | Dialogs and side drawers | – |
| `toggle` | Switches, checkboxes, radio buttons | On |
| `tabs` | Segmented tabs | The chosen one |
| `row` | The chosen row of the sidebar | – |
| `card` | Cards, and the blocks of the settings | – |
| `toast`, `tooltip` | Notifications in the window's corner; tooltips | – |
| `scrollbar`, `progress` | Scrollbar thumbs; what fills sliders and progress bars | – |

`island` and `composer` also take `edge`, an outline that may be a gradient, and `cap`, a drawing repeated along the top border, such as snow.

**Pages of extensions** get these looks too, except `island`, `tab`, `composer`, `message` and `row`, which exist only in Codeg's own windows. They show on the components of the SDK's [UI kit](/reference/extensions/sdk#codeg-extension-ui) from SDK 1.7.0, and on whatever a page marks with [`data-decor-part`](/reference/extensions/sdk#theme). The scene shows through a page that leaves its background to the kit.

**Text keeps the theme's colour tokens.** Check its contrast against your paint, not against the token below it: at least 4.5:1 for text and 3:1 for the focus ring (`ring`).

## Drawings {#drawings}

A drawing is a JSON file in the package: a `box` (width and height of its own coordinates) and 1 to 48 `shapes`. Each shape has SVG path data in `d`, and optionally `fill`, `stroke`, `strokeWidth` and `opacity`. `fill` may be a gradient, in the units of the box, as in the sample.

```json
{ "box": [16, 16], "shapes": [{ "d": "M8 1L15 15H1Z" }] }
```

- **A shape without a colour** takes the `color` it's used with, so one drawing serves light and dark.
- **The path** in `art` is relative to the package root, stays inside the package and ends in `.json`.
- **The schema** is `theme-drawing.schema.json`, beside the manifest's in the SDK.
- **To bring in an SVG**, copy the `d` of its paths. Transforms, filters and text have no counterpart.

## Limits {#limits}

| What | At most |
| --- | --- |
| The decor with all its drawings, as compact JSON | 384 KiB |
| Drawings; shapes in one; characters in a path | 128; 48; 8192 |
| Paints, stops and shadows in one place | 8, 8 and 5 |
| Particles in a scene, all groups together | 160 |

Particles and moving layers cost work on every frame, on the user's machine. Some 100 particles and two or three moving layers are plenty.

## What happens to mistakes {#left-out-or-refused}

| In the package | What happens |
| --- | --- |
| A field or a part this Codeg doesn't know | It's left out, with a warning. The rest of the theme shows. |
| A value in the theme's `light` or `dark` that is no complete colour, such as `rgb(1)` | That token is missing, with a warning. |
| A known field with a wrong value, a missing required field, a name that isn't in `art`, a limit exceeded | An error: the package can't be installed, linked or packed. |
| A drawing's file that's missing, unreadable or not a drawing | An error, as above. |
| A decor that still fails when it's shown | The decor is taken off and the theme's colours stay. The rest of Codeg isn't affected. |

## Try it {#try-it}

```sh
codeg-cli extension validate <folder>   # offline: every error and warning, with its place
codeg-cli extension dev <folder>        # link it, reload on every save, follow its log
```

Or in the app: **Harness Engineering → Extensions → Install extension → Load a local folder (development)…** Then choose the theme in [Settings → Appearance](/reference/settings/appearance#themes-from-extensions), under **From extensions**. Saving the manifest or a drawing reloads the theme in place. One that can't be loaded takes the theme off until you mend it.

When something doesn't show, look here:

- **`extension validate`** lists errors and warnings, each with its place, and a drawing's with its file.
- **The extension's log**, on its page in the app or with `codeg-cli extension logs <id>`, says what was left out when it was loaded.
- **The console** of the window's developer tools says, after `[Theme]`, why a decor wasn't applied or was taken off.

Look at both modes, at a new conversation and an open one, at a menu, a dialog and the settings, in a narrow window, and with motion off.

## What the user can turn off {#what-the-user-can-turn-off}

Under Settings → Appearance, **Theme scene** takes away the scene and the decoration of the new conversation page and leaves the looks of the components. **Theme motion** leaves a still picture, and so does *reduce motion* in the system. The user's own background image takes the scene's place. A theme can't tell or override any of this, so make sure it's readable without its scene.

## Versions {#versions}

Codeg **0.61.0** is the first with `decor`, and has everything on this page. Codeg 0.60.0 and older refuse a manifest with it, so set `codeg` to `>=0.61.0`.

- **What's added later** will be listed here. An older Codeg leaves out a field it doesn't know, but refuses a new value of a field it does know, a new `motion` for instance. If you use one, raise `codeg`.
- **What's stable stays.** Within version 1 of the host API nothing is removed or given another meaning. A field that gets a better replacement is marked deprecated here and in the schema, `extension validate` warns about it, and it works for at least three more minor releases.
- **`welcome` is experimental.** Its fields may change in any release, without such a period.
