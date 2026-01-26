# PHASE 3: DESIGN SYSTEM BLUEPRINT
# Project: mrraihan Personal OS
# Version: 1.1 (Revised: Functional Neo-Brutalism)
# Status: DRAFT (Agreed Direction)

---

## 🎨 1. DESIGN PHILOSOPHY & COMMITMENT

> **"Raw. Honest. Tactile. A tool that feels like a physical object."**

### 1.1 The "Functional Neo-Brutalism" Commitment
We pivot from the "Swiss-Clean" style to **Functional Neo-Brutalism**. This gives the OS a strong personality, high affordance (buttons look like buttons), and a creative edge that separates it from generic tools.

*   **Style Archetype**: **"Neo-Brutalism / Neubrutalism"** (Inspired by Figma, Gumroad, Linear's experimental mode).
*   **Visual Metaphor**: "The Sketchbook Dashboard". Raw lines, distinct containers, high contrast.
*   **Core Traits**:
    *   **Hard Borders**: 2px solid strokes everywhere. No floaty elements.
    *   **Hard Shadows**: `4px 4px 0px #000000`. No blur. Pure black.
    *   **High Contrast**: Black ink on white/vibrant backgrounds.
    *   **Asymmetry**: Usage of offset layouts and overlapping elements intentionally.

### 1.2 UX Psychology Integration

| Level | Goal | Implementation Strategy |
|-------|------|-------------------------|
| **1. VISCERAL**<br>(First Impression) | *Impact & Clarity* | - **High Contract**: Black borders define space clearly.<br>- **Vibrant Pastels**: Categories use distinct colors (Mint, Salmon, Lavender).<br>- **Type**: Big, bold typography (Clash Display / Space Grotesk). |
| **2. BEHAVIORAL**<br>(Usage & Feel) | *Tactility* | - **Clickiness**: Buttons depress visually (remove shadow on click). "Clicky" feel.<br>- **Hover**: Elements shift usage hard transforms (translate X/Y), not just opacity.<br>- **Clarity**: Neo-brutalism makes "clickable" areas obvious (it has a border). |
| **3. REFLECTIVE**<br>(Meaning & Identity) | *Creativity* | - **Anti-Corporate**: Signals that this is a *Personal* OS, a creative canvas.<br>- **Honesty**: Showing data without hiding behind gradients or blurs. |

---

## 📱 2. MATERIAL DESIGN 3 ADAPTATION (The Structure)

We use M3's *layout logic* but strip its *visual styling* (Elevation/Ripple) in favor of Brutalist styling.

### 2.1 The "Paper & Ink" Concept
Everything is a distinct layer of "Paper" with "Ink" borders.

*   **Background**: `#FFF1F2` (Very soft Rose-50) or `#FAFAFA` (Zinc-50). Texture (Noise) optional.
*   **Surface (Cards)**: `#FFFFFF` (White) with `2px` Black Border.
*   **Active**: `#A1A1AA` (Zinc-400) pattern or solid fill.

### 2.2 Interaction States (The "Tactile" Feel)
1.  **Default**: High elevation (Shadow `4px 4px 0px`).
2.  **Hover**: Translate `(-2px, -2px)` (Pop up slightly).
3.  **Active (Press)**: Translate `(4px, 4px)` (Shadow disappears). **"The Button Press"**.
4.  **Disabled**: Greyed out, dashed border, no shadow.

---

## 🎨 3. VISUAL LANGUAGE (The Tokens)

### 3.1 Color Palette (Vibrant Pastels)
High saturation but not neon. "Marker Pen" colors.

*   **Ink (Black)**: `#000000` (Pure Black for strict contrast)
*   **Paper**: `#FFFFFF` (White) or `#FFF503` (Neon Yellow for accents).
*   **Accents (High Saturation)**:
    *   **Primary (Electric Blue)**: `#38DBFF` (Main Actions).
    *   **Secondary (Orange)**: `#FFB443` (Highlights).
    *   **Accent (Neon Yellow)**: `#FFF503` (Backgrounds/Stickers).
    *   **Urgent (Red)**: `#FF5D5D` (Alerts).
    *   **Decorative (Pink)**: `#DD7DFF`.

### 3.2 Typography System (Quirky & Readble)
*   **Display/Headings**: **"Sora"** (Bold/ExtraBold).
    *   *Trait*: Unconventional, geometric, distinct.
*   **Body/Data**: **"IBM Plex Sans"** (Regular).
    *   *Trait*: High legibility, technical feel.
*   **Code**: **"JetBrains Mono"** (Y2K retro vibe).
    *   *Trait*: High legibility.

### 3.3 Spacing & Geometry
*   **Borders**: `border-3 border-black` (3px solid #000000).
*   **Radius**: `0px` (Strict sharp edges).
*   **Shadows**:
    *   `shadow-hard`: `box-shadow: 4px 4px 0px 0px #000000`.
    *   `shadow-hard-sm`: `box-shadow: 2px 2px 0px 0px #18181b`.

---

## 🧩 4. COMPONENT ARCHITECTURE (Brutalist Atoms)

### 4.1 Atoms (The Basics)
*   **Button**:
    *   Solid color background.
    *   Thick border.
    *   Hard shadow.
    *   Uppercase text label (bold).
*   **Input**:
    *   Thick border.
    *   Focus: Background changes color (e.g., to heavy yellow) instead of just ring.
*   **Badge/Tag**:
    *   Solid pastel color.
    *   Black border.
    *   Bold text.

### 4.2 Molecules (Combinations)
*   **Task Card**:
    *   White card, thick border.
    *   Priority: Tag with hard shadow.
    *   Date: Monospace font.
*   **Stat Widget**:
    *   Asymmetric layout.
    *   Big bold numbers (64px+).

---

## ⚡ 5. ANIMATION PHYSICS
*   **Transitions**: Rapid, step-like. `steps(4)` or purely linear for marquee.
*   **Interactions**: Springy but stiff.
*   **Layout**: `Marquee` effects for overflowing text.

---

## ✅ 6. APPROVAL STATUS
**Direction Switch**: CONFIRMED (Neo-Brutalism).
**Ref Folder**: `docs/phase-3-design/references` created.

Ready for Design Token Implementation.
