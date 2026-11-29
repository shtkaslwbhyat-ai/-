"""EP001 scene library: reuses helpers + base scenes from scenes.py and adds new environments/camera variants.
Usage: python scenes_ep1.py <shot> <out.png> [samples] [scale]"""
import os, sys, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "scenes.py")).read()
src = src[: src.index("SHOTS = {")]
exec(compile(src, "scenes_base", "exec"))          # defines bpy setup, helpers, base scenes

def recam(loc, target, lens=35, fstop=None, focus=None):
    old = sc.camera
    camera(loc, target, lens, fstop, focus)
    if old: bpy.data.objects.remove(old)

def sky_world(top, horizon, strength=1.0):
    w = bpy.data.worlds.new("W"); w.use_nodes = True; sc.world = w
    nt = w.node_tree; bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].color = (*horizon, 1); cr.color_ramp.elements[1].color = (*top, 1)
    cr.color_ramp.elements[1].position = 0.45
    nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], cr.inputs["Fac"])
    nt.links.new(cr.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = strength

def tree(loc, h, leaf_col, rng):
    trunk = mat("trunk", (0.08, 0.05, 0.03), 0.9)
    cyl((loc[0], loc[1], h * 0.3), 0.08 * h / 4, h * 0.6, trunk, verts=10)
    m = mat(f"leaf{rng.random()}", leaf_col, 0.8)
    for _ in range(4):
        sphere((loc[0] + rng.uniform(-.4, .4) * h / 4, loc[1] + rng.uniform(-.4, .4) * h / 4, h * rng.uniform(.65, .85)),
               h * rng.uniform(.18, .26), m, sub=2)

# ---------------- new environments ----------------
def suburb_house():
    sky_world((0.05, 0.08, 0.18), (0.9, 0.55, 0.3), 1.0)
    rng = random.Random(2)
    plane((0, 0, 0), (60, 60), grunge("lawn", (0.06, 0.09, 0.04), 0.9, 4))
    plane((0, -3, 0.01), (60, 3), grunge("road", (0.05, 0.05, 0.05), 0.7, 10))
    walls = mat("walls", (0.55, 0.48, 0.38), 0.8); roof = mat("roof", (0.12, 0.08, 0.07), 0.8)
    box((0, 4, 1.4), (9, 6, 2.8), walls)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=6.8, depth=1.8, location=(0, 4, 3.7), rotation=(0, 0, math.radians(45)))
    o = bpy.context.active_object; o.scale = (1.0, 0.68, 1); o.data.materials.append(roof)
    box((-2.4, 0.98, 1.1), (3.2, 0.06, 2.2), mat("gdoor", (0.6, 0.55, 0.45), 0.6))       # garage door
    for k in range(5): box((-2.4, 0.94, 0.25 + k * 0.45), (3.2, 0.02, 0.03), mat("gl", (0.4, 0.36, 0.3), 0.6))
    win = mat("win", (0.2, 0.15, 0.1), 0.2, emit=(1, 0.7, 0.4), emit_str=4)
    for x in (1.4, 3.2): box((x, 0.98, 1.5), (1.2, 0.06, 1.0), win)
    box((2.3, 0.98, 1.0), (0.9, 0.06, 2.0), mat("door", (0.15, 0.08, 0.05), 0.5))
    plane((-2.4, -0.5, 0.015), (3.2, 3), grunge("drive", (0.15, 0.15, 0.14), 0.8, 6))
    car = mat("car", (0.35, 0.12, 0.08), 0.3, 0.4)
    box((-2.4, -0.8, 0.55), (1.9, 4.4, 0.6), car, bevel=0.15); box((-2.4, -0.6, 1.05), (1.7, 2.2, 0.5), car, bevel=0.15)
    for (x, y) in ((-3.3, 0.6), (-1.5, 0.6), (-3.3, -2.2), (-1.5, -2.2)):
        cyl((x, y, 0.32), 0.32, 0.25, mat("tire", (0.02, 0.02, 0.02), 0.8), rot=(0, math.radians(90), 0))
    for x in (-8, -6, 6.5, 8.5): tree((x, 3 + rng.uniform(-1, 1), 0), rng.uniform(4, 6), (0.08, 0.12, 0.04), rng)
    box((-14, 6, 1.3), (8, 6, 2.6), walls); box((14, 6, 1.3), (8, 6, 2.6), walls)
    light("SUN", (0, -10, 5), 2.5, (1, 0.62, 0.35), target=(0, 4, 0), size=3)
    light("AREA", (2.3, -1.0, 2.6), 60, (1, 0.75, 0.45), target=(2.3, 0.9, 1), size=0.5)
    fog((0, 5, 4), (60, 30, 8), density=0.006, color=(1, 0.85, 0.7))
    camera((4.5, -10, 1.7), (-0.5, 3.5, 1.6), lens=32)

