# City Sway — Art Pipeline

## Purpose

City Sway uses pre-rendered 2D/2.5D assets for its isometric city.

Buildings are modeled in Blender and rendered to transparent images used by Phaser.

The art pipeline must provide visual consistency while keeping runtime rendering lightweight for web and mobile platforms.

---

# Source Art vs Runtime Assets

Editable source assets and game-ready runtime assets must remain separate.

Conceptually:

```text
art/
├── blender/
├── textures/
├── ui-source/
└── renders/
```

contains editable source material.

Runtime assets loaded by the game belong in the runtime asset location, for example:

```text
public/assets/
```

Do not ship source files such as:

```text
.blend
.psd
large source textures
working renders
```

as runtime assets unless there is an explicit reason.

---

# Source of Truth

The Blender/source file is the source of truth for a building model.

Optimized runtime images are outputs.

Do not treat a compressed runtime sprite as the only master copy of an asset.

The pipeline should make it possible to regenerate runtime assets later if:

- resolution changes;
- compression changes;
- lighting changes;
- orientation requirements change.

---

# Visual Consistency

Buildings that belong to the same city visual style should use consistent:

- camera projection;
- camera angle;
- camera orientation;
- scene/world scale;
- building scale;
- lighting direction;
- lighting softness;
- color treatment;
- shadow treatment;
- ground alignment;
- render resolution conventions.

Do not manually create a different camera setup for every building.

Once the final visual setup is approved, use a reusable Blender template or standardized scene setup.

---

# Camera

The city uses an isometric-like view with the camera approximately around a 45-degree horizontal orientation.

The exact final values should be decided by visual testing in the real Phaser city.

Once approved, record the relevant Blender camera setup here.

Do not mass-render the building library before the camera setup is verified in-game.

---

# Projection

Choose one consistent projection strategy for the main building set.

If orthographic projection is used, maintain consistent orthographic scale.

If another projection is deliberately chosen, document it here.

Do not mix different projection styles between ordinary buildings.

---

# Grid Relationship

Runtime building sprites must visually align with the logical isometric grid.

Art production must be tested against the actual grid dimensions used in Phaser.

Do not decide final building sprite proportions entirely inside Blender without viewing them on the real game grid.

---

# Ground Anchor

Every building needs a reliable logical ground-placement point.

The anchor represents where the building touches/occupies its logical grid footprint.

Do not position buildings in Phaser using the visual center of the full rendered image.

A tall skyscraper and a short house occupying the same logical cell should align correctly at their bases.

The final anchor/export convention should be standardized after representative test buildings are integrated.

---

# Transparent Background

Building renders should use transparent backgrounds.

Do not bake a generic sky or city background into individual building sprites.

Transparent padding should be controlled so files do not contain excessive unused pixel area.

Do not crop so aggressively that shadows or effects are unintentionally cut off.

---

# Shadows

The final shadow strategy should be tested before mass production.

Possible approaches include:

- shadows baked into individual building sprites;
- separate shadow assets;
- another consistent rendering strategy.

Whichever approach is chosen must behave acceptably when:

- buildings are adjacent;
- buildings overlap visually in isometric depth;
- buildings have different heights;
- roads and ground tiles are nearby.

Do not render hundreds of buildings before confirming that the shadow approach works in the actual city.

---

# Building Orientation

Buildings may support multiple rendered orientations.

Orientation naming must be systematic.

If the initial game only needs two visual orientations, use a consistent convention such as:

```text
orientation_0
orientation_1
```

If four orientations are later required, extend the convention consistently:

```text
orientation_0
orientation_1
orientation_2
orientation_3
```

Do not invent per-building direction names unless the project later adopts a single documented directional convention.

Gameplay uses logical orientation.

The rendering layer resolves the correct asset.

---

# Rotation Strategy

City Sway uses pre-rendered sprites rather than realtime 3D rotation.

