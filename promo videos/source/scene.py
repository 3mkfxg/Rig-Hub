# Builds the promo scene of one PC in Blender and renders it. BUILD is a name from builds.json, such as espresso.
#   blender -b -P scene.py -- BUILD save                      writes BUILD.blend
#   blender -b -P scene.py -- BUILD still 40,180 DIR 50 32    test frames at 50% size, 32 samples
#   blender -b -P scene.py -- BUILD anim 1 792 DIR            all frames
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector, Matrix, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, 'textures')
ARGS = sys.argv[sys.argv.index('--') + 1:]; BUILD = ARGS[0]; PC = json.load(open(os.path.join(HERE, 'builds.json'), encoding='utf8'))[BUILD]; S = PC['scene']; ORDER = [p['key'] for p in PC['parts']]
random.seed(4)
# ---- timing: 100 beats a minute at 30 frames a second is 18 frames a beat; two beats a part, four for the graphics card
FPS, B = 30, 18
T = {}; t_ = 108
for k_ in ORDER: T[k_] = t_; t_ += 72 if k_ == 'gpu' else 36
T.update(close=t_, on=t_ + 36, end=t_ + 180, last=t_ + 324)
# ---- sizes: depth, back, shelf, top, where the board goes, and how much bigger the whole picture is than with the small case
CASEK = S['case']; D, YB, ZS, ZT, BX, BZ, CS = dict(db330m=(3.7, 1.2, 1.16, 4.12, -1.72, 3.72, 1.), cc560=(4.6, 1.2, 1.2, 4.85, -2.17, 4.42, 1.18), td500=(4.6, 1.2, 1.2, 4.85, -2.17, 4.42, 1.18), p500c=(4.5, 1.8, .42, 4.5, -2.12, 3.72, 1.15))[CASEK]
BY, W, Z0 = .52, 2.4, .16; ATX = S['board'] in ('tuf', 'b850s', 'ds3h', 'x870p'); BH = 305 if ATX else 244

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene; col = scn.collection

# ---- materials
def srgb(h): h = h.lstrip('#'); return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)
def mat(name, color='#808080', metal=0, rough=.5, emit=None, power=0, coat=0, bump=0, bscale=200):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; p = n['Principled BSDF']
    p.inputs['Base Color'].default_value = srgb(color); p.inputs['Metallic'].default_value = metal; p.inputs['Roughness'].default_value = rough; p.inputs['Coat Weight'].default_value = coat
    if emit: p.inputs['Emission Color'].default_value = srgb(emit); p.inputs['Emission Strength'].default_value = power
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bscale; b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .01
        c = n.new('ShaderNodeTexCoord'); L = m.node_tree.links; L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0], b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal'])
    return m
def image_mat(name, file, metal=0, rough=.4, emit=0, alpha=True):
    m = mat(name, rough=rough, metal=metal); n = m.node_tree.nodes; L = m.node_tree.links; p = n['Principled BSDF']
    i = n.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(TEX, file)); i.extension = 'CLIP'; L.new(i.outputs['Color'], p.inputs['Base Color'])
    if alpha: L.new(i.outputs['Alpha'], p.inputs['Alpha'])
    if emit: L.new(i.outputs['Color'], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = emit
    return m
WHITE = mat('white coat', '#e9e6e1', rough=.38, bump=.04, bscale=900); WHITE2 = mat('white inside', '#d9d5cf', rough=.5)
BLACK = mat('black plastic', '#0d0d0e', rough=.42, bump=.05, bscale=700); BLACKM = mat('black metal', '#141416', metal=.7, rough=.42, bump=.05, bscale=900); GREY = mat('gunmetal', '#3b3d41', metal=.9, rough=.32); PCBG = mat('substrate', '#123e2c', rough=.5)
STEEL = mat('steel', '#c9cacc', metal=1, rough=.24); ALU = mat('fin aluminium', '#b9bbbf', metal=1, rough=.33); COPPER = mat('copper', '#c8743c', metal=1, rough=.2); GOLD = mat('gold', '#d9a441', metal=1, rough=.25)
RED = mat('ram red', '#a30f16', metal=.55, rough=.3); SLOT = mat('slot', '#17181a', rough=.45); CERAMIC = mat('ceramic', '#f3e6d3', rough=.16, coat=.6); CLAY = mat('brown glaze', '#4a2513', rough=.14, coat=.8); CABLE = mat('cable', '#0c0c0d', rough=.6)

GLOW = []  # (socket, strength when the PC is on)
def glow(m, on): s = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; s.default_value = 0; GLOW.append((s, on)); return m
LC = S['light']; WARM = BUILD == 'espresso'; _g = {}
def ring(i=0): c = LC[i % len(LC)]; return _g.setdefault(('r', c), None) or _g.update({('r', c): glow(mat('ring', '#e8e4df', rough=.4, emit=c, power=1), 4.5)}) or _g[('r', c)]
def blade(i=0): c = LC[i % len(LC)]; return _g.setdefault(('b', c), None) or _g.update({('b', c): glow(mat('blade', '#e9ddcf' if CASEK == 'db330m' else '#8f9094', rough=.35, emit=c, power=1), .8 if CASEK == 'db330m' else 1.1)}) or _g[('b', c)]
STRIP = glow(mat('light strip', '#eadfd2', rough=.4, emit='#ff7a20' if WARM else LC[0], power=1), 9)
POWERLED = glow(mat('power led', '#cccccc', rough=.4, emit='#ffd2a0', power=1), 20)

def rainbow():  # AG400 LED: fixed colours around the fan, whatever the blades do
    m = mat('rainbow blade', '#cfcfd2', rough=.35); n = m.node_tree.nodes; L = m.node_tree.links; p = n['Principled BSDF']
    c = n.new('ShaderNodeTexCoord'); c.object = None; s = n.new('ShaderNodeSeparateXYZ'); a = n.new('ShaderNodeMath'); a.operation = 'ARCTAN2'; d = n.new('ShaderNodeMath'); d.operation = 'MULTIPLY_ADD'; d.inputs[1].default_value = 1 / (2 * math.pi); d.inputs[2].default_value = .5
    h = n.new('ShaderNodeCombineColor'); h.mode = 'HSV'; h.inputs[1].default_value = .82; h.inputs[2].default_value = 1
    L.new(c.outputs['Object'], s.inputs[0]); L.new(s.outputs[0], a.inputs[0]); L.new(s.outputs[1], a.inputs[1]); L.new(a.outputs[0], d.inputs[0]); L.new(d.outputs[0], h.inputs[0]); L.new(h.outputs[0], p.inputs['Emission Color'])
    glow(m, 1.05); return m, c
RAINBOW, RAINBOW_COORD = rainbow()

def glass():
    m = bpy.data.materials.new('glass'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; n.clear()
    o = n.new('ShaderNodeOutputMaterial'); x = n.new('ShaderNodeMixShader'); t = n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.93, .92, .9, 1); g = n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02; lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 4; f = n.new('ShaderNodeMath'); f.operation = 'MULTIPLY_ADD'; f.inputs[1].default_value = .55; f.inputs[2].default_value = .035
    L.new(lw.outputs['Facing'], pw.inputs[0]); L.new(pw.outputs[0], f.inputs[0]); L.new(f.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
GLASS = glass()
def rgb_bar():  # the colours of the build along a memory stick
    m = mat('rgb bar', '#e9e9ea', rough=.4); n = m.node_tree.nodes; K = m.node_tree.links; p = n['Principled BSDF']; c = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .76; a.inputs[2].default_value = .5
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; q = LC if len(LC) > 1 else LC * 2; e[0].color = srgb(q[0]); e[1].color = srgb(q[-1]); [setattr(e.new((i + 1) / (len(q) - 1)), 'color', srgb(v)) for i, v in enumerate(q[1:-1])]
    K.new(c.outputs['Object'], s.inputs[0]); K.new(s.outputs[2], a.inputs[0]); K.new(a.outputs[0], r.inputs[0]); K.new(r.outputs[0], p.inputs['Emission Color']); return glow(m, 6)
def mesh_mat(sc=8, a='#101012'):  # metal with rows of round holes, for parts that face forward (x)
    m = mat('mesh', a, metal=.6, rough=.4); n = m.node_tree.nodes; K = m.node_tree.links; p = n['Principled BSDF']; c = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); b = n.new('ShaderNodeCombineXYZ'); v = n.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; v.inputs['Scale'].default_value = sc
    i = n.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(TEX, 'holes.png')); K.new(c.outputs['Object'], s.inputs[0]); K.new(s.outputs[1], b.inputs[0]); K.new(s.outputs[2], b.inputs[1]); K.new(b.outputs[0], v.inputs[0]); K.new(v.outputs[0], i.inputs[0]); K.new(i.outputs['Alpha'], p.inputs['Alpha']); return m


# ---- geometry helpers
def add(name, me, m=None, parent=None, smooth=False):
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    if parent: o.parent = parent
    return o
def from_bm(bm, name): me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); return me
def box(name, c, s, m, parent=None, bevel=.012, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    o = add(name, from_bm(bm, name), m, parent); o.location = c
    if rot: o.rotation_euler = rot
    if bevel: b = o.modifiers.new('bevel', 'BEVEL'); b.width = min(bevel, min(s) * .45); b.segments = 2; b.limit_method = 'ANGLE'
    return o
AX = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (-math.pi / 2, 0, 0)}
def cyl(name, c, r, h, m, parent=None, axis='z', seg=48, bevel=.006, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for f in bm.faces: f.smooth = len(f.verts) == 4
    o = add(name, from_bm(bm, name), m, parent); o.location = c; o.rotation_euler = AX[axis]
    if bevel: b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50)
    return o
def lathe(name, prof, m, parent=None, seg=128):
    bm = bmesh.new(); rows = [[bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for a in (2 * math.pi * i / seg for i in range(seg))] for r, z in prof]
    for a, b in zip(rows, rows[1:]):
        for i in range(seg): j = (i + 1) % seg; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = add(name, from_bm(bm, name), m, parent, True); s = o.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = 1; return o