def valley():
    sky_world((0.12, 0.2, 0.38), (0.95, 0.75, 0.5), 1.2)
    rng = random.Random(5)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=60, y_subdivisions=60, size=400, location=(0, 120, 0))
    g = bpy.context.active_object
    tx = bpy.data.textures.new("hills", "CLOUDS"); tx.noise_scale = 0.6
    md = g.modifiers.new("d", "DISPLACE"); md.texture = tx; md.strength = 14; md.mid_level = 0.6
    g.data.materials.append(grunge("terrain", (0.18, 0.15, 0.08), 0.95, 0.05, 0.5)); bpy.ops.object.shade_smooth()
    orch = mat("orch", (0.05, 0.09, 0.03), 0.9); roofm = mat("roofs", (0.5, 0.45, 0.4), 0.8)
    for i in range(-14, 15):
        for j in range(0, 12):
            x, y = i * 7, 20 + j * 7
            if rng.random() < 0.55:
                sphere((x + 2, y + 2, 0.9), 2.2, orch, scale=(1.3, 1.3, 0.45), sub=1)
            else:
                box((x + 2, y + 2, 0.6), (rng.uniform(3, 6), rng.uniform(3, 6), 1.2), roofm)
    light("SUN", (0, -50, 20), 3.0, (1, 0.8, 0.6), target=(0, 100, 0), size=2)
    fog((0, 120, 15), (420, 300, 40), density=0.0025, color=(1, 0.85, 0.7), aniso=0.4)
    camera((0, -25, 28), (0, 90, 0), lens=40)

def campus():
    sky_world((0.25, 0.32, 0.45), (0.85, 0.72, 0.55), 1.0)
    rng = random.Random(8)
    plane((0, 0, 0), (60, 60), grunge("grass", (0.1, 0.1, 0.04), 0.9, 4))
    plane((0, 3, 0.01), (2.5, 40), grunge("path", (0.25, 0.22, 0.18), 0.8, 8))
    brick = grunge("brick", (0.35, 0.13, 0.07), 0.85, 20, 0.25)
    box((0, 26, 5), (26, 6, 10), brick)
    win = mat("cw", (0.06, 0.07, 0.09), 0.1, emit=(1, 0.75, 0.45), emit_str=0.8)
    for x in range(-11, 12, 2):
        for z in (2.5, 5.5, 8.3): box((x, 22.95, z), (1.0, 0.1, 1.6), win)
    box((0, 22.9, 1.6), (2.2, 0.2, 3.2), mat("cdoor", (0.12, 0.06, 0.03), 0.5))
    for k in range(10):
        side = -1 if k % 2 else 1
        tree((side * rng.uniform(3, 6), 2 + k * 2.2, 0), rng.uniform(5, 7),
             rng.choice([(0.5, 0.18, 0.03), (0.6, 0.35, 0.04), (0.4, 0.1, 0.03)]), rng)
    leaf = mat("leaves", (0.5, 0.2, 0.04), 0.9)
    for _ in range(200):
        box((rng.uniform(-6, 6), rng.uniform(-3, 20), 0.02), (0.08, 0.06, 0.005), leaf, rot=(0, 0, rng.uniform(0, 3)))
    light("SUN", (-10, -5, 8), 3.0, (1, 0.78, 0.55), target=(0, 15, 0), size=2)
    fog((0, 15, 5), (40, 40, 10), density=0.01, color=(1, 0.9, 0.8))
    camera((0.6, -5, 1.6), (0, 20, 3.5), lens=30)

def calligraphy():
    world((0.002, 0.002, 0.004), 1.0)
    W = wood("cdesk", (0.03, 0.015, 0.008), (0.09, 0.045, 0.02), rough=0.4, scale=12)
    box((0, 0, 0.72), (1.6, 1.0, 0.05), W)
    paper = mat("paper", (0.82, 0.78, 0.68), 0.85)
    box((0, 0, 0.746), (0.42, 0.3, 0.002), paper, rot=(0, 0, math.radians(-6)))
    ink = mat("ink", (0.01, 0.01, 0.012), 0.3)
    rng = random.Random(3)
    for line_i in range(4):                    # abstract flowing strokes (no letters)
        bpy.ops.curve.primitive_bezier_curve_add(location=(0, 0, 0.749))
        cu = bpy.context.active_object; sp = cu.data.splines[0]
        sp.bezier_points.add(5)
        for k, p in enumerate(sp.bezier_points):
            x = -0.16 + k * 0.065; y = 0.08 - line_i * 0.055 + rng.uniform(-0.012, 0.012)
            p.co = (x, y, 0); p.handle_left_type = p.handle_right_type = "AUTO"
        cu.data.bevel_depth = 0.0016; cu.data.materials.append(ink)
        cu.rotation_euler = (0, 0, math.radians(-6))
    cyl((0.32, 0.12, 0.775), 0.035, 0.06, mat("bottle", (0.05, 0.06, 0.07), 0.05, trans=0.6))
    cyl((0.32, 0.12, 0.77), 0.03, 0.045, ink)
    pen = mat("pen", (0.05, 0.03, 0.02), 0.4)
    cyl((0.16, -0.12, 0.76), 0.006, 0.2, pen, rot=(0, math.radians(80), math.radians(35)))
    cyl((0.075, -0.18, 0.753), 0.003, 0.02, mat("nib", (0.75, 0.6, 0.3), 0.2, 1.0), rot=(0, math.radians(80), math.radians(35)))
    light("SPOT", (-0.5, 0.4, 1.5), 140, (1, 0.75, 0.5), target=(0, 0, 0.75), size=0.1, spot=45, blend=0.7)
    light("AREA", (0.8, -0.8, 1.2), 8, (0.5, 0.6, 0.9), target=(0, 0, 0.75), size=1.5)
    camera((0.25, -0.55, 1.05), (0.0, 0.02, 0.75), lens=55, fstop=2.0)

