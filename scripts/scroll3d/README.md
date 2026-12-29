# Scroll-driven 3D sequences

The 3D scroll sections are frame sequences played on a `<canvas>` as the visitor scrolls
(`src/components/ui/ScrollSequence.tsx`). Frames live in versioned folders under
`public/scroll/` and are cached forever, so **a new render goes in a new folder**
(`shabaka-v6`…) and the component's path is updated.

| Sequence | Where | Made with | Frames |
|---|---|---|---|
| `shabaka-v6` | Home page, after the hero | Blender (Cycles): `scene.py` | 299 desktop (1600×900; every second one also 2560×1440 in `desktop-hd`), 150 phone (1080×1920) |
| `mwm-interior-v2` | MWM Interior case study | Recorded from the live site: `capture.mjs` | 120 desktop (1600×1000), 61 phone (780×1688) |
| `kem-engineering-v2` | KEM Engineering case study | Recorded from the finished site: `capture-kem.mjs` | 120 desktop (1600×1000), 61 phone (780×1688) |

Every screen moves through the 1600 px frames. Wide and high-density screens (a canvas of 1760
device pixels or more) then fade to the `desktop-hd` copy when the picture rests (`hd.every: 2`
makes it rest on frames that have one).

With Save-Data or a slow connection, half the frames load. The case studies use `step: 2` on
phones, so their phone folders only need the odd frames plus the last one.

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
   python scene.py -- --variant mobile --tex TEX --out frames/mobile --samples 32
   python scene.py -- --variant desktop --tex TEX --out frames/half --samples 32 --scale 0.625 --half --frames 1-149
   ```

   `--half` renders the moment between two frames (`0001h.png` sits between 1 and 2); together they
   make 299 desktop frames, which is what keeps the scroll smooth.

   About 45 s a frame (2560×1440) on 4 CPU cores. Already rendered frames are skipped, so a stopped
   render can be resumed. Add `--save scene.blend` to open the scene in Blender.
3. Number them for the site (frame n becomes 2n − 1, half frame n becomes 2n):

   ```bash
   mkdir -p frames/main frames/between
   for n in $(seq 1 150); do
     ln -s "$PWD/frames/desktop/$(printf %04d $n).png" "frames/main/$(printf %04d $((2*n-1))).png"
     [ $n -lt 150 ] && ln -s "$PWD/frames/half/$(printf %04d $n)h.png" "frames/between/$(printf %04d $((2*n))).png"
   done
   ```

4. Finish and encode (vignette, WebP). `--sharpen 15` gives the half frames, rendered at 1600 px,
   the same crispness as the main ones scaled down from 2560 px; without it the picture shimmers:

   ```bash
   OUT=../../public/scroll/shabaka-v6
   python post.py frames/main $OUT/desktop-hd --vignette 0.25 --quality 86
   python post.py frames/main $OUT/desktop --width 1600 --vignette 0.25 --quality 86
   python post.py frames/between $OUT/desktop --sharpen 15 --vignette 0.25 --quality 86
   python post.py frames/mobile $OUT/mobile --vignette 0.25 --quality 84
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
