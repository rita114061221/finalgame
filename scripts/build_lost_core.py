"""Build four interoperable 2.5D sets in the existing Blender camera coordinate system.
Rebuild with blender --background --python scripts/build_lost_core.py
"""
from pathlib import Path
from math import pi, sin, cos, radians
import json, random
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'assets'/'lost-core'
OUT.mkdir(exist_ok=True)
DATA = []
HALF = pi/2

def material(name, color, metal=0, emission=0, grain=False):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    nodes=m.node_tree.nodes; links=m.node_tree.links; p=nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1); p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=.48
    p.inputs['Emission Color'].default_value=(*color,1); p.inputs['Emission Strength'].default_value=emission
    if grain:
        n=nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=8
        r=nodes.new('ShaderNodeValToRGB')
        for i,f in enumerate((.43,1.35)):
            r.color_ramp.elements[i].color=(*[min(1,v*f) for v in color],1)
        links.new(n.outputs['Fac'],r.inputs[0]); links.new(r.outputs[0],p.inputs['Base Color'])
        b=nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.25; b.inputs['Distance'].default_value=.045
        links.new(n.outputs['Fac'],b.inputs['Height']); links.new(b.outputs[0],p.inputs['Normal'])
    return m

def tag(o,name,m):
    o.name=name; o['layer']=layer; o.data.materials.append(m);return o

def box(name,p,d,m,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=tag(bpy.context.object,name,m);o.scale=d;o.rotation_euler.z=angle
    return o

def disc(name,p,r,h,m,front=False,n=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=p);o=tag(bpy.context.object,name,m)
    if front:o.rotation_euler.x=HALF
    return o

def sphere(name,p,scale,m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=p);o=tag(bpy.context.object,name,m);o.scale=scale;return o

def ring(name,p,r,t,m,front=False):
    bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=8,major_radius=r,minor_radius=t,location=p)
    o=tag(bpy.context.object,name,m)
    if front:o.rotation_euler.x=HALF
    return o

def rod(name,a,b,r,m):
    v=Vector(b)-Vector(a);o=disc(name,(Vector(a)+Vector(b))/2,r,v.length,m,n=12)
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o

def gear(x,y,z,r):
    ring('Gear rim',(x,y,z),r*.86,r*.13,brass,True)
    for k in range(16):
        a=k*pi/8; o=box('Tooth',(x+r*sin(a),y,z+r*cos(a)),(r*.21,.18,r*.28),brass);o.rotation_euler.y=a
    for k in range(6):
        a=k*pi/3;rod('Spoke',(x,y,z),(x+r*.78*sin(a),y,z+r*.78*cos(a)),r*.075,steel)
    disc('Axle',(x,y-.05,z),r*.22,.28,brass,True)

def shelves(x,y,z,width,rows):
    for side in (-1,1):box('Carved upright',(x+side*width/2,y,z+rows*.29),(.11,.65,rows*.58+.18),oak)
    box('Walnut backing',(x,y+.24,z+rows*.29),(width,.1,rows*.58),oak)
    for row in range(rows):
        h=z+row*.58
        box('Shelf',(x,y,h),(width+.12,.72,.09),oak)
        for i in range(int(width/.19)-1):
            sx=x-width/2+.2+i*.19; height=rng.uniform(.32,.49)
            box('Leather folio',(sx,y-.14,h+height/2+.05),(.15,.38,height),rng.choice(books))
            box('Gilt spine band',(sx,y-.34,h+.13),(.13,.012,.025),brass)
    box('Cornice',(x,y,z+rows*.58),(width+.2,.75,.14),brass)

def project(x,y,z=0):
    v=world_to_camera_view(scene,scene.camera,Vector((x,y,z)))
    return [round(v.x*1200,2),round((1-v.y)*800,2)]

def image(name, layers):
    for o in bpy.data.objects:
        if o.type=='MESH':o.hide_render=o.get('layer','legacy') not in layers
    scene.render.filepath=str(OUT/f'{ri}-{name}.png')
    bpy.ops.render.render(write_still=True)

