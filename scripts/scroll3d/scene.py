"""Shabaka scroll cinematic: built and rendered with Blender (Cycles).

A floating aluminium laptop opens, the website on its screen peels off into
3D layers, the layers pour into a phone, and a glowing network links both.

Usage:
  python scene.py -- --variant desktop|mobile --tex DIR --out DIR
                     [--frames 1-150 | --frames 1,3,5 | --frame N]
                     [--samples 32] [--scale 0.9] [--save file.blend]
Runs with Blender's Python module (`pip install bpy`) or `blender -b -P scene.py -- ...`.
--tex holds laptop.png, phone.png and card1..4.png: screenshots of the website shown
on the devices (see README.md in this folder).
"""
import argparse
import math
import os
import sys

import bpy  # noqa: must come first
import addon_utils
import bmesh
from mathutils import Euler, Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--variant", default="desktop")
ap.add_argument("--out", default="/tmp/render")
ap.add_argument("--tex", default="")
ap.add_argument("--frames", default="")
ap.add_argument("--frame", type=int, default=0)
ap.add_argument("--samples", type=int, default=48)
ap.add_argument("--scale", type=float, default=1.0)
ap.add_argument("--half", action="store_true", help="render the moment halfway to the next frame instead (0012h.png)")
ap.add_argument("--save", default="")
args = ap.parse_args(argv)

TEX = args.tex or os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
N = 150  # frames
MOBILE = args.variant == "mobile"
VIEW = os.environ.get("VIEW", "Khronos PBR Neutral")
NEUTRAL = VIEW != "AgX"  # Standard / PBR Neutral keep website colours exact
# how bright the website images glow; with the Standard view 1.0 shows them exactly as they are
SCREEN_GAIN = 1.0 if NEUTRAL else 1.35


def F(t):
    """Normalised scroll time (0..1) to a frame number."""
    return 1 + t * (N - 1)


# ── reset ──────────────────────────────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable("cycles", default_set=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, N

# ── helpers ────────────────────────────────────────────────────────────
def rrect_points(w, h, r, seg=10):
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for cx, cy, a0 in corners:
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def link(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def rrect_prism(name, w, h, depth, r, mat, bevel=0.012, seg=10, parent=None):
    """Rounded-rectangle slab, bottom at z=0, top at z=depth, softly bevelled."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((x, y, 0)) for x, y in rrect_points(w, h, r, seg)]
    face = bm.faces.new(verts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    for v in ext["geom"]:
        if isinstance(v, bmesh.types.BMVert):
            v.co.z += depth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me), parent)
    me.materials.append(mat)
    if bevel:
        b = ob.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = 4
        b.limit_method = "ANGLE"
        b.angle_limit = math.radians(40)
        wn = ob.modifiers.new("wn", "WEIGHTED_NORMAL")
        wn.keep_sharp = True
        wn.weight = 100
    return ob


def rrect_face(name, w, h, r, mat, parent=None, seg=10):
    """Flat rounded rectangle in XY facing +Z with 0..1 UVs (image upright, +Y up)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    pts = rrect_points(w, h, r, seg) if r > 0 else [(w / 2, h / 2), (-w / 2, h / 2), (-w / 2, -h / 2), (w / 2, -h / 2)]
    verts = [bm.verts.new((x, y, 0)) for x, y in pts]
    f = bm.faces.new(verts)
    uv = bm.loops.layers.uv.new("UVMap")
    for loop in f.loops:
        loop[uv].uv = (loop.vert.co.x / w + 0.5, loop.vert.co.y / h + 0.5)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me), parent)
    me.materials.append(mat)
    return ob


def empty(name, loc=(0, 0, 0), parent=None):
    ob = link(bpy.data.objects.new(name, None), parent)
    ob.location = loc
    return ob


