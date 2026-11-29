"""ORIGIN EMPIRE — procedural 3D scenes for the EP001 sample (Blender bpy, Cycles CPU).
Usage: python scenes.py <shot> <out.png> [samples] [scale]"""
import sys, math, random
import bpy
from mathutils import Vector

SHOT, OUT = sys.argv[1], sys.argv[2]
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 64
SCALE = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.cycles.volume_step_rate = 4.0
sc.cycles.volume_max_steps = 128
sc.render.resolution_x = int(2400 * SCALE)
sc.render.resolution_y = int(1350 * SCALE)
sc.render.film_transparent = False
sc.render.image_settings.file_format = "PNG"
try:
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass

# ---------------- helpers ----------------
def mat(name, color, rough=0.5, metal=0.0, emit=None, emit_str=0.0, alpha=1.0, trans=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if trans: b.inputs["Transmission Weight"].default_value = trans
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_str
    return m

def wood(name, dark=(0.08, 0.04, 0.02), light=(0.22, 0.11, 0.05), rough=0.45, scale=6.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale, scale * 0.08, scale)
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 2.0
    wv.inputs["Distortion"].default_value = 14.0; wv.inputs["Detail"].default_value = 8; wv.inputs["Detail Scale"].default_value = 1.5
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 40
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].color = (*dark, 1); cr.color_ramp.elements[1].color = (*light, 1)
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MULTIPLY_ADD"
    mx.inputs[1].default_value = 0.6; mx.inputs[2].default_value = 0.0
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], wv.inputs["Vector"])
    nt.links.new(wv.outputs["Fac"], mx.inputs[0])
    nt.links.new(mx.outputs[0], cr.inputs["Fac"])
    nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.08
    nt.links.new(nz.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def grunge(name, base, rough=0.8, scale=8, var=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 8
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].color = (*[c * (1 - var) for c in base], 1)
    cr.color_ramp.elements[1].color = (*[min(1, c * (1 + var)) for c in base], 1)
    nt.links.new(nz.outputs["Fac"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.15
    nt.links.new(nz.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def box(loc, size, m, rot=(0, 0, 0), bevel=0.0, name="box"):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = 3
    o.data.materials.append(m); return o

def cyl(loc, r, d, m, rot=(0, 0, 0), verts=32, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object; o.data.materials.append(m)
    bpy.ops.object.shade_smooth(); return o

def sphere(loc, r, m, scale=(1, 1, 1), sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=sub)
    o = bpy.context.active_object; o.scale = scale; o.data.materials.append(m)
    bpy.ops.object.shade_smooth(); return o

def plane(loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = (size[0], size[1], 1)
    o.data.materials.append(m); return o

def look(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

def light(kind, loc, energy, color=(1, 1, 1), target=None, size=1.0, spot=None, blend=0.3):
    ld = bpy.data.lights.new("L", kind); ld.energy = energy; ld.color = color
    if kind == "AREA": ld.size = size
    if kind in ("POINT", "SPOT"): ld.shadow_soft_size = size
    if kind == "SPOT" and spot: ld.spot_size = math.radians(spot); ld.spot_blend = blend
    if kind == "SUN": ld.angle = math.radians(size)
    o = bpy.data.objects.new("L", ld); sc.collection.objects.link(o); o.location = loc
    if target: look(o, target)
    return o

def camera(loc, target, lens=35, fstop=None, focus=None):
    cd = bpy.data.cameras.new("C"); cd.lens = lens
    if fstop:
        cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    o = bpy.data.objects.new("C", cd); sc.collection.objects.link(o)
    o.location = loc; look(o, target); sc.camera = o; return o

def world(color, strength=1.0):
    w = bpy.data.worlds.new("W"); w.use_nodes = True; sc.world = w
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*color, 1); bg.inputs["Strength"].default_value = strength
    return w

def fog(loc, size, density=0.02, color=(0.8, 0.85, 0.95), aniso=0.3):
    m = bpy.data.materials.new("fog"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"])
    v = nt.nodes.new("ShaderNodeVolumePrincipled")
    v.inputs["Density"].default_value = density; v.inputs["Color"].default_value = (*color, 1)
    v.inputs["Anisotropy"].default_value = aniso
    nt.links.new(v.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    o = box(loc, size, m, name="fog"); o.visible_shadow = False
    return o

def person(loc, rot_z, m, carry_box=None, stride=0.0, h=1.0):
    """Stylized faceless figure (silhouette use only)."""
    x, y, z = loc
    parts = []
    def P(o): parts.append(o); return o
    s = math.radians(rot_z)
    def at(dx, dy, dz):
        return (x + dx * math.cos(s) - dy * math.sin(s), y + dx * math.sin(s) + dy * math.cos(s), z + dz * h)
    for side, sw in ((-1, stride), (1, -stride)):
        P(cyl(at(0.1 * side, sw * 0.25, 0.45), 0.075 * h, 0.9 * h, m, rot=(math.radians(sw * 25), 0, s)))
        P(box(at(0.1 * side, sw * 0.45 + 0.05, 0.03), (0.11, 0.27, 0.07), m, rot=(0, 0, s), bevel=0.02))
    P(cyl(at(0, 0, 0.92), 0.21 * h, 0.22 * h, m, rot=(0, 0, s)))                      # hips
    P(cyl(at(0, 0, 1.22), 0.19 * h, 0.55 * h, m, rot=(0, 0, s), r2=0.235 * h))        # torso (wider shoulders)
    P(sphere(at(0, 0, 1.52), 0.09 * h, m, scale=(1.25, 0.9, 0.55)))                   # shoulders cap
    P(cyl(at(0, 0, 1.58), 0.05 * h, 0.1 * h, m))                                      # neck
    P(sphere(at(0, 0, 1.71), 0.105 * h, m, scale=(0.9, 1.0, 1.15)))                   # head
    if carry_box:
        for side in (-1, 1):
            P(cyl(at(0.2 * side, 0.18, 1.25), 0.05 * h, 0.5 * h, m, rot=(math.radians(-60), 0, s)))
        P(box(at(0, 0.38, 1.15), (0.42, 0.3, 0.26), carry_box, rot=(0, 0, s), bevel=0.01))
    else:
        for side in (-1, 1):
            P(cyl(at(0.23 * side, -stride * 0.1 * side, 1.15), 0.045 * h, 0.6 * h, m,
                  rot=(math.radians(stride * 20 * side), math.radians(-4 * side), s)))
    return parts

# ---------------- shots ----------------
def garage():
    world((0.004, 0.006, 0.012), 1.0)
    concrete = grunge("concrete", (0.09, 0.09, 0.085), 0.9, 6)
    plane((0, 0.5, 0), (8, 8), concrete)
    wall = grunge("wall", (0.12, 0.10, 0.08), 0.9, 3, 0.5)
    plane((0, 1.6, 1.5), (8, 3), wall, rot=(math.radians(90), 0, 0))
    peg = mat("peg", (0.18, 0.13, 0.08), 0.8)
    for i in range(14):
        for j in range(5):
            cyl((-1.6 + i * 0.25, 1.58, 1.3 + j * 0.25), 0.012, 0.02, mat("hole", (0.01, 0.01, 0.01), 1), rot=(math.radians(90), 0, 0), verts=8)
    box((0, 1.585, 1.8), (3.6, 0.02, 1.4), peg)
    tools = mat("tool", (0.25, 0.25, 0.27), 0.35, 1.0)
    for i, (x, l) in enumerate(((-1.2, 0.35), (-0.9, 0.5), (-0.55, 0.3), (0.9, 0.45), (1.25, 0.38))):
        box((x, 1.56, 1.75 - l / 2), (0.03, 0.02, l), tools, bevel=0.005)
    W = wood("bench", (0.05, 0.03, 0.018), (0.13, 0.075, 0.04), rough=0.6, scale=14)
    box((0, 0.35, 0.88), (3.2, 1.0, 0.07), W, bevel=0.01)
    for x in (-1.5, 1.5):
        for y in (-0.08, 0.78):
            box((x, y, 0.42), (0.08, 0.08, 0.84), W)
    # circuit board
    pcb = mat("pcb", (0.02, 0.16, 0.06), 0.35)
    box((0.0, 0.2, 0.925), (0.42, 0.3, 0.012), pcb, rot=(0, 0, math.radians(-12)))
    chip = mat("chip", (0.015, 0.015, 0.015), 0.4); pin = mat("pin", (0.8, 0.62, 0.3), 0.25, 1.0)
    rot = math.radians(-12)
    def on_pcb(dx, dy):
        return (dx * math.cos(rot) - dy * math.sin(rot), 0.2 + dx * math.sin(rot) + dy * math.cos(rot))
    for i in range(4):
        for j in range(2):
            px, py = on_pcb(-0.13 + i * 0.085, -0.06 + j * 0.11)
            box((px, py, 0.938), (0.05, 0.022, 0.012), chip, rot=(0, 0, rot))
            for k in range(6):
                ox, oy = on_pcb(-0.13 + i * 0.085 - 0.021 + k * 0.0085, -0.06 + j * 0.11 - 0.014)
                box((ox, oy, 0.933), (0.003, 0.006, 0.004), pin, rot=(0, 0, rot))
    capm = mat("cap", (0.05, 0.12, 0.35), 0.3)
    for k in range(5):
        px, py = on_pcb(0.17, -0.11 + k * 0.05)
        cyl((px, py, 0.945), 0.008, 0.025, capm, verts=16)
    # soldering iron + stand
    handle = mat("handle", (0.03, 0.03, 0.035), 0.5)
    iron = cyl((0.42, 0.05, 0.99), 0.016, 0.22, handle, rot=(0, math.radians(70), math.radians(25)))
    cyl((0.29, 0.0, 0.955), 0.004, 0.12, tools, rot=(0, math.radians(70), math.radians(25)))
    coil = mat("coil", (0.6, 0.6, 0.62), 0.3, 1.0)
    bpy.ops.mesh.primitive_torus_add(location=(0.48, 0.12, 0.98), major_radius=0.04, minor_radius=0.006, rotation=(0, math.radians(70), 0))
    bpy.context.active_object.data.materials.append(coil)
    # solder spool, wires, notebook
    cyl((-0.42, 0.35, 0.95), 0.05, 0.05, mat("spool", (0.55, 0.55, 0.57), 0.3, 1.0))
    redw = mat("redw", (0.5, 0.03, 0.02), 0.4); yel = mat("yel", (0.6, 0.45, 0.05), 0.4)
    bpy.ops.mesh.primitive_torus_add(location=(-0.28, 0.0, 0.93), major_radius=0.07, minor_radius=0.005)
    bpy.context.active_object.data.materials.append(redw)
    bpy.ops.mesh.primitive_torus_add(location=(-0.24, -0.02, 0.937), major_radius=0.055, minor_radius=0.005)
    bpy.context.active_object.data.materials.append(yel)
    paper = mat("paper", (0.75, 0.72, 0.62), 0.8)
    box((0.62, 0.45, 0.93), (0.3, 0.22, 0.01), paper, rot=(0, 0, math.radians(8)))
    # desk lamp (arm + shade), motivated warm light
    lampm = mat("lampm", (0.04, 0.05, 0.06), 0.4, 0.6)
    cyl((-0.75, 0.6, 0.93), 0.08, 0.03, lampm)
    cyl((-0.68, 0.55, 1.15), 0.012, 0.45, lampm, rot=(math.radians(-12), math.radians(18), 0))
    shade = cyl((-0.5, 0.42, 1.38), 0.11, 0.16, lampm, rot=(math.radians(-25), math.radians(40), 0), r2=0.04)
    sphere((-0.47, 0.4, 1.33), 0.03, mat("bulb", (1, 0.8, 0.5), 0.2, emit=(1, 0.75, 0.45), emit_str=8))
    light("SPOT", (-0.47, 0.4, 1.33), 160, (1.0, 0.72, 0.42), target=(0.05, 0.2, 0.93), size=0.05, spot=70, blend=0.6)
    # cool window light from the back right + fill
    light("AREA", (2.2, 1.2, 2.2), 260, (0.55, 0.68, 1.0), target=(0, 0.3, 0.9), size=1.2)
    light("AREA", (0.0, -2.5, 1.6), 25, (0.6, 0.7, 0.9), target=(0, 0.3, 0.9), size=3)
    fog((0, 0.5, 1.5), (6, 4, 3), density=0.015, color=(0.9, 0.9, 0.95))
    camera((0.75, -0.85, 1.22), (0.0, 0.25, 0.93), lens=40, fstop=2.4)

def boardroom():
    world((0.003, 0.005, 0.01), 1.0)
    floor = mat("floor", (0.03, 0.03, 0.035), 0.35)
    plane((0, 0, 0), (12, 12), floor)
    walnut = wood("walnut", (0.03, 0.015, 0.008), (0.1, 0.05, 0.025), rough=0.18, scale=3)
    box((0, 0, 0.75), (1.7, 7.0, 0.07), walnut, bevel=0.02)
    box((0, 0, 0.38), (0.6, 5.5, 0.7), mat("base", (0.02, 0.02, 0.02), 0.4))
    leather = mat("leather", (0.015, 0.015, 0.017), 0.45)
    for i in range(7):
        y = -3.0 + i * 0.95
        for side in (-1, 1):
            x = side * 1.15
            box((x, y, 0.48), (0.55, 0.52, 0.09), leather, bevel=0.03)
            box((x + side * 0.27, y, 0.85), (0.08, 0.52, 0.7), leather, bevel=0.03, rot=(0, math.radians(side * -8), 0))
            cyl((x, y, 0.24), 0.03, 0.45, mat("chrome", (0.6, 0.6, 0.62), 0.2, 1.0))
    # window wall with city bokeh
    city = bpy.data.materials.new("city"); city.use_nodes = True
    nt = city.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"])
    em = nt.nodes.new("ShaderNodeEmission"); vor = nt.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 28
    cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position = 0.0
    cr.color_ramp.elements[0].color = (1, 0.75, 0.45, 1); cr.color_ramp.elements[1].position = 0.08
    cr.color_ramp.elements[1].color = (0, 0, 0, 1)
    grad = nt.nodes.new("ShaderNodeTexNoise"); grad.inputs["Scale"].default_value = 3
    mul = nt.nodes.new("ShaderNodeMixRGB"); mul.blend_type = "MULTIPLY"; mul.inputs[0].default_value = 1
    nt.links.new(vor.outputs["Distance"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], mul.inputs[1])
    nt.links.new(grad.outputs["Color"], mul.inputs[2]); nt.links.new(mul.outputs[0], em.inputs["Color"])
    em.inputs["Strength"].default_value = 1.2
    nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    plane((0, 6.5, 2.0), (10, 5), city, rot=(math.radians(90), 0, 0))
    frame = mat("frame", (0.02, 0.02, 0.025), 0.4)
    for x in (-3.0, -1.0, 1.0, 3.0):
        box((x, 4.0, 1.8), (0.08, 0.08, 3.6), frame)
    box((0, 4.0, 0.05), (8, 0.1, 0.1), frame)
    glass = mat("glass", (0.6, 0.7, 0.8), 0.02, trans=1.0)
    plane((0, 4.02, 1.8), (8, 3.6), glass, rot=(math.radians(90), 0, 0))
    # side walls and ceiling
    wallm = mat("wallm", (0.05, 0.05, 0.055), 0.7)
    plane((-3.5, 0, 1.8), (12, 3.6), wallm, rot=(math.radians(90), 0, math.radians(90)))
    plane((3.5, 0, 1.8), (12, 3.6), wallm, rot=(math.radians(90), 0, math.radians(90)))
    plane((0, 0, 3.4), (8, 12), wallm)
    # pendant light strip
    pend = mat("pend", (0.1, 0.1, 0.1), 0.3, emit=(1, 0.72, 0.42), emit_str=8)
    box((0, 0, 2.35), (0.08, 5.0, 0.03), pend)
    light("AREA", (0, 0, 2.3), 220, (1, 0.72, 0.45), target=(0, 0, 0.75), size=2.5)
    light("AREA", (0, 3.5, 2.0), 25, (0.45, 0.6, 1.0), target=(0, 0, 0.8), size=6)
    fog((0, 0, 1.7), (7, 12, 3.4), density=0.008, color=(0.85, 0.88, 0.95))
    camera((0.35, -5.2, 1.35), (0, 2.0, 0.85), lens=32, fstop=4.0, focus=4.5)

def corridor(returning=False):
    world((0.002, 0.003, 0.006), 1.0)
    floor = mat("floor", (0.05, 0.05, 0.055), 0.12)
    plane((0, 6, 0), (3, 20), floor)
    wallm = mat("wall", (0.12, 0.12, 0.13), 0.55)
    plane((-1.5, 6, 1.6), (20, 3.2), wallm, rot=(math.radians(90), 0, math.radians(90)))
    plane((1.5, 6, 1.6), (20, 3.2), wallm, rot=(math.radians(90), 0, math.radians(90)))
    plane((0, 6, 3.2), (3, 20), mat("ceil", (0.1, 0.1, 0.1), 0.8))
    strip = mat("strip", (0.1, 0.1, 0.1), 0.5, emit=(0.75, 0.82, 1.0), emit_str=3)
    for i in range(7):
        box((0, -1 + i * 2.4, 3.18), (0.25, 1.0, 0.02), strip)
    door_col = (1.0, 0.86, 0.66) if not returning else (1.0, 0.78, 0.55)
    door = mat("door", (1, 1, 1), 0.5, emit=door_col, emit_str=25)
    plane((0, 15.9, 1.25), (1.4, 2.5), door, rot=(math.radians(90), 0, 0))
    endw = mat("endw", (0.03, 0.03, 0.03), 0.8)
    box((-1.1, 16, 1.6), (0.8, 0.1, 3.2), endw); box((1.1, 16, 1.6), (0.8, 0.1, 3.2), endw)
    box((0, 16, 2.85), (1.4, 0.1, 0.7), endw)
    light("AREA", (0, 15.7, 1.3), 900, door_col, target=(0, 0, 1.0), size=1.4)
    for i in range(6):                                   # wall panels / doors rhythm
        for side in (-1, 1):
            box((side * 1.49, i * 2.4 + 0.5, 1.1), (0.04, 0.95, 2.2), mat("pan", (0.06, 0.06, 0.065), 0.35))
    silh = mat("silh", (0.01, 0.01, 0.012), 0.6)
    cardboard = mat("cb", (0.25, 0.16, 0.08), 0.85)
    if returning:
        person((0.05, 6.5, 0), 0, silh, stride=0.2)
        camera((0.25, -1.8, 1.25), (0, 8, 1.3), lens=32, fstop=2.8, focus=4.8)
    else:
        person((0.1, 7.5, 0), 0, silh, carry_box=cardboard, stride=0.35)
        camera((-0.3, -0.5, 1.5), (0.1, 10, 1.3), lens=35, fstop=2.8, focus=8.0)
    fog((0, 7.5, 1.6), (3, 18, 3.2), density=0.028, color=(0.9, 0.9, 0.92), aniso=0.6)

def office_crisis():
    world((0.002, 0.003, 0.006), 1.0)
    plane((0, 0, 0), (14, 14), grunge("carpet", (0.05, 0.055, 0.065), 0.95, 30, 0.3))
    wallm = mat("wallm", (0.12, 0.12, 0.13), 0.8)
    plane((0, 6, 1.6), (14, 3.2), wallm, rot=(math.radians(90), 0, 0))
    plane((-6, 0, 1.6), (14, 3.2), wallm, rot=(math.radians(90), 0, math.radians(90)))
    plane((0, 0, 3.2), (14, 14), mat("ceil", (0.15, 0.15, 0.15), 0.9))
    # windows on right wall (blinds light)
    for i in range(5):
        light("AREA", (5.8, -3 + i * 2.2, 1.9), 90, (0.5, 0.62, 1.0), target=(0, -3 + i * 2.2, 0.6), size=1.0)
    desk = mat("desk", (0.32, 0.3, 0.27), 0.6); beige = mat("beige", (0.55, 0.5, 0.4), 0.55)
    screen = mat("screen", (0.01, 0.015, 0.02), 0.15, emit=(0.25, 0.4, 0.6), emit_str=0.08)
    paper = mat("paper", (0.7, 0.7, 0.66), 0.85); chairm = mat("chair", (0.05, 0.05, 0.06), 0.6)
    for r in range(4):
        for c in range(3):
            x, y = -3.5 + c * 3.0, -2.5 + r * 2.2
            box((x, y, 0.74), (1.6, 0.8, 0.05), desk, bevel=0.01)
            box((x, y + 0.38, 0.37), (1.5, 0.04, 0.72), desk)
            box((x, y + 0.12, 0.98), (0.42, 0.4, 0.4), beige, bevel=0.03)        # CRT
            box((x, y - 0.08, 0.99), (0.36, 0.02, 0.3), screen)
            box((x, y + 0.12, 0.79), (0.3, 0.3, 0.05), beige)
            box((x, y - 0.25, 0.775), (0.45, 0.16, 0.025), beige)                 # keyboard
            for k in range(random.randint(1, 4)):
                box((x + 0.5 + random.uniform(-0.05, 0.1), y + random.uniform(-0.2, 0.1), 0.77 + k * 0.012),
                    (0.21, 0.29, 0.01), paper, rot=(0, 0, math.radians(random.uniform(-15, 15))))
            cx = x + random.uniform(-0.3, 0.3)
            box((cx, y - 0.75, 0.46), (0.5, 0.5, 0.07), chairm, bevel=0.02)
            box((cx, y - 1.0, 0.75), (0.5, 0.06, 0.55), chairm, bevel=0.02)
    # one cold ceiling fixture
    fx = mat("fx", (0.2, 0.2, 0.2), 0.4, emit=(0.8, 0.9, 1.0), emit_str=6)
    box((0.5, 0.5, 3.15), (0.3, 1.2, 0.04), fx)
    light("AREA", (0.5, 0.5, 3.1), 80, (0.8, 0.9, 1.0), target=(0.5, 0.5, 0), size=1.0)
    fog((0, 0, 1.6), (12, 12, 3.2), density=0.025, color=(0.8, 0.85, 0.95))
    camera((-5.2, -5.6, 2.6), (0.5, 1.5, 0.7), lens=30)

def desk_mistakes():
    world((0.002, 0.002, 0.004), 1.0)
    W = wood("desk", (0.025, 0.012, 0.006), (0.08, 0.04, 0.02), rough=0.35, scale=12)
    box((0, 0, 0.72), (2.2, 1.2, 0.05), W, bevel=0.01)
    paper = mat("paper", (0.78, 0.75, 0.66), 0.85)
    for i in range(9):
        box((random.uniform(-0.6, 0.6), random.uniform(-0.35, 0.35), 0.746 + i * 0.002),
            (0.21, 0.297, 0.002), paper, rot=(0, 0, math.radians(random.uniform(-40, 40))))
    ink = mat("ink", (0.05, 0.08, 0.2), 0.6)
    for i in range(6):
        o = sphere((random.uniform(-0.8, 0.8), random.uniform(-0.45, 0.45), 0.79), 0.045, paper, sub=4)
        tx = bpy.data.textures.new(f"t{i}", "CLOUDS"); tx.noise_scale = 0.015
        md = o.modifiers.new("d", "DISPLACE"); md.texture = tx; md.strength = 0.03
    cup = mat("cup", (0.8, 0.78, 0.74), 0.15)
    cyl((0.65, 0.3, 0.8), 0.045, 0.11, cup)
    cyl((0.65, 0.3, 0.852), 0.039, 0.005, mat("coffee", (0.03, 0.015, 0.005), 0.05))
    pen = mat("pen", (0.02, 0.02, 0.02), 0.25, 0.5)
    cyl((-0.1, -0.2, 0.755), 0.006, 0.15, pen, rot=(0, math.radians(90), math.radians(30)))
    gold = mat("goldpen", (0.77, 0.6, 0.3), 0.25, 1.0)
    cyl((-0.035, -0.162, 0.755), 0.0065, 0.02, gold, rot=(0, math.radians(90), math.radians(30)))
    light("SPOT", (-0.4, 0.3, 1.7), 180, (1.0, 0.75, 0.48), target=(0, 0, 0.75), size=0.1, spot=55, blend=0.7)
    light("AREA", (1.5, -1.5, 1.4), 15, (0.5, 0.6, 0.9), target=(0, 0, 0.75), size=2)
    camera((0.0, -1.05, 1.75), (0, -0.05, 0.75), lens=40, fstop=2.8)

def skyline():
    w = world((0.006, 0.01, 0.022), 1.0)
    rng = random.Random(4)
    concrete = mat("bld", (0.04, 0.045, 0.055), 0.4, 0.3)
    winmat = bpy.data.materials.new("win"); winmat.use_nodes = True
    nt = winmat.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.03, 0.035, 0.045, 1); b.inputs["Roughness"].default_value = 0.25
    b.inputs["Metallic"].default_value = 0.4
    tc = nt.nodes.new("ShaderNodeTexCoord"); br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Scale"].default_value = 3.2; br.inputs["Mortar Size"].default_value = 0.06
    br.inputs["Color1"].default_value = (1, 1, 1, 1); br.inputs["Color2"].default_value = (0, 0, 0, 1)
    br.inputs["Mortar"].default_value = (0, 0, 0, 1); br.offset = 0.0; br.squash = 1.0
    nz = nt.nodes.new("ShaderNodeTexWhiteNoise"); flo = nt.nodes.new("ShaderNodeMath"); flo.operation = "GREATER_THAN"
    flo.inputs[1].default_value = 0.8
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    vec = nt.nodes.new("ShaderNodeVectorMath"); vec.operation = "SNAP"; vec.inputs[1].default_value = (0.16, 0.16, 0.32)
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], vec.inputs[0]); nt.links.new(vec.outputs[0], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Value"], flo.inputs[0])
    nt.links.new(br.outputs["Color"], mul.inputs[0]); nt.links.new(flo.outputs[0], mul.inputs[1])
    b.inputs["Emission Color"].default_value = (1.0, 0.72, 0.42, 1)
    nt.links.new(mul.outputs[0], b.inputs["Emission Strength"])
    sm = nt.nodes.new("ShaderNodeMath"); sm.operation = "MULTIPLY"; sm.inputs[1].default_value = 1.6
    nt.links.new(mul.outputs[0], sm.inputs[0]); nt.links.new(sm.outputs[0], b.inputs["Emission Strength"])
    for gx in range(-9, 10):
        for gy in range(0, 12):
            if rng.random() < 0.15: continue
            x, y = gx * 6 + rng.uniform(-1, 1), 20 + gy * 7 + rng.uniform(-1, 1)
            hgt = rng.uniform(8, 30) * (1.8 if abs(gx) < 3 and gy < 6 and rng.random() < 0.5 else 1)
            o = box((x, y, hgt / 2), (rng.uniform(3, 5), rng.uniform(3, 5), hgt), winmat if rng.random() < 0.8 else concrete)
            o.data.materials.clear(); o.data.materials.append(winmat)
            if rng.random() < 0.2:
                box((x, y, hgt + 1.5), (0.15, 0.15, 3), concrete)
                sphere((x, y, hgt + 3.1), 0.25, mat("red", (1, 0.1, 0.05), 0.5, emit=(1, 0.1, 0.05), emit_str=20))
    plane((0, 60, 0), (300, 300), mat("ground", (0.01, 0.012, 0.016), 0.2, 0.2))
    river = mat("river", (0.01, 0.015, 0.025), 0.05, 0.6)
    plane((0, 12, 0.02), (300, 10), river)
    light("SUN", (0, 0, 50), 0.15, (0.5, 0.6, 0.9), target=(0, 60, 0), size=2)
    fog((0, 40, 30), (300, 260, 60), density=0.004, color=(0.55, 0.6, 0.75), aniso=0.2)
    camera((10, -70, 32), (0, 75, 12), lens=55)

SHOTS = {"garage": garage, "boardroom": boardroom, "exit": lambda: corridor(False),
         "return": lambda: corridor(True), "crisis": office_crisis, "desk": desk_mistakes, "skyline": skyline}
SHOTS[SHOT]()
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
