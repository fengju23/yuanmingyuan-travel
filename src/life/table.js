function lifeScene11(T){
  const {sin,cos,PI,min,max,abs}=Math,V=(...a)=>new T.Vector3(...a);
  const root=new T.Group();root.name='花下团圆';an.add(root);
  function mount(o,x,z,dy=0){root.add(o);o.position.set(x,mt.ground(x,z)+dy,z);return o}
  const stall=mount(makeBlooms11(T),95,-97.8,.012),arbor=mount(makeArbor11(T),114,-97.23,.024);
  const family=[makePerson7(T,0),makeActor11(T,1),makeActor11(T,2)];
  const paper=makeKite7(T,0);root.add(paper.root);paper.root.scale.setScalar(.389);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x17131b});
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.22,emissive:0x382619,side:T.DoubleSide});
  function pack(parent,material=mat){
    const pp=[],nn=[],cc=[],ii=[],dummy=new T.Object3D(),m=new T.Matrix3(),q=V(),n=V();
    const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,9);
    function add(geo,col,x,y,z,a,b,c,rx=0,ry=0,rz=0){
      const N=pp.length/3,colour=new T.Color(col);
      const g=geo.attributes,p=g.position;
      dummy.position.set(x,y,z);dummy.scale.set(a,b,c);dummy.rotation.set(rx,ry,rz,'YXZ');
      dummy.updateMatrix();m.getNormalMatrix(dummy.matrix);
      for(let j=0;j<p.count;j++){
        q.fromBufferAttribute(p,j).applyMatrix4(dummy.matrix);n.fromBufferAttribute(g.normal,j).applyNormalMatrix(m);
        pp.push(q.x,q.y,q.z);nn.push(n.x,n.y,n.z);
        const light=.85+.15*n.y;cc.push(colour.r*light,colour.g*light,colour.b*light)
      }
      if(geo.index)for(const j of geo.index.array)ii.push(N+j);else for(let j=0;j<p.count;j++)ii.push(N+j)
    }
    function finish(){
      const geo=new T.BufferGeometry();
      for(const [key,arr] of [['position',pp],['normal',nn],['color',cc]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,3));
      geo.setIndex(ii);const mesh=new T.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh
    }
    return {box:(...v)=>add(box,...v),oval:(...v)=>add(ball,...v),spin:(c,x,y,z,pts)=>add(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),24),c,x,y,z,1,1,1),finish}
  }
  const art=new T.Group(),tray=new T.Group(),chime=new T.Group();root.add(art);art.add(tray,chime);
  const gold=0xf2bf68,wood=0x893b28,deep=0x4b2628,jade=0x206c68;
  const table=pack(art);
  for(let s of [-1,1]){
    for(let k of [-1,1]){
      table.box(wood,s*.808,.348,.203*k,.073,.7,.073);
      table.box(gold,s*.808,.108,.203*k,.081,.032,.081);
      table.box(deep,s*.808,.065,.203*k,.11,.065,.101)
    }
    table.box(wood,0,.64,s*.204,1.62,.114,.056);
    table.box(gold,0,.637,s*.237,1.6,.021,.013)
  }
  table.box(wood,0,.741,0,1.92,.089,.617);table.box(gold,0,.731,0,1.937,.016,.625);
  table.box(jade,0,.79,0,1.827,.012,.523);table.finish();
  const seeds=pack(tray),flowers=[],bells=[],strands=[],ping=[-10,-10,-10];
  const dyes=[[0xbb1943,0xff4465,0xff9d9a],[0xd2ded4,0xfff8dd,0xffffff],[0x51298d,0x8c52dc,0xe7baff]];
  for(let j=0;j<3;j++){
    const x=(j-1)*.61;
    seeds.spin([0x9c3c3d,0x197b76,0x3e4786][j],x,.797,0,[[0,0],[.09,0],[.09,.023],[.145,.124],[.122,.192],[.071,.224],[.08,.25],[.063,.25],[.04,.207]]);
    for(const [y,a] of [[.013,.099],[.122,.15],[.238,.084]])seeds.spin(gold,x,.797+y,0,[[a-.006,0],[a,0],[a,.012],[a-.006,.012]]);
    const bouquet=new T.Group();bouquet.position.set(x,1.041,0);tray.add(bouquet);
    const p=pack(bouquet);flowers.push(bouquet);
    for(let n=0;n<3;n++){
      const v=n===0?0:n===1?-1:1,y=n===0?.323:.19,h=v*.143,w=n===0?0:.063;
      p.box(0x50803c,h*.5,y*.5,w*.5,.011,y+.058,.011,.21,0,-.58*v);
      for(let a of [-1,1])p.oval(0x37945a,h*.55+.071*a,y*.35,w,.111,.017,.04,.23,a*.8,a*.54);
      for(let m=0;m<3;m++)for(let t=0;t<8-m;t++){
        let a=t*2*PI/(8-m)+m*.5,l=.067-.021*m;
        p.oval(dyes[j][m],h+l*sin(a),y+.013*m-.37*l*cos(a),w+l*cos(a)+m*.014,.047-m*.005,.024,.065-m*.012,-.04-m*.28,a,.19)
      }
      p.oval(0xffca46,h,y+.049,w+.048,.041,.026,.034)
    }
    p.finish()
  }
  seeds.finish();
  const stand=pack(chime);
  for(let s of [-1,1]){
    stand.box(deep,s*.844,1.26,0,.049,.96,.067);stand.box(wood,s*.844,.81,0,.124,.043,.27);
    stand.oval(gold,s*.844,1.758,0,.055,.066,.055)
  }
  stand.box(wood,0,1.697,0,1.926,.071,.08);stand.box(gold,0,1.709,.044,1.924,.012,.009);stand.finish();
  for(let i=0;i<3;i++){
    const b=new T.Group();chime.add(b);bells.push(b);b.position.set((i-1)*.552,1.662,0);
    const p=pack(b,metal.clone()),tone=[0xcb703e,0xffc860,0x4ba29b][i],s=1.04-i*.092;
    p.box(0xad2622,0,-.126,0,.016,.252,.016);
    p.oval(0xf7cf75,0,-.139,0,.052,.064,.052);
    p.spin(tone,0,-.18,0,[[0,0],[.104*s,-.025],[.135*s,-.074],[.151*s,-.23],[.203*s,-.307],[.204*s,-.346],[.173*s,-.346],[.152*s,-.3],[.108*s,-.14]]);
    for(let [h,w]of [[.258,.142],[.421,.161],[.492,.208]])p.spin(gold,0,-h,0,[[w*s,0],[w*s,-.018]]);
    for(let k=0;k<12;k++)p.oval(gold,s*.148*sin(k*PI/6),-.338,s*.148*cos(k*PI/6),.024,.038,.024);
    p.box(deep,0,-.496,0,.016,.29,.016);p.oval(gold,0,-.534,0,.05,.05,.05);
    p.box([0xc93e34,0xff9429,0x19877c][i],0,-.646,0,.081,.169,.009,.07,0,.05);strands.push(p.finish())
  }
  // A mooring post with coils of rope, tie-beams and oars at the water's edge.
  const station=new T.Group();mount(station,124,-98.1);const p=pack(station);
  for(const s of [-1,1]){
    p.box(wood,s*1.72,.65,-.29,.179,1.45,.179);
    p.box(gold,s*1.72,1.37,-.29,.206,.052,.206);p.oval(0x975929,s*1.72,1.486,-.29,.117,.137,.117);
    for(let k=0;k<5;k++)p.spin(0xd9aa6c,s*1.72,.46+k*.052,-.29,[[.108,0],[.161,.018],[.161,.038],[.108,.054]]);
    for(let k=0;k<2;k++)p.box(0x683928,s*2.52,.61+k*.45,-.29,1.59,.092,.082)
  }
  for(const n of [0,1]){
    p.box(wood,-2.31+n*.36,1.045,-.12,.064,2.36,.048,-.2,0,.29);
    p.oval(0xd28236,-2.60+n*.36,2.06,-.31,.145,.385,.044,-.2,0,.29);
  }
  p.finish();
  const tile=document.createElement('canvas');tile.width=tile.height=96;
  let ctx=tile.getContext('2d'),u=ctx.createRadialGradient(48,48,1,48,48,48);
  u.addColorStop(0,'#1d141cbb');u.addColorStop(1,'#21172b00');ctx.fillStyle=u;ctx.fillRect(0,0,96,96);
  const contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(tile),transparent:true,depthWrite:false});
  for(const a of family){
    root.add(a.root);
    const foot=new T.Mesh(new T.PlaneGeometry(1.16,.68),contact);foot.rotation.x=-PI/2;foot.position.y=.026;
    a.root.add(foot)
  }
  const soft=new T.PointLight(0xffdbac,0,6.5,1.65);root.add(soft);
  chime.scale.y=.737;chime.position.y=.206;
  const flying=[];
  function update(t,type,who,gesture,marks,night,bonus){
    if(bonus&&!flying.length){
      for(let j=0;j<3;j++){
        const kite=makeKite7(T,j);
        const pts=new T.BufferGeometry().setFromPoints(Array.from({length:13},()=>V()));
        const line=new T.Line(pts,new T.LineBasicMaterial({color:0xffe3b0,transparent:true,opacity:.69}));line.frustumCulled=false;
        flying.push({kite,line});root.add(kite.root,line);
      }
    }
    flying.forEach(({kite,line},i)=>{
      const m=kite.root;m.visible=line.visible=bonus;
      if(!bonus)return;
      const a=t*.69+i*2.094;
      m.position.set(114+(i-1)*2.19+.092*cos(a),2.972+(i===1?.26:0)+.076*sin(a),-105-.41*cos(a));
      m.rotation.set(-.19,.19*cos(a),.11*sin(a*2.2));m.scale.setScalar(.809);
      const attr=line.geometry.attributes.position,p=m.position;
      for(let j=0;j<13;j++){
        const w=j/12;attr.setXYZ(j,114+(i-1)*1.47+(p.x-114-(i-1)*1.47)*w,.89+(p.y-.89)*w-.77*w*(1-w),-96.75+(p.z+96.75)*w)
      }
      attr.needsUpdate=true;kite.update(t,.63)
    });
    paper.root.visible=gesture===3&&who===0;
    if(paper.root.visible){family[0].offer.getWorldPosition(paper.root.position);paper.root.rotation.set(-.12,0,sin(t*1.9)*.05);paper.update(t,.26)}
    art.visible=type==='flower'||type==='bell';tray.visible=type==='flower';chime.visible=type==='bell';
    if(art.visible){
      const actor=family[who].root.position;art.position.set(actor.x,actor.y,actor.z+.92);
      for(let i=0;i<3;i++){
        let d=max(0,t-ping[i]),a=exp11(d);
        bells[i].rotation.z=sin(15*d)*.42*a;
        strands[i].material.emissive.setRGB(.042+.96*a,.018+.49*a,.008+.075*a);
        flowers[i].scale.setScalar(1+.09*a);flowers[i].rotation.y=.12*sin(1.4*t+i);
        flowers[i].position.y=1.043+(marks.includes(i)?.154:0)
      }
    }
    soft.position.copy(family[max(0,who)].root.position).add(V(-.51,2.19,1.64));
    soft.intensity=who>=0?2.36+night*8.13:night*3;
  }
  const exp11=d=>Math.exp(-d*3.4);
  return {root,family,update,ping}
}
