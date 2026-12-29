# Scroll-driven 3D sequences

The 3D scroll sections are frame sequences played on a `<canvas>` as the visitor scrolls
(`src/components/ui/ScrollSequence.tsx`). Frames live in versioned folders under
`public/scroll/` and are cached forever, so **a new render goes in a new folder**
(`shabaka-v5`…) and the component's path is updated.

| Sequence | Where | Made with | Frames |
|---|---|---|---|
| `shabaka-v5` | Home page, after the hero | Blender (Cycles): `scene.py` | 150 desktop (1600×900, and 2560×1440 in `desktop-hd`), 76 phone (1080×1920) |
| `mwm-interior-v2` | MWM Interior case study | Recorded from the live site: `capture.mjs` | 120 desktop (1600×1000), 61 phone (780×1688) |
| `kem-engineering-v2` | KEM Engineering case study | Recorded from the finished site: `capture-kem.mjs` | 120 desktop (1600×1000), 61 phone (780×1688) |

Wide and high-density screens (a canvas of 1760 device pixels or more) load `desktop-hd`;
the others load the 1600 px frames.

Phones load every second frame (every fourth with Save-Data), so the phone folders only
need the odd frames plus the last one.

## Home: the Blender scene (`scene.py`)

A floating aluminium laptop opens, the Shabaka website on its screen peels off into five
3D layers, the layers pour into a phone, and a glowing network links the devices.
Everything (models, materials, lights, camera, animation) is built by the script.

1. Textures: screenshots of the site shown on the devices, in one folder:
   `laptop.png` (2560×1600 desktop view), `phone.png` (1170×2532 phone view) and
   `card1.png`…`card4.png` (2400×1500 crops of page sections). Take them at 2× so the
   text on the screens stays sharp at full resolution.
2. Render (Blender 4.2+ or `pip install bpy`):

   ```bash
   python scene.py -- --variant desktop --tex TEX --out frames/desktop --samples 32
   python scene.py -- --variant mobile --tex TEX --out frames/mobile --samples 32 --frames "$(seq -s, 1 2 149),150"
   ```

   About 65 s a frame (2560×1440) on 4 CPU cores. Already rendered frames are skipped, so a stopped
   render can be resumed. Add `--save scene.blend` to open the scene in Blender.
3. Finish and encode (vignette, WebP):

   ```bash
   python post.py frames/desktop ../../public/scroll/shabaka-v5/desktop-hd --vignette 0.25 --silver 1 --quality 86
   python post.py frames/desktop ../../public/scroll/shabaka-v5/desktop --width 1600 --vignette 0.25 --silver 1 --quality 86
   python post.py frames/mobile ../../public/scroll/shabaka-v5/mobile --vignette 0.25 --silver 1 --quality 84
   ```

### Keeping it sharp

Earlier renders looked soft and hazy. These settings fix that; keep them:

- **Render at the size it is shown.** Frames are drawn full-screen, so 1440 px frames were
  stretched on every large monitor. Render 2560×1440 and let the site pick the size.
- **Website images are pure emission.** A glossy coat on the screens reflected the scene
  and made them milky. The `Screen` node shows the image exactly.
- **Colour view `Khronos PBR Neutral`** (`VIEW` environment variable). It keeps the website
  colours exact, where AgX washes them out, and rolls highlights off instead of
  clipping them like `Standard`.
- **No depth of field, no bloom in post.** Both blur the text on the screens. The glow
  comes from the emissive materials in the render.
- **Denoiser with albedo and normal passes, prefilter Accurate.** It keeps text edges.
- **High WebP quality (84–86).** Dark gradients band and text smears at lower quality.

## Case study: recording a live 3D site (`capture.mjs`)

Serve the site locally, then record its `[data-scrolly]` section step by step
(WebGL runs on the CPU in headless Chromium, so each step waits for the scene to settle):

```bash
node capture.mjs desktop cap/desktop 120 4500 http://localhost:8090/
node capture.mjs mobile cap/mobile 120 4500 http://localhost:8090/
python post.py cap/desktop ../../public/scroll/mwm-interior-v2/desktop --quality 84
python post.py cap/mobile ../../public/scroll/mwm-interior-v2/mobile --quality 82
```

To give another project a 3D section, add `experience` to it in `src/content/en.ts` and
`ar.ts` and put its frames in `public/scroll/<slug>-v2/`.
