"""Original prototype assets. Run with Blender --background --python this file."""
import bpy, math, random
from pathlib import Path
ROOT=Path(__file__).resolve().parent
random.seed(7)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def mat(name,color,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=.65
 return m
stone=mat('Weathered limestone',(.18,.23,.28));steel=mat('Forged steel',(.31,.39,.46),.65);brass=mat('Aged brass',(.55,.32,.10),.65);wood=mat('Dark oak',(.16,.07,.025));blue=mat('Royal blue',(.035,.09,.30));paper=mat('Parchment',(.76,.68,.49));green=mat('Circuit board',(.015,.22,.19));black=mat('Insulator',(.015,.02,.025));light=mat('Arcane glass',(.08,.35,.95),.25)
objects=[]
def group(name):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);return o
def cube(name,x,y,z,w,h,d,m,parent=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y));o=bpy.context.object;o.name=name;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 bevel=o.modifiers.new('Worn edges','BEVEL');bevel.width=.025;bevel.segments=1;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=bevel.name)
 if parent:o.parent=parent
 return o
def cyl(name,x,y,z,r,h,m,parent=None):
 bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=r,depth=h,location=(x,-z,y));o=bpy.context.object;o.name=name;o.data.materials.append(m)
 if parent:o.parent=parent
 return o
static=group('Architecture')
cube('Floor',0,-.12,0,12,.24,12,steel,static);cube('Ceiling',0,4.6,0,12,.25,12,stone,static)
for row in range(7):
 for col in range(10):
  x=-5.45+col*1.2
  cube('Stone block',x,row*.65+.32,-6,1.17,.62,.32,stone,static)
  cube('Stone block',x,row*.65+.32,6,1.17,.62,.32,stone,static)
  for side in [-1,1]:cube('Stone block',side*6,row*.65+.32,x,.32,.62,1.17,stone,static)
for x in [-4,-2,0,2,4]:
 cube('Floor seam',x,.015,0,.025,.018,12,brass,static)
for z in [-4,-2,0,2,4]:cube('Floor seam',0,.016,z,12,.018,.025,brass,static)
for x in [-5.6,5.6]:
 for z in [-4,0,4]:
  cube('Stone pier',x,2.2,z,.5,4.4,.65,stone,static);cube('Capital',x,4.15,z,.8,.35,.9,brass,static)
for x in [-5.4,5.4]:
 cyl('Steam riser',x,2, -5.4,.13,4,brass,static)
 for y in [1,2,3]:cyl('Pipe collar',x,y,-5.4,.19,.12,steel,static)
# Three recessed, barred windows and luminous inset panes.
for x in [-3,0,3]:
 cube('Window frame',x,3.1,-5.78,1.5,1.7,.15,brass,static);cube('Window glass',x,3.1,-5.67,1.25,1.45,.06,light,static)
 for dx in [-.4,0,.4]:cube('Window bar',x+dx,3.1,-5.61,.035,1.5,.04,steel,static)
work=group('work');cube('Workbench',3,1.05,-2,2.5,.16,1.3,wood,work)
for x in [2,4]:
 for z in [-2.45,-1.55]:cube('Bench leg',x,.5,z,.15,1,.15,steel,work)
cube('Work mat',3,1.15,-2,1.7,.04,.85,blue,work)
chest=group('chest')
cube('Chest floor',-3,.45,1.5,2,.15,1.1,wood,chest)
for x in [-3.95,-2.05]:cube('Chest side',x,.77,1.5,.12,.7,1.1,wood,chest)
for z in [.98,2.02]:cube('Chest side',-3,.77,z,2,.7,.12,wood,chest)
for x in [-3.7,-2.3]:cube('Brass band',x,.78,2.09,.12,.7,.04,brass,chest)
lid=group('lid');lid.location=(-3,-.95,1.12)
# Local coordinates around the back hinge.
cube('Oak lid',0,0,.55,2.08,.12,1.15,wood,lid)
for x in [-.7,.7]:cube('Lid bands',x,.07,.55,.13,.04,1.15,brass,lid)
cube('Latch',0,-.15,1.15,.2,.35,.08,brass,lid)
positions=[('uno',-3.6,1.25),('breadboard',-2.7,1.25),('jumper',-3.6,1.75),('led',-3.05,1.75),('resistor',-2.55,1.75)]
for name,x,z in positions:
 g=group(name)
 if name=='uno':
  cube('Arduino PCB',x,.66,z,.65,.06,.4,green,g);cube('USB socket',x-.2,.73,z,.16,.13,.16,steel,g)
  for j in range(8):cube('Header socket',x-.24+j*.067,.71,z+.15,.04,.05,.04,black,g)
 elif name=='breadboard':
  cube('Breadboard',x,.66,z,.75,.09,.4,paper,g)
  for i in range(10):
   for k in range(4):cube('Socket',x-.3+i*.065,.71,z-.13+k*.085,.018,.009,.018,black,g)
 elif name=='jumper':
  for i in range(3):cube('Jumper wire',x,.67+i*.025,z,.48,.024,.025,[blue,black,brass][i],g)
 elif name=='led':
  cyl('LED lens',x,.76,z,.09,.15,light,g)
  for dx in [-.04,.04]:cube('LED leg',x+dx,.63,z,.018,.16,.018,steel,g)
 else:
  cube('Resistor body',x,.7,z,.23,.08,.08,paper,g)
  for dx in [-.07,0,.06]:cube('Resistor band',x+dx,.744,z,.025,.01,.085,brass,g)
  cube('Axial leads',x,.69,z,.48,.014,.014,steel,g)
