# DESIGN SPEC 01: CORE ATOMS
> "Touch it. Feel it. Click it."

This spec defines the interactive primitives of the Functional Neo-Brutalism system.

## 1. BUTTONS
**Philosophy**: Buttons are physical objects. They have weight (shadows), edges (borders), and tactile feedback (press animation).

### ASCII Concept

```
[ PRIMARY BUTTON ] (Normal)
+------------------------+
|  [ICON]  BUTTON TEXT   |
|                        |
+------------------------+
 ++++++++++++++++++++++++  <-- Shadow (4px)

[ PRIMARY BUTTON ] (Pressed/Active)
   +------------------------+
   |  [ICON]  BUTTON TEXT   | <-- Moves down 2px, right 2px
   |                        |     Shadow shrinks
   +------------------------+
```

### Variants
| Variant | Background | Border | Text | Shadow | Usage |
|---------|------------|--------|------|--------|-------|
| **Primary** | `bg-primary` (#38DBFF) | `3px solid black` | `black` | `shadow-hard` | Main Call-to-Action |
| **Secondary** | `bg-white` | `3px solid black` | `black` | `shadow-hard` | Alternative actions |
| **Destructive**| `bg-danger` (#FF5D5D) | `3px solid black` | `black` | `shadow-hard` | Delete, Remove |
| **Ghost** | `transparent` | `None` (Hover: `bg-muted`) | `black` | `None` | Navigation, tertiary |

### Interaction States
- **Hover**: `translate-x-[-1px] translate-y-[-1px] shadow-hover` (Slight lift)
- **Active (Click)**: `translate-x-[2px] translate-y-[2px] shadow-none` (Physical press)
- **Focus**: `ring-offset-2 ring-2 ring-black` (Accessibility)

---

## 2. INPUT FIELDS
**Philosophy**: High contrast, unmistakable active states. No soft glows.

### ASCII Concept

```
[ DEFAULT STATE ]
Label Text
+--------------------------------------------------+
| Placeholder...                                   |
+--------------------------------------------------+
 ++++++++++++++++++++++++++++++++++++++++++++++++++

[ FOCUS STATE ]
Label Text
+--------------------------------------------------+
| User Ty|                                         | <-- Background: Neon Yellow or White
+--------------------------------------------------+     Border: Black
 ++++++++++++++++++++++++++++++++++++++++++++++++++     Shadow: Hard (4px)
```

### Style Rules
- **Base**: `bg-white`, `border-3`, `text-black`
- **Focus**: `bg-accent` (#FFF503) (Yellow flash on focus), `shadow-hard`
- **Error**: `bg-danger-light`, `border-danger`
- **Radius**: `0px` (ALWAYS)

---

## 3. BADGES & TAGS
**Philosophy**: Stickers on a package. Information density.

### ASCII Concept

```
[ STATUS BADGE ]
+-----------+
| ● ACTIVE  |
+-----------+
```

### Variants
- **Solid**: `bg-black text-white border-0` (High priority)
- **Outline**: `bg-white border-2 text-black` (Categories)
- **Status**:
  - Success: `bg-primary`
  - Warning: `bg-secondary`
  - Error: `bg-danger`

---

## 4. IMPLEMENTATION NOTES
- **Component Path**: `src/components/ui/` (Shadcn overrides)
- **Animation**: Use `transition-all duration-75 ease-out` for snappy feel.
- **Icons**: Lucide React, `stroke-width={2.5}` (Bold icons).