def arcade():
    world((0.002, 0.002, 0.005), 1.0)
    plane((0, 0, 0), (20, 20), grunge("carpet2", (0.04, 0.02, 0.05), 0.95, 25, 0.4))
    plane((0, 6, 2), (20, 4), mat("aw", (0.03, 0.03, 0.04), 0.8), rot=(math.radians(90), 0, 0))
    cols = [(0.2, 0.6, 1.0), (1.0, 0.35, 0.2), (0.4, 1.0, 0.5), (1.0, 0.8, 0.2)]
    cab = mat("cab", (0.06, 0.06, 0.07), 0.5)
    for row, y in enumerate((1.5, 4.0)):
        for i in range(6):
            x = -4 + i * 1.6
            box((x, y, 0.9), (0.8, 0.8, 1.8), cab, bevel=0.02)
            c = cols[(i + row) % 4]
            box((x, y - 0.41, 1.25), (0.6, 0.02, 0.45), mat(f"scr{row}{i}", (0, 0, 0), 0.2, emit=c, emit_str=3))
            box((x, y - 0.45, 0.95), (0.7, 0.2, 0.06), cab)
            box((x, y - 0.41, 1.72), (0.7, 0.02, 0.15), mat(f"mq{row}{i}", (0, 0, 0), 0.4, emit=c, emit_str=1.2))
    fog((0, 2, 1.5), (14, 10, 3), density=0.03, color=(0.8, 0.8, 1.0))
    light("AREA", (0, 0, 3.0), 30, (0.6, 0.6, 1.0), target=(0, 2, 0), size=4)
    camera((-5.6, -2.6, 1.5), (0, 2.5, 1.1), lens=30)

def founders_table():
    world((0.002, 0.002, 0.004), 1.0)
    plane((0, 0, 0), (12, 12), grunge("cfloor", (0.08, 0.08, 0.08), 0.9, 6))
    plane((0, 3, 1.5), (12, 3), grunge("cwall", (0.12, 0.1, 0.08), 0.9, 3, 0.4), rot=(math.radians(90), 0, 0))
    W = wood("ft", (0.05, 0.03, 0.018), (0.13, 0.075, 0.04), rough=0.6, scale=12)
    box((0, 0.3, 0.75), (1.8, 0.9, 0.06), W)
    paper = mat("paper", (0.8, 0.77, 0.66), 0.85)
    box((0, 0.25, 0.783), (0.21, 0.3, 0.003), paper, rot=(0, 0, math.radians(8)))
    silh = mat("silh", (0.01, 0.01, 0.012), 0.6)
    person((-1.25, 0.3, 0), -90, silh); person((1.25, 0.3, 0), 90, silh); person((0.0, 1.3, 0), 180, silh)
    light("SPOT", (0, 0.3, 2.15), 400, (1, 0.75, 0.48), target=(0, 0.3, 0.75), size=0.1, spot=70, blend=0.5)
    light("AREA", (0, 2.8, 2.0), 90, (0.5, 0.6, 0.9), target=(0, 0, 1.2), size=3)
    cyl((0, 0.3, 2.3), 0.18, 0.12, mat("shade", (0.05, 0.05, 0.05), 0.5), r2=0.06)
    fog((0, 0.5, 1.5), (8, 6, 3), density=0.03, color=(0.9, 0.85, 0.8))
    camera((0.3, -3.6, 1.55), (0, 0.6, 1.1), lens=35)

