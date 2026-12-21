# Scroll-driven 3D sequences

The 3D scroll sections are frame sequences played on a `<canvas>` as the visitor scrolls
(`src/components/ui/ScrollSequence.tsx`). Frames live in versioned folders under
`public/scroll/` and are cached forever, so **a new render goes in a new folder**
(`shabaka-v2`…) and the component's path is updated.

| Sequence | Where | Made with | Frames |
|---|---|---|---|
| `shabaka-v1` | Home page, after the hero | Blender (Cycles): `scene.py` | 150 desktop (1440×810), 75 phone (720×1280) |
| `mwm-interior-v1` | MWM Interior case study | Recorded from the live site: `capture.mjs` | 120 desktop (1600×1000), 61 phone (450×974) |

Phones load every second frame (every fourth with Save-Data), so the phone folders only
need the odd frames plus the last one.

## Home: the Blender scene (`scene.py`)

A floating aluminium laptop opens, the MWM website on its screen peels off into five
3D layers, the layers pour into a phone, and a glowing network links the devices.
Everything (models, materials, lights, camera, animation) is built by the script.

1. Textures: screenshots of the site shown on the devices, in one folder:
   `laptop.png` (1600×1000 desktop view), `phone.png` (phone view) and
   `card1.png`…`card4.png` (1200×750 crops of page sections).
2. Render (Blender 4.2+ or `pip install bpy`):

   ```bash
   python scene.py -- --variant desktop --tex TEX --out frames/desktop --samples 32 --scale 0.9
   python scene.py -- --variant mobile --tex TEX --out frames/mobile --samples 32 --frames "$(seq -s, 1 2 149),150"
   ```

   About 30 s a frame on 4 CPU cores. Already rendered frames are skipped, so a stopped
   render can be resumed. Add `--save scene.blend` to open the scene in Blender.
3. Finish and encode (bloom, vignette, WebP):

   ```bash
   python post.py frames/desktop ../../public/scroll/shabaka-v1/desktop --bloom 0.55 --vignette 0.35 --quality 74
   python post.py frames/mobile ../../public/scroll/shabaka-v1/mobile --bloom 0.55 --vignette 0.35 --quality 72
   ```

## Case study: recording a live 3D site (`capture.mjs`)

Serve the site locally, then record its `[data-scrolly]` section step by step
(WebGL runs on the CPU in headless Chromium, so each step waits for the scene to settle):

```bash
node capture.mjs desktop cap/desktop 120 4500 http://localhost:8090/
node capture.mjs mobile cap/mobile 120 4500 http://localhost:8090/
python post.py cap/desktop ../../public/scroll/mwm-interior-v1/desktop --quality 65
python post.py cap/mobile ../../public/scroll/mwm-interior-v1/mobile --width 450 --quality 70
```

To give another project a 3D section, add `experience` to it in `src/content/en.ts` and
`ar.ts` and put its frames in `public/scroll/<slug>-v1/`.