def evidence_prop(x,y,kind):
    box('Cast plinth',(x,y,.24),(.86,.65,.48),oak if ri==1 else steel)
    box('Bronze rim',(x,y,.51),(.93,.69,.08),brass)
    if kind=='station':
        if ri==0:
            rod('Spanner handle',(x-.3,y-.15,.60),(x+.16,y+.12,.60),.055,silver)
            for sign in (-1,1):rod('Spanner jaw',(x+.1,y+.1,.6),(x+.26,y+.1+sign*.12,.6),.045,silver)
        elif ri==1:
            box('Catalogue card',(x,y,.58),(.65,.46,.04),paper)
            for i in range(4):box('Index marks',(x,y-.13+i*.08,.61),(.5,.015,.01),oak)
        elif ri==2:
            disc('Gauge',(x,y,.65),.28,.22,paper);rod('Gauge needle',(x,y,.77),(x+.13,y+.12,.77),.022,red)
        else:
            for dx in (-.22,.22):disc('Receiver',(x+dx,y,.69),.17,.26,silver);disc('Diaphragm',(x+dx,y,.83),.13,.02,steel)
    else:
        for k in range(3):box('Evidence plate',(x+.025*k,y,.58+.025*k),(.64,.44,.025),paper,.08*k)
        disc('Sealed archive',(x+.15,y-.08,.67),.09,.025,red)

layouts=[((0,1.4),(4.4,3.45),(-2.15,-.35),(2.5,2.85)),
         ((1.6,0),(-4.4,3.45),(-.65,2.5),(4.4,-1.25)),
         ((-1.8,1.3),(0,3.45),(0,-.85),(4.3,2.7)),
         ((1.8,1.3),(4.4,3.45),(-.2,2.15),(-4.65,-1.65))]
