"""Original Blender chest animation, component icons and matching room open layers.
Run with Blender --background --python scripts/build_interactions.py.
No external models, textures, fonts or audio are downloaded.
"""
import bpy, math, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'assets','interactions');os.makedirs(OUT,exist_ok=True)
def material(name,color,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=.46
 if name=='walnut':
  n=m.node_tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=6;n.inputs['Detail'].default_value=3
  bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.4;bump.inputs['Distance'].default_value=.04;m.node_tree.links.new(n.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
def box(name,loc,size,mat,bevel=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 if bevel:b=o.modifiers.new('Soft manufactured edge','BEVEL');b.width=bevel;b.segments=3;o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def cylinder(name,loc,r,depth,mat):
 bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=depth,location=loc);o=bpy.context.object;o.name=name;o.data.materials.append(mat);return o
def text(label,loc,size=.15,mat=None):
 bpy.ops.object.text_add(location=loc);o=bpy.context.object;o.data.body=label;o.data.size=size;o.data.align_x='CENTER';o.data.materials.append(mat or white);return o
def wire(points,mat,r=.025):
 c=bpy.data.curves.new('Insulated wire','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
 for p,v in zip(s.bezier_points,points):p.co=v;p.handle_left_type=p.handle_right_type='AUTO'
 o=bpy.data.objects.new('Jumper lead',c);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
def stage(size=7):
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=12;scene.render.resolution_x=960;scene.render.resolution_y=640;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.world.color=(.22,.22,.22)
 bpy.ops.object.camera_add(location=(0,-8,9));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.55))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=size;scene.camera=cam
 for loc,power,color in [((-3,-4,8),1100,(1,.8,.55)),((4,1,6),900,(.45,.65,1))]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.size=5;o.data.color=color;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
 return scene
def clear():bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def render(scene,name):scene.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
clear();wood=material('walnut',(.12,.05,.022));brass=material('Antique brass',(.64,.4,.14),.7);blue=material('Royal blue velvet',(.025,.06,.17));silver=material('Brushed steel',(.55,.62,.67),.75);black=material('Black polymer',(.018,.024,.032));white=material('Silkscreen',(.88,.9,.88));pcb=material('Teal PCB',(.015,.25,.28));red=material('LED red',(.65,.025,.018));cream=material('Resistor ceramic',(.71,.57,.36))
# A real hollow, slatted walnut box with metal corners and hinge pivot.
box('Velvet base',(0,0,.2),(5,3,.28),wood);box('Blue lining',(0,0,.36),(4.65,2.65,.04),blue)
for x in [-2.48,2.48]:box('Side wall',(x,0,.7),(.18,3,1),wood)
for y in [-1.48,1.48]:
 for x in range(10):box('Front planks',(-2.25+x*.5,y,.7),(.485,.16,1),wood)
for x in [-2.4,2.4]:
 for y in [-1.5,1.5]:
  box('Brass corner',(x,y,.75),(.24,.22,1.12),brass)
  for z in [.35,.7,1.1]:cylinder('Rivet',(x,y-.12,z),.045,.025,brass).rotation_euler.x=math.pi/2
for y in [-1.52,1.52]:box('Rim',(0,y,1.2),(5.15,.14,.1),brass)
box('Lock plate',(0,-1.6,.73),(.42,.14,.5),brass);box('Lock keyhole',(0,-1.68,.75),(.06,.015,.16),black)
for x in [-1.75,1.75]:box('Arcane inlay',(x,-1.59,.7),(.32,.03,.07),pcb)
bpy.ops.object.empty_add(location=(0,1.5,1.25));hinge=bpy.context.object;hinge.name='Lid hinge'
for x in range(10):
 o=box('Lid plank',(-2.25+x*.5,0,1.27),(.485,3.13,.17),wood);o.parent=hinge;o.matrix_parent_inverse=hinge.matrix_world.inverted()
for x in [-2.4,-1.4,1.4,2.4]:
 o=box('Lid strap',(x,0,1.39),(.16,3.2,.07),brass);o.parent=hinge;o.matrix_parent_inverse=hinge.matrix_world.inverted()
scene=stage(8.8);scene.camera.rotation_euler=(Vector((0,0,1.3))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
# Fit the union of every animated pose, so the open lid never leaves the frame.
projected=[]
for frame in range(9):
 hinge.rotation_euler.x=-math.radians(108)*frame/8;bpy.context.view_layer.update()
 for obj in bpy.data.objects:
  if obj.type=='MESH':
   projected.extend(world_to_camera_view(scene,scene.camera,obj.matrix_world@Vector(corner)) for corner in obj.bound_box)
minx,maxx=min(p.x for p in projected),max(p.x for p in projected);miny,maxy=min(p.y for p in projected),max(p.y for p in projected)
cam=scene.camera;cam.location+=cam.matrix_world.to_quaternion()@Vector((((minx+maxx)/2-.5)*cam.data.ortho_scale,((miny+maxy)/2-.5)*cam.data.ortho_scale*640/960,0))
cam.data.ortho_scale*=max(maxx-minx,maxy-miny)*1.12
for frame in range(9):
 hinge.rotation_euler.x=-math.radians(108)*frame/8;render(scene,'chest-'+str(frame))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'chest.blend'))
