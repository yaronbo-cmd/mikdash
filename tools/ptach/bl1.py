import bpy,json,numpy as np,sys,os
bpy.ops.wm.read_factory_settings(use_empty=True)
L=json.load(open('/tmp/w/sc/list.json'));os.chdir('/tmp/w/sc')
SKIP={'davar-','pens','animal-','yona-','sanctuary/yonim','lambs-hay','hero-','yafo7','h109/h131-pit','h109/h134-site/h134-cup','kli-18'}
def node(nt,t,**k):
    n=nt.nodes.new('ShaderNode'+t)
    for a,v in k.items(): setattr(n,a,v)
    return n
def mul(nt,a,b,f=1,op='MULTIPLY'):
    m=node(nt,'Mix',data_type='RGBA',blend_type=op);m.inputs[0].default_value=f;nt.links.new(a,m.inputs[6])
    if isinstance(b,tuple): m.inputs[7].default_value=b
    else: nt.links.new(b,m.inputs[7])
    return m.outputs[2]
tot=0
for o in L:
    p=o['path'];nm=o['name'] or ''
    if any(p.startswith(s) for s in SKIP) or (o['tr'] and o['op']<.6): continue
    A=np.fromfile(f"{o['id']}.f32",np.float32).reshape(-1,11);n=len(A)//3*3;T=A[:n].reshape(-1,3,11)
    P=np.stack([T[...,0],-T[...,2],T[...,1]],-1);N=np.stack([T[...,3],-T[...,5],T[...,4]],-1)
    fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);l=np.linalg.norm(fn,axis=1);ok=l>1e-9;fn/=np.maximum(l,1e-9)[:,None]
    bad=np.linalg.norm(N,axis=2)<.5;N=np.where(bad[...,None],fn[:,None],N)
    c=P.mean(1);far=np.hypot(c[:,0],c[:,1])>1500;ok&=~far
    city=p.startswith('bayit')
    hs=(c[:,0]<-68.8)&(c[:,0]>-190)&(abs(c[:,1])<57)&(c[:,2]>22.15)&(not city)
    ul=hs&~((abs(c[:,1])<=35.4)&(c[:,0]<-91))   # (the Ulam, apart from the Heichal behind it)
    if nm=='chazit-wall': ul|=hs&((np.abs(P[...,1]).max(1)>36)|((P[...,0].max(1)>-83)&(P[...,0].min(1)<-97)))
    for tag,sel in (('',ok&~hs),('_h',ok&hs&~ul),('_u',ok&ul)):
        k=int(sel.sum())
        if not k: continue
        tot+=k;n3=k*3;me=bpy.data.meshes.new(f"{o['id']}{tag}");me.vertices.add(n3)
        Q=P[sel]+np.array([.009,.007,.011])*(o['id']%29)
        if ('h136-site' in p or 'h135-site' in p) and o['n']<8000: Q=Q+(fn[sel]*(np.arange(k)//2%5*.012)[:,None])[:,None]
        if p.startswith('stage-') and k<60000: Q=Q+(np.arange(k)//12%9)[:,None,None]*np.array([.013,.011,.012])
        me.vertices.foreach_set('co',Q.astype(np.float32).ravel());me.loops.add(n3);me.loops.foreach_set('vertex_index',np.arange(n3,dtype=np.int32));me.polygons.add(k);me.polygons.foreach_set('loop_start',np.arange(0,n3,3,dtype=np.int32))
        uv=me.uv_layers.new(name='uv')
        if city:   # along the wall, and up it
            f=fn[sel];t=np.stack([-f[:,1],f[:,0],0*f[:,0]],-1);t/=np.maximum(np.linalg.norm(t,axis=1),1e-6)[:,None];u=(P[sel]*t[:,None]).sum(2);W=np.stack([u,P[sel][...,2]],-1)
            uv.data.foreach_set('uv',W.astype(np.float32).ravel())
        else: uv.data.foreach_set('uv',T[sel][...,6:8].ravel())
        ca=me.color_attributes.new('col','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.concatenate([T[sel][...,8:11],np.ones((k,3,1),np.float32)],-1).astype(np.float32).ravel())
        me.update(calc_edges=True);me.normals_split_custom_set_from_vertices(N[sel].reshape(-1,3))
        ob=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(ob)
        m=bpy.data.materials.get(f"m{o['id']}")
        if not m:
            m=bpy.data.materials.new(f"m{o['id']}");nt=m.node_tree;b=nt.nodes['Principled BSDF'];at=node(nt,'VertexColor',layer_name='col');out=at.outputs[0];ge=node(nt,'NewGeometry');ro=max(.15,o.get('ro') or .8);me_=o.get('met') or 0;bump=None
            if o['map']:
                im=node(nt,'TexImage');im.image=bpy.data.images.load(f"/tmp/w/sc/{o['id']}.png");out=mul(nt,out,im.outputs[0]);bump=im.outputs[0]
                if o['at'] or o['tr']: nt.links.new(im.outputs[1],b.inputs['Alpha'])
            stone=not me_ and any(w in p+nm for w in('ash','marble','pave','plaster','chazit','step','even','gate-','wall','site','court')) and not city or p in('',) and not me_
            if city:
                hr=node(nt,'ObjectInfo');nz=node(nt,'TexNoise');nz.inputs['Scale'].default_value=.045;nt.links.new(ge.outputs['Position'],nz.inputs['Vector']);r=node(nt,'ValToRGB');r.color_ramp.elements[0].position=.33;r.color_ramp.elements[1].position=.67;r.color_ramp.elements[0].color=(.50,.36,.22,1);r.color_ramp.elements[1].color=(.78,.66,.48,1);nt.links.new(nz.outputs[0],r.inputs[0]);out=mul(nt,out,r.outputs[0],.95)
                n2=node(nt,'TexNoise');n2.inputs['Scale'].default_value=.9;n2.inputs['Detail'].default_value=6;nt.links.new(ge.outputs['Position'],n2.inputs['Vector']);r2=node(nt,'ValToRGB');r2.color_ramp.elements[0].color=(.6,.55,.5,1);nt.links.new(n2.outputs[0],r2.inputs[0]);out=mul(nt,out,r2.outputs[0],.6)
                # windows
                uvn=node(nt,'UVMap',uv_map='uv');sx=node(nt,'SeparateXYZ');nt.links.new(uvn.outputs[0],sx.inputs[0])
                def M(op,a,bv=None):
                    q=node(nt,'Math',operation=op)
                    for i,v in enumerate((a,bv)):
                        if v is None: continue
                        if isinstance(v,(int,float)): q.inputs[i].default_value=v
                        else: nt.links.new(v,q.inputs[i])
                    return q.outputs[0]
                U=M('DIVIDE',sx.outputs[0],5.3);V=M('DIVIDE',sx.outputs[1],5.6);fu=M('FRACT',U);fv=M('FRACT',V);cx=node(nt,'CombineXYZ');nt.links.new(M('FLOOR',U),cx.inputs[0]);nt.links.new(M('FLOOR',V),cx.inputs[1]);wn=node(nt,'TexWhiteNoise',noise_dimensions='2D');nt.links.new(cx.outputs[0],wn.inputs['Vector'])
                gz=node(nt,'SeparateXYZ');nt.links.new(ge.outputs['True Normal'],gz.inputs[0]);side=M('LESS_THAN',M('ABSOLUTE',gz.outputs[2]),.3)
                w=M('MULTIPLY',M('MULTIPLY',M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',fu,.5)),.12),M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',fv,.55)),.19)),M('MULTIPLY',side,M('LESS_THAN',wn.outputs[0],.55)))
                mx=node(nt,'Mix',data_type='RGBA');nt.links.new(w,mx.inputs[0]);nt.links.new(out,mx.inputs[6]);mx.inputs[7].default_value=(.03,.02,.015,1);out=mx.outputs[2]
                em=M('MULTIPLY',w,M('LESS_THAN',wn.outputs[0],.17));em=M('MULTIPLY',em,1);nt.links.new(em,b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(1,.5,.16,1);b.inputs['Emission Strength'].default_value=0;m['win']=1
            elif stone:
                nz=node(nt,'TexNoise');nz.inputs['Scale'].default_value=.13;nz.inputs['Detail'].default_value=7;nt.links.new(ge.outputs['Position'],nz.inputs['Vector']);r=node(nt,'ValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=(.72,.64,.54,1);r.color_ramp.elements[1].color=(1,1,1,1);nt.links.new(nz.outputs[0],r.inputs[0]);out=mul(nt,out,r.outputs[0],.35 if 'chazit' in nm or 'marble' in p else .7)
                n2=node(nt,'TexNoise');n2.inputs['Scale'].default_value=1.7;n2.inputs['Detail'].default_value=8;nt.links.new(ge.outputs['Position'],n2.inputs['Vector']);bp=node(nt,'Bump');bp.inputs['Strength'].default_value=.28;bp.inputs['Distance'].default_value=.12;nt.links.new(n2.outputs[0],bp.inputs['Height'])
                if bump: b2=node(nt,'Bump');b2.inputs['Strength'].default_value=.6;b2.inputs['Distance'].default_value=.15;nt.links.new(bump,b2.inputs['Height']);nt.links.new(b2.outputs[0],bp.inputs['Normal'])
                nt.links.new(bp.outputs[0],b.inputs['Normal'])
                if 'pave' in p+nm: ro=.24
            if nm=='chazit-wall':   # the front's own courses (in the game a shader draws them): 1.5 amah high, every stone its own white
                sp=node(nt,'SeparateXYZ');nt.links.new(ge.outputs['Position'],sp.inputs[0]);ad=node(nt,'Math',operation='ADD');nt.links.new(sp.outputs[0],ad.inputs[0]);nt.links.new(sp.outputs[1],ad.inputs[1]);cb=node(nt,'CombineXYZ');nt.links.new(ad.outputs[0],cb.inputs[0]);az=node(nt,'Math',operation='SUBTRACT');az.inputs[1].default_value=16;nt.links.new(sp.outputs[2],az.inputs[0]);nt.links.new(az.outputs[0],cb.inputs[1])
                bt=node(nt,'TexBrick');bt.offset=.5;bt.inputs['Scale'].default_value=1;bt.inputs['Brick Width'].default_value=6.2;bt.inputs['Row Height'].default_value=3.0;bt.inputs['Mortar Size'].default_value=.075;bt.inputs['Mortar Smooth'].default_value=.3;bt.inputs['Color1'].default_value=(1,.985,.95,1);bt.inputs['Color2'].default_value=(.80,.80,.80,1);bt.inputs['Mortar'].default_value=(.42,.36,.30,1);nt.links.new(cb.outputs[0],bt.inputs['Vector']);out=mul(nt,out,bt.outputs['Color'])
                b3=node(nt,'Bump');b3.inputs['Strength'].default_value=.7;b3.inputs['Distance'].default_value=.18;b3.invert=True;nt.links.new(bt.outputs['Fac'],b3.inputs['Height']);nt.links.new(bp.outputs[0],b3.inputs['Normal']);nt.links.new(b3.outputs[0],b.inputs['Normal']);ro=.42
            nt.links.new(out,b.inputs['Base Color']);b.inputs['Metallic'].default_value=me_;b.inputs['Roughness'].default_value=ro
        me.materials.append(m)
    if 'maaracha/log9' in p or 'maaracha2/log' in p: print('FIRE',p,P.reshape(-1,3).min(0),P.reshape(-1,3).max(0))
    if 'nivreshet' in p and 'chain' not in p: print('NIV',P.reshape(-1,3).min(0),P.reshape(-1,3).max(0))
    if 'stage-nashim' in p and 'bronze' in p or p=='gold': print('GOLD',p,P.reshape(-1,3).min(0),P.reshape(-1,3).max(0))
print('tris',tot);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/s1.blend')