for ri,(core,door,station,archive) in enumerate(layouts):
    rng=random.Random(147+ri)
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets'/'rooms'/f'room-{ri}.blend'))
    scene=bpy.context.scene
    for o in list(bpy.data.objects):
        if o.type=='MESH':bpy.data.objects.remove(o,do_unlink=True)
    scene.cycles.samples=5;scene.cycles.use_denoising=True
    scene.render.image_settings.color_mode='RGBA'
    brass=material('Oxidised brass',(.54,.31,.09),.68,grain=True)
    steel=material('Blue cast iron',(.09,.165,.22),.66,grain=True)
    silver=material('Chased silver',(.54,.65,.70),.65,grain=True)
    oak=material('Oiled walnut',(.20,.087,.034),grain=True)
    stone=material('Vault stone',(.19,.22,.27),grain=True)
    paper=material('Vellum',(.73,.61,.39))
    teal=material('Runic glass',(.025,.44,.82),.3,2)
    red=material('Carmine enamel',(.52,.045,.026),.18,.45)
    dark=material('Recess',(.021,.031,.045),.35)
    books=[oak,steel,red,material('Moss leather',(.12,.21,.1)),material('Indigo leather',(.09,.1,.30))]
    layer='base'
    w,h=[(12.3,8.3),(11.8,7.9),(10.9,8.35),(13.45,9.1)][ri]
    floor=[steel,oak,steel,stone][ri]
    box('Undercroft',(0,0,-.47),(w,h,.75),dark)
    # Different floor construction: plate grid, staggered parquet, catwalks, inlaid stone.
    if ri in [0,3]:
        for i in range(12):
            for j in range(8):
                box('Floor slab',((i-5.5)*w/12,(j-3.5)*h/8,-.04),(w/12-.035,h/8-.035,.12),floor)
    elif ri==1:
        for j in range(24):
            for i in range(5):
                box('Parquet',((i-2)*w/5,(j-11.5)*h/24,-.04),(w/5-.025,h/24-.018,.13),oak)
        box('Archive runner',(0,0,.045),(2.35,h-.25,.035),books[-1])
        for x in [-1.12,1.12]:box('Gold weave',(x,0,.07),(.035,h-.25,.01),brass)
    else:
        for x in [-3.65,0,3.65]:
            box('Elevated runway',(x,0,-.08),(3.48,h,.19),steel)
            for j in range(20):box('Ribbed grating',(x,(j-9.5)*.4,.032),(3.35,.045,.035),brass)
            for y in [-2.5,0,2.5]:box('Bridge seam',(x,y,-.15),(4.0,.45,.1),silver)
    if ri==0:
        box('Pressure bulkhead',(0,4.04,1.35),(w,.45,2.7),steel)
        for x in [-5.7,-3.7,-1.9,.2,2.25,5.8]:box('Wall rib',(x,3.78,1.4),(.16,.4,2.8),silver)
        for hpipe in [.65,1.03,2.35]:
            rod('Steam main',(-5.85,3.5,hpipe),(3.2,3.5,hpipe),.13,brass)
            for x in [-4.5,-2,.5,2.7]:rod('Pipe joint',(x,3.5,hpipe),(x+.09,3.5,hpipe),.18,silver)
        for x in [-5.65,-4.65]:
            disc('Pressure vessel',(x,2.8,1.05),.47,1.9,steel)
            for z in [.3,.85,1.65,1.96]:ring('Tank strap',(x,2.8,z),.47,.055,brass)
        gear(-1.45,3.08,1.5,.78);gear(-.15,3.12,1.92,.50)
    elif ri==1:
        for x in [-2.1,.4,2.9,5.0]:shelves(x,3.63,.04,2.0 if x==5 else 2.35,5)
        for x in [-5.65,5.65]:
            box('Gallery pilaster',(x,2.0,1.1),(.27,2.7,2.2),oak)
        for i in range(12):
            x=rng.uniform(-4,4);y=rng.uniform(-2.8,2)
            box('Loose parchment',(x,y,.065),(.39,.29,.012),paper,rng.uniform(-.7,.7))
        # Overhead iron chandelier; inset lit crystals are revealed by the LED circuit.
        ring('Chandelier',(1.48,2.4,2.3),.76,.065,brass)
        for n in range(6):
            a=n*pi/3;x=1.48+.73*cos(a);y=2.4+.73*sin(a)
            rod('Chandelier arm',(1.48,2.4,2.76),(x,y,2.3),.035,brass)
            disc('Candle',(x,y,2.42),.08,.26,paper)
    elif ri==2:
        for x in [-5.2,5.2,-3.45,3.45]:
            box('Tower girder',(x,3.8,1.65),(.22,.35,3.3),steel)
            rod('Cross brace',(x,3.8,.2),(x+.85,3.8,2.8),.055,brass)
        disc('Great clock',(-2.3,3.65,1.65),1.52,.35,oak,True)
        disc('Enamel clock dial',(-2.3,3.43,1.65),1.38,.06,paper,True);ring('Clock bezel',(-2.3,3.35,1.65),1.43,.085,brass,True)
        for n in range(12):
            a=n*pi/6
            rod('Hour index',(-2.3+1.12*sin(a),3.34,1.65+1.12*cos(a)),(-2.3+1.3*sin(a),3.34,1.65+1.3*cos(a)),.046,dark)
        rod('Minute hand',(-2.3,3.30,1.65),(-1.67,3.30,2.35),.047,steel)
        rod('Hour hand',(-2.3,3.28,1.65),(-2.92,3.28,1.84),.065,steel)
        gear(2.35,3.55,1.55,.92);gear(3.8,3.55,2.05,.61)
        for x in [-5.2,5.2]:
            for y in [-3,-1,1,3]:rod('Catwalk railing post',(x,y,0),(x,y,.64),.04,brass)
            rod('Handrail',(x,-3,.64),(x,3,.64),.055,brass)
    else:
        for x in [-6.15,-3.25,-.5,2.1,6.15]:
            for z,r,height in [(.15,.53,.30),(1.45,.32,2.5),(2.74,.49,.18),(2.94,.55,.18)]:
                disc('Fluted vault column',(x,3.72,z),r,height,silver,n=12)
            sphere('Finial',(x,3.72,3.22),(.2,.2,.44),teal)
        for r in [1.38,1.68,3.00,3.10]:ring('Floor astrolabe',(0,0,.06),r,.028,brass)
        for n in range(20):
            a=n*pi/10
            rod('Radial seal',(1.7*cos(a),1.7*sin(a),.065),(2.9*cos(a),2.9*sin(a),.065),.016,silver)
    # Secondary station and recoverable log use the same room coordinates as collision geometry.
    for key,xy in [('station',station),('archive',archive)]:
        layer=key;evidence_prop(*xy,key);image(key,[key])
    layer='core';x,y=core
    disc('Pedestal',(x,y,.22),.79,.44,steel)
    for z,r in [(.06,.78),(.43,.72),(.62,.55)]:ring('Pedestal ring',(x,y,z),r,.075,brass)
    if ri in [0,3]:
        sphere('Suspended crystal',(x,y,1.35),(.48,.48,.93),silver)
        for k in range(3):
            ring('Gimbal',(x,y,1.32),.80,.05,brass,True).rotation_euler.z=k*pi/3
    elif ri==1:
        for dx in [-.38,0,.38]:sphere('Reading crystal',(x+dx,y,.96),(.19,.19,.53),silver)
    else:
        disc('Bell cup',(x,y,.90),.54,.45,brass);sphere('Alarm lens',(x,y,1.19),(.33,.33,.25),red)
    image('core',['core'])
    layer='gate';x,y=door
    if ri==1:
        shelves(x,y,.1,1.85,4)
    elif ri==3:
        disc('Circular seal',(x,y,1.25),1.32,.2,steel,True)
        for r in [.42,.94,1.27]:ring('Seal ring',(x,y-.14,1.25),r,.055,brass,True)
        for n in range(8):
            a=n*pi/4;rod('Iris rib',(x+.36*sin(a),y-.18,1.25+.36*cos(a)),(x+1.18*sin(a+.18),y-.18,1.25+1.18*cos(a+.18)),.055,silver)
    else:
        for dx in [-.87,.87]:box('Gate stile',(x+dx,y,1.15),(.19,.4,2.3),brass)
        box('Gate lintel',(x,y,2.35),(1.98,.42,.19),brass)
        for dx in [-.64,-.32,0,.32,.64]:box('Portcullis',(x+dx,y,1.1),(.13,.27,2.2),silver)
    image('gate',['gate'])
    image('base',['base'])
    # Second exposure changes the actual illumination of the set, including its shadows.
    for o in bpy.data.objects:
        if o.type=='LIGHT':o.data.energy*=1.35
    bpy.ops.object.light_add(type='AREA',location=([0,1.48,-2,1.8][ri],1,4.5))
    lamp=bpy.context.object;lamp.data.energy=430;lamp.data.size=4
    lamp.data.color=(1,.73,.40) if ri==1 else (.32,.65,1)
    image('restored',['base'])
    def mark(x,y):
        anchor=project(x,y-.84);left,bottom=project(x-.44,y-.32);right,top=project(x+.44,y+.32)
        return dict(x=anchor[0],y=anchor[1],depth=round(bottom),bounds=dict(x=left,y=top,w=right-left,h=bottom-top))
    DATA.append(dict(station=mark(*station),archive=mark(*archive),
        gear=project(-1.45,3.08,1.5),clock=project(-2.3,3.29,1.65),
        lamp=project(1.48,2.4,2.3),crystal=project(core[0],core[1],1.35),
        gate=project(door[0],door[1],1.22)))
    (OUT/'projection.json').write_text(json.dumps(DATA,indent=2))
    (ROOT/'js'/'lost-projection.js').write_text('export const projection = '+json.dumps(DATA,indent=2)+';\n')