# All icons share one camera, material family, scale and transparent padding.
for kind in ['uno','breadboard','jumper','led','resistor','buzzer','sonar']:
 clear();scene=stage(3.8);scene.render.resolution_x=420;scene.render.resolution_y=320
 if kind=='uno':
  box('Arduino UNO PCB',(0,0,.12),(2.7,1.85,.1),pcb)
  box('ATmega328P',(0,-.25,.24),(1.3,.3,.16),black);box('USB-B',(-1,.45,.32),(.55,.5,.4),silver);box('DC jack',(-1,-.58,.32),(.5,.35,.4),black)
  for y in [-.72,.72]:
   for x in range(12):box('Header socket',(-.7+x*.15,y,.22),(.11,.13,.16),black);box('Socket opening',(-.7+x*.15,y,.31),(.045,.055,.01),silver,.005)
  for x in range(10):box('IC leg',(-.57+x*.12,-.46,.2),(.045,.14,.04),silver,.003)
  for x in [.7,1]:cylinder('Capacitor',(x,.3,.25),.12,.22,silver)
  text('UNO',(0,.2,.18),.33);text('5V   GND   DIGITAL',(0,-.61,.33),.10)
 elif kind=='breadboard':
  box('Breadboard',(0,0,.15),(2.7,1.8,.25),white);box('Center trench',(0,0,.28),(2.5,.12,.02),black)
  for y in [-.73,.73]:
   box('Power rail',(0,y,.28),(2.5,.025,.015),red if y>0 else pcb,.005)
  for x in range(15):
   for y in [-.59,-.44,-.29,.29,.44,.59]:box('Contact hole',(-1.15+x*.165,y,.285),(.055,.055,.015),black,.005)
 elif kind=='jumper':
  for i,m in enumerate([red,pcb,brass]):
   x=-.6+i*.6;wire([(x,-.8,.15),(x-.4,-.2,.4),(x+.2,.4,.35),(x,.9,.15)],m)
   for y in [-.9,1]:box('Connector',(x,y,.15),(.14,.3,.15),black);cylinder('Male pin',(x,y+(-.22 if y<0 else .22),.15),.02,.22,silver).rotation_euler.x=math.pi/2
 elif kind=='led':
  cylinder('LED rim',(0,0,.48),.48,.1,red);cylinder('LED lens',(0,0,.75),.4,.48,red)
  bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.4,location=(0,0,.97));bpy.context.object.scale.z=.7;bpy.context.object.data.materials.append(red)
  for x,y in [(-.18,-1.2),(.18,-.8)]:wire([(x,0,.45),(x,-.4,.12),(x,y,.12)],silver,.035)
  text('A +',(-.5,-1.35,.08),.18,white);text('K -',(.5,-1,.08),.18,white)
 elif kind=='resistor':
  body=cylinder('330 ohm body',(0,0,.4),.24,1.45,cream);body.rotation_euler.y=math.pi/2
  orange=material('Orange band',(.95,.22,.015))
  for x,m in [(-.45,orange),(-.23,orange),(.05,material('Brown band',(.17,.04,.01))),(.48,brass)]:cylinder('Value band',(x,0,.4),.247,.085,m).rotation_euler.y=math.pi/2
  wire([(-1.3,0,.25),(-.9,0,.4),(.9,0,.4),(1.3,0,.25)],silver,.025);text('330 ohm',(0,-.6,.12),.25)
 elif kind=='buzzer':
  cylinder('Passive piezo housing',(0,0,.4),.65,.7,black);cylinder('Sound port',(0,0,.76),.18,.015,black);cylinder('Port rim',(0,0,.755),.22,.01,silver);cylinder('Port void',(0,0,.77),.17,.015,black)
  text('+',(.36,-.2,.77),.3);text('PASSIVE',(0,.25,.77),.13)
  for x,y in [(-.3,-1.1),(.3,-.85)]:wire([(x,0,.12),(x,y,.12)],silver,.035)
 elif kind=='sonar':
  box('HC-SR04 PCB',(0,0,.12),(2.8,1.25,.1),pcb)
  for x in [-.85,.85]:
   cylinder('Transducer',(x,.1,.37),.48,.4,silver);cylinder('Mesh center',(x,.1,.58),.36,.02,black)
   for k in range(-4,5):box('Grille',(x+k*.07,.1,.6),(.017,.62,.015),silver,.001)
  for i,label in enumerate(['VCC','Trig','Echo','GND']):
   x=-.55+i*.37;box('Header',(x,-.62,.14),(.2,.25,.2),black);wire([(x,-.6,.14),(x,-1,.12)],brass,.025);text(label,(x,-.42,.2),.10)
  text('HC-SR04',(0,.45,.18),.14)
 render(scene,kind)
# Preserve the exact original room camera and placement for opened chest overlays.
for ri in range(4):
 bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'assets','rooms','room-'+str(ri)+'.blend'))
 scene=bpy.context.scene;group=[o for o in bpy.data.objects if o.get('game_object')=='box']
 lid=next(o for o in group if o.name.startswith('Chest lid'));pivot=Vector((lid.location.x,lid.location.y+.425,lid.location.z));rotation=Matrix.Rotation(-math.radians(108),4,'X')
 for o in group:
  if o.name.startswith(('Chest lid','Chest bands')):o.matrix_world=Matrix.Translation(pivot)@rotation@Matrix.Translation(-pivot)@o.matrix_world
 for o in bpy.data.objects:
  if o.type in ['MESH','FONT','CURVE']:o.hide_render=o not in group
 scene.cycles.samples=12;render(scene,'room-'+str(ri)+'-box-open')
with open(os.path.join(OUT,'render-complete.txt'),'w') as f:f.write('9 chest frames, 7 component icons, 4 opened room overlays.\n')
