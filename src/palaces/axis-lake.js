// Split the original north wall at the axis. In unit 23 the first seven
// independent cuboids are plaster, plinth, mouldings and the tiled coping.
// The final paving slab also crosses x=0; it must stay intact.
function openLakeGate(T,scene,units) {
  const unit=units[23], original=unit.lods[2].geometry;
  const wallVertices=7*8, wallIndices=7*36;
  const offset=original.attributes.position.count;
  const gap=2.55/unit.ms[0];
  const attributes={};
  for(const [name,attr] of Object.entries(original.attributes)) {
    const length=wallVertices*attr.itemSize, data=attr.array;
    const next=new data.constructor(data.length+length);
    next.set(data);
    next.set(data.subarray(0,length),data.length);
    attributes[name]=new T.BufferAttribute(next,attr.itemSize,attr.normalized);
  }
  const pos=attributes.position;
  for(let i=0;i<wallVertices;i++) {
    if(pos.getX(i)>0) pos.setX(i,-gap);
    else pos.setX(i+offset,gap);
  }
  const old=original.index.array;
  const faces=new old.constructor(old.length+wallIndices);
  faces.set(old);
  for(let i=0;i<wallIndices;i++) faces[old.length+i]=old[i]+offset;
  const index=new T.BufferAttribute(faces,1);
  unit.counts=unit.counts.map(n=>n+wallIndices);
  unit.lods.forEach(({geometry},level)=>{
    geometry.attributes=attributes;
    geometry.setIndex(index);
    geometry.setDrawRange(0,unit.counts[level]);
  });

  const gate=new T.Group();
  gate.name='涵光 · 后湖漏景门';
  gate.position.set(unit.ms[12],.05,unit.ms[14]-32*unit.ms[10]);
  scene.add(gate);
  buildGardenRoofs(T,gate,[{x:0,y:4.33,z:0,w:6.95,d:3.65,kind:'gate'}]);

  // Bake the carved posts, woodwork and flower pendants into one mesh.
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const box=new T.BoxGeometry(), column=new T.CylinderGeometry(1,1,1,12);
  const joint=new T.SphereGeometry(1,8,5), flower=new T.SphereGeometry(1,6,4);
  const positions=[], normals=[], colors=[], indices=[];
  const frame=new T.Matrix4(), point=V(0,0,0), normal=V(0,0,0), color=new T.Color();
  const rot=new T.Quaternion(), axis=V(0,0,1);
  const dark=0x432620,red=0x892e25,black=0x132f36,blue=0x194654;
  const jade=0x498379,gold=0xd8a253,white=0xe3dbc8,stone=0xb2ac9f;
  function solid(shape,col,x,y,z,a,b,c,angle=0) {
    const start=positions.length/3;
    const scale=V(a,b,c);
    frame.compose(V(x,y,z),rot.setFromAxisAngle(axis,angle),scale);
    color.set(col);
    const attrs=shape.attributes;
    for(let i=0;i<attrs.position.count;i++) {
      point.fromBufferAttribute(attrs.position,i).applyMatrix4(frame);
      normal.fromBufferAttribute(attrs.normal,i).divide(scale).normalize().applyQuaternion(rot);
      positions.push(point.x,point.y,point.z);
      normals.push(normal.x,normal.y,normal.z);
      colors.push(color.r,color.g,color.b);
    }
    for(const n of shape.index.array) indices.push(start+n);
  }
  const beam=(...args)=>solid(box,...args);
  const post=(c,x,y,z,r,h)=>solid(column,c,x,y,z,r,h,r);
  const bead=(c,x,y,z,r)=>solid(joint,c,x,y,z,r,r,r);
  const blossom=(x,y,z)=>{
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      solid(flower,jade,x+.072*Math.cos(a),y+.072*Math.sin(a),z,.095,.036,.036,a);
    }
    bead(gold,x,y,z,.052);
  };

  // A low stone threshold and recessed brass strip keep the central path open.
  beam(stone,0,.026,0,5.12,.052,1.32);
  beam(dark,0,.057,0,4.37,.036,.181);
  beam(gold,0,.077,0,4.28,.005,.024);
  for(const s of [-1,1]) {
    // White end piers conceal the cut edges of the historic wall and cap tiles.
    beam(white,2.386*s,1.951,0,.421,3.932,1.01);
    beam(0x69726f,2.394*s,.237,0,.445,.523,1.076);
    beam(stone,2.394*s,.548,0,.465,.118,1.105);
    beam(blue,2.395*s,3.407,0,.51,.18,1.204);
    beam(red,2.395*s,3.58,0,.52,.174,1.255);
    beam(black,2.395*s,4.178,0,.52,.301,1.345);
    for(const q of [-1,1]) {
      const x=s*2.16,z=q*.689;
      beam(0x807f78,x,.118,z,.537,.216,.534);
      post(stone,x,.269,z,.265,.122);
      post(0xc9c4ae,x,.371,z,.219,.084);
      post(red,x,2.128,z,.164,3.483);
      for(const h of [.435,.534,3.531,3.687]) post(h>.6?gold:dark,x,h,z,.177,.049);
      post(gold,x,.609,z,.167,.017);
      // Slender lattice against the return wall.
      beam(dark,s*2.17,2.011,q*.28,.09,2.703,.106);
      for(let k=0;k<6;k++) {
        beam(red,s*2.161,.923+k*.414,q*.294,.106,.042,.546);
        beam(gold,s*2.158,1.132+k*.414,q*.294,.036,.032,.557);
      }
      // Painted step brackets and hanging carved lotus tips.
      for(let k=0;k<4;k++) {
        beam(k%2?jade:blue,x,3.794+k*.129,z,.47+k*.241,.104,.42+k*.158);
        beam(gold,x,3.75+k*.129,z,.49+k*.239,.015,.427+k*.158);
      }
      const r=2.062*s,f=1.158*q;
      beam(dark,r,3.678,f,.158,.578,.149);
      for(const h of [3.36,3.632,3.72]) post(gold,r,h,f,.104,.043);
      post(jade,r,3.292,f,.105,.089);
      for(let j=-2;j<=2;j++) {
        solid(flower,j%2?gold:jade,r+j*.051,3.216+.022*Math.abs(j),f,.046,.079,.079,j*.244);
      }
      bead(gold,r,3.132,f,.041);
    }
  }
  beam(blue,0,4.189,0,5.29,.286,1.86);
  beam(dark,0,3.901,0,4.4,.367,1.014);
  for(const q of [-1,1]) {
    beam(red,0,4.009,q*1.044,5.1,.149,.296);
    beam(gold,0,4.12,q*1.139,5.092,.038,.121);
    beam(blue,0,3.812,q*.737,4.32,.377,.279);
    for(const h of [3.61,3.977]) {
      beam(red,0,h,q*.755,4.313,.072,.306);
      beam(gold,0,h,q*.819,4.316,.016,.193);
    }
    for(let i=-5;i<=5;i++) {
      const x=i*.341;
      beam(gold,x,3.788,q*.892,.191,.191,.021,Math.PI/4);
      beam(black,x,3.788,q*.905,.155,.155,.021,Math.PI/4);
      if(Math.abs(i)%2) blossom(x,3.788,q*.921);
      else bead(gold,x,3.788,q*.923,.044);
    }
    beam(dark,0,3.875,q*1.261,1.736,.828,.139);
    for(const s of [-1,1]){
      beam(gold,s*.828,3.875,q*1.331,.033,.753,.027);
      beam(gold,0,3.875+s*.38,q*1.331,1.688,.033,.027);
    }
  }

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  const frameMesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,specular:0x282418,shininess:19}));
  frameMesh.castShadow=frameMesh.receiveShadow=true;
  gate.add(frameMesh);
  for(const g of [box,column,joint,flower]) g.dispose();

  const board=document.createElement('canvas');
  board.width=720;board.height=316;
  const ctx=board.getContext('2d');
  ctx.fillStyle='#123a3d';
  ctx.fillRect(0,0,720,316);
  ctx.lineWidth=5;ctx.strokeStyle='#c89953';
  ctx.strokeRect(11,11,698,294);
  ctx.lineWidth=2;ctx.strokeRect(24,24,672,268);
  ctx.font='bold 229px brush, KaiTi, STKaiti, serif';
  ctx.fillStyle='#ffe196';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('光',217,169);ctx.fillText('涵',503,169);
  const map=new T.CanvasTexture(board);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const material=new T.MeshBasicMaterial({map});
  const surface=new T.PlaneGeometry(1.602,.699);
  for(const s of [-1,1]) {
    const sign=new T.Mesh(surface,material);
    sign.rotation.y=s===1?0:Math.PI;
    sign.position.set(0,3.875,s*1.337);
    gate.add(sign);
  }
  return (camera,night)=>{
    gate.visible=camera.position.distanceToSquared(gate.position)<245*245;
    material.color.setScalar(1-.27*night);
  };
}