def decal(name, c, w, h, m, parent=None, right=(1, 0, 0), up=(0, 0, 1)):
    r, u = Vector(right), Vector(up); me = bpy.data.meshes.new(name); C = Vector(c)
    me.from_pydata([C - r * w / 2 - u * h / 2, C + r * w / 2 - u * h / 2, C + r * w / 2 + u * h / 2, C - r * w / 2 + u * h / 2], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', v) for i, v in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]; return add(name, me, m, parent)
def empty(name, c, parent=None): o = bpy.data.objects.new(name, None); col.objects.link(o); o.location = c; o.parent = parent; return o
def curve(name, pts, r, m, parent=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.materials.append(m); o = bpy.data.objects.new(name, cu); col.objects.link(o); o.parent = parent; return o

def fan(name, size, depth, frame_m, blade_m, ring_m=None, blades=9, parent=None, open_frame=False, hub_m=None):
    """A fan in its own space, blowing along z. Returns the frame and the part that turns."""
    N = 96; R = size / 2 * .955; bm = bmesh.new(); h = size / 2; k = .16 * size
    def sq(a):  # rounded square outline
        if open_frame: return (h * 1.0 * math.cos(a), h * 1.0 * math.sin(a))
        c, s = math.cos(a), math.sin(a); t = h / max(abs(c), abs(s)); x, y = c * t, s * t; L = h - k
        if abs(x) > L and abs(y) > L:
            cx, cy = math.copysign(L, x), math.copysign(L, y); b = c * cx + s * cy; t = b + math.sqrt(max(0, b * b - (cx * cx + cy * cy) + k * k)); x, y = c * t, s * t
        return (x, y)
    A = [2 * math.pi * i / N for i in range(N)]
    loops = [[bm.verts.new((*f(a), z)) for a in A] for f, z in ((sq, -depth / 2), (sq, depth / 2), (lambda a: (R * math.cos(a), R * math.sin(a)), depth / 2), (lambda a: (R * math.cos(a), R * math.sin(a)), -depth / 2))]
    for i in range(4):
        a, b = loops[i], loops[(i + 1) % 4]
        for j in range(N): bm.faces.new((a[j], a[(j + 1) % N], b[(j + 1) % N], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); fr = add(name, from_bm(bm, name), frame_m, parent); b = fr.modifiers.new('bevel', 'BEVEL'); b.width = .01; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50)
    if ring_m:
        for z in (depth / 2 + .002, -depth / 2 - .002):
            bm = bmesh.new(); a = [bm.verts.new((R * 1.0 * math.cos(t), R * 1.0 * math.sin(t), z)) for t in A]; c = [bm.verts.new((R * .935 * math.cos(t), R * .935 * math.sin(t), z)) for t in A]
            for j in range(N): bm.faces.new((a[j], a[(j + 1) % N], c[(j + 1) % N], c[j]))
            add(name + ' ring', from_bm(bm, 'ring'), ring_m, fr)
    rot = empty(name + ' rotor', (0, 0, 0), fr); hub = size * .165
    cyl(name + ' hub', (0, 0, 0), hub, depth * .8, hub_m or blade_m, rot, seg=64, bevel=.012)
    bm = bmesh.new()
    for i in range(blades):
        g = []; a0 = 2 * math.pi * i / blades
        for u in range(9):
            r = hub * .95 + (R * .9 - hub * .95) * u / 8; sweep = .55 * (u / 8) ** 1.4; w = .52 - .1 * u / 8; g.append([bm.verts.new((r * math.cos(a0 + sweep + w * (v / 4 - .5)), r * math.sin(a0 + sweep + w * (v / 4 - .5)), depth * .62 * (.5 - v / 4) * (1 - .35 * u / 8) + .012 * math.sin(math.pi * v / 4))) for v in range(5)])
        for u in range(8):
            for v in range(4): bm.faces.new((g[u][v], g[u + 1][v], g[u + 1][v + 1], g[u][v + 1]))
    o = add(name + ' blades', from_bm(bm, 'blades'), blade_m, rot, True); s = o.modifiers.new('solid', 'SOLIDIFY'); s.thickness = .012
    for a in (0, 2.09, 4.19): box(name + ' strut', (R * .5 * math.cos(a), R * .5 * math.sin(a), -depth * .46), (R, .035, .02), frame_m, fr, 0, (0, 0, a))
    ROTORS.append(rot); return fr, rot
ROTORS = []

# ---- the table and the room
def table():
    m = mat('table', '#2a160c', rough=.42, coat=.12); n = m.node_tree.nodes; L = m.node_tree.links; p = n['Principled BSDF']
    c = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 3.2, 1); mp.inputs['Rotation'].default_value = (0, 0, math.radians(38)); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.2; t.inputs['Detail'].default_value = 9; t.inputs['Distortion'].default_value = 1.1
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = srgb('#170d08'); r.color_ramp.elements[1].position = .7; r.color_ramp.elements[1].color = srgb('#432818')
    L.new(c.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs['Vector']); L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color'])
    b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .02; L.new(t.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal']); return m
me = bpy.data.meshes.new('table'); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); add('table', me, table())
WALLM = mat('wall', '#3a2517', rough=.9); wall = box('wall', (-9 * CS, 11 * CS, 9), (80, .2, 34), WALLM, bevel=0, rot=(0, 0, math.radians(42)))
w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('#3a2314'); w.node_tree.nodes['Background'].inputs[1].default_value = .22

# ---- the motherboard: x to the right and y down in millimetres from its top left corner, out towards the glass
BC = Vector((BX + 1.22, BY, BZ - BH / 200))
board = empty('BOARD', BC); BK = S['board']; HS = mat('silver heatsink', '#aeb1b6', metal=.9, rough=.3) if BK in ('b850mp', 'ds3h', 'x870p', 'h610') else GREY
def bp(x, y, out): return Vector((BX + x / 100, BY - out / 100, BZ - y / 100)) - BC
def bbox(name, x, y, w, h, d, m, out=0, bevel=.01, parent=None): return box(name, bp(x + w / 2, y + h / 2, out + d / 2), (w / 100, d / 100, h / 100), m, parent or board, bevel)
bbox('pcb', 0, 0, 244, BH, 1.6, BLACK, -1.6, .003); decal('pcb print', bp(122, BH / 2, .05), 2.44, BH / 100, image_mat('pcb print', f'pcb-{BK}.png', rough=.38, alpha=False), board)
if ATX:  # one big cover over the ports and the power stages
    cover = dict(x870p=mat('silver cover', '#c9ccd0', metal=.5, rough=.36), ds3h=HS).get(BK, BLACKM); bbox('io', 0, 8, 38, 142, 33, cover, bevel=.05); bbox('top sink', 52, 10, 66, 15, 24, HS if BK != 'x870p' else cover, bevel=.03); [bbox('top sink cut', 58 + i * 9, 9, 2.5, 17, .4, BLACK, 24, 0) for i in range(6)]
    if BK in ('tuf', 'x870p'): decal('cover text', bp(20, 78, 33.3), 1.2, .277, image_mat('cover text', f'shroud-{BK}.png', rough=.4), board, (0, 0, 1), (-1, 0, 0))
    else: [bbox('cover line', 8, 24 + i * 16, 22, 4, .5, BLACK if BK == 'ds3h' else GREY, 33, .002) for i in range(7)]
    bbox('m2 plate', 56, 212, 92, 20, 7, HS, bevel=.02); bbox('m2 plate', 56, 262, 92, 20, 7, HS, bevel=.02)
elif BK == 'h610': [bbox('port', 0, y, 17, h, 14 + 4 * (i % 2), STEEL, bevel=.01) for i, (y, h) in enumerate(((14, 16), (34, 20), (58, 14), (76, 16), (96, 18), (118, 14), (136, 14)))]
else:
    bbox('io', 0, 12, 24, 138, 34, HS if BK == 'b850mp' else BLACKM, bevel=.03); bbox('io step', 24, 18, 8, 126, 20, BLACKM, bevel=.03)
if not ATX:
    for i in range(11): bbox('vrm', 36 + i * 0, 36 + i * 8, 17, 5.4, 24 if BK != 'h610' else 14, HS, bevel=.006)
    bbox('vrm base', 35, 34, 19, 88, 9, HS)
for i in range(9): bbox('choke', 58, 32 + i * 9.6, 7.5, 7.5, 6, BLACKM, bevel=.01)
for i in range(6): cyl('cap', bp(70 + i * 9, 24, 4.5), .032, .09, STEEL, board, 'y', 24)
for i in range(5): cyl('cap', bp(132, 118 + i * 8, 4.5), .032, .09, STEEL, board, 'y', 24)
SX, SY = 98, 78  # middle of the socket
bbox('socket', SX - 28, SY - 28, 56, 56, 4, SLOT); bbox('socket plate', SX - 21, SY - 21, 42, 42, 1.2, STEEL, 4, .004)
for s in (-1, 1): bbox('cooler bracket', SX - 40 if s < 0 else SX + 30, SY - 34, 10, 68, 7, BLACK, bevel=.02)
slots = 4 if BK in ('b850mp', 'tuf', 'b850s', 'ds3h', 'x870p') else 2; gap = 9.2 if slots == 4 else 11; used = [1, 3] if slots == 4 else [0, 1]
for i in range(slots):
    bbox('dimm slot', 148 + i * gap, 14, 7, 142, 6, SLOT); [bbox('dimm clip', 147.5 + i * gap, y, 8, 7, 13, BLACK) for y in (10, 153)]
bbox('24 pin', 231, 62, 11, 52, 12, SLOT); bbox('8 pin', 40, 6, 20, 10, 12, SLOT)
bbox('pcie x16', 42, 172, 90, 8, 11, STEEL, bevel=.01); bbox('pcie gap', 44, 174.5, 86, 3, .3, BLACK, 11, 0); bbox('pcie x1', 42, 212, 26, 8, 11, SLOT); bbox('pcie x1', 42, 232 if not ATX else 244, 26 if not ATX else 90, 8, 11, SLOT)
cy = 180 if not ATX else 236; bbox('chipset', 176, cy, 44, 44, 9, HS, bevel=.03); [bbox('chipset fin', 180, cy + 4 + i * 7, 36, 3, 3, BLACKM, 9, .005) for i in range(6)]
[bbox('sata', 232, 176 + i * 15, 12, 12, 10, SLOT) for i in range(4)]; cyl('battery', bp(150, 205, 3), .1, .05, STEEL, board, 'y'); bbox('m2 socket', 132, 160, 5, 22, 5, SLOT)
bbox('audio', 6, 200, 14, 14, 6, BLACK); [cyl('audio cap', bp(26 + i * 8, 226, 5), .032, .1, GOLD, board, 'y', 24) for i in range(1)]

def part(name, x, y, out): return empty(name, bp(x, y, out), board)
def on(root, name, c, s, m, bevel=.01): return box(name, c, s, m, root, bevel)
# processor
CPU = part('CPU', SX, SY, 7.2); on(CPU, 'substrate', (0, .015, 0), (.4, .012, .4), PCBG, .002); on(CPU, 'lid', (0, -.008, 0), (.365, .034, .365), STEEL, .012); decal('cpu text', (0, -.0262, 0), .34, .34, image_mat('cpu text', f'cpu-{BUILD}.png', metal=.9, rough=.34, alpha=False), CPU)
if S['cpu'][0] == 'am5':  # the cut-outs around the lid
    for a in range(4):
        for s in (-.085, .085): c, d = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2); on(CPU, 'notch', (.17 * c - s * d, -.012, .17 * d + s * c), (.032 if a % 2 == 0 else .05, .034, .05 if a % 2 == 0 else .032), PCBG, .004)
if S['cpu'][0] == 'am4':
    bm = bmesh.new()
    for i in range(20):
        for j in range(20): bmesh.ops.create_cube(bm, size=.0075, matrix=Matrix.Translation((-.18 + i * .019, .028, -.18 + j * .019)) @ Matrix.Diagonal((1, 1.8, 1, 1)))
    add('pins', from_bm(bm, 'pins'), GOLD, CPU)
# memory
RAM = []; RK = S['ram']; ram_m = image_mat('ram text', f'ram-{RK}.png', metal=.3 if RK == 'flarex' else 0, rough=.35); RS = dict(flarex=RED, ripjaws=mat('ram black', '#1b1d22', metal=.6, rough=.35), delta=mat('ram black', '#121214', metal=.3, rough=.4), vengeance=mat('ram grey', '#1f2023', metal=.7, rough=.36)).get(RK); BAR = rgb_bar() if RK in ('delta', 'vengeance') else None
for i in range(1 if RK == 'value' else 2):
    r = part(f'RAM{i}', 151.5 + used[i if RK != 'value' else 1] * gap, 85, 24); RAM.append(r); on(r, 'ram pcb', (0, .02, 0), (.014, .34, 1.33), PCBG, .002); on(r, 'ram gold', (0, .175, 0), (.016, .03, 1.28), GOLD, .001)
    if RS: on(r, 'ram shell', (0, -.03, 0), (.062, .3, 1.31), RS, .014); on(r, 'ram top', (0, -.2 if BAR else -.185, 0), (.05, .06 if BAR else .03, 1.3 if BAR else 1.1), BAR or BLACKM, .01)
    else: [on(r, 'chip', (s * .012, .0, -.55 + j * .157), (.012, .17, .12), BLACK, .003) for s in (-1, 1) for j in range(8)]
    for s in (-1, 1): decal('ram text', (s * (.0325 if RS else .0195), -.03 if RS else 0, 0), 1.2, .288, ram_m, r, (0, 0, s), (0, -1, 0))
