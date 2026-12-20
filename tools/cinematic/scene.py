"""
Liznat Labs opening film: builds the scene and renders the frame sequence.

The subject is a compute module that comes apart into five layers, matching the
five layers named on the page: glass interface, AI processor board, connector
frame (APIs), storage tray (data) and a machined base (cloud and security).

Run with Blender 4.2 or newer:

  blender -b -P tools/cinematic/scene.py -- --preview          # 4 small test stills, about a minute
  blender -b -P tools/cinematic/scene.py --                    # full sequence, 96 frames at 1440x810 (about 1.5 hours on a laptop CPU)
  blender -b -P tools/cinematic/scene.py -- --save scene.blend # also save the scene to open and edit by hand

Then: python3 tools/cinematic/encode.py

The timing constants below mirror ANATOMY and SHIP in src/components/sections/Journey.tsx,
so the footage and the on-page text stay in step. Change them in both places.

Run --preview first and check the stills (python3 tools/cinematic/sheet.py tiles them)
before starting the full render.
"""
import argparse
import math
import os
import sys

import bpy

# ── Arguments ────────────────────────────────────────────────────────────────
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "render"))
ap.add_argument("--frames", type=int, default=96)
ap.add_argument("--width", type=int, default=1440)
ap.add_argument("--height", type=int, default=810)
ap.add_argument("--samples", type=int, default=36)
ap.add_argument("--stills", default="", help="comma-separated positions 0..1 to render at full quality, e.g. 0,0.48")
ap.add_argument("--engine", default="CYCLES", choices=["CYCLES", "EEVEE"])
ap.add_argument("--preview", action="store_true", help="render 4 small stills instead of the sequence")
ap.add_argument("--save", default="", help="save the built scene to this .blend file")
args = ap.parse_args(argv)

N = args.frames
EXPLODE_IN, EXPLODE_FULL, EXPLODE_HOLD, EXPLODE_OUT = 0.20, 0.36, 0.60, 0.72
SHIP_IN, SHIP_FULL = 0.74, 0.86
SIZE = 2.0          # footprint of the module
GAP = 0.56          # distance between layers when pulled apart
TOP_Z = 1.25        # height of the pedestal top

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ── Helpers ──────────────────────────────────────────────────────────────────
def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ramp(p, a, b):
    return smooth((p - a) / (b - a))