A player's Rotate action may change between available rendered orientations.

Do not attempt to geometrically rotate an isometric building PNG as a substitute for a correctly rendered orientation if that would produce visually incorrect perspective.

---

# Representative Test Assets

Before mass-producing buildings, create a small representative set.

Useful test cases include:

- a small low house;
- a tall building;
- a visually wide 1x1 building;
- a detailed building;
- a civic building;
- a simple decor object.

Use them to validate:

- camera;
- scale;
- anchor;
- transparency;
- shadows;
- orientation;
- runtime resolution.

Fix pipeline problems before creating dozens of assets.

---

# Runtime Resolution

Do not choose final sprite resolution based only on Blender output quality.

Test assets in:

- mobile portrait;
- desktop landscape;
- different zoom levels.

Find a balance between:

- visual sharpness;
- texture memory;
- download size;
- loading time.

Keep high-resolution source renders so optimized runtime assets can be regenerated.

---

# Runtime Format

Transparent PNG is acceptable during early development and visual testing.

Later optimization may use another browser-supported format if it provides meaningful benefits and preserves required transparency/quality.

Do not change the master art pipeline merely to save a small amount of space before actual performance measurements exist.

---

# File Naming

Use predictable filenames.

Example:

```text
buildings/
  residential/
    house_small/
      orientation_0.png
      orientation_1.png
```

Avoid filenames such as:

```text
house_final.png
house_final2.png
house_new.png
house_fixed_final.png
house_really_final.png
```

Runtime filenames should describe the asset, not its revision history.

Use Git/source-art workflow for revision history.

---

# Folder Organization

Runtime building assets should be organized consistently.

A possible long-term structure:

```text
public/assets/
├── buildings/
│   ├── residential/
│   ├── business/
│   ├── civic/
│   └── decor/
├── roads/
├── city/
├── tower/
├── ui/
├── effects/
├── audio/
└── fonts/
```

Do not create every folder before assets of that type exist.

---

# Asset Keys

Gameplay logic should use stable asset keys or content references rather than repeated physical paths.

Changing:

```text
orientation_0.png
```

to another optimized runtime filename should not require modifications to economy or placement logic.

---

# Shop and Preview Images

World sprites and UI/shop preview images may have different requirements.

If necessary, create dedicated preview assets.

Do not force a world sprite to serve as a store card image if it produces poor UI.

Likewise, do not use a marketing render as the in-world sprite if its camera or scale does not match gameplay.

---

# Asset Optimization

Optimize only after representative assets exist and real measurements can be made.

Potential future concerns include:

- transparent padding;
- image dimensions;
- compression;
- texture memory;
- download size;
- loading groups;
- lazy loading;
- texture atlases.

Do not create a complex atlas pipeline before measuring whether it is beneficial.

---

# Texture Atlases

Atlases may be useful for certain asset groups, but they are not automatically required.

Large differently sized isometric building sprites may have different optimization needs than small UI icons.

Use atlases only where they provide an actual loading/rendering benefit.

---

# Blender Production Workflow

Once the pipeline is finalized, a building production workflow should be repeatable.

Conceptually:

```text
model building
→ apply standardized scale
→ use standardized camera
→ use standardized lighting
→ assign supported material style
→ render required orientations
→ export transparent source render
→ optimize runtime copy
→ place runtime asset in project
→ reference it from building content
→ verify in Phaser
```

The exact automation can be introduced later if repeated manual work becomes expensive.

---

# Art Pipeline Rule

Before producing a large building library, verify all of the following in the running game:

1. Blender camera/projection;
2. Phaser isometric grid dimensions;
3. building scale;
4. ground anchor;
5. orientation behavior;
6. lighting direction;
7. shadow treatment;
8. transparent padding;
9. runtime resolution;
10. runtime file format.

A pipeline mistake discovered after five test buildings is inexpensive.

The same mistake discovered after one hundred finished buildings is expensive.