def garage_night():
    sky_world((0.01, 0.015, 0.03), (0.04, 0.05, 0.08), 1.0)
    plane((0, 0, 0), (40, 40), grunge("asph", (0.04, 0.04, 0.045), 0.6, 10))
    walls = mat("gw", (0.35, 0.32, 0.27), 0.85)
    box((0, 3, 1.5), (6, 5, 3), walls)
    box((0, 0.48, 1.15), (3.0, 0.06, 2.3), mat("gd", (0.45, 0.42, 0.36), 0.6))
    for k in range(5): box((0, 0.44, 0.25 + k * 0.45), (3.0, 0.02, 0.03), mat("gdl", (0.3, 0.28, 0.24), 0.6))
    sphere((0, 0.4, 2.6), 0.08, mat("lamp", (1, 0.8, 0.5), 0.2, emit=(1, 0.75, 0.45), emit_str=40))
    light("SPOT", (0, 0.2, 2.6), 300, (1, 0.72, 0.42), target=(0, -1.5, 0), size=0.05, spot=90, blend=0.8)
    fog((0, 0, 2), (14, 10, 4), density=0.03, color=(0.9, 0.9, 0.95))
    light("SUN", (0, 0, 10), 0.05, (0.5, 0.6, 0.9), target=(0, 3, 0))
    camera((1.6, -6.5, 1.2), (0, 1.5, 1.4), lens=40)

def computer_store():
    world((0.003, 0.003, 0.005), 1.0)
    plane((0, 0, 0), (14, 14), grunge("tile", (0.2, 0.19, 0.17), 0.5, 15, 0.2))
    plane((0, 4, 1.6), (14, 3.2), mat("sw", (0.3, 0.27, 0.22), 0.8), rot=(math.radians(90), 0, 0))
    shelf = wood("shelf", (0.12, 0.07, 0.035), (0.25, 0.15, 0.08), rough=0.6, scale=10)
    beige = mat("bg", (0.55, 0.5, 0.4), 0.55); boxm = mat("boxes", (0.4, 0.3, 0.18), 0.8)
    rng = random.Random(9)
    for s in range(3):
        x = -3 + s * 3
        for lvl in range(4):
            box((x, 3.6, 0.3 + lvl * 0.55), (2.6, 0.6, 0.04), shelf)
            for k in range(4):
                box((x - 1 + k * 0.62, 3.6, 0.5 + lvl * 0.55), (0.5, 0.45, rng.uniform(0.25, 0.4)), rng.choice([boxm, beige]))
    box((0, 1.0, 0.5), (3.5, 0.8, 1.0), shelf)
    box((-0.6, 1.0, 1.2), (0.45, 0.4, 0.38), beige, bevel=0.02)
    box((-0.6, 0.79, 1.22), (0.34, 0.02, 0.26), mat("scr", (0, 0, 0), 0.2, emit=(0.3, 0.9, 0.4), emit_str=0.8))
    box((-0.6, 0.6, 1.03), (0.5, 0.2, 0.05), beige)
    light("AREA", (0, 1.5, 3.0), 200, (1, 0.85, 0.65), target=(0, 2, 0), size=4)
    fog((0, 1, 1.6), (12, 8, 3.2), density=0.015, color=(1, 0.95, 0.85))
    camera((2.6, -3.2, 1.7), (-0.5, 2.5, 0.9), lens=32)

def beige_computer():
    world((0.002, 0.002, 0.004), 1.0)
    W = wood("bdesk", (0.05, 0.03, 0.018), (0.13, 0.075, 0.04), rough=0.6, scale=12)
    box((0, 0, 0.72), (1.6, 0.9, 0.05), W)
    beige = mat("bg", (0.6, 0.55, 0.44), 0.5)
    box((0, 0.05, 0.8), (0.48, 0.42, 0.12), beige, bevel=0.01)                       # base with keys
    box((0, -0.06, 0.865), (0.4, 0.16, 0.015), mat("keys", (0.12, 0.1, 0.08), 0.6))
    box((0, 0.13, 1.02), (0.4, 0.33, 0.3), beige, bevel=0.03)                         # monitor
    box((0, -0.035, 1.03), (0.3, 0.02, 0.22), mat("crt", (0.01, 0.02, 0.01), 0.15, emit=(0.2, 0.8, 0.35), emit_str=0.6))
    box((0.42, 0.08, 0.82), (0.22, 0.3, 0.15), beige, bevel=0.02)                     # drive
    light("SPOT", (-0.6, -0.4, 1.7), 200, (1, 0.78, 0.5), target=(0, 0.05, 0.9), size=0.1, spot=50, blend=0.6)
    light("AREA", (0.9, 0.8, 1.4), 30, (0.5, 0.6, 0.9), target=(0, 0, 0.9), size=1.2)
    fog((0, 0, 1.2), (4, 3, 2), density=0.02)
    camera((0.55, -0.95, 1.12), (0.0, 0.05, 0.93), lens=45, fstop=2.8)

