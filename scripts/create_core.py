import bpy, math, os
from mathutils import Vector
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(os.path.join(root,'assets'),exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def material(name,color,metal=0,emission=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=.3
 p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=emission
 return m
brass=material('Antique brass',(0.65,.37,.12),.8);steel=material('Royal steel',(.08,.14,.3),.75);blue=material('Arcane energy',(.035,.35,1),.2,3)
def cylinder(name,r,d,z,mat):
 bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=d,location=(0,0,z));o=bpy.context.object;o.name=name;o.data.materials.append(mat);be=o.modifiers.new('Soft machined edges','BEVEL');be.width=.06;be.segments=3;o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
cylinder('Pedestal',1.05,.25,.12,steel);cylinder('Brass base',.92,.13,.3,brass);cylinder('Energy socket',.57,.18,.45,steel)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.65,location=(0,0,1.55));bpy.context.object.name='Faceted energy crystal';bpy.context.object.scale=(.65,.65,1.5);bpy.context.object.data.materials.append(blue)
for angle in [0,math.pi/3,-math.pi/3]:
 bpy.ops.mesh.primitive_torus_add(major_radius=.9,minor_radius=.065,major_segments=64,minor_segments=12,location=(0,0,1.5),rotation=(math.pi/2,angle,0));bpy.context.object.data.materials.append(brass)
for i in range(12):
 a=i*math.tau/12;bpy.ops.mesh.primitive_cube_add(size=1,location=(.95*math.cos(a),.95*math.sin(a),.32));o=bpy.context.object;o.scale=(.17,.17,.13);o.rotation_euler.z=a;o.data.materials.append(brass)
for i in range(4):
 a=i*math.pi/2;bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.1,location=(.8*math.cos(a),.8*math.sin(a),.55));bpy.context.object.data.materials.append(blue)
world=bpy.context.scene.world;world.color=(.2,.2,.2)
for loc,power,size in [((3,-4,6),1100,4),((-3,-1,3),800,3),((0,4,4),1400,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1.2))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(3,-6,3.2));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.25))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.5
s=bpy.context.scene;s.camera=cam;s.render.engine='CYCLES';s.cycles.samples=24;s.render.resolution_x=600;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.film_transparent=True
s.render.image_settings.file_format='PNG';s.render.filepath=os.path.join(root,'assets','arcane-core.png')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets','arcane-core.blend'));bpy.ops.render.render(write_still=True)