def material(name, color, metallic=0.0, roughness=0.5, emission=None, strength=0.0, transmission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    if transmission:
        b.inputs["Transmission Weight"].default_value = transmission
    if emission:
        b.inputs["Emission Color"].default_value = (*emission, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


def box(name, size, loc, mat, bevel=0.02, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod.limit_method = "ANGLE"
        bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o


def cyl(name, radius, depth, loc, mat, parent=None, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=loc, vertices=verts)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    scene.collection.objects.link(o)
    return o


# ── Materials ────────────────────────────────────────────────────────────────
VIOLET = (0.36, 0.16, 0.86)
anodized = material("anodized violet", (0.10, 0.05, 0.30), metallic=1.0, roughness=0.32)
aluminium = material("brushed aluminium", (0.62, 0.63, 0.66), metallic=1.0, roughness=0.28)
dark_metal = material("dark metal", (0.03, 0.03, 0.04), metallic=1.0, roughness=0.38)
gold = material("gold", (0.95, 0.68, 0.25), metallic=1.0, roughness=0.22)
pcb = material("circuit board", (0.012, 0.014, 0.03), roughness=0.45)
chip_black = material("chip", (0.015, 0.015, 0.018), roughness=0.3)
glass = material("glass", (0.85, 0.85, 0.95), roughness=0.03, transmission=1.0)
screen = material("screen", (0.01, 0.01, 0.02), roughness=0.2, emission=VIOLET, strength=3.0)
screen_dim = material("screen dim", (0.01, 0.01, 0.02), roughness=0.2, emission=VIOLET, strength=0.9)
trace = material("trace light", (0.02, 0.01, 0.05), emission=VIOLET, strength=6.0)
status = material("status light", (0.05, 0.03, 0.0), emission=(1.0, 0.55, 0.12), strength=12.0)
floor_mat = material("floor", (0.012, 0.012, 0.016), metallic=0.0, roughness=0.16)
ring_mat = material("floor ring", (0.0, 0.0, 0.0), emission=(0.8, 0.8, 0.9), strength=1.2)

# ── Stage ────────────────────────────────────────────────────────────────────
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
bpy.context.object.data.materials.append(floor_mat)
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 14, 20), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(material("backdrop", (0.02, 0.02, 0.025), roughness=0.9))
cyl("pedestal", 0.42, TOP_Z - 0.06, (0, 0, (TOP_Z - 0.06) / 2), dark_metal)
cyl("pedestal cap", 0.62, 0.06, (0, 0, TOP_Z - 0.03), dark_metal)
for r in (1.9, 2.6):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.006, location=(0, 0, 0.004), major_segments=128)
    bpy.context.object.data.materials.append(ring_mat)

# ── The module: five layers, bottom to top ───────────────────────────────────
H = SIZE / 2
WALL = 0.05                  # thickness of the body walls
INNER = SIZE - 2 * WALL - 0.03   # inner layers clear the walls by a hair
IH = INNER / 2

# 4. Base: machined body with cooling fins and a row of status lights
z4 = TOP_Z + 0.16
L4 = empty("layer base")
box("base body", (SIZE, SIZE, 0.30), (0, 0, 0), anodized, bevel=0.05, parent=L4)
for i in range(15):
    y = -H + 0.2 + i * (SIZE - 0.4) / 14
    box(f"fin {i}", (SIZE + 0.02, 0.035, 0.2), (0, y, -0.02), aluminium, bevel=0.006, parent=L4)
for i in range(3):
    box(f"status {i}", (0.035, 0.012, 0.035), (-0.16 + i * 0.16, -H - 0.004, 0.08), status, bevel=0, parent=L4)

# 3. Data: a tray holding six storage modules
z3 = z4 + 0.18
L3 = empty("layer data")
box("tray", (INNER, INNER, 0.05), (0, 0, 0), dark_metal, bevel=0.02, parent=L3)
for ix in range(3):
    for iy in range(2):
        x, y = -0.6 + ix * 0.6, -0.42 + iy * 0.84
        box(f"drive {ix}{iy}", (0.5, 0.74, 0.09), (x, y, 0.07), aluminium, bevel=0.02, parent=L3)
        box(f"drive label {ix}{iy}", (0.36, 0.05, 0.004), (x, y - 0.26, 0.117), trace, bevel=0, parent=L3)

# 2. APIs: a connector frame around a field of gold contact pins
z2 = z3 + 0.16
L2 = empty("layer api")
for sx, sy, lx, ly in ((0, IH - 0.06, INNER, 0.12), (0, -IH + 0.06, INNER, 0.12), (IH - 0.06, 0, 0.12, INNER - 0.24), (-IH + 0.06, 0, 0.12, INNER - 0.24)):
    box("frame bar", (lx, ly, 0.07), (sx, sy, 0), aluminium, bevel=0.015, parent=L2)
box("frame plate", (INNER - 0.2, INNER - 0.2, 0.02), (0, 0, -0.02), pcb, bevel=0, parent=L2)
pin = cyl("pin", 0.014, 0.06, (-0.68, -0.68, 0.02), gold, parent=L2, verts=12)
for axis, off in (("x", (1, 0, 0)), ("y", (0, 1, 0))):
    arr = pin.modifiers.new(f"array {axis}", "ARRAY")
    arr.count = 18
    arr.use_relative_offset = False
    arr.use_constant_offset = True
    arr.constant_offset_displace = (off[0] * 0.08, off[1] * 0.08, 0)

# 1. AI: the processor board
z1 = z2 + 0.072
L1 = empty("layer ai")
box("board", (INNER, INNER, 0.035), (0, 0, 0), pcb, bevel=0.01, parent=L1)
box("processor base", (0.78, 0.78, 0.03), (0, 0, 0.03), chip_black, bevel=0.006, parent=L1)
box("processor lid", (0.62, 0.62, 0.05), (0, 0, 0.065), aluminium, bevel=0.02, parent=L1)
box("lid mark", (0.07, 0.2, 0.004), (-0.07, 0.0, 0.092), dark_metal, bevel=0, parent=L1)   # the L of the logo
box("lid mark foot", (0.2, 0.07, 0.004), (0.0, -0.065, 0.092), dark_metal, bevel=0, parent=L1)
box("lid mark dot", (0.06, 0.06, 0.004), (0.07, 0.07, 0.092), trace, bevel=0, parent=L1)
for i in range(4):  # memory chips on two sides
    for side in (-1, 1):
        box("memory", (0.16, 0.3, 0.035), (side * 0.7, -0.54 + i * 0.36, 0.035), chip_black, bevel=0.006, parent=L1)
for i in range(9):  # capacitors along the back
    cyl("capacitor", 0.028, 0.07, (-0.48 + i * 0.12, 0.7, 0.05), aluminium, parent=L1, verts=20)
for i in range(7):  # lit traces running from the processor to the board edges
    y = -0.3 + i * 0.1
    box("trace", (0.24, 0.008, 0.003), (0.53, y, 0.02), trace, bevel=0, parent=L1)
    box("trace", (0.24, 0.008, 0.003), (-0.53, y, 0.02), trace, bevel=0, parent=L1)
    box("trace", (0.008, 0.28, 0.003), (y, -0.56, 0.02), trace, bevel=0, parent=L1)

# 0. Interface: a glass lid with a lit display under it
z0 = z1 + 0.125
L0 = empty("layer interface")
box("lid frame", (SIZE, SIZE, 0.05), (0, 0, 0), anodized, bevel=0.02, parent=L0)
box("display", (SIZE - 0.16, SIZE - 0.16, 0.012), (0, 0, 0.026), chip_black, bevel=0, parent=L0)
# The display shows a dashboard: header, a side list, a bar chart and two cards
ui = [(0.06, 0.74, 1.56, 0.05, screen_dim), (-0.8, 0.74, 0.07, 0.07, screen)]
ui += [(-0.66, 0.5 - i * 0.15, 0.34 - (i % 2) * 0.08, 0.035, screen if i == 0 else screen_dim) for i in range(5)]
for i, hgt in enumerate((0.3, 0.5, 0.4, 0.72, 0.55, 0.88, 0.66)):
    ui.append((-0.28 + i * 0.175, -0.32 + hgt / 2, 0.1, hgt, screen))
ui += [(-0.66, -0.56, 0.34, 0.3, screen_dim), (0.25, -0.62, 1.2, 0.035, screen_dim), (0.25, -0.71, 0.8, 0.035, screen_dim)]
for i, (x, y, w, d, mat) in enumerate(ui):
    box(f"ui {i}", (w, d, 0.004), (x, y, 0.034), mat, bevel=0, parent=L0)
box("lid glass", (SIZE - 0.1, SIZE - 0.1, 0.03), (0, 0, 0.052), glass, bevel=0.01, parent=L0)

SKIRT = 0.10
for sx, sy, lx, ly in ((0, H - WALL / 2, SIZE, WALL), (0, -H + WALL / 2, SIZE, WALL), (H - WALL / 2, 0, WALL, SIZE), (-H + WALL / 2, 0, WALL, SIZE)):
    box("lid skirt", (lx, ly, SKIRT), (sx, sy, -0.025 - SKIRT / 2 + 0.004), anodized, bevel=0.012, parent=L0)
# Body walls rise from the base to meet the lid, hiding the inner layers until they lift out
wall_top = z0 - 0.025 - SKIRT - 0.006
wall_h = wall_top - (z4 + 0.15)
for sx, sy, lx, ly in ((0, H - WALL / 2, SIZE, WALL), (0, -H + WALL / 2, SIZE, WALL), (H - WALL / 2, 0, WALL, SIZE), (-H + WALL / 2, 0, WALL, SIZE)):
    box("body wall", (lx, ly, wall_h + 0.02), (sx, sy, 0.15 + wall_h / 2 - 0.01), anodized, bevel=0.012, parent=L4)

rest = [(L0, z0), (L1, z1), (L2, z2), (L3, z3), (L4, z4)]

# A ring that spreads across the floor when the product ships
bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.012, location=(0, 0, 0.006), major_segments=128)
pulse = bpy.context.object
pulse_mat = material("pulse", (0, 0, 0), emission=VIOLET, strength=0.0)
pulse.data.materials.append(pulse_mat)
pulse_strength = pulse_mat.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]