def living_tv():
    world((0.002, 0.002, 0.004), 1.0)
    plane((0, 0, 0), (10, 10), grunge("rug", (0.15, 0.08, 0.05), 0.95, 20, 0.3))
    plane((0, 3, 1.4), (10, 2.8), grunge("wp", (0.2, 0.16, 0.1), 0.9, 6, 0.2), rot=(math.radians(90), 0, 0))
    W = wood("tvw", (0.06, 0.035, 0.02), (0.15, 0.09, 0.05), rough=0.5, scale=8)
    box((0, 2.4, 0.35), (1.6, 0.6, 0.7), W)
    box((0, 2.4, 0.95), (0.9, 0.6, 0.6), mat("tvb", (0.05, 0.04, 0.035), 0.5), bevel=0.05)
    box((-0.08, 2.09, 0.95), (0.6, 0.02, 0.45), mat("tvs", (0, 0, 0), 0.1, emit=(0.6, 0.75, 1.0), emit_str=5))
    light("AREA", (-0.08, 1.9, 0.95), 70, (0.6, 0.75, 1.0), target=(0, -1, 0.6), size=0.6)
    sofa = mat("sofa", (0.12, 0.1, 0.08), 0.8)
    box((0, -1.0, 0.25), (2.4, 0.9, 0.5), sofa, bevel=0.08); box((0, -1.4, 0.65), (2.4, 0.25, 0.8), sofa, bevel=0.08)
    fog((0, 0.5, 1.4), (8, 6, 2.8), density=0.03, color=(0.8, 0.85, 1.0))
    camera((1.4, -2.6, 1.3), (-0.1, 2.3, 0.9), lens=32)

def mouse_desk():
    world((0.002, 0.002, 0.004), 1.0)
    box((0, 0, 0.72), (1.6, 0.9, 0.05), mat("ddesk", (0.25, 0.24, 0.22), 0.5))
    beige = mat("bg2", (0.7, 0.66, 0.56), 0.45)
    box((-0.05, 0.12, 0.955), (0.3, 0.3, 0.42), beige, bevel=0.03)
    box((-0.05, -0.035, 1.0), (0.2, 0.02, 0.17), mat("gui", (0.85, 0.85, 0.82), 0.2, emit=(0.9, 0.9, 0.85), emit_str=1.2))
    box((-0.05, -0.2, 0.755), (0.32, 0.12, 0.025), beige)
    sphere((0.25, -0.2, 0.765), 0.03, beige, scale=(0.9, 1.4, 0.5))
    bpy.ops.curve.primitive_bezier_curve_add(location=(0, 0, 0.75))
    c = bpy.context.active_object; c.data.bevel_depth = 0.002
    pts = c.data.splines[0].bezier_points; pts[0].co = (0.25, -0.15, 0); pts[1].co = (0.05, 0.05, 0)
    c.data.materials.append(beige)
    light("SPOT", (0.6, -0.5, 1.6), 150, (1, 0.8, 0.55), target=(0, 0, 0.85), size=0.1, spot=50, blend=0.6)
    light("AREA", (-0.8, 0.6, 1.3), 15, (0.5, 0.6, 0.9), target=(0, 0, 0.8), size=1)
    camera((0.7, -1.05, 1.05), (0.0, 0.0, 0.88), lens=45, fstop=2.8)

def window_figure():
    world((0.002, 0.003, 0.006), 1.0)
    plane((0, 0, 0), (12, 12), mat("wf", (0.03, 0.03, 0.035), 0.3))
    citym = mat("cityglow", (0, 0, 0), 0.5, emit=(0.25, 0.35, 0.6), emit_str=1.0)
    plane((0, 3.2, 1.8), (8, 3.6), citym, rot=(math.radians(90), 0, 0))
    frame = mat("fr", (0.01, 0.01, 0.012), 0.5)
    for x in (-2.4, -0.8, 0.8, 2.4): box((x, 3.0, 1.8), (0.08, 0.08, 3.6), frame)
    box((0, 3.0, 2.0), (6, 0.08, 0.06), frame)
    silh = mat("silh", (0.01, 0.01, 0.012), 0.6)
    person((0.3, 2.2, 0), 0, silh)
    light("AREA", (0, 3.1, 1.8), 120, (0.4, 0.55, 0.9), target=(0, 0, 1), size=5)
    fog((0, 1.5, 1.8), (8, 6, 3.6), density=0.02, color=(0.8, 0.85, 1.0))
    camera((-0.6, -2.5, 1.5), (0.2, 3, 1.4), lens=32)