# storage
SSD = part('SSD', 92, 163, 6); on(SSD, 'ssd pcb', (0, .004, 0), (.8, .009, .22), mat('ssd blue', '#0d2a78', rough=.4), .002); decal('ssd label', (-.01, -.003, 0), .74, .2, image_mat('ssd label', f'ssd-{S["ssd"]}.png', rough=.35, alpha=False), SSD); on(SSD, 'ssd gold', (.392, .004, 0), (.02, .011, .19), GOLD, .001)
# coolers
CK = S['cooler']
def pipes(root, n, m, x0, dx, r=.03):
    for i in range(n):
        for s in (-1, 1): z = s * (.17 + i * (.4 / max(1, n - 1)) ); curve('heatpipe', [(x0 + i * dx, .7, s * .05), (x0 + i * dx, .62, z * .8), (x0 + i * dx, .4, z), (x0 + i * dx, -.74, z)], r, m, root)
def finstack(root, x, w, m, dz=1.2): f = on(root, 'fins', (x, .42, 0), (w, .005, dz), m, 0); a = f.modifiers.new('array', 'ARRAY'); a.count = 46; a.use_relative_offset = False; a.use_constant_offset = True; a.constant_offset_displace = (0, -.0245, 0)
if CK != 'le720':
    COOL = part('COOLER', SX, SY, 84); on(COOL, 'cold plate', (0, .73, 0), (.42, .07, .42), COPPER); on(COOL, 'mount', (0, .66, 0), (.9, .04, .3), STEEL)  # its middle is 84 mm out from the board
if CK == 'ag400':
    finstack(COOL, 0, .46, ALU); on(COOL, 'cooler cap', (0, -.71, 0), (.47, .03, 1.21), BLACK, .02); pipes(COOL, 4, STEEL, -.12, .08)
    cf, _ = fan('cooler fan', 1.2, .25, BLACK, RAINBOW, None, 9, COOL, hub_m=BLACK); cf.location = (.365, -.12, 0); cf.rotation_euler = (0, math.pi / 2, 0); RAINBOW_COORD.object = cf
if CK == 'ak400':  # one black tower with a screen on its cap
    finstack(COOL, 0, .46, BLACKM); on(COOL, 'cooler cap', (0, -.72, 0), (.48, .06, 1.22), BLACK, .02); pipes(COOL, 4, BLACKM, -.12, .08); decal('screen', (0, -.7515, .12), .62, .31, glow(image_mat('screen', 'screen.png', rough=.3, emit=1), 5), COOL, (0, 0, 1), (-1, 0, 0)); [on(COOL, 'cap light', (s * .215, -.745, 0), (.02, .02, 1.14), STRIP, .003) for s in (-1, 1)]
    cf, _ = fan('cooler fan', 1.2, .25, BLACK, mat('fan blade', '#1c1d20', rough=.3), None, 9, COOL, hub_m=BLACK); cf.location = (.365, -.12, 0); cf.rotation_euler = (0, math.pi / 2, 0)
if CK == 'ak620':  # two towers, a fan between them and one in front
    fb = mat('fan blade', '#2a2b2f', rough=.3); CAPM = mat('cap', '#2c2d31', metal=.5, rough=.38)
    for x, w in ((-.5, .42), (.2, .42)):
        finstack(COOL, x, w, BLACKM, 1.27); on(COOL, 'cooler cap', (x, -.72, 0), (w + .02, .05, 1.29), CAPM, .02); pipes(COOL, 6, BLACKM, x - .1, .04, .025)
        for i in range(3):
            for j in range(10): on(COOL, 'cap tile', (x - .12 + i * .12, -.748, -.54 + j * .12), (.095, .012, .095), GREY if (i, j) != (1, 5) else STEEL, .006)
    for x in (-.15, .545): cf, _ = fan('cooler fan', 1.2, .25, BLACK, fb, None, 9, COOL, hub_m=GREY); cf.location = (x, -.16, 0); cf.rotation_euler = (0, math.pi / 2, 0)
# graphics cards, fans down, the long edge to the glass
GPU = None; GK = S['gpu']; GL = 3.04 if GK == 'prime' else 2.26; GX = 121 if GK != 'prime' else 158
if GK:
    GPU = g = part('GPU', GX, 176, 64); h = GL / 2; cs = (-1.01, 0, 1.01) if GK == 'prime' else (-.555, .555); half = .505 if GK == 'prime' else .555; R0 = .465 if GK == 'prime' else .505
    on(g, 'gpu pcb', (.02, .05, .14), (GL - .16, 1.02, .02), BLACK, .003); on(g, 'backplate', (0, 0, .165), (GL, 1.16, .02), BLACKM, .012); decal('gpu back', (0, 0, .177), GL - .16, 1.05, image_mat('gpu back', 'gpuback.png', rough=.4), g, (1, 0, 0), (0, 1, 0))
    on(g, 'gpu fins', (0, 0, .02), (GL - .12, 1.06, .22), GREY, .004)
    for i in range(int((GL - .16) / .0356)): on(g, 'gpu fin', (-h + .08 + i * .0356, 0, -.02), (.008, 1.1, .24), ALU, 0)
    N = 72; bm = bmesh.new()
    for cx in cs:  # one plate with round holes, then folded edges
        def out(a):
            c, s = math.cos(a), math.sin(a); t = min((half + .02 if c * cx > 0 else half) / max(abs(c), 1e-6), .59 / max(abs(s), 1e-6)); return cx + c * t, s * t
        A = [2 * math.pi * (i + .5) / N for i in range(N)]; O = [[bm.verts.new((*out(a), -.2)) for a in A], [bm.verts.new((cx + R0 * 1.05 * math.cos(a), R0 * 1.05 * math.sin(a), -.2)) for a in A], [bm.verts.new((cx + R0 * math.cos(a), R0 * math.sin(a), -.2)) for a in A], [bm.verts.new((cx + R0 * math.cos(a), R0 * math.sin(a), -.12)) for a in A], [bm.verts.new((*out(a), -.12)) for a in A]]
        for i in range(5):
            a, b = O[i], O[(i + 1) % 5]
            for j in range(N): bm.faces.new((a[j], a[(j + 1) % N], b[(j + 1) % N], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); add('shroud', from_bm(bm, 'shroud'), BLACK, g)
    for s in (-1, 1): on(g, 'shroud side', (0, s * .585, -.06), (GL, .02, .2), BLACK, .01)
    on(g, 'shroud end', (h - .01, 0, -.03), (.02, 1.16, .3), BLACK, .01)
    if GK == 'prime':
        for x in (-.505, .505): on(g, 'accent', (x, 0, -.204), (.014, 1.14, .01), GREY, .003); [on(g, 'accent', (x, s * .5, -.206), (.16, .03, .012), STEEL, .004) for s in (-1, 1)]
    else:
        am = GREY
        for cx, r in ((-.02, .5), (.0, -.5)): on(g, 'accent', (cx, .32 * (1 if r > 0 else -1), -.232), (.05, .42, .02), am, .008).rotation_euler = (0, 0, r)
        if GK == 'dualw':  # white panels that follow the fans along the lower edge, and a white strip on the long side
            for cx in cs:
                A = [math.radians(18 + 144 * i / 48) for i in range(49)]; bm = bmesh.new(); lim = lambda a: min((half + .015) / max(abs(math.cos(a)), 1e-6), .585 / max(abs(math.sin(a)), 1e-6)); I = [bm.verts.new((cx + R0 * 1.07 * math.cos(a), R0 * 1.07 * math.sin(a), -.203)) for a in A]; O = [bm.verts.new((cx + lim(a) * math.cos(a), lim(a) * math.sin(a), -.203)) for a in A]
                for k in range(48): bm.faces.new((I[k], O[k], O[k + 1], I[k + 1]))
                o_ = add('white panel', from_bm(bm, 'panel'), WHITE, g); s_ = o_.modifiers.new('solid', 'SOLIDIFY'); s_.thickness = .012; s_.offset = 0
            on(g, 'white side', (-.62, -.5985, -.09), (.8, .012, .1), WHITE, .004)
    for cx in cs:
        f, _ = fan('gpu fan', 1.0, .13, BLACKM, BLACK, None, 11, g, True, GREY); f.location = (cx, 0, -.16); f.rotation_euler = (math.pi, 0, 0); f.scale = (.97 * R0 / .505, .97 * R0 / .505, 1)
    decal('gpu side', (.3, -.6045 if GK == 'dualw' else -.5965, .0), .95, .114, glow(image_mat('gpu side', 'gpuside.png', rough=.4, emit=1), 5), g); on(g, 'bracket', (-h - .02, .02, -.02), (.015, 1.2, .42), STEEL, .003); on(g, 'fingers', (-h + .81, .66, .14), (.87, .12, .016), GOLD, .002)
    on(g, 'gpu power', (h - .27, -.55, .09), (.2, .08, .09), SLOT)


# ---- the cases
CASE = empty('CASE', (0, 0, 0)); SIDE = empty('SIDE', (0, 0, 0), CASE); BASE = empty('BASE', (0, 0, 0), CASE); FRONT = empty('FRONT', (0, 0, 0), CASE); CB = WHITE if CASEK == 'db330m' else mat('black case', '#26272b', metal=.55, rough=.42, bump=.05, bscale=900); MID = (YB - 1.2) / 2; WW = YB + 1.2
def cb(name, c, s, m=None, bevel=.02, parent=None): return box(name, c, s, m or CB, parent or CASE, bevel)
for x in (-D / 2 + .35, D / 2 - .35):
    for y in (-.9, YB - .3): cyl('foot', (x, y, .08), .17, .16, WHITE2 if CASEK == 'db330m' else BLACK, CASE, r2=.19)
cb('floor', (0, MID, Z0 + .03), (D, WW, .06)); cb('top', (0, MID, ZT - .04), (D, WW, .09), bevel=.035); cb('back side', (0, YB - .02, (Z0 + ZT) / 2), (D, .04, ZT - Z0)); cb('rear', (-D / 2 + .02, MID, (Z0 + ZT) / 2), (.04, WW, ZT - Z0))
for i in range(9): cb('rear slot', (-D / 2 + .045, .2, BZ - 2.37 + i * .06), (.01, .7, .03), GREY, .001)
def ports(x, z): cb('usb', (x, -.15, z), (.01, .13, .055), BLACK, .003); cb('usb', (x, -.36, z), (.01, .13, .055), BLACK, .003); cb('usb c', (x, .04, z), (.01, .09, .035), BLACK, .003); cyl('audio jack', (x, .2, z), .025, .012, BLACK, CASE, 'x', 24, .001); cyl('power button', (x + .004, .42, z), .062, .02, STEEL, CASE, 'x'); cyl('power ring', (x + .001, .42, z), .074, .012, POWERLED, CASE, 'x')
if CASEK == 'db330m':
    cb('shelf', (0, 0, ZS), (D, W, .05))
    cb('pillar', (D / 2 - .06, W / 2 - .1, (ZS + ZT) / 2), (.12, .2, ZT - ZS)); cb('tray', (-.1, .6, (ZS + ZT) / 2), (3.45, .03, ZT - ZS - .1), WHITE2, .004); cb('base front', (D / 2 - .03, 0, (Z0 + ZS) / 2), (.06, W, ZS - Z0 + .04), bevel=.02)
    [cb('cable hole', (.86, .582, 1.6 + i * .75), (.16, .01, .48), BLACK, .004) for i in range(3)]
    [cb('front tray slot', (1.2 + i * .13, .582, 2.6), (.05, .01, 1.7), GREY, .004) for i in range(4)]
    [cb('top vent', (-1.5 + i * .12, 0, ZT + .006), (.05, 1.7, .006), BLACK, .001) for i in range(26)]
    cb('strip', (D / 2 - .13, W / 2 - .21, (ZS + ZT) / 2), (.03, .015, ZT - ZS - .2), STRIP, .003); cb('shelf strip', (0, -W / 2 + .1, ZS + .03), (D - .3, .02, .012), STRIP, .003)
    ports(D / 2 + .002, .68)
    fr, _ = fan('rear fan', 1.2, .25, WHITE, blade(), ring(), 9, CASE); fr.location = (-1.66, -.2, 3.36); fr.rotation_euler = (0, math.pi / 2, 0)
    for x in (.0, 1.24): f, _ = fan('top fan', 1.2, .25, WHITE, blade(), ring(), 9, CASE); f.location = (x, -.25, 3.92)
    cb('side glass', (0, -W / 2 + .015, (ZS + ZT) / 2 - .02), (D - .02, .03, ZT - ZS - .08), GLASS, 0, SIDE)
    cb('base cover', (0, -W / 2 + .02, (Z0 + ZS) / 2), (D, .04, ZS - Z0 + .04), WHITE, .015, BASE); [cb('base vent', (-1.3 + i * .09, -W / 2 - .002, .68), (.035, .008, .5), GREY, .002, BASE) for i in range(16)]
    cb('front glass', (D / 2 - .015, -.08, (ZS + ZT) / 2 - .02), (.03, W - .18, ZT - ZS - .08), GLASS, 0, FRONT)
if CASEK in ('cc560', 'td500'):  # towers: three fans behind a mesh front, glass on the whole side
    INB = mat('inside metal', '#2b2c30', metal=.5, rough=.45); cb('shelf', (-.27, 0, ZS), (D - .56, W, .05), INB); cb('tray', (-.25, .6, (ZS + ZT) / 2), (D - .55, .03, ZT - ZS - .1), INB, .004); cb('tray end', (D / 2 - .5, .85, (Z0 + ZT) / 2), (.03, .55, ZT - Z0 - .1), INB, .004)
    [cb('cable hole', (BX + 2.62, .582, BZ - 2.3 + i * .78), (.16, .01, .5), BLACK, .004) for i in range(3)]; [cb('top vent', (-D / 2 + .5 + i * .13, 0, ZT + .006), (.06, 1.7, .006), BLACK, .001) for i in range(26)]
    for z in (Z0 + .02, ZT - .06): cb('front edge', (D / 2 - .04, 0, z), (.08, W, .1), CB, .015)
    for y in (-W / 2 + .03, W / 2 - .03): cb('front post', (D / 2 - .04, y, (Z0 + ZT) / 2), (.08, .06, ZT - Z0), CB, .012)
    for i in range(3): f, _ = fan('front fan', 1.2, .25, BLACK, blade(i), ring(i), 9, CASE); f.location = (D / 2 - .24, -.1, ZT - .8 - i * 1.225); f.rotation_euler = (0, math.pi / 2, 0)
    f, _ = fan('rear fan', 1.2, .25, BLACK, blade(1), ring(1) if CASEK == 'cc560' else None, 9, CASE); f.location = (-D / 2 + .19, -.2, BZ - .5); f.rotation_euler = (0, math.pi / 2, 0)
    cb('side glass', (0, -W / 2 + .015, (Z0 + ZT) / 2), (D - .02, .03, ZT - Z0 - .1), GLASS, 0, SIDE); [cb('glass screw', (x, -W / 2 - .008, z), (.07, .02, .07), STEEL, .01, SIDE) for x in (-D / 2 + .1, D / 2 - .1) for z in (Z0 + .14, ZT - .16)]
    cb('psu cover', (-.27, -W / 2 + .1, (Z0 + ZS) / 2), (D - .58, .03, ZS - Z0), INB, .01, BASE); [cb('cover vent', (-1.7 + i * .11, -W / 2 + .083, .7), (.045, .006, .42), BLACK, .002, BASE) for i in range(10)]
    for i, y in enumerate((-.55, -.35)): cb('top usb', (D / 2 - .28, y, ZT + .006), (.055, .13, .008), SLOT, .002)
    cyl('power button', (D / 2 - .28, -.85, ZT + .008), .06, .02, STEEL, CASE); cyl('power ring', (D / 2 - .28, -.85, ZT + .006), .074, .012, POWERLED, CASE)
    MM = mesh_mat(7 if CASEK == 'td500' else 9); fx = D / 2 + .03; bm = bmesh.new(); ny, nz = (4, 7) if CASEK == 'td500' else (1, 1)
    P = [[bm.verts.new((fx + (.13 if 0 < i < ny and 0 < j < nz and (i + j) % 2 else .0), -W / 2 + .05 + (W - .1) * i / ny, Z0 + .05 + (ZT - Z0 - .1) * j / nz)) for j in range(nz + 1)] for i in range(ny + 1)]
    for i in range(ny):
        for j in range(nz):
            a, b, c, d = P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]
            if (i + j) % 2: bm.faces.new((a, b, c)); bm.faces.new((a, c, d))
            else: bm.faces.new((a, b, d)); bm.faces.new((b, c, d))
    add('front mesh', from_bm(bm, 'front mesh'), MM, FRONT)
    for z in (Z0 + .02, ZT - .06): cb('panel edge', (fx, 0, z), (.07, W, .08), BLACK, .02, FRONT)
    for y in (-W / 2 + .03, W / 2 - .03): cb('panel edge', (fx, y, (Z0 + ZT) / 2), (.07, .06, ZT - Z0), BLACK, .02, FRONT)
    if CASEK == 'cc560': cb('panel rib', (fx + .02, W / 2 - .42, (Z0 + ZT) / 2), (.04, .3, ZT - Z0 - .1), BLACK, .015, FRONT); cb('panel light', (fx + .045, W / 2 - .59, (Z0 + ZT) / 2), (.01, .018, ZT - Z0 - .5), STRIP, .002, FRONT)