# ── Camera and lights ────────────────────────────────────────────────────────
target = empty("camera target", (0, 0, TOP_Z + 0.3))
rig = empty("camera rig", (0, 0, 0))
cam_data = bpy.data.cameras.new("camera")
cam = bpy.data.objects.new("camera", cam_data)
scene.collection.objects.link(cam)
cam.parent = rig
cam.location = (0, -10.5, 6.4)
track = cam.constraints.new("TRACK_TO")
track.target = target
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"
cam_data.lens = 68
cam_data.shift_x = -0.17     # places the module right of centre, leaving room for the headline
cam_data.dof.use_dof = True
cam_data.dof.focus_object = target
cam_data.dof.aperture_fstop = 9.0
scene.camera = cam


def area(name, loc, rot, size, energy, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, "AREA")
    d.size = size
    d.energy = energy
    d.color = color
    o = bpy.data.objects.new(name, d)
    o.location = loc
    o.rotation_euler = [math.radians(a) for a in rot]
    scene.collection.objects.link(o)
    return o


area("key", (-3.5, -3.0, 6.5), (25, -28, 0), 4.0, 1700)
area("top", (0.5, 0.5, 7.5), (0, 0, 0), 6.0, 700)
rim = area("rim", (4.5, 4.0, 3.2), (-62, 0, 135), 3.0, 700, (0.62, 0.45, 1.0))
area("fill", (3.0, -5.0, 1.6), (78, 0, 30), 5.0, 420, (0.8, 0.85, 1.0))
spot_d = bpy.data.lights.new("wall wash", "SPOT")
spot_d.energy = 9000
spot_d.spot_size = math.radians(55)
spot_d.spot_blend = 0.9
spot = bpy.data.objects.new("wall wash", spot_d)
spot.location = (-7, 2, 9)
spot.rotation_euler = (math.radians(-50), math.radians(-25), 0)
scene.collection.objects.link(spot)