def principled(name, color=(0.8, 0.8, 0.8), metallic=0.0, rough=0.5, coat=0.0, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    if emission:
        p.inputs["Emission Color"].default_value = (*emission, 1)
        p.inputs["Emission Strength"].default_value = strength
    return m


def image_material(name, file, strength=1.0, rough=None):
    """A screen: the website image as pure light. No glass layer on top, so it stays
    crisp and true to its colours (a reflective layer made screens look milky)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(TEX, file))
    tex.interpolation = "Cubic"
    em = nt.nodes.new("ShaderNodeEmission")
    em.name = "Screen"
    em.inputs["Strength"].default_value = strength
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], nt.nodes["Material Output"].inputs["Surface"])
    return m


def look_rot(direction, up=Vector((0, 0, 1))):
    return Vector(direction).to_track_quat("-Z", "Y").to_euler()


# ── colours (Shabaka brand) ────────────────────────────────────────────
INK = (0.0047, 0.0103, 0.0262)       # ~#040d1d linear-ish
GLOW = (0.064, 0.77, 0.955)          # #48e3fa linear
BRAND = (0.0103, 0.275, 0.745)       # #1a8fe0 linear

# ── world ──────────────────────────────────────────────────────────────
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
wn = world.node_tree
bg = wn.nodes["Background"]
grad_tc = wn.nodes.new("ShaderNodeTexCoord")
sep = wn.nodes.new("ShaderNodeSeparateXYZ")
ramp = wn.nodes.new("ShaderNodeValToRGB")
wn.links.new(grad_tc.outputs["Generated"], sep.inputs[0])
wn.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
ramp.color_ramp.elements[0].position = 0.45
ramp.color_ramp.elements[0].color = (0.0016, 0.0035, 0.009, 1)
ramp.color_ramp.elements[1].position = 0.75
ramp.color_ramp.elements[1].color = (0.0004, 0.0008, 0.002, 1)
# a soft brand glow far behind the devices, seen by the camera and in reflections only
lp = wn.nodes.new("ShaderNodeLightPath")
seen = wn.nodes.new("ShaderNodeMath"); seen.operation = "MAXIMUM"
wn.links.new(lp.outputs["Is Camera Ray"], seen.inputs[0]); seen.inputs[1].default_value = 0.0
nrm = wn.nodes.new("ShaderNodeVectorMath"); nrm.operation = "NORMALIZE"
wn.links.new(grad_tc.outputs["Generated"], nrm.inputs[0])
dot = wn.nodes.new("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"
dot.inputs[1].default_value = Vector((0.06, 1.0, 0.16)).normalized()
wn.links.new(nrm.outputs[0], dot.inputs[0])
dmax = wn.nodes.new("ShaderNodeMath"); dmax.operation = "MAXIMUM"; dmax.inputs[1].default_value = 0.0
wn.links.new(dot.outputs["Value"], dmax.inputs[0])
dpow = wn.nodes.new("ShaderNodeMath"); dpow.operation = "POWER"; dpow.inputs[1].default_value = 14.0
wn.links.new(dmax.outputs[0], dpow.inputs[0])
dmul = wn.nodes.new("ShaderNodeMath"); dmul.operation = "MULTIPLY"
wn.links.new(dpow.outputs[0], dmul.inputs[0]); wn.links.new(seen.outputs[0], dmul.inputs[1])
glowmix = wn.nodes.new("ShaderNodeMix"); glowmix.data_type = "RGBA"; glowmix.blend_type = "ADD"
glowmix.inputs["B"].default_value = (0.004, 0.045, 0.14, 1)
wn.links.new(dmul.outputs[0], glowmix.inputs["Factor"])
wn.links.new(ramp.outputs["Color"], glowmix.inputs["A"])
wn.links.new(glowmix.outputs["Result"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.0

# ── materials ──────────────────────────────────────────────────────────
M_ALU = principled("aluminium", (0.5, 0.54, 0.6), metallic=1.0, rough=0.26)
M_ALU_DARK = principled("aluminium_dark", (0.16, 0.18, 0.22), metallic=1.0, rough=0.34)
M_KEY = principled("keys", (0.012, 0.014, 0.018), rough=0.55)
M_PAD = principled("trackpad", (0.35, 0.38, 0.43), metallic=0.9, rough=0.18)
M_BEZEL = principled("bezel", (0.004, 0.005, 0.007), rough=0.08, coat=1.0)
M_GLOW = principled("glow", (0, 0, 0), emission=GLOW, strength=1.7 if NEUTRAL else 3.2)
M_LINE = principled("line", (0, 0, 0), emission=(0.02, 0.62, 1.0), strength=1.6)
M_GLOW_SOFT = principled("glow_soft", (0, 0, 0), emission=GLOW, strength=1.4 if NEUTRAL else 2.2)
M_NODE = principled("node", (0, 0, 0), emission=(0.55, 0.95, 1.0), strength=14.0)

# floor: dark glossy navy with a faint glowing grid that fades with distance
M_FLOOR = bpy.data.materials.new("floor")
M_FLOOR.use_nodes = True
ft = M_FLOOR.node_tree
fp = ft.nodes["Principled BSDF"]
fp.inputs["Base Color"].default_value = (0.0025, 0.0045, 0.01, 1)
fp.inputs["Roughness"].default_value = 0.24
fp.inputs["Specular IOR Level"].default_value = 0.22
tc = ft.nodes.new("ShaderNodeTexCoord")
sx = ft.nodes.new("ShaderNodeSeparateXYZ")
ft.links.new(tc.outputs["Object"], sx.inputs[0])


def grid_line(axis):
    m1 = ft.nodes.new("ShaderNodeMath"); m1.operation = "DIVIDE"; m1.inputs[1].default_value = 0.6
    ft.links.new(sx.outputs[axis], m1.inputs[0])
    m2 = ft.nodes.new("ShaderNodeMath"); m2.operation = "FRACT"
    ft.links.new(m1.outputs[0], m2.inputs[0])
    m3 = ft.nodes.new("ShaderNodeMath"); m3.operation = "SUBTRACT"; m3.inputs[1].default_value = 0.5
    ft.links.new(m2.outputs[0], m3.inputs[0])
    m4 = ft.nodes.new("ShaderNodeMath"); m4.operation = "ABSOLUTE"
    ft.links.new(m3.outputs[0], m4.inputs[0])
    m5 = ft.nodes.new("ShaderNodeMath"); m5.operation = "GREATER_THAN"; m5.inputs[1].default_value = 0.4935
    ft.links.new(m4.outputs[0], m5.inputs[0])
    return m5


gx, gy = grid_line("X"), grid_line("Y")
gmax = ft.nodes.new("ShaderNodeMath"); gmax.operation = "MAXIMUM"
ft.links.new(gx.outputs[0], gmax.inputs[0]); ft.links.new(gy.outputs[0], gmax.inputs[1])
vlen = ft.nodes.new("ShaderNodeVectorMath"); vlen.operation = "LENGTH"
ft.links.new(tc.outputs["Object"], vlen.inputs[0])
fade = ft.nodes.new("ShaderNodeMapRange")
fade.inputs["From Min"].default_value = 1.0
fade.inputs["From Max"].default_value = 8.5
fade.inputs["To Min"].default_value = 1.0
fade.inputs["To Max"].default_value = 0.0
ft.links.new(vlen.outputs["Value"], fade.inputs["Value"])
gmul = ft.nodes.new("ShaderNodeMath"); gmul.operation = "MULTIPLY"
ft.links.new(gmax.outputs[0], gmul.inputs[0]); ft.links.new(fade.outputs["Result"], gmul.inputs[1])
GRID = ft.nodes.new("ShaderNodeMath"); GRID.operation = "MULTIPLY"; GRID.inputs[1].default_value = 0.25
ft.links.new(gmul.outputs[0], GRID.inputs[0])
ft.links.new(GRID.outputs[0], fp.inputs["Emission Strength"])
# fade the floor into the background: an endless studio with no horizon line
ffar = ft.nodes.new("ShaderNodeMapRange")
ffar.inputs["From Min"].default_value = 5.0
ffar.inputs["From Max"].default_value = 15.0
ft.links.new(vlen.outputs["Value"], ffar.inputs["Value"])
fsm = ft.nodes.new("ShaderNodeMath"); fsm.operation = "POWER"; fsm.inputs[1].default_value = 0.7
ft.links.new(ffar.outputs["Result"], fsm.inputs[0])
fbg = ft.nodes.new("ShaderNodeEmission"); fbg.inputs["Color"].default_value = (0.0016, 0.0035, 0.009, 1)
fmix = ft.nodes.new("ShaderNodeMixShader")
ft.links.new(fsm.outputs[0], fmix.inputs["Fac"])
ft.links.new(fp.outputs["BSDF"], fmix.inputs[1])
ft.links.new(fbg.outputs["Emission"], fmix.inputs[2])
ft.links.new(fmix.outputs["Shader"], ft.nodes["Material Output"].inputs["Surface"])
fp.inputs["Emission Color"].default_value = (*GLOW, 1)

# ── floor ──────────────────────────────────────────────────────────────
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
floor = bpy.context.active_object
floor.data.materials.append(M_FLOOR)

# ── laptop ─────────────────────────────────────────────────────────────
Z0 = 0.42  # floats above the floor
LW, LD, BT = 3.2, 2.2, 0.075
laptop = empty("Laptop", (0, 0, Z0))
base = rrect_prism("base", LW, LD, BT, 0.14, M_ALU, bevel=0.03, parent=laptop)
# keyboard well + keys
well = rrect_prism("well", 2.72, 1.0, 0.004, 0.04, M_ALU_DARK, bevel=0, parent=laptop)
well.location = (0, 0.42, BT - 0.002)
key_obj = rrect_prism("key", 0.155, 0.15, 0.016, 0.025, M_KEY, bevel=0.004, seg=4, parent=laptop)
key_obj.location = (-1.17 + 0.0, 0.0, BT - 0.004)
arr1 = key_obj.modifiers.new("cols", "ARRAY"); arr1.count = 14; arr1.relative_offset_displace = (1.16, 0, 0)
arr2 = key_obj.modifiers.new("rows", "ARRAY"); arr2.count = 5; arr2.relative_offset_displace = (0, 1.2, 0)
key_obj.modifiers.move(key_obj.modifiers.find("cols"), 0)
key_obj.modifiers.move(key_obj.modifiers.find("rows"), 1)
pad = rrect_prism("trackpad", 1.15, 0.68, 0.003, 0.05, M_PAD, bevel=0, parent=laptop)
pad.location = (0, -0.62, BT - 0.001)
# thin cyan light strip on the front edge (brand touch)
strip = rrect_prism("strip", 0.5, 0.01, 0.006, 0.004, M_GLOW_SOFT, bevel=0, parent=laptop)
strip.location = (0, -LD / 2 - 0.002, BT * 0.45)

hinge = empty("Hinge", (0, LD / 2, BT), laptop)
LT = 0.04
lid = rrect_prism("lid", LW, LD - 0.02, LT, 0.14, M_ALU, bevel=0.02, parent=hinge)
lid.location = (0, -LD / 2 + 0.01, 0.002)
# screen side (faces -Z while closed)
bezel = rrect_face("bezel", LW - 0.06, LD - 0.08, 0.11, M_BEZEL, parent=hinge)
bezel.location = (0, -LD / 2 + 0.01, 0.0005)
bezel.rotation_euler = (math.pi, 0, 0)
SW, SH = 2.96, 1.85
M_SCREEN = image_material("screen", "laptop.png", strength=0.0, rough=0.4)
screen = rrect_face("screen", SW, SH, 0.015, M_SCREEN, parent=hinge)
SCREEN_Y = -LD / 2 - 0.05
screen.location = (0, SCREEN_Y, -0.0005)
screen.rotation_euler = (math.pi, 0, 0)

OPEN = math.radians(-110)

# world-space screen frame when open (laptop yaw 0)
def screen_world(offset=0.0):
    rot = Euler((OPEN, 0, 0))
    local = Vector((0, SCREEN_Y, -0.0005 - offset))
    p = local.copy(); p.rotate(rot)
    return Vector((0, LD / 2, Z0 + BT)) + p

SCREEN_C = screen_world()
SCREEN_ROT = (math.radians(70), 0, 0)
NORMAL = Vector((0, -math.sin(math.radians(70)), math.cos(math.radians(70))))

# ── website layers (cards) ─────────────────────────────────────────────
cards = []
files = ["laptop.png", "card1.png", "card2.png", "card3.png", "card4.png"]
for i, f in enumerate(files):
    root = empty(f"Card{i}")
    face = rrect_face(f"card{i}", SW, SH, 0.045, image_material(f"card{i}", f, strength=SCREEN_GAIN), parent=root)
    rim = rrect_face(f"rim{i}", SW + 0.035, SH + 0.035, 0.06, M_GLOW, parent=root)
    rim.location.z = -0.006
    back = rrect_face(f"back{i}", SW + 0.034, SH + 0.034, 0.06, M_BEZEL, parent=root)
    back.location.z = -0.01
    back.rotation_euler = (math.pi, 0, 0)
    cards.append(root)

# ── phone ──────────────────────────────────────────────────────────────
PW, PH, PT = 0.78, 1.6, 0.075
phone = empty("Phone")
body = rrect_prism("phone_body", PW, PH, PT, 0.13, M_ALU_DARK, bevel=0.02, parent=phone)
body.location.z = -PT / 2
pglass = rrect_face("phone_glass", PW - 0.02, PH - 0.02, 0.12, M_BEZEL, parent=phone)
pglass.location.z = PT / 2 + 0.0008
M_PSCREEN = image_material("phone_screen", "phone.png", strength=0.0)
pscreen = rrect_face("phone_screen", 0.72, 1.555, 0.1, M_PSCREEN, parent=phone)
pscreen.location.z = PT / 2 + 0.0016
island = rrect_face("island", 0.2, 0.055, 0.0275, M_BEZEL, parent=phone)
island.location = (0, PH / 2 - 0.08, PT / 2 + 0.0024)
PHONE_POS = Vector((2.85, -1.35, Z0 + 0.95))
PHONE_ROT = (math.radians(90), 0, math.radians(-20))
phone_rim = rrect_prism("phone_rim", PW + 0.012, PH + 0.012, 0.012, 0.135, M_GLOW_SOFT, bevel=0, parent=phone)
phone_rim.location.z = -0.006

# ── lights ─────────────────────────────────────────────────────────────
# the Standard view has no highlight roll-off: lights are dimmer so the floor does not burn out
LIGHT_GAIN = 0.62 if NEUTRAL else 1.0


def area(name, loc, target, size, energy, color, shape="RECTANGLE", size_y=None):
    ld = bpy.data.lights.new(name, "AREA")
    ld.shape = shape
    ld.size = size
    ld.size_y = size_y or size
    ld.energy = energy * LIGHT_GAIN
    ld.color = color
    ob = link(bpy.data.objects.new(name, ld))
    ob.location = loc
    ob.rotation_euler = look_rot(Vector(target) - Vector(loc))
    return ob

area("key", (-4.5, -5.5, 6.5), (0, 0, 0.8), 6, 650, (0.82, 0.9, 1.0), size_y=3).data.spread = math.radians(70)
area("rim", (0, 6.5, 2.8), (0, 0, 1.3), 9, 1250 * (0.7 if NEUTRAL else 1.0), GLOW, size_y=0.6).data.spread = math.radians(55)
area("side", (7.0, 3.5, 3.2), (0, 0, 1.0), 3, 600, (0.2, 0.55, 1.0)).data.spread = math.radians(60)
area("top", (0, -1, 7.5), (0, -1, 0), 5, 220, (0.85, 0.92, 1.0)).data.spread = math.radians(50)
area("kick", (-6, 1.5, 1.6), (0, 0, 0.8), 2, 220, (0.15, 0.45, 1.0)).data.spread = math.radians(45)

# ── network lines (Shabaka = network) ─────────────────────────────────
lines = []
NODES = [Vector(p) for p in [(-3.4, 2.0, 2.6), (-1.8, 3.2, 3.7), (0.6, 3.6, 4.1), (3.2, 3.0, 3.8), (5.0, 1.6, 2.8), (-4.4, 0.6, 1.1), (5.8, -0.6, 1.4)]]


def arc_curve(name, a, b, lift=1.2):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.0055
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(1)
    p0, p1 = sp.bezier_points
    p0.co, p1.co = a, b
    mid = (a + b) / 2 + Vector((0, 0, lift))
    p0.handle_right = a + (mid - a) * 0.7
    p1.handle_left = b + (mid - b) * 0.7
    p0.handle_left = a; p1.handle_right = b
    ob = link(bpy.data.objects.new(name, cu))
    cu.materials.append(M_LINE)
    cu.bevel_factor_end = 0.0
    return ob

LAPTOP_TOP = SCREEN_C + Vector((0, 0.1, 0.95))
PHONE_TOP = PHONE_POS + Vector((0, 0, 0.82))
A, B, C, D, E, Fn, G = NODES
pairs = [(LAPTOP_TOP, PHONE_TOP, 0.9), (LAPTOP_TOP, B, 0.5), (LAPTOP_TOP, C, 0.6), (LAPTOP_TOP, A, 0.4), (PHONE_TOP, D, 0.5),
         (PHONE_TOP, E, 0.4), (PHONE_TOP, G, 0.3), (A, B, 0.3), (B, C, 0.25), (C, D, 0.25), (D, E, 0.3), (A, Fn, 0.3)]
for i, (a, b, lift) in enumerate(pairs):
    lines.append(arc_curve(f"line{i}", a, b, lift))
node_objs = []
for i, p in enumerate(NODES + [LAPTOP_TOP, PHONE_TOP]):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.045, location=p, segments=24, ring_count=12)
    s = bpy.context.active_object
    s.data.materials.append(M_NODE)
    for f in s.data.polygons:
        f.use_smooth = True
    node_objs.append(s)

# ── camera ─────────────────────────────────────────────────────────────
cam_data = bpy.data.cameras.new("Camera")
cam = link(bpy.data.objects.new("Camera", cam_data))
scene.camera = cam
aim = empty("Aim")
con = cam.constraints.new("TRACK_TO")
con.target = aim
con.track_axis = "TRACK_NEGATIVE_Z"
con.up_axis = "UP_Y"
cam_data.dof.use_dof = False  # everything sharp: the website on the screens is the subject
cam_data.dof.focus_object = aim
cam_data.dof.aperture_fstop = 2.8
cam_data.lens = 34
cam_data.sensor_width = 36
if MOBILE:
    cam_data.sensor_fit = "HORIZONTAL"
    cam_data.lens = 31
    cam_data.shift_y = -0.06
    cam_data.dof.aperture_fstop = 3.5

# ── animation ──────────────────────────────────────────────────────────
def kloc(ob, t, loc):
    ob.location = loc
    ob.keyframe_insert("location", frame=F(t))


def krot(ob, t, rot):
    ob.rotation_euler = rot
    ob.keyframe_insert("rotation_euler", frame=F(t))


def kscale(ob, t, s):
    ob.scale = (s, s, s)
    ob.keyframe_insert("scale", frame=F(t))


def kval(owner, path, t, v):
    setattr(owner, path, v)
    owner.keyframe_insert(path, frame=F(t))


# camera path: (t, camera position, aim)
SHOTS = [
    (0.00, (2.5, -4.3, 0.95), (0.0, 0.1, 0.55)),
    (0.10, (2.0, -4.9, 1.3), (0.0, 0.2, 0.75)),
    (0.30, (0.0, -6.6, 2.0), (0.0, 0.5, 1.25)),
    (0.38, (0.6, -6.9, 2.1), (0.0, 0.0, 1.35)),
    (0.58, (5.4, -5.7, 2.5), (0.2, -1.1, 1.4)),
    (0.66, (5.8, -6.6, 2.3), (1.0, -1.1, 1.35)),
    (0.82, (4.2, -7.6, 1.9), (1.6, -1.1, 1.3)),
    (1.00, (1.5, -10.2, 2.9), (1.1, -0.2, 1.25)),
]
for t, pos, look in SHOTS:
    p, a = Vector(pos), Vector(look)
    if MOBILE:
        p = a + (p - a) * 1.04
    kloc(cam, t, p)
    kloc(aim, t, a)

# laptop: turns to face us while the lid opens
krot(laptop, 0.0, (0, 0, math.radians(32)))
krot(laptop, 0.06, (0, 0, math.radians(30)))
krot(laptop, 0.30, (0, 0, 0))
krot(hinge, 0.0, (0, 0, 0))
krot(hinge, 0.05, (0, 0, 0))
krot(hinge, 0.28, (OPEN, 0, 0))
screen_p = M_SCREEN.node_tree.nodes["Screen"].inputs["Strength"]
for t, v in [(0.0, 0.0), (0.12, 0.0), (0.27, SCREEN_GAIN)]:
    screen_p.default_value = v
    screen_p.keyframe_insert("default_value", frame=F(t))

# floor grid brightens at the end
for t, v in [(0.0, 0.045), (0.8, 0.06), (0.98, 0.2)]:
    GRID.inputs[1].default_value = v
    GRID.inputs[1].keyframe_insert("default_value", frame=F(t))

# website layers: appear on the screen, peel forward into a layered stack
SPREAD = []
for i, c in enumerate(cards):
    start = SCREEN_C + NORMAL * (0.004 + 0.004 * (len(cards) - i))
    # the hero layer travels furthest
    end = Vector(((2 - i) * 0.3, 0.55 - 0.78 * (len(cards) - i), Z0 + 1.2 + 0.05 * i))
    SPREAD.append(end)
    t0 = 0.33 + 0.045 * i
    kscale(c, 0.0, 0.0)
    kscale(c, 0.295, 0.0)
    kscale(c, 0.30, 1.0)
    kloc(c, 0.0, start)
    kloc(c, t0, start)
    krot(c, 0.0, SCREEN_ROT)
    krot(c, t0, SCREEN_ROT)
    kloc(c, t0 + 0.14, end)
    krot(c, t0 + 0.14, (math.radians(88), 0, math.radians(4 * (2 - i))))
    kscale(c, t0 + 0.14, 0.86)
    # hold, then pour into the phone
    t1 = 0.66 + 0.03 * i
    kloc(c, t1, end + Vector((0.0, 0.0, 0.04)))
    krot(c, t1, (math.radians(88), 0, math.radians(4 * (2 - i))))
    kscale(c, t1, 0.86)
    target = PHONE_POS + Vector((0, 0, 0.0))
    kloc(c, t1 + 0.09, target + Vector((-0.12, -0.25, 0.0)))
    krot(c, t1 + 0.09, (PHONE_ROT[0], 0, PHONE_ROT[2]))
    kscale(c, t1 + 0.09, 0.2)
    kloc(c, t1 + 0.12, target + Vector((0.0, -0.02, 0)))
    kscale(c, t1 + 0.12, 0.0)

# phone flies in from the right
kloc(phone, 0.0, Vector((8.5, -3.5, Z0 + 2.2)))
kloc(phone, 0.52, Vector((8.5, -3.5, Z0 + 2.2)))
krot(phone, 0.52, (math.radians(70), math.radians(-40), math.radians(-95)))
kloc(phone, 0.68, PHONE_POS)
krot(phone, 0.68, PHONE_ROT)
pscreen_p = M_PSCREEN.node_tree.nodes["Screen"].inputs["Strength"]
for t, v in [(0.0, 0.0), (0.74, 0.0), (0.84, SCREEN_GAIN)]:
    pscreen_p.default_value = v
    pscreen_p.keyframe_insert("default_value", frame=F(t))

# network: lines draw, nodes pop
for i, ln in enumerate(lines):
    t0 = 0.8 + 0.012 * i
    kval(ln.data, "bevel_factor_end", 0.0, 0.0)
    kval(ln.data, "bevel_factor_end", t0, 0.0)
    kval(ln.data, "bevel_factor_end", t0 + 0.08, 1.0)
for i, s in enumerate(node_objs):
    t0 = 0.86 + 0.012 * i
    kscale(s, 0.0, 0.0)
    kscale(s, t0, 0.0)
    kscale(s, t0 + 0.04, 1.0)

# ── render settings ────────────────────────────────────────────────────
r = scene.render
r.engine = "CYCLES"
cy = scene.cycles
cy.device = "CPU"
cy.samples = args.samples
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.015
cy.use_denoising = True
cy.denoiser = "OPENIMAGEDENOISE"
cy.denoising_input_passes = "RGB_ALBEDO_NORMAL"
cy.denoising_prefilter = "ACCURATE"
cy.denoising_quality = "HIGH"
cy.max_bounces = 6
cy.glossy_bounces = 3
cy.diffuse_bounces = 2
cy.transmission_bounces = 2
cy.caustics_reflective = False
cy.caustics_refractive = False
cy.sample_clamp_indirect = 4.0
cy.blur_glossy = 1.0
r.use_persistent_data = True
r.film_transparent = False
scene.view_settings.view_transform = VIEW
if VIEW == "AgX":
    scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.15
if MOBILE:
    r.resolution_x, r.resolution_y = 1080, 1920
else:
    r.resolution_x, r.resolution_y = 2560, 1440
r.filter_size = 1.2  # a little crisper than the default 1.5 px pixel filter
r.resolution_x, r.resolution_y = round(r.resolution_x * args.scale), round(r.resolution_y * args.scale)
r.resolution_percentage = 100
r.image_settings.file_format = "PNG"
r.image_settings.color_depth = "8"

if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=args.save)

os.makedirs(args.out, exist_ok=True)
if args.frame:
    frames = [args.frame]
elif args.frames:
    if "," in args.frames:
        frames = [int(x) for x in args.frames.split(",")]
    else:
        a, b = (int(x) for x in args.frames.split("-"))
        frames = list(range(a, b + 1))
else:
    frames = list(range(1, N + 1))
for fr in frames:
    path = os.path.join(args.out, f"{fr:04d}{'h' if args.half else ''}.png")
    if os.path.exists(path):
        continue
    scene.frame_set(fr, subframe=0.5 if args.half else 0.0)
    r.filepath = path
    bpy.ops.render.render(write_still=True)
    print("rendered", path, flush=True)