if CASEK == 'p500c':  # glass bent around the corner, the power supply in a second room behind the board
    INB = mat('inside metal', '#2b2c30', metal=.5, rough=.45); cb('shelf', (0, MID, ZS - .02), (D - .02, WW - .02, .05), INB); cb('tray', (-.0, .6, (ZS + ZT) / 2), (D - .1, .03, ZT - ZS - .1), INB, .004); cb('front wall', (D / 2 - .03, (YB + .62) / 2, (ZS + ZT) / 2), (.06, YB - .62, ZT - ZS), CB, .015); [cb('wall vent', (D / 2 + .002, .86 + i * .1, (ZS + ZT) / 2), (.008, .045, 3.0), BLACK, .002) for i in range(9)]
    cb('band', (0, -1.18, (Z0 + ZS) / 2), (D, .04, ZS - Z0 + .03), CB, .012); cb('band', (D / 2 - .02, MID, (Z0 + ZS) / 2), (.04, WW, ZS - Z0 + .03), CB, .012); ports(D / 2 + .002, .3); cb('floor strip', (0, -1.08, ZS + .012), (D - .5, .02, .012), STRIP, .003)
    [cb('cable hole', (BX + 2.62, .582, 1.2 + i * .85), (.14, .01, .5), BLACK, .004) for i in range(3)]
    for i in range(3): f, _ = fan('side fan', 1.18, .25, BLACK, blade(i), ring(i), 9, CASE); f.location = (D / 2 - .7, .44, 3.7 - i * 1.21); f.rotation_euler = (math.pi / 2, 0, 0)
    f, _ = fan('rear fan', 1.2, .25, BLACK, blade(), ring(), 9, CASE); f.location = (-D / 2 + .19, -.3, 3.05); f.rotation_euler = (0, math.pi / 2, 0)
    rr = .62; xs = [(-D / 2 + .02, -1.185)] + [(D / 2 - .015 - rr + rr * math.cos(a), -1.185 + rr + rr * math.sin(a)) for a in (-math.pi / 2 + math.pi / 2 * i / 20 for i in range(21))] + [(D / 2 - .015, .62)]; me = bpy.data.meshes.new('bent glass'); k_ = len(xs)
    me.from_pydata([(x, y, z) for z in (ZS + .02, ZT - .09) for x, y in xs], [], [(i, i + 1, i + 1 + k_, i + k_) for i in range(k_ - 1)]); add('bent glass', me, GLASS, SIDE, True)
    def rounded(o):  # cut the sharp corner off the flat parts so they follow the glass
        c = cyl('cut', (0, 0, 0), .01, .01, BLACK); bpy.data.objects.remove(c)
# 360 mm water cooler: radiator and three fans under the top, pump on the processor
if CK == 'le720':
    COOL = empty('COOLER', (-.13, -.5, ZT - .24), CASE); q = COOL.location.copy(); on(COOL, 'radiator', (0, 0, .02), (3.94, 1.18, .2), BLACKM, .015); [on(COOL, 'radiator fin', (0, -.593, -.055 + i * .03), (3.6, .008, .008), GREY, 0) for i in range(6)]
    for i in range(3): f, _ = fan('radiator fan', 1.2, .25, BLACK, blade(i), ring(i), 9, COOL); f.location = (-1.24 + i * 1.24, 0, -.22)
    pm = Vector((BX + SX / 100, BY - .35, BZ - SY / 100)) - q; cyl('pump', pm, .33, .5, BLACK, COOL, 'y', bevel=.03); cyl('pump ring', pm + Vector((0, -.252, 0)), .29, .012, ring(), COOL, 'y'); cyl('pump face', pm + Vector((0, -.257, 0)), .24, .014, BLACKM, COOL, 'y'); on(COOL, 'pump plate', pm + Vector((0, .22, 0)), (.8, .05, .8), BLACKM, .02)
    for s in (-1, 1): curve('tube', [pm + Vector((.28, -.02, s * .1)), pm + Vector((.75, -.28, .05 + s * .1)), Vector((1.35 + s * .06, -.32 + s * .1, -.75)), Vector((1.72, s * .22, -.3)), Vector((1.8, s * .22, -.05))], .062, CABLE, COOL)
# power supply
PSU = empty('PSU', (-D / 2 + .87, -.05, .67) if CASEK != 'p500c' else (-D / 2 + .87, 1.2, 1.0), CASE); on(PSU, 'psu body', (0, 0, 0), (1.5, 1.4 if CASEK != 'p500c' else 1.0, .86), BLACKM, .025); decal('psu label', (0, -.7015 if CASEK != 'p500c' else -.5015, 0), 1.4, .8, image_mat('psu label', f'psu-{S["psu"]}.png', rough=.4), PSU); pw = 1.15 if CASEK != 'p500c' else .84
for i in range(17): on(PSU, 'psu grill', (-.64 + i * .08, 0, .432), (.03, pw, .012), BLACK, .003)
cyl('psu fan', (0, 0, .4315), pw * .487, .004, GREY, PSU, seg=64, bevel=0); cyl('psu badge', (0, 0, .444), .15, .014, BLACKM, PSU)
on(PSU, 'psu socket', (-.755, -.35, 0), (.02, .3, .24), BLACK)
# Wi-Fi
WIFI = None
if S['wifi'] == 'usb':  # a stick with a tall antenna, in a USB port at the back
    WIFI = empty('WIFI', (-2.02, .3, 3.1), CASE); on(WIFI, 'wifi body', (0, 0, 0), (.36, .1, .17), BLACK, .02); on(WIFI, 'wifi plug', (.21, 0, 0), (.12, .045, .12), STEEL, .004); cyl('wifi hinge', (-.15, 0, .06), .06, .13, BLACK, WIFI, 'y'); on(WIFI, 'antenna', (-.15, 0, 1.0), (.115, .05, 1.8), BLACK, .02)