shelf=group('shelf')
for y in [.1,1,2,3]:cube('Shelf',-4.5,y,-3,2.3,.13,.7,wood,shelf)
for x in [-5.6,-3.4]:cube('Shelf upright',x,1.5,-3,.12,3,.7,wood,shelf)
for i in range(16):cube('Archive volume',-5.4+i*.12,1.38,-3,.09,.6,.38,[blue,wood,paper][i%3],shelf)
book=group('notes');cube('Leather notebook',-4.4,1.1,-2.7,.65,.14,.45,wood,book);cube('Book pages',-4.4,1.12,-2.69,.58,.06,.43,paper,book)
record=group('record');cube('Control record',1.6,1.6,-5.65,.7,.65,.08,paper,record)
for y in [1.45,1.55,1.65]:cube('Etched lines',1.6,y,-5.59,.5,.018,.015,brass,record)
core=group('core');cyl('Core pedestal',0,.4,-2,1.05,.8,steel,core)
for y in [.85,1.4,2.1,2.7]:cyl('Core ring',0,y,-2,.75,.13,brass,core)
cyl('Energy crystal',0,1.75,-2,.34,1.7,light,core)
for x in [-.6,.6]:cyl('Core brace',x,1.7,-2,.07,2,steel,core)
gear=group('gear');cyl('Gear center',-5.5,2.5,0,.55,.16,brass,gear)
for i in range(12):
 a=i*math.tau/12;cube('Gear tooth',-5.5+math.cos(a)*.55,2.5,math.sin(a)*.55,.2,.18,.2,steel,gear)
door=group('door');cube('Exit gate',4.7,1.65,-5.65,1.8,3.3,.3,steel,door)
for x in [4,4.7,5.4]:cube('Gate brace',x,1.65,-5.45,.09,3.3,.08,brass,door)
# Consolidate static geometry per material for fewer draw calls.
def merge_children(root):
 for material in list(bpy.data.materials):
  meshes=[o for o in root.children_recursive if o.type=='MESH' and o.active_material==material]
  if not meshes:continue
  bpy.ops.object.select_all(action='DESELECT')
  for o in meshes:o.select_set(True)
  bpy.context.view_layer.objects.active=meshes[0];bpy.ops.object.join()
merge_children(static)
for root in [work,chest,lid,shelf,book,record,core,gear,door]+[bpy.data.objects.get(name) for name,_,_ in positions]:merge_children(root)
ROOT.joinpath('assets').mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/energy-room.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets/energy-room.glb'),export_format='GLB',export_yup=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for side in [-1,1]:
 g=group('hand-left' if side<0 else 'hand-right')
 x=side*.32
 cube('Blue cuff',x,-.28,-.32,.18,.2,.38,blue,g)
 cube('Forearm plate',x,-.23,-.4,.21,.12,.3,steel,g)
 cube('Mechanical bracelet',x,-.25,-.52,.23,.13,.07,brass,g)
 cube('Wrist crystal',x,-.17,-.52,.07,.04,.06,light,g)
 cube('Gauntlet palm',x,-.29,-.64,.18,.11,.18,steel,g)
 for i in range(4):
  for j in range(2):cube('Finger joint',x-.065+i*.045,-.3,-.74-j*.05,.035,.06,.055,steel,g)
 cube('Thumb',x-side*.11,-.3,-.65,.055,.07,.12,brass,g)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets/gauntlets.glb'),export_format='GLB',export_yup=True)