def black_cube():
    world((0.003, 0.003, 0.005), 1.0)
    plane((0, 0, 0), (12, 12), mat("lf", (0.15, 0.15, 0.16), 0.4))
    plane((0, 3, 1.6), (12, 3.2), mat("lw", (0.25, 0.25, 0.26), 0.8), rot=(math.radians(90), 0, 0))
    box((0, 0.6, 0.72), (2.0, 0.9, 0.05), mat("ld", (0.3, 0.3, 0.3), 0.4))
    box((0.6, 0.8, 0.9), (0.3, 0.3, 0.3), mat("cube", (0.01, 0.01, 0.01), 0.25), bevel=0.003)
    box((-0.3, 0.75, 0.935), (0.45, 0.35, 0.38), mat("mon", (0.03, 0.03, 0.03), 0.4), bevel=0.02)
    box((-0.3, 0.57, 0.95), (0.38, 0.02, 0.28), mat("ms", (0, 0, 0), 0.2, emit=(0.7, 0.72, 0.75), emit_str=0.9))
    light("AREA", (1.5, -1.0, 2.2), 120, (0.95, 0.95, 1.0), target=(0.3, 0.7, 0.9), size=1.5)
    light("AREA", (-1.5, 1.5, 1.6), 30, (0.5, 0.6, 0.9), target=(0.3, 0.7, 0.9), size=1.0)
    camera((1.5, -1.6, 1.35), (0.25, 0.7, 1.0), lens=40, fstop=4)

def animation_studio():
    world((0.002, 0.002, 0.004), 1.0)
    plane((0, 0, 0), (16, 16), mat("af", (0.05, 0.05, 0.06), 0.6))
    cols = [(0.3, 0.6, 1.0), (1.0, 0.6, 0.3), (0.5, 1.0, 0.6), (1.0, 0.4, 0.6)]
    rng = random.Random(4)
    for r in range(4):
        for c in range(5):
            x, y = -4 + c * 2.0, -1 + r * 2.0
            box((x, y, 0.72), (1.6, 0.8, 0.05), mat("adesk", (0.2, 0.2, 0.2), 0.5))
            col = rng.choice(cols)
            box((x, y + 0.2, 1.05), (0.55, 0.05, 0.4), mat(f"as{r}{c}", (0, 0, 0), 0.2, emit=col, emit_str=2.5))
            box((x, y + 0.24, 1.05), (0.6, 0.05, 0.45), mat("bez", (0.05, 0.05, 0.05), 0.5))
    fog((0, 3, 1.5), (16, 14, 3), density=0.03, color=(0.8, 0.8, 1.0))
    camera((-5.5, -3.0, 1.9), (0, 3, 0.9), lens=30)

def cinema():
    world((0.001, 0.001, 0.002), 1.0)
    plane((0, 0, 0), (20, 30), mat("cf", (0.03, 0.02, 0.02), 0.8))
    seat = mat("seat", (0.25, 0.03, 0.03), 0.7)
    for r in range(10):
        for c in range(14):
            box((-6.5 + c, -2 + r * 1.1, 0.45 + r * 0.25), (0.8, 0.7, 0.9), seat, bevel=0.06)
    box((0, -8, 3.5), (12, 0.1, 5), mat("screen", (1, 1, 1), 0.9, emit=(0.8, 0.85, 1.0), emit_str=2.5))
    light("SPOT", (0, 12, 5.5), 8000, (0.95, 0.95, 1.0), target=(0, -8, 3.5), size=0.05, spot=18, blend=0.2)
    light("AREA", (0, -7.8, 3.5), 200, (0.8, 0.85, 1.0), target=(0, 5, 1), size=8)
    fog((0, 2, 4), (18, 26, 8), density=0.02, color=(0.9, 0.9, 1.0), aniso=0.5)
    camera((3.5, 11, 4.2), (0, -8, 2.5), lens=32)

def stage():
    world((0.001, 0.001, 0.003), 1.0)
    plane((0, 0, 0), (40, 40), mat("audf", (0.02, 0.02, 0.025), 0.8))
    box((0, 6, 0.5), (14, 5, 1.0), mat("stg", (0.03, 0.03, 0.035), 0.3))
    box((0, 8.6, 4), (14, 0.2, 7), mat("bk", (0.0, 0.0, 0.0), 0.9))
    light("SPOT", (0, 2, 8), 12000, (1, 0.95, 0.9), target=(0, 6, 1), size=0.1, spot=26, blend=0.3)
    light("AREA", (0, 7.5, 3), 400, (0.5, 0.6, 1.0), target=(0, -3, 1.5), size=10)
    silh = mat("silh", (0.01, 0.01, 0.012), 0.6)
    rng = random.Random(6)
    for r in range(5):
        for c in range(16):
            person((-9 + c * 1.2 + rng.uniform(-.2, .2), -1 - r * 1.3, 0), 0, silh, h=rng.uniform(0.92, 1.05))
    fog((0, 3, 4), (30, 20, 9), density=0.012, color=(0.9, 0.9, 1.0), aniso=0.5)
    camera((0.5, -9, 2.2), (0, 6, 1.6), lens=35)