if S['wifi'] == 'card':  # a card for the small slot with two antennas outside the case
    WIFI = empty('WIFI', (BX + .55, BY - .43, BZ - 2.16), CASE); on(WIFI, 'card', (0, 0, 0), (1.0, .62, .016), BLACK, .003); on(WIFI, 'card sink', (.05, 0, .05), (.74, .5, .07), BLACKM, .01); [on(WIFI, 'sink fin', (.05, -.2 + i * .08, .1), (.74, .02, .04), GREY, .003) for i in range(6)]; on(WIFI, 'fingers', (-.1, .335, 0), (.26, .07, .018), GOLD, .001); on(WIFI, 'card bracket', (-.62, -.05, .02), (.015, 1.0, .2), STEEL, .003)
    for s in (-1, 1):
        rt = Euler((s * .16, -.34, 0)); p0 = Vector((-.74, s * .22 - .05, .02)); cyl('jack', p0 + Vector((.05, 0, 0)), .04, .14, GOLD, WIFI, 'x', 24); q = on(WIFI, 'antenna', p0 + rt.to_matrix() @ Vector((0, 0, .85)), (.06, .14, 1.7), BLACK, .025); q.rotation_euler = rt
# cables
CABLES = []; bx_, bz_ = BX + 1.72, BZ - 3.72
if GPU: ex, ez = BX + GX / 100 + GL / 2 - .62, bz_; CABLES += [curve('gpu cable', [(ex + a, -.1, ZS), (ex + a - .05, -.35 - e, (ZS + (1.98 + ez - ZS) * .36)), (ex + .62 + e * 1.5, -.68 - e, 1.72 + ez + e * .5), (ex + .42 - e * 1.5, -.58 - e, 1.98 + ez + e)], .035, CABLE, CASE) for a, e in ((1.0, 0), (1.08, .035))]
CABLES.append(curve('board cable', [(x + bx_, y, z + bz_) for x, y, z in ((.86, .6, 3.1), (.84, .3, 3.08), (.72, .3, 2.95), (.65, .42, 2.85))], .07, CABLE, CASE))


# ---- the drinks: each one is a cup or a glass, what is in it and how it is poured
CX, CY = 3.0 * CS, -1.55 * CS; CUP = empty('CUP', (CX, CY, 0)); CUP.rotation_euler = (0, 0, math.radians(-52)); DK = S['drink']; DAX, DAY = -.1, 1.0
CUPP = [(0, .07), (.24, .07), (.29, .09), (.33, .17), (.4, .38), (.44, .62), (.455, .8), (.445, .815), (.43, .8), (.41, .62), (.37, .4), (.3, .2), (.2, .15), (0, .145)]
MUG = [(0, .06), (.3, .06), (.36, .08), (.385, .14), (.39, .5), (.39, .97), (.38, .99), (.365, .97), (.36, .5), (.35, .17), (.3, .125), (0, .12)]
FINJAN = [(0, .05), (.14, .05), (.165, .07), (.17, .1), (.26, .2), (.33, .36), (.365, .58), (.355, .59), (.342, .575), (.31, .37), (.24, .23), (.15, .14), (0, .13)]
def tumbler(R, H, b=.12, z=.06, w=.035): return [(0, z), (R - .05, z), (R, z + .04), (R, z + H * .5), (R, z + H - .015), (R - w / 2, z + H), (R - w, z + H - .015), (R - w, z + H * .5), (R - w, z + b + .05), (R - w - .05, z + b), (0, z + b)]
#          outline, wider, taller, camera scale, cup colour, saucer colour, first and last level, streams, stream colour, thickness, surface colours, logo middle and size
DR = dict(
    espresso=(CUPP, 1, 1, 1, '#f3e6d3', '#4a2513', .24, .655, (-.055, .055), '#4a1f08', 1, ('#3a1605', '#7c4316', '#b9803f'), .47, 1),
    decaf=(MUG, 1, 1, 1.12, '#cfd6c4', '#5d6650', .28, .84, (0,), '#5a2b10', 1.5, ('#4a2410', '#80502a', '#c0925c'), .53, 1.1),
    americano=(CUPP, 1.22, 1.12, 1.2, '#e6e8ec', '#30343c', .3, .74, (0,), '#2a1006', 1.7, ('#1a0803', '#371505', '#8a4e1f'), .53, 1.15),
    ristretto=(CUPP, .82, .78, .8, '#f3e6d3', '#17130f', .17, .42, (0,), '#2c0f04', .9, ('#2a0d03', '#642f0c', '#a86c2c'), .37, .8),
    cappuccino=(CUPP, 1.34, 1.02, 1.26, '#f0d9bb', '#5a3419', .27, .74, (0,), '#f4e8d6', 1.8, ('#5a2a0e', '#8a5226', '#c08e58'), .48, 1.05),
    doubleshot=(tumbler(.36, .82), 1, 1, .98, None, '#1c1411', .22, .7, (-.09, .09), '#4a1f08', 1.15, ('#3a1605', '#8a4a18', '#c48a44'), .45, .92),
    affogato=(tumbler(.52, .72), 1, 1, 1.18, None, '#3b2330', .2, .4, (0,), '#3a1606', 1.3, ('#2a1006', '#4a200a', '#8a5222'), .0, 0),
    latteart=(CUPP, 1.42, .98, 1.3, '#f6ece0', '#5c241c', .27, .72, (0,), '#f6ecdc', 1.6, ('#6a3212', '#8f5325', '#b27a42'), .46, 1.0),
    coldbrew=(tumbler(.46, 1.45), 1, 1, 1.32, None, '#22303a', .3, 1.27, (.14,), '#4a1f08', 1.5, ('#150602', '#2a0f05', '#5a2c10'), .72, 1.2),
    qahwasada=(FINJAN, 1, 1, 1.15, '#f7f1e6', '#7d5220', .16, .43, (0,), '#b56f1e', 1.0, ('#8a4a10', '#b8701c', '#dca650'), .4, .72))[DK]
PR, KR, KZ, DS, CUPC, SAUC, LV0, LV1, SX_, STC, STR, SURF, LOGZ, LOGS = DR; PROF = [(r * KR, z * KZ) for r, z in PR]; TOP = max(z for _, z in PROF); it = [z for _, z in PROF].index(TOP); GLASSY = CUPC is None
def interp(rows, z):
    rows = sorted((q[1], q[0]) for q in rows)
    for (a, r), (b, s) in zip(rows, rows[1:]):
        if a <= z <= b: return r + (s - r) * (z - a) / max(b - a, 1e-6)
    return rows[-1][1]
rout = lambda z: interp(PROF[2:it + 1], z); rin = lambda z: interp(PROF[it:-1], z)
CLAY = mat('saucer glaze', SAUC, rough=.14, coat=.8)
if GLASSY: lathe('coaster', [(0, .0), (.62 * DS ** .3, 0), (.66 * DS ** .3, .02), (.66 * DS ** .3, .045), (.63 * DS ** .3, .06), (0, .06)], CLAY, CUP)
else: lathe('saucer', [(r * (KR if KR > 1 else 1 - (1 - KR) * .8) * (.8 if DK == 'qahwasada' else 1), z) for r, z in [(0, .03), (.4, .03), (.46, .015), (.5, .03), (.72, .1), (.92, .17), (.945, .185), (.93, .2), (.7, .135), (.46, .075), (.4, .06), (0, .06)]], CLAY, CUP)
def drink_glass():
    m = GLASS.copy(); m.name = 'drink glass'; n = m.node_tree.nodes; [setattr(x.inputs[1], 'default_value', 2.2 if x.operation == 'POWER' else .8) for x in n if x.type == 'MATH']; return m
CERAMIC = drink_glass() if GLASSY else mat('ceramic', CUPC, rough=.16, coat=.6); cup_o = lathe('cup', PROF, CERAMIC, CUP); cup_o.visible_shadow = not GLASSY
if PR is CUPP: curve('handle', [(-.02, y * KR - (KR - 1) * .12 * i_, z * KZ) for i_, (y, z) in zip((0, 1, 1.4, 1, 0), ((.41, .66), (.6, .7), (.7, .54), (.58, .36), (.36, .32)))], .045 * (1 + (KR - 1) * .5), CERAMIC, CUP)
if PR is MUG: curve('handle', [(0, .37, .82), (0, .58, .85), (0, .7, .6), (0, .6, .36), (0, .37, .3)], .05, CERAMIC, CUP)
if DK == 'qahwasada': bpy.ops.mesh.primitive_torus_add(major_radius=.356, minor_radius=.0085, major_segments=96, location=(0, 0, .588)); o_ = bpy.context.object; o_.data.materials.append(GOLD); o_.data.shade_smooth(); o_.parent = CUP; bpy.ops.mesh.primitive_torus_add(major_radius=.172, minor_radius=.008, major_segments=96, location=(0, 0, .098)); o_ = bpy.context.object; o_.data.materials.append(GOLD); o_.data.shade_smooth(); o_.parent = CUP
def logo():  # the mark, wrapped on the side of the cup
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); n = 16; h_ = .37 * LOGS; z0, z1 = LOGZ - h_ / 2, LOGZ + h_ / 2; half = .168 * LOGS / .4 if DK == 'espresso' else h_ / 2 / rout(LOGZ) * .95; r = lambda z: rout(z) + .006
    g = [[bm.verts.new((r(z) * math.cos(a), r(z) * math.sin(a), z)) for a in (-half + 2 * half * i / n for i in range(n + 1))] for z in (z0 + (z1 - z0) * j / 8 for j in range(9))]
    for j in range(8):
        for i in range(n):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])); [setattr(l[uv], 'uv', v) for l, v in zip(f.loops, ((i / n, j / 8), ((i + 1) / n, j / 8), ((i + 1) / n, (j + 1) / 8), (i / n, (j + 1) / 8)))]
    add('cup logo', from_bm(bm, 'logo'), image_mat('cup logo', 'logo.png', rough=.18), CUP, True)
if LOGS: logo()
def math_(n, K, op, a, b=None, c=None, clampit=False):
    q = n.new('ShaderNodeMath'); q.operation = op; q.use_clamp = clampit
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, (int, float)): q.inputs[i].default_value = v
        else: K.new(v, q.inputs[i])
    return q.outputs[0]
