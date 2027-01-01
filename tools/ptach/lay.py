# python lay.py out W H spp layer,layer eye...
import sys;sys.path.insert(0,'/tmp/w');import bpy,math,numpy as np,json
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath='/tmp/w/s1.blend')
out,W,H,spp,ls=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(',')
E=json.loads(sys.argv[6]) if len(sys.argv)>6 else [[4,46,65],[-75,63,-15],62]
s=bpy.context.scene;c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);s.collection.objects.link(co);v=lambda a:Vector((a[0],-a[2],a[1]));e,t=v(E[0]),v(E[1]);co.location=e;co.rotation_euler=(t-e).to_track_quat('-Z','Y').to_euler();c.sensor_fit='VERTICAL';c.angle_y=math.radians(E[2]);c.clip_end=9000;s.camera=co
s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.cycles.sample_clamp_indirect=6;s.render.resolution_x=W;s.render.resolution_y=H;s.render.film_transparent=True;s.render.use_persistent_data=True;s.view_settings.view_transform='Raw';s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_depth='16'
w=bpy.data.worlds.new('w');s.world=w;bg=w.node_tree.nodes['Background']
def sky(top,hor,k):
    nt=w.node_tree
    for n in list(nt.nodes):
        if n.name not in('Background','World Output'): nt.nodes.remove(n)
    tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');r=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],r.inputs[0]);r.color_ramp.elements[0].color=(*hor,1);r.color_ramp.elements[1].color=(*top,1);r.color_ramp.elements[1].position=.6;nt.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=k
def sun(d,k,a=.009):
    l=bpy.data.lights.new('s','SUN');l.energy=k;l.angle=a;o=bpy.data.objects.new('L',l);s.collection.objects.link(o);o.rotation_euler=v(d).to_track_quat('-Z','Y').to_euler();return o
def pt(p,k,col=(1,1,1),r=1):
    l=bpy.data.lights.new('p','POINT');l.energy=k;l.color=col;l.shadow_soft_size=r;o=bpy.data.objects.new('L',l);s.collection.objects.link(o);o.location=v(p);return o
def wins(k):
    for m in bpy.data.materials:
        b=m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
        if not b: continue
        if m.get('win'):
            for l in list(m.node_tree.links):
                if l.to_socket==b.inputs['Emission Strength']: l.from_node.inputs[1].default_value=k
        else: b.inputs['Emission Strength'].default_value=0
if 'wet' in sys.argv[7:]:
    for m in bpy.data.materials:
        b=m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
        if b and b.inputs['Metallic'].default_value<.3: b.inputs['Roughness'].default_value=min(b.inputs['Roughness'].default_value,.2)
FIRE=(-36,29,-3)
cfg=json.load(open('/tmp/w/lights.json'))
for L in ls:
    for o in [o for o in bpy.data.objects if o.name.startswith('L')]: bpy.data.objects.remove(o)
    nh=L.endswith('0');n1=L.endswith('1');k=L.rstrip('01');wins(0);sky((0,0,0),(0,0,0),0)
    for o in bpy.data.objects:
        if o.name.endswith('_h'): o.hide_render=nh
        if o.name.endswith('_u'): o.hide_render=nh or n1
    if k=='sky': sky((.35,.5,1),(1,.93,.85),1)
    if k=='east': sun((-.93,-.22,-.30),3)
    if k=='west': sun((.88,-.17,.45),3)
    if k=='moon': sun((-.55,-.62,-.55),3,.02)
    if k=='fire':
        for p in cfg['fire']: pt(p[:3],p[3],(1,1,1),1.6)
    if k=='win': wins(9);pt(cfg['lamps'][4][:3],1500,(1,1,1),.8)
    if k[:2]=='la' and k!='lamps': p=cfg['lamps']['abcd'.index(k[2])];pt(p[:3],p[3],(1,1,1),.8)
    if k=='lamps':
        wins(9)
        for p in cfg['lamps']: pt(p[:3],p[3],(1,1,1),.8)
    s.render.filepath=f'{out}_{L}.exr';bpy.ops.render.render(write_still=True)
if 'pos' in sys.argv[7:]:
    m=bpy.data.materials.new('POS');nt=m.node_tree;nt.nodes.clear();g=nt.nodes.new('ShaderNodeNewGeometry');e=nt.nodes.new('ShaderNodeEmission');o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(g.outputs['Position'],e.inputs[0]);nt.links.new(e.outputs[0],o.inputs[0])
    va=nt.nodes.new('ShaderNodeVectorMath');va.operation='ADD';va.inputs[1].default_value=(3000,3000,3000);nt.links.new(g.outputs['Position'],va.inputs[0]);nt.links.new(va.outputs[0],e.inputs[0])
    s.view_layers[0].material_override=m;s.cycles.samples=1;s.cycles.use_denoising=False;s.cycles.pixel_filter_type='BOX';s.cycles.filter_width=.01;s.render.image_settings.color_depth='32'
    for t in('','0','1'):
        for o in bpy.data.objects:
            if o.name.endswith('_h'): o.hide_render=t=='0'
            if o.name.endswith('_u'): o.hide_render=t!=''
        s.render.filepath=f'{out}_pos{t}.exr';bpy.ops.render.render(write_still=True)