def colorful_computer():
    world((0.003, 0.004, 0.007), 1.0)
    plane((0, 0, 0), (10, 10), mat("wf2", (0.85, 0.85, 0.83), 0.4))
    plane((0, 3, 2), (10, 4), mat("ww2", (0.8, 0.8, 0.78), 0.8), rot=(math.radians(90), 0, 0))
    teal = mat("teal", (0.1, 0.55, 0.6), 0.15, trans=0.5)
    white = mat("wh", (0.9, 0.9, 0.88), 0.3)
    sphere((0, 0.5, 0.75), 0.42, teal, scale=(1.0, 0.9, 0.85), sub=4)
    sphere((0, 0.5, 0.75), 0.36, white, scale=(1.0, 0.9, 0.85), sub=4)
    for i, c in enumerate([(0.9, 0.3, 0.2), (0.4, 0.2, 0.6), (0.9, 0.7, 0.1)]):
        sphere((-1.4 + i * 1.4, 2.0, 0.35), 0.3, mat(f"c{i}", c, 0.15, trans=0.5), scale=(1, 0.9, 0.85), sub=3)
    light("AREA", (1.5, -1.5, 2.5), 300, (1, 0.97, 0.92), target=(0, 0.5, 0.7), size=3)
    light("AREA", (-2, 1, 2), 80, (0.8, 0.9, 1.0), target=(0, 0.5, 0.7), size=2)
    camera((0.9, -2.2, 1.2), (0, 0.6, 0.75), lens=45, fstop=3.5)

def pocket_device():
    world((0.002, 0.002, 0.004), 1.0)
    W = wood("pd", (0.025, 0.012, 0.006), (0.08, 0.04, 0.02), rough=0.35, scale=12)
    box((0, 0, 0.72), (1.2, 0.8, 0.05), W)
    white = mat("dev", (0.92, 0.92, 0.9), 0.15)
    box((0, 0, 0.752), (0.062, 0.1, 0.012), white, bevel=0.006)
    cyl((0, -0.022, 0.759), 0.017, 0.002, mat("wheel", (0.85, 0.85, 0.85), 0.3))
    box((0, 0.025, 0.759), (0.045, 0.03, 0.001), mat("lcd", (0.4, 0.5, 0.6), 0.1, emit=(0.6, 0.7, 0.9), emit_str=0.5))
    bpy.ops.curve.primitive_bezier_curve_add(location=(0, 0, 0.75))
    c = bpy.context.active_object; c.data.bevel_depth = 0.0012; c.data.materials.append(white)
    sp = c.data.splines[0]; sp.bezier_points.add(2)
    for p, co in zip(sp.bezier_points, [(0, 0.05, 0), (0.12, 0.15, 0), (0.05, 0.28, 0), (0.18, 0.3, 0)]):
        p.co = co; p.handle_left_type = p.handle_right_type = "AUTO"
    light("SPOT", (-0.3, -0.2, 1.3), 80, (1, 0.85, 0.65), target=(0, 0, 0.75), size=0.05, spot=35, blend=0.6)
    camera((0.18, -0.3, 0.92), (0.0, 0.02, 0.75), lens=60, fstop=2.0)

def phone_table():
    world((0.002, 0.002, 0.004), 1.0)
    W = wood("pt", (0.025, 0.012, 0.006), (0.08, 0.04, 0.02), rough=0.35, scale=12)
    box((0, 0, 0.72), (1.2, 0.8, 0.05), W)
    box((0, 0, 0.751), (0.062, 0.115, 0.011), mat("ph", (0.02, 0.02, 0.022), 0.15, 0.3), bevel=0.008)
    box((0, 0, 0.757), (0.054, 0.09, 0.001), mat("phs", (0, 0, 0), 0.05, emit=(0.35, 0.5, 0.9), emit_str=1.5))
    light("SPOT", (0.3, -0.3, 1.3), 60, (1, 0.85, 0.65), target=(0, 0, 0.75), size=0.05, spot=35, blend=0.6)
    camera((-0.15, -0.28, 0.9), (0.0, 0.01, 0.75), lens=60, fstop=2.0)

def empty_chair():
    world((0.002, 0.002, 0.004), 1.0)
    plane((0, 0, 0), (12, 12), mat("ef", (0.03, 0.03, 0.035), 0.35))
    walnut = wood("ew", (0.03, 0.015, 0.008), (0.1, 0.05, 0.025), rough=0.2, scale=3)
    box((0, 1.5, 0.75), (1.7, 5.0, 0.07), walnut)
    leather = mat("lea", (0.015, 0.015, 0.017), 0.45)
    box((0, -1.35, 0.5), (0.6, 0.55, 0.1), leather, bevel=0.03); box((0, -1.65, 0.95), (0.6, 0.08, 0.8), leather, bevel=0.03)
    light("SPOT", (0, -1.3, 3.2), 700, (1, 0.8, 0.55), target=(0, -1.3, 0.5), size=0.05, spot=35, blend=0.5)
    fog((0, 0, 1.6), (6, 8, 3.2), density=0.025)
    camera((0.2, 4.6, 1.5), (0, -1.4, 0.8), lens=40)