MILK = None
def crema():
    global MILK
    m = mat('crema', rough=.22, coat=.4); n = m.node_tree.nodes; L = m.node_tree.links; p = n['Principled BSDF']; c = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.noise_dimensions = '4D'; t.inputs['Scale'].default_value = 3.2; t.inputs['Detail'].default_value = 10; t.inputs['Distortion'].default_value = 1.1
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[0].color = srgb(SURF[0]); e[1].position = .72; e[1].color = srgb(SURF[2]); k = e.new(.5); k.color = srgb(SURF[1])
    L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color'])
    if DK in ('cappuccino', 'latteart'):  # milk on top: foam with cocoa, or the drawing
        M = lambda *a, **k_: math_(n, L, *a, **k_); s = n.new('ShaderNodeSeparateXYZ'); L.new(c.outputs['Object'], s.inputs[0]); X, Y = s.outputs[0], s.outputs[1]; mk = n.new('ShaderNodeValue'); MILK = mk.outputs[0]; R_ = M('SQRT', M('ADD', M('MULTIPLY', X, X), M('MULTIPLY', Y, Y)))
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; cs_ = [i for i in mx.inputs if i.type == 'RGBA']; L.new(r.outputs[0], cs_[0]); cs_[1].default_value = srgb('#f3e4cb'); ot = [o for o in mx.outputs if o.type == 'RGBA'][0]
        if DK == 'latteart':
            cv = n.new('ShaderNodeCombineXYZ'); V_ = M('MULTIPLY_ADD', X, -.56, .5); L.new(M('MULTIPLY_ADD', Y, .56, .5), cv.inputs[0]); L.new(V_, cv.inputs[1]); i = n.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(TEX, 'art.png')); i.extension = 'CLIP'; L.new(cv.outputs[0], i.inputs[0])
            vis = M('SUBTRACT', M('MULTIPLY', MILK, 2.6), M('MULTIPLY', V_, 1.4), clampit=True); L.new(M('MULTIPLY', i.outputs[0], vis), mx.inputs[0]); L.new(ot, p.inputs['Base Color'])
        else:
            foam = M('MULTIPLY', M('SUBTRACT', M('MULTIPLY', MILK, 1.55), M('MULTIPLY', R_, .62), clampit=True), 1.6, clampit=True); L.new(foam, mx.inputs[0]); t2 = n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 20; t2.inputs['Detail'].default_value = 6; L.new(c.outputs['Object'], t2.inputs['Vector'])
            dust = M('MULTIPLY', M('SUBTRACT', M('MULTIPLY_ADD', t2.outputs[0], 7, -3.0), M('MULTIPLY', R_, 1.0), clampit=True), M('MULTIPLY_ADD', MILK, 4, -3, clampit=True)); m2 = n.new('ShaderNodeMix'); m2.data_type = 'RGBA'; c2 = [i for i in m2.inputs if i.type == 'RGBA']; L.new(ot, c2[0]); c2[1].default_value = srgb('#5a2c12'); L.new(dust, m2.inputs[0]); L.new([o for o in m2.outputs if o.type == 'RGBA'][0], p.inputs['Base Color'])
    v = n.new('ShaderNodeTexWave'); v.wave_type = 'RINGS'; v.rings_direction = 'SPHERICAL'; v.inputs['Scale'].default_value = 4.5; v.inputs['Distortion'].default_value = .6; b = n.new('ShaderNodeBump'); b.inputs['Distance'].default_value = .02; L.new(c.outputs['Object'], v.inputs['Vector']); L.new(v.outputs['Fac'] if 'Fac' in v.outputs else v.outputs[1], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    return m, t.inputs['W'], v.inputs['Phase Offset'], b.inputs['Strength']
CREMA, C_W, C_PHASE, C_BUMP = crema(); COFFEE = cyl('coffee', (0, 0, .2), 1, .004, CREMA, CUP, seg=96, bevel=0)
BODY = None
if GLASSY:  # what you see through the glass
    BB = PROF[-1][1]; bmt = mat('drink body', '#2a0f05', rough=.12, coat=.6); n_ = bmt.node_tree.nodes; K_ = bmt.node_tree.links; c_ = n_.new('ShaderNodeTexCoord'); s_ = n_.new('ShaderNodeSeparateXYZ'); r_ = n_.new('ShaderNodeValToRGB'); e_ = r_.color_ramp.elements; e_[0].position = .0; e_[0].color = srgb('#1c0903'); e_[1].position = 1; e_[1].color = srgb({'doubleshot': '#c08a4a', 'coldbrew': '#6b300f'}.get(DK, '#3a1707'))
    if DK == 'doubleshot': q_ = e_.new(.8); q_.color = srgb('#3a1606'); q_ = e_.new(.88); q_.color = srgb('#a86c30')
    K_.new(c_.outputs['Object'], s_.inputs[0]); K_.new(s_.outputs[2], r_.inputs[0]); K_.new(r_.outputs[0], n_['Principled BSDF'].inputs['Base Color'])
    if DK == 'coldbrew': K_.new(r_.outputs[0], n_['Principled BSDF'].inputs['Emission Color']); n_['Principled BSDF'].inputs['Emission Strength'].default_value = .1  # light coming through
    me = bpy.data.meshes.new('body'); N_ = 96; me.from_pydata([(math.cos(2 * math.pi * i / N_), math.sin(2 * math.pi * i / N_), z) for z in (0, 1) for i in range(N_)], [], [(i, (i + 1) % N_, (i + 1) % N_ + N_, i + N_) for i in range(N_)] + [tuple(range(N_))]); BODY = add('body', me, bmt, CUP, True); BODY.location = (0, 0, BB + .004)
ICE = []
if DK == 'coldbrew':
    im = mat('ice', '#f4fafd', rough=.08, emit='#dfeaf0', power=.07); im.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1; im.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.2
    for x, y, z, a, s in ((-.15, -.12, .02, .3, .3), (.18, .14, -.01, 1.1, .29), (-.12, .21, -.03, .7, .27), (.19, -.19, -.03, 2.0, .28)): o_ = box('ice', (x, y, z), (s, s, s), im, CUP, .045, (.35 * math.sin(a * 5), .3 * math.cos(a * 3), a)); ICE.append((o_, z))
    curve('straw', [(-.2, .0, .25), (-.05, .06, 1.2), (.12, .13, 2.2)], .032, mat('straw', '#c9803c', metal=.9, rough=.22), CUP)
SAUCE = None
if DK == 'affogato':  # vanilla ice cream, the espresso runs over it
    im = mat('ice cream', '#f6e6bf', rough=.5); n_ = im.node_tree.nodes; K_ = im.node_tree.links; p_ = n_['Principled BSDF']; p_.inputs['Subsurface Weight'].default_value = .25; p_.inputs['Subsurface Radius'].default_value = (.08, .06, .03); c_ = n_.new('ShaderNodeTexCoord'); t_1 = n_.new('ShaderNodeTexNoise'); t_1.inputs['Scale'].default_value = 7; t_1.inputs['Detail'].default_value = 9; b_ = n_.new('ShaderNodeBump'); b_.inputs['Strength'].default_value = .7; b_.inputs['Distance'].default_value = .05; K_.new(c_.outputs['Object'], t_1.inputs['Vector']); K_.new(t_1.outputs[0], b_.inputs['Height']); K_.new(b_.outputs[0], p_.inputs['Normal'])
    s_ = n_.new('ShaderNodeSeparateXYZ'); K_.new(c_.outputs['Object'], s_.inputs[0]); mp_ = n_.new('ShaderNodeMapping'); mp_.inputs['Scale'].default_value = (5, 5, .7); t_2 = n_.new('ShaderNodeTexNoise'); t_2.inputs['Scale'].default_value = 1.6; K_.new(c_.outputs['Object'], mp_.inputs[0]); K_.new(mp_.outputs[0], t_2.inputs['Vector']); vv = n_.new('ShaderNodeValue'); SAUCE = vv.outputs[0]; M = lambda *a, **k_: math_(n_, K_, *a, **k_)
    w_ = M('MULTIPLY', M('SUBTRACT', M('ADD', M('MULTIPLY', s_.outputs[2], 1.1), M('MULTIPLY', t_2.outputs[0], 1.5)), M('SUBTRACT', 1.75, SAUCE)), 14, clampit=True); mx = n_.new('ShaderNodeMix'); mx.data_type = 'RGBA'; cs_ = [i for i in mx.inputs if i.type == 'RGBA']; cs_[0].default_value = srgb('#f6e6bf'); cs_[1].default_value = srgb('#4a1f09'); K_.new(w_, mx.inputs[0]); K_.new([o for o in mx.outputs if o.type == 'RGBA'][0], p_.inputs['Base Color']); K_.new(M('MULTIPLY_ADD', w_, -.36, .5), p_.inputs['Roughness'])
    for x, y, z, r0 in ((.0, .0, .64, .4), (-.24, .2, .5, .28), (.25, .12, .46, .27)):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
        from mathutils import noise as nz_
        for v in bm.verts: q_ = v.co.copy(); v.co = q_ * (1 + .07 * nz_.noise(q_ * 2.2 + Vector((x * 9, 0, 0))) + .03 * nz_.noise(q_ * 7) + (.09 * max(0, 1 - abs(q_.z + .55) * 5) if z > .6 else 0))
        o_ = add('scoop', from_bm(bm, 'scoop'), im, CUP, True); o_.location = (x, y, z); o_.scale = (r0, r0, r0 * .95)
if DK == 'qahwasada':  # the dallah that pours it
    BRASS = mat('brass', '#c78a34', metal=1, rough=.2, bump=.05, bscale=40); DA = empty('DALLAH', (CX + DAX, CY + DAY, 0)); DA.rotation_euler = (0, 0, math.radians(222)); lathe('dallah', [(0, 0), (.36, 0), (.39, .03), (.3, .11), (.4, .28), (.46, .46), (.4, .7), (.24, .95), (.19, 1.08), (.2, 1.13), (.28, 1.26), (.29, 1.29), (.27, 1.31), (.2, 1.4), (.1, 1.53), (.045, 1.6), (.04, 1.64), (.075, 1.7), (.05, 1.77), (0, 1.8)], BRASS, DA); [lathe('dallah band', [(r - .01, z - .015), (r + .012, z - .01), (r + .012, z + .01), (r - .01, z + .015)], STEEL, DA) for r, z in ((.462, .46), (.195, 1.08))]
    sp = curve('spout', [(.2, 0, 1.14), (.42, 0, 1.24), (.66, 0, 1.2), (.8, 0, 1.07)], .1, BRASS, DA); [setattr(a, 'radius', b) for a, b in zip(sp.data.splines[0].bezier_points, (1.25, .85, .45, .16))]; curve('dallah handle', [(-.22, 0, 1.18), (-.5, 0, 1.28), (-.68, 0, 1.0), (-.6, 0, .6), (-.41, 0, .42)], .045, BRASS, DA)
def stream(k):
    bm = bmesh.new(); n = 20; rows = []; H = 14.0; m = 420
    for j in range(m + 1):
        z = H * j / m; r = STR * (.021 + .005 * math.sin(z * 9 + k) + .004 * math.sin(z * 23 + 2 * k)) * min(1, (m - j) / 12 + .1); ox = .007 * math.sin(z * 3.1 + k); rows.append([bm.verts.new((ox + r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for i in range(n)])
    for a, b in zip(rows, rows[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return add('stream', from_bm(bm, 'stream'), COFFEEM, CUP, True)
COFFEEM = mat('stream', STC, rough=.1, coat=1); CUT = dict(affogato=1.0).get(DK, PROF[-1][1] + .02)
def cut_below(m, z):  # nothing of the stream shows under the bottom of the glass
    n = m.node_tree.nodes; K = m.node_tree.links; g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'], s.inputs[0]); K.new(math_(n, K, 'GREATER_THAN', s.outputs[2], z), n['Principled BSDF'].inputs['Alpha'])
if GLASSY: cut_below(COFFEEM, CUT)
STREAMS = [stream(i * 2.4) for i in range(len(SX_))]; [s.modifiers.new('sub', 'SUBSURF') for s in STREAMS]
def steam():
    m = bpy.data.materials.new('steam'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); x = n.new('ShaderNodeMixShader'); tr = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = srgb('#ffe9d2'); em.inputs[1].default_value = .55
    uv = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3.2, 1.5, 1); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.5; t.inputs['Detail'].default_value = 3; t.inputs['Distortion'].default_value = 1.4
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .5; r.color_ramp.elements[1].position = .78; s = n.new('ShaderNodeSeparateXYZ')
    def M(op, a, b=None):
        q = n.new('ShaderNodeMath'); q.operation = op; q.use_clamp = True
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L.new(v, q.inputs[i])
        return q.outputs[0]
    L.new(uv.outputs['UV'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs['Vector']); L.new(t.outputs[0], r.inputs[0]); L.new(uv.outputs['UV'], s.inputs[0]); X, Y = s.outputs[0], s.outputs[1]
    side = M('MULTIPLY', M('MULTIPLY', X, M('SUBTRACT', 1, X)), 4); side = M('POWER', side, 2.2); up = M('MULTIPLY', M('SUBTRACT', 1, Y), M('MULTIPLY', Y, 7)); f = M('MULTIPLY', M('MULTIPLY', r.outputs[0], M('MULTIPLY', side, up)), .42)
    L.new(f, x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(em.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m, mp.inputs['Location']
STEAMM, STEAM_LOC = steam(); STEAM = decal('steam', (0, 0, 0), 1.25, 1.95, STEAMM, None, (.76, .65, 0), (0, 0, 1)); STEAM.location = (CX, CY, TOP + .935 * DS ** .6); STEAM.scale = [DS ** .6] * 3; STEAM.visible_shadow = False
if DK == 'coldbrew': STEAM.hide_render = True


# ---- beans on the table
def bean():
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=1)
    for v in bm.verts:
        x, y, z = v.co; z2 = z * (.62 if z < 0 else .3); groove = math.exp(-((y - .1 * math.sin(x * 3)) / .13) ** 2) * (.2 if z > 0 else 0); v.co = (x * .105, y * .073, (z2 - groove) * .075)
    for f in bm.faces: f.smooth = True
    return from_bm(bm, 'bean')
BEANM = mat('bean', '#2f150a', rough=.33, coat=.3, bump=.3, bscale=60); bm_ = bean(); bm_.materials.append(BEANM)
n = 0
while n < 190:
    a = random.uniform(0, 2 * math.pi); r = abs(random.gauss(0, 1)) * 1.9 + 1.1; x, y = (CX + r * math.cos(a), CY + r * math.sin(a)) if n < 120 else (random.uniform(-4, 6), random.uniform(-6, 5))
    if (abs(x) < D / 2 + .2 and -1.4 < y < YB + .2) or math.hypot(x - CX, y - CY) < 1.1 * max(1, KR) or (DK == 'qahwasada' and math.hypot(x - CX - DAX, y - CY - DAY) < .55): continue
    o = bpy.data.objects.new('bean', bm_); col.objects.link(o); up = random.random() < .6; o.location = (x, y, .05); o.rotation_euler = (random.uniform(-.3, .3) + (0 if up else math.pi), random.uniform(-.25, .25), random.uniform(0, 6.3)); n += 1

# ---- lights
def area(name, loc, target, sx, sy, power, color):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; loc, target = Vector(loc) * CS, Vector(target) * CS; l.size = sx * CS; l.size_y = sy * CS; l.energy = power * CS ** 2; l.color = srgb(color)[:3]; o = bpy.data.objects.new(name, l); col.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
KEY = area('key', (-3.5, -8.5, 9), (0, 0, 1.8), 5, 5, 1150, '#ffe7cf'); FILL = area('fill', (9, -5, 5), (0, 0, 1.6), 5, 6, 330, '#ffd2a6'); RIM = area('rim', (-7, 5, 6.5), (0, 0, 2), 1.2, 7, 900, '#ff9a4d'); RIM2 = area('rim2', (6.5, 6.5, 6), (0, 0, 2), 1.2, 6, 700, '#fff0df')
GLOWW = area('wall glow', (-4.2, 4.5, 3.2), (-9, 11, 3.6), 3, 3, 1000, '#ffa565')
RIM.visible_glossy = FILL.visible_glossy = RIM2.visible_glossy = False
PW = CS ** 2; LIT = 1. if CASEK == 'db330m' else 1.9; DARK = 1. if CASEK == 'db330m' else 1.35  # black cases need a bit more light on their edges
INSIDE = area('inside', (.3, -.3, 3.75), (.3, -.1, 0), 2.6, 1.2, 0, '#ff8a3a' if WARM else LC[0]); INSIDE.location = (.2, -.3 if CK != 'le720' else -.6, ZT - (.37 if CK != 'le720' else .75)); INSIDE.visible_glossy = False
FRONTL = area('board light', (4.5, -6.5, 6), (-.5, .3, 2.5), 1.6, 4, 520, '#fff1e2')

# ---- movement: every value is worked out per frame and keyed
clamp = lambda x: max(0., min(1., x)); lerp = lambda a, b, t: a + (b - a) * t
smooth = lambda t: (lambda t: t * t * (3 - 2 * t))(clamp(t)); outc = lambda t: 1 - (1 - clamp(t)) ** 3; oute = lambda t: 1 - 2 ** (-9 * clamp(t)) if t < 1 else 1.; inq = lambda t: clamp(t) ** 3
def back(t, s=1.4): t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1
ease = lambda f, a, b, fn=smooth: fn((f - a) / (b - a))
def key(o, f, loc=None, rot=None, scale=None):
    if loc is not None: o.location = loc; o.keyframe_insert('location', frame=f)
    if rot is not None: o.rotation_euler = rot; o.keyframe_insert('rotation_euler', frame=f)
    if scale is not None: o.scale = scale; o.keyframe_insert('scale', frame=f)
def tree(o): return [o] + [x for c in o.children for x in tree(c)]
def show(root, start, stop=None):
    for o in tree(root) if not isinstance(root, list) else [x for r in root for x in tree(r)]:
        for f, h in ((1, start > 1), (start, False), (stop, True)):
            if f: o.hide_render = o.hide_viewport = h; o.keyframe_insert('hide_render', frame=f); o.keyframe_insert('hide_viewport', frame=f)

# ---- camera paths for the parts, so each one can be placed by where it is on the screen
def track(keys):  # smooth path through (frame, target, distance, azimuth, elevation)
    def at(f):
        for a, b in zip(keys, keys[1:]):
            if f <= b[0]: t = smooth((f - a[0]) / (b[0] - a[0])); return dict(target=Vector(a[1]).lerp(Vector(b[1]), t), dist=lerp(a[2], b[2], t), az=lerp(a[3], b[3], t), el=lerp(a[4], b[4], t))
        k = keys[-1]; return dict(target=Vector(k[1]), dist=k[2], az=k[3], el=k[4])
    return at
bc = BC + Vector((0, -.32, 0)); bs = 1.12 if ATX else 1.; brd = track([(108, bc + Vector((0, 0, -.25 * bs)), 8.4 * bs, -80, 8), (190, bc + Vector((.0, 0, -.3 * bs)), 8.0 * bs, -66, 12), (T['case'] - 1, bc + Vector((.0, 0, -.35 if not ATX else -.16)), 7.6 * bs, -56, 15)])
wk = [(T['case'], (0, 0, 1.35), 15.2, -58, 13), (T['psu'] + 26, (0, 0, 1.4), 14.4, -55, 14)]
if GPU: wk += [(T['gpu'] + 16, (.1, 0, 1.55), 13.2, -53, 12), (T['gpu'] + 58, (0, 0, 1.6), 12.4 if GK != 'prime' else 13.0, -50, 13)]
wk += [((T['wifi'] if WIFI else T['close']) + 14, (-.2, 0, 1.75), 14.6, -54, 12), (T['on'] - 1, (0, 0, 1.5), 14.0, -48, 11)]
wide = track([(f, tuple(Vector(p) * CS), d * CS, a, e) for f, p, d, a, e in wk]); FAR = 14 * (CS - 1)
FOCUS = {}
def screen(path, f, u, v, d):
    """The point u to the right and v up from the middle of the picture, d towards the camera."""
    k = path(f); az, el = math.radians(k['az']), math.radians(k['el']); to = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el))); right = Vector((-math.sin(az), math.cos(az), 0)); return k['target'] + to * d + right * u + to.cross(right) * v
def fly(o, start, path, stage, stage_rot, come=9, hold=19, land=27, from_=(2.2, .4, 0), spin=.25, axis=(0, 0, 0), arc=0):
    """Fly in to a pose near the camera, turn there, then snap into place."""
    if path is wide: stage = (stage[0], stage[1], stage[2] + FAR)
    home = o.location.copy(); base = o.parent.location if o.parent else Vector(); mid = start + (come + hold) // 2; h = screen(path, mid, *stage) - base; s0 = screen(path, start, *[a + b for a, b in zip(stage, from_)]) - base; face = math.radians(path(mid)['az'] + 90)
    for f in range(start, start + land + 1):
        t = f - start; a = ease(t, 0, come, oute); b = ease(t, hold, land, inq); p = s0.lerp(h, a).lerp(home, b); p.z += arc * math.sin(math.pi * b); drift = (t / hold - .5) * spin * (1 - b); FOCUS[f] = p + base
        key(o, f, p, [(stage_rot[i] + (face if i == 2 else 0)) * (1 - ease(t, hold - 2, land - 1)) + axis[i] * (1 - a) + (drift if i == 2 else 0) for i in range(3)])
    key(o, start + land + 1, home, (0, 0, 0)); show(o, start); return start + land
def focus(f, rest): p = [FOCUS.get(g, rest) for g in range(f - 3, f + 4)]; return sum(p, Vector()) / len(p)
LAND = {}
LAND['cpu'] = fly(CPU, T['cpu'], brd, (0, -.05, 4.6 + 8 * (bs - 1)), (.25, .12, .3), from_=(1.5, .5, 0), axis=(1.5, .5, 1)); BF = 8 * (bs - 1)
if len(RAM) == 2:
    LAND['ram'] = fly(RAM[0], T['ram'], brd, (-.2, 0, 3.2 + BF), (.05, .16, -1.0), hold=16, land=23, from_=(-.4, 2.6, 0), axis=(0, .5, -1)); LAND['ram2'] = fly(RAM[1], T['ram'] + 5, brd, (.32, 0, 3.2 + BF), (.05, .16, -1.0), hold=16, land=23, from_=(.4, 2.6, 0), axis=(0, .5, -1))
else: LAND['ram'] = fly(RAM[0], T['ram'], brd, (0, 0, 3.4 + BF), (.05, .16, -1.1), hold=19, land=27, from_=(-.4, 2.6, 0), axis=(0, .5, -1))
LAND['ssd'] = fly(SSD, T['ssd'], brd, (0, 0, 4.5 + BF), (-.25, -.2, .3), from_=(-1.8, -.3, 0), axis=(2, 0, 1))
if CK != 'le720': LAND['cooler'] = fly(COOL, T['cooler'], brd, (0, 0, 2.6 + BF - (1.1 if CK == 'ak620' else 0)), (.2, .1, -.75), hold=19, land=27, from_=(2.6, .4, 0), axis=(0, .4, -1.2))
else: LAND['cooler'] = fly(COOL, T['cooler'], wide, (.1, .55, 4.2), (-1.12, .0, .3), hold=19, land=27, from_=(3.2, .4, 0), axis=(.3, .2, 1.0))
LAND['psu'] = fly(PSU, T['psu'], wide, (0, .1, 7.2), (.5, .0, .5), from_=(-3, .5, 0), axis=(.6, 0, 1.4), arc=3.2 if CASEK == 'p500c' else 0)
if GPU: LAND['gpu'] = fly(GPU, T['gpu'], wide, (0, .1, 5.6 if GK != 'prime' else 3.7), (-math.pi / 2 + .22, 0, .25), come=14, hold=44, land=58, from_=(3.4, .3, 0), spin=-.75, axis=(-.4, 0, 1.6))
if WIFI: LAND['wifi'] = fly(WIFI, T['wifi'], wide, (.15, -.6, 6.2), (.1, .3, .4), come=10, hold=18, land=28, from_=(-2.6, .6, 0), axis=(0, -.8, 1))
# the board arrives, takes each hit, then goes into the case
home = board.location.copy(); hits = [(LAND[k], a) for k, a in (('cpu', .05), ('ram', .05), ('ram2', .05), ('ssd', .035), ('cooler', .1)) if k in LAND and LAND[k] < T['case']]; insert = T['case'] + 14
for f in range(T['board'], T['case'] + 34):
    t = f - T['board']; a = ease(t, 0, 20, oute); kick = sum(k * math.exp(-(f - h) / 5) * math.cos((f - h) * .9) for h, k in hits if f >= h); sway = 1 - ease(f, T['case'] - 1, T['case'])
    if f < T['case']: key(board, f, home + Vector((0, kick - (1 - a) * 1.5, -(1 - a) * 2.4)), ((1 - a) * -1.2, 0, (1 - a) * .9))
    else: b = ease(f, insert, insert + 16, lambda q: smooth(q) ** 1.3); key(board, f, home + (screen(wide, T['case'] + 8, -.1, .55, 5 + FAR - (.8 if ATX else 0)) - home) * (1 - b) + Vector((0, 0, .04 * math.sin(f / 6) * (1 - b))), (0, 0, .3 * (1 - b)))
show(board, T['board']); LAND['boardin'] = insert + 16
INCASE = [(PSU, 'psu')] + ([(WIFI, 'wifi')] if WIFI else []) + ([(COOL, 'cooler')] if CK == 'le720' else [])
for o, s in [(CPU, 'cpu'), *((r_1, 'ram') for r_1 in RAM), (SSD, 'ssd')] + ([(COOL, 'cooler')] if CK != 'le720' else []) + ([(GPU, 'gpu')] if GPU else []):  # board shows all its children: put their own start back
    for x in tree(o):
        for f, h in ((1, True), (T['board'], True), (T[s] + (6 if len(RAM) > 1 and o is RAM[1] else 0), False)): x.hide_render = x.hide_viewport = h; x.keyframe_insert('hide_render', frame=f); x.keyframe_insert('hide_viewport', frame=f)
# the case drops on the table
def drop(t): return 6.5 * (1 - (t / 11) ** 2) if t < 11 else .22 * 4 * ((t - 11) / 7) * (1 - (t - 11) / 7) if t < 18 else 0.
for f in range(T['case'], T['case'] + 20): key(CASE, f, (0, 0, max(0, drop(f - T['case']))), (0, 0, 0))
show(CASE, T['case']); LAND['case'] = T['case'] + 11
for root, s in INCASE:
    for x in tree(root):
        for f, h in ((1, True), (T['case'], True), (T[s], False)): x.hide_render = x.hide_viewport = h; x.keyframe_insert('hide_render', frame=f); x.keyframe_insert('hide_viewport', frame=f)
c0 = T['close']
for root, a, off in ((BASE, c0 + 8, (0, -4.5, 0)), (FRONT, c0 + 14, (4.5, 0, 0)), (SIDE, c0 + 20, (0, -5, 0))):
    for f in range(a, a + 13): key(root, f, Vector(off) * (1 - ease(f, a, a + 12, outc)), (0, 0, 0))
    for x in tree(root):
        for f, h in ((1, True), (T['case'], True), (a, False)): x.hide_render = x.hide_viewport = h; x.keyframe_insert('hide_render', frame=f); x.keyframe_insert('hide_viewport', frame=f)
for i, c in enumerate(CABLES):
    for x, h in ((1, True), (T['case'], True), (c0, False)): c.hide_render = h; c.keyframe_insert('hide_render', frame=x)
    c.data.bevel_factor_end = 0; c.data.keyframe_insert('bevel_factor_end', frame=c0); c.data.bevel_factor_end = 1; c.data.keyframe_insert('bevel_factor_end', frame=c0 + 12)
# power
def power(f): t = f - T['on']; return 0 if t < 0 else (.9 if t in (0, 1) else .15 if t in (2, 3, 4) else .1 + .9 * ease(t, 5, 22) + .35 * math.exp(-max(0, t - 5) / 8))
for f in [T['on'] - 1, *range(T['on'], T['on'] + 50), T['last']]:
    for s, on_ in GLOW: s.default_value = on_ * power(f); s.keyframe_insert('default_value', frame=f)
    INSIDE.data.energy = dict(db330m=60, p500c=220).get(CASEK, 330) * power(f); INSIDE.data.keyframe_insert('energy', frame=f)
    d = ease(f, T['on'] - 4, T['on'] + 6); up = ease(f, T['on'] + 14, T['on'] + 48)
    for l, full, dim in ((KEY, 1150, 330), (FILL, 330, 120), (RIM, 900, 760), (RIM2, 700, 520), (GLOWW, 1000, 1000), (FRONTL, 800, 60)): l.data.energy = lerp(full, lerp(dim * .5, dim, up) * LIT, d) * PW * DARK; l.data.keyframe_insert('energy', frame=f)
for f in (1, T['on'] - 5): KEY.data.energy, FILL.data.energy, RIM.data.energy, RIM2.data.energy, GLOWW.data.energy, FRONTL.data.energy = [q * PW * DARK for q in (1150, 330, 900, 700, 1000, 800)]; [l.data.keyframe_insert('energy', frame=f) for l in (KEY, FILL, RIM, RIM2, GLOWW, FRONTL)]
for i, r in enumerate(ROTORS):
    a = 0
    for f in range(T['on'], T['last'] + 2): a += math.radians(27 + i) * ease(f, T['on'], T['on'] + 45); key(r, f, rot=(0, 0, a))
# coffee: the pour stops, the cup is full
STOP = 74
for f in range(1, 112):
    lvl = lerp(LV0, LV1, ease(f, 1, STOP, lambda q: q ** .8)); r = (.3 + (lvl - .2) * .35 if lvl < .4 else .37 + (lvl - .4) * .182) - .016 if DK == 'espresso' else rin(lvl) - (.004 if GLASSY else .012); key(COFFEE, f, (0, 0, lvl), None, (r, r, 1))
    if BODY: key(BODY, f, None, None, (r + .002, r + .002, lvl - BB - .006))
    for o_, z in ICE: key(o_, f, (o_.location.x, o_.location.y, lvl + z + .02 * math.sin(f / 5 + z * 90) * (1 - ease(f, STOP, STOP + 25))))
    if MILK: MILK.default_value = ease(f, 26, 86); MILK.keyframe_insert('default_value', frame=f)
    if SAUCE: SAUCE.default_value = lerp(-.5, .62, ease(f, 1, 84)); SAUCE.keyframe_insert('default_value', frame=f)
    on_ = 1 - ease(f, STOP - 4, STOP + 22); C_BUMP.default_value = .02 + .4 * on_; C_BUMP.keyframe_insert('default_value', frame=f)
    for i, s in enumerate(STREAMS): key(s, f, (.0, SX_[i], (.1 if f < STOP - 22 else .1 - ((f - (STOP - 22)) / 3.1) ** 2 * .32) + (((-f * .37) % .698) - .698 if f < STOP - 22 else -.698)))
show(STREAMS, 1, STOP + 4); key(COFFEE, 112, (0, 0, LV1))
for f, v in ((1, 0), (T['last'], 11)): C_W.default_value = v * .16; C_W.keyframe_insert('default_value', frame=f); C_PHASE.default_value = -v * 26; C_PHASE.keyframe_insert('default_value', frame=f); STEAM_LOC.default_value = (v * .12, -v * .95, v * .2); STEAM_LOC.keyframe_insert('default_value', frame=f)

# ---- cameras, one per shot
def camera(name, lens): c = bpy.data.cameras.new(name); c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.lens = lens; c.clip_end = 200; o = bpy.data.objects.new(name, c); col.objects.link(o); return o
def look(o, f, target, dist, az, el, focus=None, fstop=None):
    az, el = math.radians(az), math.radians(el); p = Vector(target) + dist * Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el))); o.location = p
    q = (Vector(target) - p).to_track_quat('-Z', 'Y'); o.rotation_mode = 'QUATERNION'
    if 'prev' in o and Vector(o['prev']).dot(Vector(q)) < 0: q.negate()
    o['prev'] = tuple(q); o.rotation_quaternion = q; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
    if focus is not None: o.data.dof.use_dof = True; o.data.dof.focus_distance = (Vector(focus) - p).length; o.data.dof.aperture_fstop = fstop; o.data.dof.keyframe_insert('focus_distance', frame=f)
