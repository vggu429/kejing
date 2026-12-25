# Custom Print Editor — Bug Fix Prompt

> **Project**: Qicai Banyun · Qijiang Farmer Printmaking Digital Heritage Platform
> **Module**: Custom Print Preview Editor (customize.js)
> **Priority**: P0 — Must fix before release

---

## Overview

Fix 4 critical issues in the custom-print layer editor:
1. Floating "+1" button is misplaced and should be replaced with a delete button
2. Resize handles only support bottom-right corner; need 8-direction handles with non-uniform scaling
3. i18n keys are leaking to the UI (e.g. `customize.editor.drag`)
4. Artwork layers persist when switching product templates (cross-category ghost layers)

---

## Fix 1: Replace "+1" Button with Delete Button

### Current Problem
- A red "+1" circular button appears on hover near the top-right of the layer
- The button often floats outside the canvas / detaches from the layer (see screenshot)
- Duplicate feature is rarely used and clutters the hover interaction

### Fix Requirements

**Remove:**
- Delete the "+1" duplicate button completely from the hover/selection UI
- Do NOT show any floating "+1" button on canvas or near layers

**Add:**
- When a layer is **hovered** or **selected**, show a **delete button** at the layer's top-right corner
- Button style:
  - Shape: circle, 28px diameter
  - Background: `#D4451E` (vermillion red)
  - Icon: white SVG trash-can or X mark, 16px
  - Shadow: `0 2px 8px rgba(212, 69, 30, 0.4)`
  - Cursor: pointer
- Clicking delete removes the hovered/selected layer
- **Minimum 1 layer rule**: if only 1 layer remains, hide the delete button (do not allow deleting the last layer)
- Delete animation: layer shrinks to 0 + fades out (`scale: 0`, `opacity: 0`, `0.2s ease-out`), then remove from array
- Button position must be computed from the layer's transformed bounding box in canvas coordinates — do NOT use absolute DOM positioning that drifts away from the layer

**Relocate duplicate feature:**
- Add a "复制图层" (Duplicate Layer) text button in the **bottom info bar** below the canvas
- Style: secondary button (transparent bg, `#7B4A2C` border, pill shape)
- Clicking duplicates the currently selected layer with a `(+30px, +10px)` offset

---

## Fix 2: Expand Resize Handles to 8 Directions

### Current Problem
- Only the bottom-right corner handle works
- Resizing is locked to uniform scale only
- Users cannot stretch horizontally or vertically independently

### Fix Requirements

**Handle Layout (8 handles on selected layer):**

```
┌────┬────┬────┐
│ TL │ TM │ TR │   TL = top-left,    TM = top-middle,    TR = top-right
├────┼────┼────┤
│ ML │    │ MR │   ML = middle-left,                    MR = middle-right
├────┼────┼────┤
│ BL │ BM │ BR │   BL = bottom-left,  BM = bottom-middle, BR = bottom-right
└────┴────┴────┘
```

**Handle Style:**
- Shape: circle, 6px radius (12px diameter)
- Fill: `#B76E2E` (ochre)
- Stroke: 2px white
- Slight shadow for visibility against any background

**Interaction Rules:**

| Handle | Cursor | Behavior |
|--------|--------|----------|
| TL (top-left) | `nwse-resize` | Free resize from top-left anchor, **uniform scale** (keep aspect ratio) |
| TR (top-right) | `nesw-resize` | Free resize from top-right anchor, **uniform scale** |
| BL (bottom-left) | `nesw-resize` | Free resize from bottom-left anchor, **uniform scale** |
| BR (bottom-right) | `nwse-resize` | Free resize from bottom-right anchor, **uniform scale** |
| TM (top-middle) | `ns-resize` | **Vertical stretch only** — change height, width stays constant |
| BM (bottom-middle) | `ns-resize` | **Vertical stretch only** — change height, width stays constant |
| ML (middle-left) | `ew-resize` | **Horizontal stretch only** — change width, height stays constant |
| MR (middle-right) | `ew-resize` | **Horizontal stretch only** — change width, height stays constant |

