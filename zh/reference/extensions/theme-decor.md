---
title: 主题装饰
description: 扩展的主题怎样在颜色之外装扮界面——工作区背后的场景、飘落的粒子、每类组件的样式，以及它们用到的图形；附一个可以照着改的示例、各项限制，以及写错时会怎样。
---

# 主题装饰 {#theme-decor}

扩展里的主题（[`contributes.themes`](/zh/reference/extensions/manifest#contributes-themes)）设的是颜色。它的 **`decor`** 加上其余的部分：图形、工作区背后的场景，以及每类组件的样式。Codeg **0.61.0**（宿主 API 1.7）新增。

`decor` 里没有 CSS，也没有 SVG 文件，只有数字、颜色和路径数据，CSS 由 Codeg 生成。所以 Codeg 自己的界面结构变了，主题照样能用；它也加载不了任何东西，挡不住任何内容，更不会抢走点击。

## 示例 {#a-sample}

两个文件就是一个完整的扩展：暮色天空里的萤火虫，菜单和主按钮周围泛着光。这是 `codeg-extension.json`：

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

这是 `drawings/firefly.json`，一团柔和的圆形光点：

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

按[下面的办法](#try-it)加载这个文件夹，把 Codeg 切到深色，再选中这个主题。

## `decor` 里有什么 {#what-a-decor-holds}

`art` 给图形起名字，每个对应包里的一个文件。`light` 和 `dark` 各自包含 `scene`、`parts` 和 `welcome`。所有字段都可以省略；某个模式没有写时，就只显示主题的颜色。

| 字段 | 是什么 |
| --- | --- |
| `scene.layers` | 岛屿背后的图层，最多 10 层，从下到上。每层有 `paint` 和 `opacity`；会动的还有 `motion`（`sway` 左右漂移，`glow` 明暗变化）和以秒计的 `period`，4 到 120。 |
| `scene.particles` | 飘落的东西，最多 4 组：`art`（从 1 到 8 个图形里随机选）、`color`、`count`、`size`（1 到 48 像素）、`speed`（每秒 2 到 160 像素）、`sway`（0 到 80 像素）、`spin`（每秒 0 到 120 度）和 `opacity`。 |
| `scene.islandOpacity` | 岛屿的颜色盖住场景的程度，0.6 到 1，默认 0.8。 |
| `parts.<part>` | 某类组件的样式，见[组件](#parts)。 |
| `welcome` | **实验性**：新会话页，包括 `sky`、`backdrop`、`pile`、`particles`，以及由一块块图形拼成的 `figure`。 |

粒子的 `size`、`speed` 和 `opacity` 都是一对数：最小和最大。`count` 以 1600 × 1000 像素的窗口为准，随窗口大小增减。

**`paint`** 是一个列表，第一项在最上面：

| `type` | 字段 |
| --- | --- |
| `linear` | 以度计的 `angle`（0 朝上，90 朝右）和 `stops` |
| `radial` | `at` 和 `size`（占所在区域的百分比），以及 `stops` |
| `art` | `art`（`decor.art` 里的名字）、`at`（百分比）、`size`（像素），可选 `color`、`repeat` 和 `flip` |

**颜色**写成 `#rgb`、`#rrggbb`、`#rrggbbaa`，或者完整的 `rgb()`、`hsl()`、`oklch()`，用空格分隔，可以带透明度：`rgb(96 165 226 / 40%)`。不接受 `red` 这样的颜色名和 `rgb(1, 2, 3)` 这种旧写法。

SDK 的 `schema/` 下附带的 `manifest.schema.json` 列出了每个字段的取值范围和作用，查找 `ThemeDecor` 即可。

## 组件 {#parts}

每类组件都可以设 `paint` 和 `shadow`，在 `hover` 和 `active` 下还可以各设一遍。`paint` 画在组件自己的颜色之上、内容之下。焦点框始终在 `shadow` 之上。

| 组件 | 是什么 | 什么时候算 `active` |
| --- | --- | --- |
| `island`、`tab` | 工作区的大面板，以及上面打开着的标签 | – |
| `composer` | 消息输入框 | 获得焦点时 |
| `notice` | 输入框上方的卡片：提问、授权、提示 | – |
| `message` | 用户自己发的消息 | – |
| `buttonPrimary`、`button` | 主按钮；描边按钮和次要按钮 | 按下时，或它的菜单打开时 |
| `field` | 输入框、多行文本框、下拉框 | 获得焦点时 |
| `menu`、`menuItem` | 一切弹出的东西，例如菜单、列表、浮层；以及其中的行 | 高亮的或选中的那一行 |
| `dialog` | 对话框和侧边抽屉 | – |
| `toggle` | 开关、复选框、单选按钮 | 打开时 |
| `tabs` | 分段标签 | 选中的那个 |
| `row` | 侧边栏里选中的那一行 | – |
| `card` | 卡片，以及设置页里的区块 | – |
| `toast`、`tooltip` | 窗口角落的通知；悬停提示 | – |
| `scrollbar`、`progress` | 滚动条滑块；滑块和进度条的已填充部分 | – |

`island` 和 `composer` 还可以设 `edge`（描边，可以是渐变）和 `cap`（沿上边缘重复排列的图形，例如积雪）。

**扩展的页面**同样会用上这些样式，只有 `island`、`tab`、`composer`、`message` 和 `row` 除外，它们只存在于 Codeg 自己的窗口里。样式作用于 SDK 1.7.0 起的 [UI 套件](/zh/reference/extensions/sdk#codeg-extension-ui)组件，以及页面用 [`data-decor-part`](/zh/reference/extensions/sdk#theme) 标出的元素。页面把背景交给套件时，场景会透出来。

**文字用的仍是主题的颜色 token。** 检查对比度时，要对着你的 `paint` 量，而不是它下面的 token：文字至少 4.5:1，焦点框（`ring`）至少 3:1。

## 图形 {#drawings}

图形是包里的一个 JSON 文件：一个 `box`（自身坐标系的宽和高）和 1 到 48 个 `shapes`。每个 shape 用 `d` 写 SVG 路径数据，可选 `fill`、`stroke`、`strokeWidth` 和 `opacity`。`fill` 可以是渐变，坐标用 `box` 的单位，见上面的示例。

```json
{ "box": [16, 16], "shapes": [{ "d": "M8 1L15 15H1Z" }] }
```

- **没有写颜色的 shape** 会用引用它时给的 `color`，所以一个图形浅色、深色都能用。
- **`art` 里的路径**相对于包根目录，不能超出包，并以 `.json` 结尾。
- **schema** 是 `theme-drawing.schema.json`，在 SDK 里和清单的 schema 放在一起。
- **想用现成的 SVG**，把其中各个路径的 `d` 复制过来即可。变换、滤镜和文字没有对应的写法。

## 限制 {#limits}

| 项目 | 上限 |
| --- | --- |
| `decor` 连同所有图形，按紧凑 JSON 计 | 384 KiB |
| 图形数；一个图形里的 shape 数；一条路径的字符数 | 128；48；8192 |
| 同一处的 `paint`、`stops`、`shadow` 数 | 8、8、5 |
| 一个场景的粒子数，各组合计 | 160 |

粒子和会动的图层每一帧都要耗费用户电脑的算力。100 个左右的粒子、两三层动画就足够了。

## 写错了会怎样 {#left-out-or-refused}

| 包里的情况 | 结果 |
| --- | --- |
| 这个 Codeg 不认识的字段或组件 | 跳过它并给出警告，主题的其余部分照常显示。 |
| 主题的 `light` 或 `dark` 里有不完整的颜色，例如 `rgb(1)` | 少掉这个 token，并给出警告。 |
| 认识的字段写了错误的值、缺少必填字段、名字不在 `art` 里、超出限制 | 报错：这个包不能安装、链接或打包。 |
| 图形文件不存在、读不了，或者不是图形 | 同样报错。 |
| 通过了检查，显示时仍然出错 | 撤下 `decor`，保留主题的颜色，Codeg 的其他部分不受影响。 |

## 试一试 {#try-it}

```sh
codeg-cli extension validate <folder>   # offline: every error and warning, with its place
codeg-cli extension dev <folder>        # link it, reload on every save, follow its log
```

也可以在应用里操作：**驾驭工程 → 扩展 → 安装扩展 → 加载本地文件夹（开发）…**，然后在[设置 → 外观](/zh/reference/settings/appearance#themes-from-extensions)的**来自扩展**里选中主题。保存清单或图形后，主题会就地重新加载；如果加载不了，主题会先被撤下，改好后再恢复。

没有显示出来时，看这几处：

- **`extension validate`** 列出错误和警告，并指明位置；图形里的问题还会指明是哪个文件。
- **扩展的日志**记着加载时跳过了什么，可以在应用里这个扩展的页面上看，也可以用 `codeg-cli extension logs <id>`。
- 窗口开发者工具的**控制台**里，`[Theme]` 后面写着 `decor` 为什么没有套用，或为什么被撤下。

浅色和深色都要看，还要看新会话和打开的会话、菜单、对话框和设置页，再试试窄窗口，以及关掉动效的样子。

## 用户能关掉什么 {#what-the-user-can-turn-off}

在设置 → 外观里，关掉**主题场景**会去掉场景和新会话页上的装饰，组件的样式保留。关掉**主题动效**后画面静止，系统设置了*减少动态效果*时也是如此。用户自己的背景图会取代场景。这些主题都无从得知，也不能干预，所以要确保没有场景时界面依然清晰可读。

## 版本 {#versions}

Codeg **0.61.0** 是第一个支持 `decor` 的版本，本页的内容它都支持。Codeg 0.60.0 及更早的版本会拒绝带 `decor` 的清单，所以要把 `codeg` 设为 `>=0.61.0`。

- **以后新增的内容**会列在这里。旧版 Codeg 会跳过它不认识的字段，但会拒绝已有字段的新取值，例如新的 `motion`。用到时，请提高 `codeg` 的版本。
- **稳定的部分不会变。** 在宿主 API 第 1 版之内，不会删除字段，也不会改变含义。有了更好的写法时，旧字段会在这里和 schema 里标为已弃用，`extension validate` 会给出警告，并至少再支持三个小版本。
- **`welcome` 是实验性的。** 它的字段在任何版本里都可能改变，没有这样的过渡期。