shots = []
def shot(name, a, b, lens, fn):
    c = camera(name, lens); [look(c, f, **fn(f)) for f in range(a, b + 1)]; m = scn.timeline_markers.new(name, frame=a); m.camera = c; shots.append(c)
cup = Vector((CX, CY, 0)); kz = TOP / .815
intro = track([(1, cup + Vector((0, 0, .66 * kz)), 5.0 * DS, -66, 31), (84, cup + Vector((0, 0, .6 * kz)), 5.2 * DS, -50, 22), (107, cup + Vector((0, 0, LV1 - .015)), 1.5 * max(KR, DS * .85), -46, 68)])
shot('1 coffee', 1, T['board'] - 1, 50, lambda f: dict(intro(f), focus=cup + Vector((.2 * DS, -.25 * DS, .76 * TOP)), fstop=.09 if f < 84 else .3))
shot('2 board', T['board'], T['case'] - 1, 50, lambda f: dict(brd(f), focus=focus(f, bc + Vector((0, -.4, 0))), fstop=1.1))
shot('3 build', T['case'], T['on'] - 1, 50, lambda f: dict(wide(f), focus=focus(f, Vector((.2, -.8, 2)) * CS), fstop=.9))
hero = track([(f, tuple(Vector(p) * CS), d * CS, a, e) for f, p, d, a, e in ((T['on'], (.1, -.2, 2.5), 10.6, -66, 8), (T['on'] + 136, (.35, -.2, 1.65), 13.4, -40, 12), (T['end'] + 20, (.6, -.4, -1.95), 21.6, -43, 12), (T['last'], (.6, -.4, -1.9), 20.9, -48, 12))])
shot('4 lights on', T['on'], T['last'], 50, lambda f: dict(hero(f), focus=tuple(Vector((.3, -.9, 2)) * CS), fstop=.9))
# timings for the sound and the titles
os.makedirs(os.path.join(HERE, 'timing'), exist_ok=True); json.dump(dict(T=T, LAND=LAND, STOP=STOP), open(os.path.join(HERE, 'timing', BUILD + '.json'), 'w'), indent=1)

# ---- render settings
r = scn.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = 1080, 1920; r.fps = FPS; scn.frame_start, scn.frame_end = 1, T['last']; r.use_motion_blur = True; r.motion_blur_shutter = .45; r.use_persistent_data = True
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.compression = 15
c = scn.cycles; c.device = 'GPU'; c.samples = 72; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True; c.max_bounces = 8; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.use_light_tree = True
v = scn.view_settings; v.view_transform = 'AgX'; v.look = 'AgX - Medium High Contrast'; v.exposure = .25
p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in p.devices]

a = ARGS[1:] or ['save']
if a[0] == 'save': bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, BUILD + '.blend'))
if a[0] == 'still':
    r.resolution_percentage = int(a[3]); c.samples = int(a[4])
    for f in a[1].split(','): scn.frame_set(int(f)); r.filepath = os.path.join(a[2], f'{int(f):04d}.png'); bpy.ops.render.render(write_still=True)
if a[0] == 'anim':
    r.filepath = os.path.join(a[3], '####'); r.use_overwrite = False; scn.frame_start, scn.frame_end = int(a[1]), int(a[2])
    if len(a) > 4: r.resolution_percentage = int(a[4]); c.samples = int(a[5])
    bpy.ops.render.render(animation=True)
