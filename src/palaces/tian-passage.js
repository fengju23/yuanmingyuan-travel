// Open one bay in each selected gallery. The original numbering and all
// three visibility levels remain valid for the other galleries in the park.
function openGardenPassages(T,scene,units){
  open([10],2,'杏花春馆 · 南廊通正屋');
  open([13],1,'坦坦荡荡 · 石桥穿廊');
  open([30],1,'天然图画 · 南廊过道');
  open([33,37],0,'碧桐书院 · 南院穿廊');
  open([34,38],2,'碧桐书院 · 北院穿廊');
  function open(ids,bay,name){
    const unit=units[13],src=unit.lods[2].geometry;
    const rails=1248+bay*48,lattice=11728+bay*144;
    const a=src.index.array,b=new a.constructor(a.length),counts=[];
    let used=0;
    for(let i=0;i<a.length;i+=3){
      const face=i/3;
      // Each pair of low rails contains 48 faces and 144 fine lattice faces.
      if(!(face>=rails&&face<rails+48||face>=lattice&&face<lattice+144)){
        b[used++]=a[i];b[used++]=a[i+1];b[used++]=a[i+2];
      }
      if(unit.counts.includes(i+3))counts.push(used);
    }
    const index=new T.BufferAttribute(b.subarray(0,used),1);
    const lods=unit.lods.map((old,i)=>{
      const g=new T.BufferGeometry();
      g.attributes=src.attributes;g.setIndex(index);g.setDrawRange(0,counts[i]);
      g.boundingSphere=src.boundingSphere;
      const model=new T.InstancedMesh(g,old.material,ids.length);
      model.instanceMatrix.setUsage(T.DynamicDrawUsage);
      model.frustumCulled=false;model.visible=false;
      model.castShadow=i>0;model.receiveShadow=true;
      model.name=name;scene.add(model);
      return model;
    });
    const ms=new Float32Array(16*ids.length);
    ids.forEach((id,j)=>ms.set(unit.ms.subarray(16*id,16*(id+1)),16*j));
    units.push({lods,counts,ctr:ids.map(id=>unit.ctr[id]),ms,num:ids.length,tree:false});
    for(const id of ids)unit.ctr[id]=new T.Sphere(new T.Vector3(0,-10000,0),0);
  }
}

// The new walkway meets the angled wings at their existing stone stairs.
function buildTianCourt(T,group){
  const pieces=[],stone=[0xb6afa1,0xa7a391,0xc8bdab,0xbdb7a5,0xaaa492];
  function block(color,x,y,z,w,h,d,angle=0){
    pieces.push([color,x,y,z,w,h,d,angle]);
  }
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const z=13.5+side*(1.75+.33*i),h=.37-.104*i;
      block(0x9a968a,.3,h/2,z,2.02,h,.34);
      block(0xd4cdb8,.3,h-.022,z+.106*side,2.04,.05,.13);
      for(const sign of [-1,1])block(0xc5bdab,.3+1.066*sign,h/2,z,.133,h+.09,.331);
    }
  }
  function pave(x,z,X,Z,n,w=1.96,y=.069){
    const dx=(X-x)/n,dz=(Z-z)/n,a=Math.atan2(dx,dz),d=Math.hypot(dx,dz);
    for(let i=0;i<n;i++){
      function strip(c,s,width,h){
        block(c,x+(i+.5)*dx+s*Math.cos(a),h-.07,z+(i+.5)*dz-s*Math.sin(a),width,.14,d-.009,a);
      }
      strip(stone[(i*2+1)%5],0,w-.29,y);
      for(const sign of [-1,1])strip(0x707973,sign*(w/2-.07),.13,y+.006);
    }
  }
  pave(.3,18.1,.3,16.04,4,2.08);
  pave(.3,10.99,.05,9.59,3);
  pave(0,9.59,0,5.94,7,2.3);
  for(const s of [-1,1]){
    pave(1.145*s,8.61,10.78*s,8.61,14,1.87,.064);
    pave(10.78*s,8.61,15.52*s,7.36,8,1.86,.066);
    pave(15.52*s,7.36,19.73*s,7.36,7,1.86,.066);
    // Fine inlaid border beneath both eaves.
    for(const t of [-1,1])block(0xc1a66f,1.045*t,.072,8.61,.034,.013,1.8);
  }
  const cx=0,cz=8.61;
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    for(const r of [.73,.81]){
      block(r>.8?0xf2e3c5:0x495c56,cx+Math.sin(a)*r,.081,cz+Math.cos(a)*r,r*.392,.015,.052,a);
    }
    for(let k=0;k<2;k++){
      const r=k?.274:.51,b=a+k*.19;
      block(j%2?0x737d75:0x455b56,Math.sin(b)*r,.08+k*.004,cz+Math.cos(b)*r,.076,.014,k?.18:.271,b-.38);
    }
  }
  block(0x83603f,0,.083,cz,.258,.019,.258,Math.PI/4);

  // Behind the two moon windows, different depths of limewash and dark
  // coping leave room for the actual trees and the hills above them.
  for(const s of [-1,1]){
    const a=-s*Math.PI/15,cos=Math.cos(a),sin=Math.sin(a);
    function wall(c,x,y,z,w,h,d){
      block(c,s*20.7+cos*x+sin*z,y,2.7-sin*x+cos*z,w,h,d,a);
    }
    wall(0xe8dfc8,0,1.39,-8,9.28,2.88,.24);
    for(const x of [-4.59,-2.28,2.28,4.59])wall(0xd3cab1,x,1.42,-7.937,.23,2.86,.32);
    for(const [y,h,d,c] of [[.154,.31,.36,0x72786f],[.32,.062,.41,0x9b9c88],
      [2.75,.11,.32,0xd8ceb1],[2.84,.102,.49,0x515959],[2.94,.13,.4,0x424b4c],
      [3.031,.08,.16,0x69716a]])wall(c,0,y,-8,9.52,h,d);
    for(let k=-30;k<=30;k++)wall(k%3?0x647171:0x596563,k*.154,2.93,-8,.065,.13,.545);
    for(const x of [-4.58,4.58]){
      for(let i=0;i<4;i++)wall(0x39484b,x+Math.sign(x)*.092*i,3.04+i*i*.014,-8,.105,.145,.19);
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),pieces.length);
  const matrix=new T.Matrix4(),color=new T.Color(),scale=new T.Vector3();
  pieces.forEach(([c,x,y,z,w,h,d,a],i)=>{
    mesh.setMatrixAt(i,matrix.makeRotationY(a).scale(scale.set(w,h,d)).setPosition(x,y,z));
    mesh.setColorAt(i,color.setHex(c));
  });
  mesh.receiveShadow=true;mesh.name='南廊踏跺 · 石花心与两翼粉墙';group.add(mesh);
}