**Data Structure Update:**

Replace single `scale` with independent `scaleX` and `scaleY`:

```typescript
interface ArtworkLayer {
  id: string;
  artworkDataUrl: string;
  x: number;            // canvas pixel coordinate (top-left of the layer)
  y: number;
  scaleX: number;       // horizontal scale, default 1.0, range [0.2, 1.5]
  scaleY: number;       // vertical scale, default 1.0, range [0.2, 1.5]
  rotation: number;     // degrees, default 0
  zIndex: number;
}
```

**Rendering Update:**

```typescript
// Draw layer with independent X/Y scaling
const scaledW = img.width * layer.scaleX;
const scaledH = img.height * layer.scaleY;
const centerX = layer.x + scaledW / 2;
const centerY = layer.y + scaledH / 2;

ctx.translate(centerX, centerY);
ctx.rotate((layer.rotation * Math.PI) / 180);
ctx.drawImage(img, -scaledW / 2, -scaledH / 2, scaledW, scaledH);
```

**Resize Logic:**

- **Corner drag**: adjust both `scaleX` and `scaleY` equally (preserve aspect ratio)
  ```
  const ratio = newDistance / startDistance;
  layer.scaleX = clamp(startScaleX * ratio, 0.2, 1.5);
  layer.scaleY = clamp(startScaleY * ratio, 0.2, 1.5);
  ```

- **Edge-middle drag (TM/BM)**: adjust only `scaleY`
  ```
  const deltaY = currentPos.y - startPos.y;
  layer.scaleY = clamp(startScaleY + deltaY * sensitivity, 0.2, 1.5);
  // Recenter Y so the opposite edge stays anchored
  ```

- **Edge-middle drag (ML/MR)**: adjust only `scaleX`
  ```
  const deltaX = currentPos.x - startPos.x;
  layer.scaleX = clamp(startScaleX + deltaX * sensitivity, 0.2, 1.5);
  // Recenter X so the opposite edge stays anchored
  ```

**Wheel Zoom Update:**
- Wheel zoom should adjust both `scaleX` and `scaleY` equally (maintain current proportions)
- Center zoom on mouse pointer using the same pointer-lock math as before

---

## Fix 3: Fix i18n Key Leaks

### Current Problem
The UI shows raw i18n keys instead of Chinese text:
- `customize.editor.drag`
- `customize.editor.wheel`
- `customize.editor.corner`
- `customize.editor.duplicate`
- `customize.editor.scale`
- `customize.editor.pos`
- `customize.editor.layer`

### Fix Requirements

Replace **all** i18n keys with hardcoded Chinese strings. Do NOT use any translation function for these labels.

| Old Key | Replace With |
|---------|-------------|
| `customize.editor.drag` | `拖拽移动` |
| `customize.editor.wheel` | `滚轮缩放` |
| `customize.editor.corner` | `角点拉伸` |
| `customize.editor.duplicate` | `复制图层` |
| `customize.editor.scale` | `缩放` |
| `customize.editor.pos` | `位置` |
| `customize.editor.layer` | `图层` |

**Bottom Hint Bar:**
```
拖拽移动 · 滚轮缩放 · 角点拉伸 · 边点拉伸
```
- Font: 12px
- Color: `#7B4A2C`
- Center aligned
- Separated by middle dot (·)

**Layer Info Bar:**
```
缩放: 120% | 位置: (352, 342) | 图层: 1/2
```
- If non-uniform scaling, show: `横向: 120% | 纵向: 80%`

**Duplicate Button (in bottom bar):**
- Text: `复制图层`

**Delete Button Tooltip (optional):**
- Text: `删除图层`

---

## Fix 4: Reset Layers on Template Switch