world = bpy.data.worlds.new("world")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.012, 0.012, 0.016, 1)
scene.world = world

# ── Animation: one keyframe per frame keeps the curve exactly as written ─────
screen_strength = screen.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
dim_strength = screen_dim.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
trace_strength = trace.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
scene.frame_start, scene.frame_end = 1, N
for f in range(1, N + 1):
    p = (f - 1) / (N - 1)
    spread = ramp(p, EXPLODE_IN, EXPLODE_FULL) * (1 - ramp(p, EXPLODE_HOLD, EXPLODE_OUT))
    ship = ramp(p, SHIP_IN, SHIP_FULL)
    for i, (layer, z) in enumerate(rest):
        layer.location = (0, 0, z + (len(rest) - 1 - i) * GAP * spread)
        layer.keyframe_insert("location", frame=f)
    # A slow orbit, pulling back while the module is open
    rig.rotation_euler = (0, 0, math.radians(-38 + 62 * p))
    rig.scale = [1.1 + 0.45 * spread - 0.08 * ship] * 3
    rig.keyframe_insert("rotation_euler", frame=f)
    rig.keyframe_insert("scale", frame=f)
    target.location = (0, 0, TOP_Z + 0.3 + 1.05 * spread)
    target.keyframe_insert("location", frame=f)
    # Shipped: the display and traces come up to full brightness
    screen_strength.default_value = 3.0 + 26.0 * ship
    trace_strength.default_value = 6.0 + 22.0 * ship
    rim.data.energy = 700 + 1600 * ship
    dim_strength.default_value = 0.9 + 5.0 * ship
    dim_strength.keyframe_insert("default_value", frame=f)
    screen_strength.keyframe_insert("default_value", frame=f)
    trace_strength.keyframe_insert("default_value", frame=f)
    rim.data.keyframe_insert("energy", frame=f)
    grow = ramp(p, SHIP_IN, 1.0)
    pulse.scale = [1.2 + 2.6 * grow] * 2 + [1]
    pulse_strength.default_value = 14.0 * ship * (1 - 0.75 * ramp(p, SHIP_FULL, 1.0))
    pulse.keyframe_insert("scale", frame=f)
    pulse_strength.keyframe_insert("default_value", frame=f)

# ── Render settings ──────────────────────────────────────────────────────────
if args.engine == "EEVEE":
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 16 if args.preview else 64
    for attr, val in (("use_raytracing", True), ("use_shadows", True)):
        if hasattr(scene.eevee, attr):
            setattr(scene.eevee, attr, val)
else:
    scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 24 if args.preview else args.samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.resolution_x = 640 if args.preview else args.width
scene.render.resolution_y = 360 if args.preview else args.height
scene.render.image_settings.file_format = "PNG"
try:
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception as e:  # older colour configurations
    print("Colour settings left at default:", e)

os.makedirs(args.out, exist_ok=True)
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.save))

if args.preview or args.stills:
    for p in ([float(x) for x in args.stills.split(",")] if args.stills else (0.0, 0.48, 0.74, 1.0)):
        f = 1 + round(p * (N - 1))
        scene.frame_set(f)
        scene.render.filepath = os.path.join(args.out, f"preview_{f:03d}.png")
        bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath = os.path.join(args.out, "f")
    bpy.ops.render.render(animation=True)   # writes f0001.png ... fNNNN.png
print("Done. Output in", args.out)
