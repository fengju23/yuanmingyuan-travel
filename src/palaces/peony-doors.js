// Open the Jiangnan houses at Louyue Kaiyun and Tianran Tuhua. All dimensions below are
// local to the original porch, including the smaller, rotated side house.
function openPeonyHalls(T,scene,units) {
  const source=units[8], g=source.lods[2].geometry, triangles=g.index.array;
  const ids=[38,39,40,41,-1,-2,-3,30,31,32,33,34,35,54,55,28,29], ms=new Float32Array(ids.length*16), ctr=ids.map(i=>source.ctr[i]);
  // The rear infill, central doors and their applied lattice are separate
  // triangle ranges. Preserve both column feet and all three display levels.
  const counts=[], opened=new triangles.constructor(triangles.length);
  let n=0;
  for(let i=0;i<triangles.length;i+=3){
    const t=i/3;
    if(!((t>=124&&t<136)||(t>=1130&&t<1302)||(t>=15130&&t<15546))){
      opened[n++]=triangles[i];opened[n++]=triangles[i+1];opened[n++]=triangles[i+2];
    }
    if(source.counts.includes(i+3))counts.push(n);
  }
  const index=new T.BufferAttribute(opened.subarray(0,n),1);
  const lods=source.lods.map((old,level)=>{
    const shell=new T.BufferGeometry();
    shell.attributes=g.attributes;shell.setIndex(index);shell.setDrawRange(0,counts[level]);
    shell.boundingSphere=g.boundingSphere;
    const model=new T.InstancedMesh(shell,old.material,ids.length);
    model.instanceMatrix.setUsage(T.DynamicDrawUsage);
    model.name='镂月开云、天然图画、碧桐书院、坦坦荡荡与杏花春馆 · 江南小筑';
    model.frustumCulled=false;model.visible=false;model.castShadow=level>0;model.receiveShadow=true;
    scene.add(model);return model;
  });
  source.ctr=source.ctr.slice();
  ids.forEach((id,i)=>{
    if(id<0){
      const {x,y,z,k,depth}=id===-1?flowerStudy:id===-2?tongCourt.gate:tongCourt.hall;
      const m=new T.Matrix4().makeScale(k,k,depth||k);
      m.setPosition(id===-1?x:x+tongCourt.X,y,id===-1?z:z+tongCourt.Z);
      m.toArray(ms,i*16);ctr[i]=g.boundingSphere.clone().applyMatrix4(m);
      return;
    }
    ms.set(source.ms.subarray(id*16,16*(id+1)),i*16);
    // Retain the numbering of the other houses on the original mesh.
    source.ctr[id]=new T.Sphere(new T.Vector3(0,-10000,0),0);
  });
  louyueShell(T,scene,units,g,index,counts,ms,ctr[0],source);
  ctr[0]=new T.Sphere(new T.Vector3(0,-10000,0),0);
  const split=ids.indexOf(28);
  xingCottages(T,scene,units,g,index,counts,ms.slice(split*16),ctr.slice(split),source);
  units.push({lods,ctr:ctr.slice(0,split),ms:ms.slice(0,split*16),num:split,counts,tree:false});

  const {PI,sin,cos}=Math;
  const red=0x8b3023,wood=0x5a281d,ink=0x30221d,pearl=0xefdbac;
  const jade=0x377368,gold=0xe5b15a,brass=0xa87636,celadon=0x89b49f,blue=0x1b4648;
  const vec=(x,y,z)=>new T.Vector3(x,y,z),Y=vec(0,1,0),Z=vec(0,0,1);
  const turn=(axis,angle)=>new T.Quaternion().setFromAxisAngle(axis,angle);
  const block=new T.BoxGeometry(), rod=new T.CylinderGeometry(1,1,1,8);
  const bud=new T.SphereGeometry(1,8,6), ring=new T.TorusGeometry(1,.078,6,18);
  const silk=new T.LatheGeometry([[.08,-.209],[.155,-.157],[.194,-.065],
    [.194,.065],[.155,.157],[.08,.209]].map(([r,h])=>new T.Vector2(r,h)),12);
  const wooden=new T.MeshPhongMaterial({vertexColors:true,specular:0x2d221c,shininess:21});
  const lit=new T.MeshPhongMaterial({vertexColors:true,emissive:0xff6a2c});
  const col=new T.Color(), point=vec(), normal=vec(), identity=new T.Quaternion();
  // Bake the thin slats, fittings and silk into a few shared meshes.
  function craft(){
    const pos=[],norm=[],rgb=[],idx=[];
    function add(shape,tint,center,size,q=identity){
      const {position:a,normal:b}=shape.attributes, first=pos.length/3;
      col.set(tint);
      for(let i=0;i<a.count;i++){
        point.fromBufferAttribute(a,i).multiply(size).applyQuaternion(q).add(center);
        normal.fromBufferAttribute(b,i).divide(size).normalize().applyQuaternion(q);
        pos.push(point.x,point.y,point.z);norm.push(normal.x,normal.y,normal.z);
        rgb.push(col.r,col.g,col.b);
      }
      if(shape.index)for(const i of shape.index.array)idx.push(first+i);
      else for(let i=0;i<a.count;i++)idx.push(first+i);
    }
    const box=(c,x,y,z,w,h,d,q)=>add(block,c,vec(x,y,z),vec(w,h,d),q);
    function line(c,a,b,r){
      const v=b.clone().sub(a);
      add(rod,c,a.clone().lerp(b,.5),vec(r,v.length(),r),new T.Quaternion().setFromUnitVectors(Y,v.normalize()));
    }
    function mesh(name,material=wooden){
      const m=new T.BufferGeometry();
      for(const [key,values] of [['position',pos],['normal',norm],['color',rgb]])
        m.setAttribute(key,new T.Float32BufferAttribute(values,3));
      m.setIndex(idx);m.computeBoundingSphere();
      const item=new T.Mesh(m,material);item.name=name;
      item.castShadow=material===wooden;item.receiveShadow=true;return item;
    }
    return {add,box,line,mesh};
  }
  // A pair of folded lattice doors fronts each building. The rear of the
  // principal hall has a matching opening, framing a second vista.
  const door=craft(), porches=craft(), glow=craft(), steps=craft(), moon=craft();
  function blossom(batch,x,y,z,r,c){
    for(let j=0;j<5;j++){
      const a=2*PI*j/5;
      batch.add(bud,c,vec(x+cos(a)*r*.62,y+sin(a)*r*.62,z),vec(.49*r,.35*r,.22*r),turn(Z,a));
    }
    batch.add(bud,gold,vec(x,y,z),vec(.28*r,.28*r,.29*r));
  }
  door.box(wood,0,.477,2.275,3.83,.069,.256);
  door.box(brass,0,.514,2.275,3.59,.01,.062);
  door.box(ink,0,3.399,2.275,3.85,.436,.22);
  door.box(blue,0,3.397,2.275,3.77,.33,.233);
  for(const h of [3.194,3.59])door.box(gold,0,h,2.275,3.8,.022,.249);
  for(let i=-5;i<=5;i++){
    const x=.308*i;
    door.box(jade,x,3.397,2.275,.214,.214,.238,turn(Z,PI/4));
    door.box(gold,x,3.397,2.275,.148,.148,.242,turn(Z,PI/4));
    door.box(blue,x,3.397,2.275,.112,.112,.248,turn(Z,PI/4));
  }
  for(const s of [-1,1]){
    door.box(wood,s*1.663,1.825,2.275,.37,2.71,.158);
    door.box(red,s*1.491,1.825,2.275,.132,2.71,.229);
    door.box(brass,s*1.48,1.825,2.275,.025,2.71,.248);
    const rot=turn(Y,-s*1.51);
    const at=(x,y,z)=>vec(x,y,z).applyQuaternion(rot).add(vec(s*1.54,0,2.8));
    const leaf=(c,x,y,z,w,h,d,a=0)=>{
      const q=a?rot.clone().multiply(turn(Z,a)):rot;
      door.add(block,c,at(x,y,z),vec(w,h,d),q);
    };
    leaf(wood,0,1.838,0,.96,2.632,.069);
    leaf(red,0,1.013,0,.794,.728,.083);
    leaf(pearl,0,2.233,0,.819,1.398,.084);
    for(const j of [-1,1]){
      leaf(red,j*.44,1.838,0,.08,2.656,.128);
      leaf(gold,j*.413,1.848,0,.014,2.532,.133);
    }
    for(const h of [.577,1.428,1.527,2.939,3.086]){
      leaf(red,0,h,0,.951,.072,.129);
      leaf(brass,0,h+.02,0,.89,.011,.136);
    }
    for(let j=-1;j<=1;j++)leaf(wood,.225*j,2.23,0,.022,1.36,.109);
    for(let j=-2;j<=2;j++)leaf(wood,0,2.23+.255*j,0,.845,.024,.114);
    for(const h of [1.852,2.23,2.608]){
      leaf(jade,0,h,0,.23,.23,.119,PI/4);
      leaf(gold,0,h,0,.176,.176,.123,PI/4);
      leaf(red,0,h,0,.14,.14,.126,PI/4);
    }
    leaf(brass,0,.995,0,.377,.377,.089,PI/4);
    leaf(wood,0,.995,0,.332,.332,.099,PI/4);
    for(const side of [-1,1]){
      door.add(ring,gold,at(s*.29,1.368,side*.103),vec(.069,.082,.128),rot);
      door.add(bud,gold,at(s*.29,1.451,side*.077),vec(.038,.038,.043));
    }
    // Pale apricot lanterns hung under the outer eave with brass ribs,
    // double silk fringe and a stylised peony at the bracket.
    const x=s*1.626,z=3.783,h=2.929;
    porches.box(ink,x,3.629,3.564,.095,.101,.61);
    porches.box(jade,x,3.586,3.766,.205,.092,.181);
    porches.add(rod,brass,vec(x,3.39,z),vec(.013,.377,.013));
    glow.add(silk,0xffc06c,vec(x,h,z),vec(1,1,1));
    for(const j of [-1,1]){
      porches.add(rod,wood,vec(x,h+j*.224,z),vec(.117,.036,.117));
      porches.add(rod,gold,vec(x,h+j*.247,z),vec(.085,.018,.085));
    }
    for(let k=0;k<6;k++){
      const a=PI*k/3;
      const pos=(r,b)=>vec(x+r*cos(a),h+b,z+r*sin(a));
      const path=[pos(.089,-.208),pos(.183,-.106),pos(.197,0),pos(.183,.106),pos(.089,.208)];
      for(let j=0;j<4;j++)porches.line(brass,path[j],path[j+1],.007);
    }
    porches.add(bud,celadon,vec(x,h-.292,z),vec(.045,.063,.045));
    for(let j=-2;j<=2;j++)porches.line(j===0?gold:red,vec(x,h-.331,z),vec(x+.021*j,h-.538+.014*Math.abs(j),z),.009);
    blossom(porches,x,3.59,3.863,.105,0xedc9a8);
  }
  porches.box(ink,0,3.522,3.481,2.441,.7,.158);
  porches.box(wood,0,3.522,3.558,2.387,.647,.053);
  const opening=door.mesh('花格门 · 描金门环'), eaves=porches.mesh('檐下 · 双灯');
  const lamps=glow.mesh('杏色灯纱',lit);
  for(let i=0;i<3;i++){
    const y=.44*(3-i)/3,z=-3.91-.34*i;
    steps.box(0xbcb7a6,0,y/2,z,3.84,y,.344);
    steps.box(0xded6c1,0,y-.022,z-.116,3.84,.046,.14);
  }
  for(const s of [-1,1]){
    steps.box(0xc7bfab,s*2.06,.222,-4.243,.32,.196,1.076,turn(vec(1,0,0),-.383));
  }

  // The smaller western house looks onto the lake. A genuine circular
  // aperture keeps the tree silhouettes and water visible from the desk.
  const outline=new T.Shape();
  outline.moveTo(-1.924,.445);outline.lineTo(1.924,.445);outline.lineTo(1.924,3.66);
  outline.lineTo(-1.924,3.66);outline.closePath();
  const circle=new T.Path();
  circle.absarc(0,2.105,1.353,0,2*PI,true);
  outline.holes.push(circle);
  const wall=new T.ExtrudeGeometry(outline,{depth:.164,bevelEnabled:false,curveSegments:32});
  moon.add(wall,0xe6dbc8,vec(0,0,-2.357),vec(1,1,1));
  const rim=new T.TorusGeometry(1.349,.063,8,64);
  moon.add(rim,wood,vec(0,2.105,-2.275),vec(1,1,2.19));
  const trim=new T.TorusGeometry(1.392,.013,6,64);
  for(const s of [-1,1]){
    const z=-2.275+s*.092;
    moon.add(trim,gold,vec(0,2.105,z),vec(1,1,1));
    for(const j of [-1,1]){
      moon.box(wood,j*1.722,2.05,z,.065,3.15,.045);
      moon.box(brass,j*1.644,2.05,z,.014,3.1,.05);
      for(const y of [1.034,3.124]){
        moon.box(jade,j*1.348,y,z,.352,.352,.049,turn(Z,PI/4));
        blossom(moon,j*1.348,y,z+.035*s,.16,0xcf8b71);
      }
    }
  }
  moon.box(wood,0,.632,-2.275,3.872,.197,.27);
  moon.box(brass,0,.727,-2.275,3.865,.019,.291);
  moon.box(ink,0,.81,-2.275,3.864,.121,.374);
  moon.box(wood,0,3.581,-2.275,3.879,.143,.273);

  function plaque(title){
    const c=document.createElement('canvas');c.width=1024;c.height=282;
    const ctx=c.getContext('2d'),bg=ctx.createLinearGradient(0,0,0,c.height);
    bg.addColorStop(0,'#173633');bg.addColorStop(.54,'#11484a');bg.addColorStop(1,'#0d2c2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,1024,282);
    ctx.strokeStyle='#edbe6e';
    for(const [pad,line] of [[6,9],[20,3],[29,2]]){
      ctx.lineWidth=line;ctx.strokeRect(pad,pad,1024-2*pad,282-2*pad);
    }
    for(const sx of [-1,1])for(const sy of [-1,1]){
      ctx.save();ctx.translate(sx<0?1024:0,sy<0?282:0);ctx.scale(sx,sy);
      ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(32,100);ctx.lineTo(48,100);
      ctx.lineTo(48,55);ctx.lineTo(93,55);ctx.lineTo(93,77);ctx.lineTo(72,77);
      ctx.lineTo(72,34);ctx.lineTo(157,34);ctx.stroke();ctx.restore();
    }
    ctx.font='bold 182px brush, KaiTi, STKaiti, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const gilding=ctx.createLinearGradient(0,43,0,218);
    gilding.addColorStop(0,'#ffec9c');gilding.addColorStop(.6,'#ffd578');gilding.addColorStop(1,'#d79642');
    ctx.fillStyle=gilding;
    const glyphs=Array.from(title).reverse();
    glyphs.forEach((glyph,i)=>ctx.fillText(glyph,512+(i-(glyphs.length-1)/2)*(glyphs.length===4?200:229),148));
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const sign=new T.Mesh(new T.PlaneGeometry(2.338,.636),new T.MeshBasicMaterial({map:tex}));
    sign.position.set(0,3.522,3.587);return sign;
  }
  const halls=['镂月开云','听香斋','听松轩','映竹斋','花月轩','桐荫门','听桐轩','听水轩','临渊斋','松风轩','花影轩','听桐斋','涵芳斋','临溪斋','映霞轩','杏花春馆','分水斋'].map((name,i)=>{
    const entry=new T.Group();entry.name=name+' · 门廊';
    entry.applyMatrix4(new T.Matrix4().fromArray(ms,i*16));
    const sign=plaque(name);
    entry.add(opening.clone(),eaves.clone(),lamps.clone(),sign);
    if(i===0||ids[i]===-2||ids[i]===28){
      const rear=opening.clone();rear.rotation.y=PI;
      entry.add(rear,steps.mesh('北阶'));
    }else entry.add(moon.mesh(name+' · 借景月窗'));
    scene.add(entry);
    return {entry,sign};
  });
  for(const shape of [block,rod,bud,ring,silk,wall,rim,trim])shape.dispose();
  return (camera,night,time=0)=>{
    lit.emissiveIntensity=.146+night*(.91+.043*sin(time*3.48));
    for(const {entry,sign} of halls){
      entry.visible=camera.position.distanceToSquared(entry.position)<120*120;
      sign.material.color.setScalar(1-night*.26);
    }
  };
}