### Current Problem
When the user switches from one product template to another (e.g., phone case → fridge magnet), the artwork layers from the previous template remain on the canvas. This creates ghost layers that don't match the new product shape.

### Fix Requirements

**On every template change (category or specific template):**

1. **Clear all existing layers**
   ```typescript
   layers = [];
   loadedImages.clear();
   selectedLayerId = null;
   ```

2. **Re-initialize with a fresh default layer**
   ```typescript
   function onTemplateChange(newTemplate: Template) {
     // 1. Clear everything
     layers = [];
     loadedImages.clear();
     selectedLayerId = null;
     previewImage = ''; // clear cached preview

     // 2. Create new default layer if artwork is selected
     if (selectedArtwork && selectedArtwork.dataUrl) {
       const img = new Image();
       img.onload = () => {
         const defaultScale = calculateDefaultFit(img, newTemplate.overlayArea);
         const newLayer: ArtworkLayer = {
           id: generateUUID(),
           artworkDataUrl: selectedArtwork.dataUrl,
           x: (canvasWidth - img.width * defaultScale) / 2,
           y: (canvasHeight - img.height * defaultScale) / 2,
           scaleX: defaultScale,
           scaleY: defaultScale,
           rotation: 0,
           zIndex: 1,
         };
         layers.push(newLayer);
         loadedImages.set(newLayer.id, img);
         selectedLayerId = newLayer.id;
       };
       img.src = selectedArtwork.dataUrl;
     }
   }
   ```

3. **Default scale calculation:**
   - Compute a scale that fits the artwork within the template's `overlayArea`
   - Use `cover` logic: `scale = min(overlayWidth / imgWidth, overlayHeight / imgHeight)`
   - Clamp between 0.3 and 1.0 for initial placement

4. **Trigger points:**
   - Clicking a different category in the left sidebar
   - Clicking a different template within the same category
   - Navigating back from Step 2 to Step 1 and selecting a different template

5. **Preserve selected artwork reference:**
   - Keep `selectedArtwork` in state (don't clear it)
   - Only the layers and canvas state are reset
   - This way the user doesn't have to re-select their artwork every time

---

## Style Constraints

| Property | Value |
|----------|-------|
| Handle fill | `#B76E2E` (ochre) |
| Handle stroke | `#FFFFFF` 2px |
| Handle size | 6px radius circle |
| Selection border | Dashed `#B76E2E` 1.5px |
| Delete button bg | `#D4451E` (vermillion) |
| Delete button icon | White SVG, 16px |
| Bottom hint text | 12px `#7B4A2C` |
| Info bar text | 12px `#7B4A2C` |
| Page background | `#FAF3E8` |
| **No emoji** | SVG icons only |

---

## Acceptance Checklist

- [ ] "+1" button completely removed from hover/selection UI
- [ ] Delete button (trash/X icon) appears at top-right of hovered/selected layer
- [ ] Last remaining layer cannot be deleted (delete button hidden)
- [ ] Delete animation: shrink + fade out (0.2s)
- [ ] 8 resize handles visible on selected layer (4 corners + 4 edge midpoints)
- [ ] Corner handles scale uniformly (preserve aspect ratio)
- [ ] Top/bottom middle handles stretch vertically only (scaleY changes, scaleX fixed)
- [ ] Left/right middle handles stretch horizontally only (scaleX changes, scaleY fixed)
- [ ] Correct cursor shapes on each handle (nwse, nesw, ns, ew)
- [ ] Wheel zoom adjusts both scaleX and scaleY equally, centered on pointer
- [ ] No i18n key strings visible anywhere in the UI
- [ ] Bottom hint bar shows: `拖拽移动 · 滚轮缩放 · 角点拉伸 · 边点拉伸`
- [ ] Info bar shows scale/position/layer count in Chinese
- [ ] Switching template clears old layers and creates a fresh centered layer
- [ ] Selected artwork is preserved across template switches (no need to re-select)
- [ ] All text is hardcoded Chinese, no translation function calls for editor labels
