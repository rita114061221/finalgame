"""Create four original 2.5D room sets and projected gameplay geometry in Blender."""
import bpy, math, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'assets','rooms'); os.makedirs(OUT,exist_ok=True)
W,H=1200,800
def mat(name,c,metal=0,glow=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=.65;p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=glow;return m
def cube(name,loc,scale,m,bevel=.06):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bevel:b=o.modifiers.new('Hand softened edges','BEVEL');b.width=bevel;b.segments=2;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
def cyl(name,loc,r,depth,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=depth,location=loc);o=bpy.context.object;o.name=name;o.data.materials.append(m);return o
layouts=[
 {'notes':(-4,1.6),'box':(-4,-1.8),'work':(2.6,-.8),'core':(0,1.4),'exit':(4.4,3.45)},
 {'notes':(3.7,1.4),'box':(-4,1.3),'work':(-2.3,-1.5),'core':(1.6,.0),'exit':(-4.4,3.45)},
 {'notes':(-3.8,-1.5),'box':(3.8,-1.8),'work':(2.5,1.1),'core':(-1.8,1.3),'exit':(0,3.45)},
 {'notes':(-4,1.3),'box':(3.8,-1.7),'work':(-2.4,-1.3),'core':(1.8,1.3),'exit':(4.4,3.45)}]
names=['魔導能源室','失落照明室','皇家警報室','古代感應之門']
colors=[(.11,.20,.34),(.18,.12,.32),(.28,.16,.08),(.10,.20,.24)]
result=[]
for ri,layout in enumerate(layouts):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 stone=mat('Ancient stone',colors[ri]);tile=mat('Floor',tuple(v*1.6 for v in colors[ri]));brass=mat('Brass',(.58,.35,.12),.65);wood=mat('Dark wood',(.17,.08,.04));blue=mat('Arcane blue',(.03,.35,.9),.1,2);steel=mat('Steel',(.31,.39,.48),.6);paper=mat('Parchment',(.75,.68,.47));dark=mat('Recess',(.025,.04,.07));red=mat('Alarm',(.65,.045,.025),.2,1)
 cube('Foundation',(0,0,-.3),(12.6,8.6,.6),stone)
 for x in range(-6,6):
  for y in range(-4,4):cube('Stone floor',(x+.5,y+.5,.015),(.97,.97,.07),tile,.025)
 for row in range(5):
  for x in range(-6,6):cube('Back masonry',(x+.5,4.15,.35+row*.58),(.98,.35,.55),stone,.035)
 for side in [-1,1]:
  cube('Side wall',(side*6.1,1.4,1.0),(.25,5.5,2),stone)
  for y in [-1,3.8]:cube('Pillar',(side*5.85,y,1.6),(.45,.5,3.2),steel);cube('Capital',(side*5.85,y,3.15),(.7,.75,.15),brass)
 # Carved stone, natural grain and material variation replace flat toy surfaces.
 for material in [stone,tile,wood,brass]:
  nodes=material.node_tree.nodes;links=material.node_tree.links;p=nodes.get('Principled BSDF')
  noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=5 if material==wood else 14;noise.inputs['Detail'].default_value=3
  ramp=nodes.new('ShaderNodeValToRGB');color=material.diffuse_color
  ramp.color_ramp.elements[0].position=.2;ramp.color_ramp.elements[0].color=(*[c*.35 for c in color[:3]],1)
  ramp.color_ramp.elements[1].position=.8;ramp.color_ramp.elements[1].color=(*[c*.9 for c in color[:3]],1)
  links.new(noise.outputs['Fac'],ramp.inputs[0]);links.new(ramp.outputs['Color'],p.inputs['Base Color'])
  bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.28;bump.inputs['Distance'].default_value=.06;links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
 # Wall-mounted pipes, books and ribbed columns remain outside the walkable floor.
 for x in [-5.4,5.4]:
  cyl('Brass conduit',(x,3.8,1.3),.08,2.6,brass)
  for z in [.4,1.1,1.8,2.5]:cyl('Pipe coupling',(x,3.8,z),.13,.1,steel)
 for x in [-4.7,4.7]:
  cube('Wall bookshelf',(x,3.8,1.4),(1.2,.35,1.7),wood)
  for z in [.8,1.3,1.8]:
   cube('Shelf edge',(x,3.5,z),(1.25,.45,.07),brass)
   for n in range(6):cube('Old engineering tome',(x-.45+n*.17,3.55,z+.2),(.12,.3,.33),[wood,stone,paper][n%3],.01)
 for x in [-3,0,3]:
  cube('Royal banner',(x,3.9,2.2),(1.0,.08,1.5),mat('Royal blue',(.035,.08,.28)))
  cube('Banner trim',(x,3.82,2.85),(1.1,.06,.1),brass)
  cyl('Crystal sconce',(x,3.65,1.7),.12,.55,blue)
 # Different architectural silhouettes and apparatus per room.
 if ri==2:
  for x,z,r in [(-3,1.7,.9),(2,1.6,.6),(3.7,2.4,.45)]:
   bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.09,location=(x,3.7,z),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(brass)
   for n in range(12):
    a=n*math.tau/12;o=cube('Gear tooth',(x+r*math.cos(a),3.7,z+r*math.sin(a)),(.18,.2,.22),brass);o.rotation_euler.y=-a
 if ri==1:
  for x in [-4.8,4.8]:cyl('Lamp plinth',(x,2.6,.4),.4,.8,steel);cyl('Failed lamp',(x,2.6,1.3),.18,1,blue)
 if ri==3:
  for x in [-5,0,5]:cube('Ancient lintel',(x,4,3.25),(1.7,.7,.25),brass)
 bpy.ops.object.camera_add(location=(0,-12,14));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.5))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=15.2
 scene=bpy.context.scene;scene.camera=cam;scene.render.engine='CYCLES';scene.cycles.samples=12;scene.render.resolution_x=W;scene.render.resolution_y=H;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.world.color=(.25,.25,.25)
 for loc,energy,size,color in [((0,-3,10),1800,9,(.72,.82,1)),((-5,2,6),1000,5,(1,.66,.3)),((5,3,5),900,4,(.2,.55,1))]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=energy;o.data.size=size;o.data.color=color;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
 bpy.context.view_layer.update()
 def project(x,y,z=0):
  v=world_to_camera_view(scene,cam,Vector((x,y,z)));return {'x':round(v.x*W,2),'y':round((1-v.y)*H,2)}
 def rect(x,y,w,h):
  pts=[project(x+dx*w/2,y+dy*h/2) for dx in [-1,1] for dy in [-1,1]]
  return {'x':min(p['x'] for p in pts),'y':min(p['y'] for p in pts),'w':max(p['x'] for p in pts)-min(p['x'] for p in pts),'h':max(p['y'] for p in pts)-min(p['y'] for p in pts)}
 base=list(bpy.data.objects);groups={};metadata=[]
 for kind,(x,y) in layout.items():
  before=set(bpy.data.objects)
  if kind in ['notes','work']:
   w,h=(1.5,.85) if kind=='notes' else (2.1,1.2)
   for dx in [-w*.4,w*.4]:
    for dy in [-h*.35,h*.35]:cube('Table leg',(x+dx,y+dy,.5),(.13,.13,1),wood)
   cube('Desktop',(x,y,1),(w,h,.16),wood);cube('Brass desk edge',(x,y-.5*h,1.05),(w,.08,.12),brass)
   if kind=='notes':
    cube('Open notebook',(x,y,1.13),(1,.55,.07),paper);cube('Spine',(x,y,1.18),(.04,.55,.03),brass)
    for dx in [-.3,-.15,.15,.3]:cube('Ink lines',(x+dx,y,1.18),(.025,.35,.01),wood)
   else:
    cube('Arduino UNO',(x-.5,y,1.13),(.65,.45,.08),mat('Arduino PCB',(.025,.25,.32)))
    cube('Breadboard',(x+.35,y,1.14),(.75,.46,.1),paper)
    for dx in [-.2,0,.2]:cube('Board rail',(x+.35+dx,y,1.2),(.025,.4,.01),steel)
    cyl('Work lamp',(x+.85,y+.35,1.4),.12,.6,blue)
  elif kind=='box':
   w,h=1.25,.85;cube('Component chest',(x,y,.4),(w,h,.8),wood);cube('Chest lid',(x,y,.85),(w+.06,h+.04,.13),wood)
   for dx in [-.4,.4]:cube('Chest bands',(x+dx,y,.88),(.12,h+.06,.12),brass)
   cube('Latch',(x,y-.46,.55),(.18,.1,.3),brass)
  elif kind=='core':
   w,h=1.55,1.55;cyl('Equipment base',(x,y,.25),.8,.5,steel);cyl('Brass footing',(x,y,.55),.65,.12,brass)
   if ri==2:
    cyl('Buzzer casing',(x,y,1),.55,.8,wood);cyl('Alarm lens',(x,y,1.55),.35,.3,red)
   else:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.6,location=(x,y,1.35));bpy.context.object.scale=(.65,.65,1.6);bpy.context.object.data.materials.append(blue)
    bpy.ops.mesh.primitive_torus_add(major_radius=.7,minor_radius=.055,location=(x,y,1.25),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(brass)
  else:
   w,h=1.65,.55;cube('Door recess',(x,y,1.25),(1.7,.22,2.5),dark)
   for dx in [-.9,.9]:cube('Mechanical door pillar',(x+dx,y,1.3),(.2,.4,2.7),brass)
   cube('Door lintel',(x,y,2.65),(2,.4,.2),brass)
   for dx in [-.4,.4]:cube('Door leaf',(x+dx,y-.16,1.2),(.75,.12,2.3),steel)
   cyl('Door seal',(x,y-.25,1.4),.18,.15,blue).rotation_euler.x=math.pi/2
  group=list(set(bpy.data.objects)-before);groups[kind]=group
  for obj in group:obj['game_object']=kind
  ground=project(x,y);anchor=project(x,y-h/2-.55)
  metadata.append({'id':kind,'label':{'notes':'研究筆記','box':'元件收納箱','work':'電路維修桌','core':['魔導能源核心','照明裝置','皇家警報','出口感測器'][ri],'exit':'機械門'}[kind],**anchor,'depth':round(project(x,y-h/2)['y']),'bounds':rect(x,y,w,h),'image':f'assets/rooms/room-{ri}-{kind}.png'})
 # Render base and each furniture layer using identical camera for depth sorting.
 for group in groups.values():
  for o in group:o.hide_render=True
 scene.render.filepath=os.path.join(OUT,f'room-{ri}.png');bpy.ops.render.render(write_still=True)
 for o in base:
  if o.type=='MESH':o.hide_render=True
 for kind,group in groups.items():
  for o in group:o.hide_render=False
  scene.render.filepath=os.path.join(OUT,f'room-{ri}-{kind}.png');bpy.ops.render.render(write_still=True)
  if kind=='exit':
   leaves=[obj for obj in group if obj.name.startswith('Door leaf')]
   for obj in leaves:obj.location.x += -.65 if obj.location.x < layout['exit'][0] else .65
   scene.render.filepath=os.path.join(OUT,f'room-{ri}-exit-open.png');bpy.ops.render.render(write_still=True)
   for obj in leaves:obj.location.x += .65 if obj.location.x < layout['exit'][0] else -.65
  for o in group:o.hide_render=True
 for o in bpy.data.objects:o.hide_render=False
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,f'room-{ri}.blend'))
 result.append({'id':ri,'name':names[ri],'background':f'assets/rooms/room-{ri}.png','width':W,'height':H,'spawn':project(0,-3.1),'bounds':rect(0,0,11.2,7.3),'objects':metadata})
 with open(os.path.join(ROOT,'js','room-geometry.js'),'w',encoding='utf8') as f:f.write('export const roomGeometry = '+json.dumps(result,ensure_ascii=False,indent=2)+';\n')
with open(os.path.join(OUT,'render-complete.txt'),'w') as f:f.write('Four room backgrounds and twenty depth-sorted object layers rendered in Blender.\n')

