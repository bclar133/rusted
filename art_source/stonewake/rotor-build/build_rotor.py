"""Rigid conical auger and coaxial gear, rendered with a fixed orthographic camera."""
import bpy, math, json, sys
from pathlib import Path
from mathutils import Vector, Quaternion
from bpy_extras.object_utils import world_to_camera_view
OUT=Path(__file__).resolve().parent;OUT.mkdir(exist_ok=True)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.render.resolution_x=512;scene.render.resolution_y=320;scene.render.resolution_percentage=100;scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.color_depth='8'
scene.view_settings.view_transform='Standard'
try:scene.view_settings.look='Medium High Contrast'
except:pass
scene.world.color=(.65,.7,.7)
world=scene.world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs['Color'].default_value=(.68,.75,.76,1);world.node_tree.nodes['Background'].inputs['Strength'].default_value=.65
def material(name,teal,rust,metallic=.6):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Metallic'].default_value=metallic;p.inputs['Roughness'].default_value=.7
 tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=12;tex.inputs['Detail'].default_value=4;tex.inputs['Roughness'].default_value=.8
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.38;ramp.color_ramp.elements[0].color=(*teal,1);ramp.color_ramp.elements[1].position=.6;ramp.color_ramp.elements[1].color=(*rust,1)
 l.new(tex.outputs['Fac'],ramp.inputs['Fac']);l.new(ramp.outputs['Color'],p.inputs['Base Color'])
 fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=95;fine.inputs['Detail'].default_value=2;bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.23;bump.inputs['Distance'].default_value=.018;l.new(fine.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
steel=material('weathered teal steel',(.08,.17,.17),(.27,.11,.043));edge=material('worn copper cutting edges',(.23,.25,.2),(.46,.21,.07),.65);dark=material('bearing housing',(.065,.12,.12),(.23,.095,.035),.5)
rotor=bpy.data.objects.new('Coaxial rotor',None);bpy.context.collection.objects.link(rotor)
def mesh(name,v,f,mat,parent=True):
 m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();ob=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(ob);ob.data.materials.append(mat)
 if parent:ob.parent=rotor
 for p in ob.data.polygons:p.use_smooth=True
 return ob
L=6.0;R=1.08;segments=112;rings=76;v=[];f=[]
for j in range(rings+1):
 x=L*j/rings;r=max(.016,R*(1-j/rings)**.9)
 for k in range(segments):a=k/segments*math.tau;v.append((x,r*math.cos(a),r*math.sin(a)))
for j in range(rings):
 for k in range(segments):a=j*segments+k;b=j*segments+(k+1)%segments;f.append((a,b,b+segments,a+segments))
mesh('Tapered shaft',v,f,steel)
# One continuous flight of solid, uniformly thick steel; all vertices rotate together.
v=[];f=[];N=1600
for i in range(N+1):
 x=.08+(L-.12)*i/N;frac=x/L;r=max(.015,R*(1-frac)**.9);outer=r+.2*(1-frac)**.55;a=math.tau*9.5*frac
 for rr in [r-.008,outer]:v.append((x,rr*math.cos(a),rr*math.sin(a)))
for i in range(N):f.append((i*2,i*2+1,i*2+3,i*2+2))
flight=mesh('Rigid helical cutting flight',v,f,edge);solid=flight.modifiers.new('Steel thickness','SOLIDIFY');solid.thickness=.045;bevel=flight.modifiers.new('Worn edges','BEVEL');bevel.width=.025;bevel.segments=2
def annulus(name,x,rout,rin,depth,mat,parent=True):
 v=[];f=[];n=96
 for xx,rr in [(x-depth/2,rout),(x+depth/2,rout),(x-depth/2,rin),(x+depth/2,rin)]:
  for k in range(n):a=k/n*math.tau;v.append((xx,rr*math.cos(a),rr*math.sin(a)))
 for k in range(n):
  q=(k+1)%n;f.extend([(k,q,n+q,n+k),(2*n+k,3*n+k,3*n+q,2*n+q),(k,2*n+k,2*n+q,q),(n+k,n+q,3*n+q,3*n+k)])
 return mesh(name,v,f,mat,parent)
annulus('Stationary bearing rim',-.19,1.36,1.25,.15,dark,False)
annulus('Rotating gear rim',-.29,1.23,1.03,.12,edge)
annulus('Axle hub',-.31,.29,.1,.18,edge)
def box(name,loc,scale,angle,mat,parent=True):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler.x=angle;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 b=o.modifiers.new('Worn metal bevel','BEVEL');b.width=.025;b.segments=2
 if parent:o.parent=rotor
 return o
for i in range(6):
 a=i/6*math.tau;box('Gear spoke',(-.3,.65*math.cos(a),.65*math.sin(a)),(.1,.8,.12),a,steel)
for i in range(30):
 a=i/30*math.tau;box('Gear tooth',(-.29,1.25*math.cos(a),1.25*math.sin(a)),(.13,.12,.11),a,edge)
def area(name,loc,power,size,color):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((2,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
area('Warm quarry skylight',(-3,-4,8),700,7,(1,.85,.65));area('Soft cool fill',(4,2,5),350,6,(.65,.82,1))
data=bpy.data.cameras.new('Fixed orthographic camera');cam=bpy.data.objects.new('Fixed orthographic camera',data);bpy.context.collection.objects.link(cam);scene.camera=cam
cam.location=(-6,-14,6);target=Vector((2.5,0,0));q=(target-cam.location).to_track_quat('-Z','Y');cam.rotation_euler=q.to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=9.4;bpy.context.view_layer.update()
def project(p):
 v=world_to_camera_view(scene,cam,Vector(p));return (v.x*512,(1-v.y)*320)
a=project((0,0,0));b=project((L,0,0));theta=math.atan2(b[1]-a[1],b[0]-a[0]);cam.rotation_euler=(q@Quaternion((0,0,1),math.radians(18)-theta)).to_euler();bpy.context.view_layer.update()
a=project((0,0,0));b=project((L,0,0));angle=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]));assert abs(angle-18)<.01,angle
(OUT/'projection.json').write_text(json.dumps({'rawSize':[512,320],'anchor':list(a),'tip':list(b),'axisDegrees':angle,'frames':96,'cols':8,'cell':[384,256],'packedAnchor':[a[0]*.75,a[1]*.75+8]}))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'rigid-drill.blend'))
frames=[0] if '--draft' in args else range(96)
for i in frames:
 rotor.rotation_euler.x=i/96*math.tau;scene.render.filepath=str(OUT/('frame-%03d.png'%i));bpy.ops.render.render(write_still=True)
print('Rendered rigid rotor, fixed camera and common mounting pivot.')