def bookstore():
    world((0.003, 0.003, 0.005), 1.0)
    plane((0, 0, 0), (14, 14), mat("bf", (0.05, 0.04, 0.035), 0.6))
    shelf = wood("bs", (0.06, 0.035, 0.02), (0.14, 0.08, 0.045), rough=0.6, scale=10)
    rng = random.Random(12)
    bcols = [(0.35, 0.08, 0.06), (0.1, 0.15, 0.3), (0.5, 0.4, 0.2), (0.15, 0.25, 0.12), (0.6, 0.55, 0.45)]
    for s in range(2):
        x = -1.2 + s * 2.4
        for lvl in range(5):
            box((x, 2.0, 0.2 + lvl * 0.42), (2.0, 0.35, 0.03), shelf)
            bx = x - 0.95
            while bx < x + 0.9:
                w = rng.uniform(0.03, 0.07); h = rng.uniform(0.24, 0.34)
                box((bx + w / 2, 2.0, 0.215 + lvl * 0.42 + h / 2), (w, 0.25, h), mat(f"b{rng.random()}", rng.choice(bcols), 0.7))
                bx += w + 0.004
    cb = mat("cbox", (0.45, 0.32, 0.18), 0.85)
    for i in range(5):
        box((rng.uniform(-1.5, 1.5), rng.uniform(-0.6, 0.6), 0.2 + (0.4 if i == 4 else 0)), (0.6, 0.45, 0.4), cb,
            rot=(0, 0, rng.uniform(-0.3, 0.3)))
    light("AREA", (0, -1.5, 2.6), 150, (1, 0.8, 0.55), target=(0, 1, 0.6), size=2)
    fog((0, 0.5, 1.5), (8, 6, 3), density=0.02, color=(1, 0.9, 0.8))
    camera((1.8, -3.2, 1.4), (0, 1.4, 0.8), lens=32)

def city_dawn():
    skyline()
    w = sc.world; bg = w.node_tree.nodes["Background"]
    sky_world((0.15, 0.22, 0.4), (0.95, 0.6, 0.35), 1.2)
    light("SUN", (0, 100, 3), 3.0, (1, 0.7, 0.45), target=(0, -50, 10), size=2)

# ---------------- camera variants of base scenes ----------------
def v(base, *cam):
    def f():
        base(); recam(*cam)
    return f

SHOTS = {
    "garage": garage, "boardroom": boardroom, "exit": lambda: corridor(False), "return": lambda: corridor(True),
    "crisis": office_crisis, "desk": desk_mistakes, "skyline": skyline,
    "garage_macro": v(garage, (0.25, -0.18, 1.0), (0.0, 0.2, 0.93), 70, 1.8),
    "garage_wide": v(garage, (1.9, -2.6, 1.7), (0.0, 0.6, 1.0), 28),
    "boardroom_head": v(boardroom, (0.0, 3.4, 1.4), (0, -3, 0.8), 35, 4.0, 5.0),
    "crisis_close": v(office_crisis, (-1.2, -3.6, 1.15), (0.0, -2.4, 1.0), 45, 2.8),
    "exit_low": v(lambda: corridor(False), (0.6, 3.5, 0.35), (0.1, 10, 1.2), 24, 4.0, 4.2),
    "skyline_high": v(skyline, (-30, -110, 70), (0, 70, 5), 50),
    "suburb": suburb_house, "suburb_close": v(suburb_house, (-0.5, -4.5, 1.3), (-2.0, 1.0, 1.2), 35),
    "valley": valley, "campus": campus, "calligraphy": calligraphy,
    "calligraphy_top": v(calligraphy, (0.0, -0.12, 1.25), (0.0, 0.0, 0.75), 45, 3.0),
    "arcade": arcade, "founders": founders_table, "founders_close": v(founders_table, (0.9, -0.6, 1.25), (0, 0.25, 0.8), 50, 2.4),
    "garage_night": garage_night, "store": computer_store, "beige": beige_computer,
    "beige_side": v(beige_computer, (-0.8, -0.6, 1.0), (0.0, 0.1, 0.95), 50, 2.8),
    "tv": living_tv, "mouse": mouse_desk, "window": window_figure, "cube": black_cube,
    "studio": animation_studio, "cinema": cinema, "stage": stage, "stage_close": v(stage, (0.3, -3, 1.6), (0, 6, 1.2), 50),
    "colorful": colorful_computer, "ipod": pocket_device, "phone": phone_table, "chair": empty_chair,
    "bookstore": bookstore, "dawn": city_dawn,
}
SHOTS[SHOT]()
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
