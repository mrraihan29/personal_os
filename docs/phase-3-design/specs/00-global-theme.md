# DESIGN SPEC 00: GLOBAL THEME & TOKENS

## 1. ASCII CONCEPT: THE "NEO-BRUTALIST" PAGE SHELL

```
+---------------------------------------------------------------+
|  [LOGO] Personal OS                        [SEARCH] [ PROFILE]|
|  +---------------------------------------------------------+  |
|  |  +------------+  +-----------------------------------+  |  |
|  |  | SIDEBAR    |  | MAIN CONTENT AREA                 |  |  |
|  |  | [Dash]     |  |                                   |  |  |
|  |  | [Projects] |  |  # HEADING 1 (Sora, Bold)         |  |  |
|  |  | [Finance]  |  |                                   |  |  |
|  |  |            |  |  +-----------------------------+  |  |  |
|  |  |            |  |  | CARD (White, 3px Border)    |  |  |  |
|  |  |            |  |  | Shadow: 4px 4px 0px #000    |  |  |  |
|  |  |            |  |  |                             |  |  |  |
|  |  |            |  |  | Body Text (IBM Plex Sans)   |  |  |  |
|  |  |            |  |  |                             |  |  |  |
|  |  |            |  |  | [BUTTON: PRIMARY]           |  |  |  |
|  |  |            |  |  +-----------------------------+  |  |  |
|  |  +------------+  +-----------------------------------+  |  |
+---------------------------------------------------------------+
```

## 2. DESIGN TOKENS (CSS Variables)

### A. Colors (High Saturation)
| Token | Value | Hex | Usage |
|-------|-------|-----|-------|
| `--color-bg` | White | `#FFFFFF` | Page Background |
| `--color-fg` | Black | `#000000` | Text, Borders, Shadows |
| `--color-primary` | Electric Blue | `#38DBFF` | Primary Actions, Links |
| `--color-secondary` | Orange | `#FFB443` | Highlights, Tags |
| `--color-accent` | Neon Yellow | `#FFF503` | Background Accents, Stickers |
| `--color-danger` | Red | `#FF5D5D` | Errors, Delete Actions |
| `--color-muted` | Grey-100 | `#F3F4F6` | Secondary Backgrounds |

### B. Typography
| Token | Font Family | Usage |
|-------|-------------|-------|
| `--font-heading` | **Sora** | H1 - H6 |
| `--font-body` | **IBM Plex Sans** | Paragraphs, UI Text |
| `--font-mono` | **JetBrains Mono** | Code, Dates, IDs |

### C. Shapes & Effects
| Token | Value | Description |
|-------|-------|-------------|
| `--radius-none` | `0px` | ALL Containers, Buttons, Inputs |
| `--border-thick` | `3px solid #000000` | Standard Border |
| `--shadow-hard` | `4px 4px 0px 0px #000000` | Standard Depth |
| `--shadow-hard-sm` | `2px 2px 0px 0px #000000` | Small Elements |

## 3. IMPLEMENTATION PLAN (Tailwind v4)
- **File**: `src/app/globals.css`
- **Method**: CSS Variables in `@theme` block.
- **Reset**: Remove default shadcn/ui rounded radii. Force 0px.

---

**Status**: [DRAFT] -> Ready for Review
