// Static paving, corner pavilions and rocks share a single mesh.
// All dimensions are local, as in tan.js. No changes to the outer waterway.
function buildTanGarden(T,root,image){
  const {sin,cos,PI}=Math;
  const craft=gardenCraft(T),orchard=xingOrchard(T,root,craft,tanGrove);
  const {batch,up,axis,tube,ball,rock,red,dark,gold,green,stone,grey,pale}=craft;
  const body=batch(),{box,add}=body,plants=batch(),roof=[],rooms=[];
  const turn=a=>new T.Quaternion().setFromAxisAngle(up,a);
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(image.complete&&image.naturalWidth)map.needsUpdate=true;
  else image.addEventListener('load',()=>map.needsUpdate=true,{once:true});
  const painting=new T.MeshBasicMaterial({map});
  tanHomes.forEach(({x,z,k,d,a,floor},i)=>{
    const g=new T.Group();g.position.set(x,floor,z);g.rotation.y=a;g.scale.setScalar(k);root.add(g);
    rooms.push([g,furnishTianHalls(T,g,i,d/k,painting)]);
  });
  const slabs=[0xb7b09c,0xa9a593,0xbeb6a3,0xb2aa95,0xa7a393];
  function path(x,z,a,b,n,width,y=.085){
    const dx=(a-x)/n,dz=(b-z)/n,len=Math.hypot(dx,dz),q=turn(Math.atan2(dx,dz));
    for(let i=0;i<n;i++){
      const u=x+(i+.5)*dx,v=z+(i+.5)*dz;
      box(slabs[i%5],u,y-.09,v,width-.26,.18,len-.012,q);
      for(const s of [-1,1]){
        const off=s*(width/2-.067)/len;
        box(0x8e8e80,u+dz*off,y-.092,v-dx*off,.125,.19,len-.007,q);
      }
    }
  }
  for(const [x,z] of [[-17,20.07],[-12,19.85],[-7.4,20.84],[-3.61,21.69],[3.97,23.42],[7.54,24.19],[11.45,24.72],[15.42,25.55]]){
    for(let i=0;i<8;i++){
      const k=.32+.25*cos(i*2.68+x),u=x+1.53*sin(i*4.22),v=z+.34*sin(i*3.51);
      add(rock,i%2?0x75796b:0x8d8879,u,-.13,v,k*1.64,k,k*1.13,turn(i));
    }
  }
  path(.297,22.74,.297,11.23,14,2.38);
  path(.297,6.57,.297,2.72,5,2.35);
  for(const s of [-1,1]){
    path(.297+s*1.17,4.66,s*19.91,4.66,21,1.9);
    path(13.7*s,3.74,13.7*s,-10.16,17,2.2);
    for(let i=0;i<3;i++){
      const z=8.9+s*(1.596+.334*i),h=.365-.107*i;
      box(grey,.297,h/2,z,2.03,h,.34);
      box(pale,.297,h-.025,z+.11*s,2.04,.052,.12);
      for(const side of [-1,1])box(stone,.297+side*1.07,h/2,z,.12,h+.08,.34);
    }
    const x=s*14.2,z=-15.3;
    roof.push({x,y:3.27,z,w:5.55,d:5.55,kind:'hall'});
    box(grey,x,.09,z,4.39,.28,4.39);
    box(stone,x,.225,z,4.43,.054,4.43);
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
      box(slabs[(i+2*j+10)%5],x+i*.84,.253,z+j*.84,.829,.013,.829);
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+i*1.84,v=z+j*1.84;
      add(tube,stone,u,.36,v,.246,.21,.246);
      add(tube,red,u,1.78,v,.115,2.72,.115);
      for(const y of [.47,.54,2.68,2.75])add(tube,y<1?dark:gold,u,y,v,.129,.034,.129);
      for(let k=0;k<3;k++){
        box(k===1?green:red,u,2.83+k*.156,v,.49+k*.27,.153,.32+k*.23);
        box(gold,u,2.91+k*.156,v,.51+k*.27,.016,.33+k*.23);
      }
    }
    for(const i of [-1,1]){
      for(const [y,h,c] of [[2.86,.18,green],[2.75,.035,gold],[3.08,.17,red],[3.19,.045,gold]]){
        box(c,x,y,z+1.84*i,4.15,h,.18);
        box(c,x+1.84*i,y,z,.18,h,4.15);
      }
      for(let j=-5;j<=5;j++){
        box(gold,x+j*.26,2.87,z+1.84*i,.093,.092,.19,new T.Quaternion().setFromAxisAngle(axis,PI/4));
        box(green,x+j*.28,.81,z-1.84,.08,.62,.096);
      }
    }
    box(dark,x,.62,z-1.84,3.64,.14,.48);box(red,x,1.13,z-1.84,3.64,.095,.16);
    box(green,x,3.28,z,4.47,.15,4.47);
    add(tube,gold,x,2.926,z,.032,.691,.032);add(ball,0xe87846,x,2.48,z,.234,.315,.234);
    for(const y of [2.174,2.783])add(tube,gold,x,y,z,.139,.074,.139);
    path(s*14,-10.16,s*14,-18.52,9,5.1,.114);
    // Open frame facing the water, with stone peaks behind the far sill.
    for(let j=0;j<9;j++){
      const u=s*(4.4+1.26*cos(j*2.4)),v=-18.78+.41*sin(j*2.4),h=1.29-.091*j;
      add(rock,j%2?0x626f65:0x78867b,u,.29,v,.46,h,.52,turn(j));
      add(rock,j%2?0x637347:0x778a4a,u,.46+h*.46,v,.35,.17,.33,turn(j));
    }
  }
  // Three flower stones along one continuous walk, no invisible entry gates.
  for(let i=-12;i<=12;i++)for(let j=0;j<3;j++)
    box(slabs[(i+j+15)%5],i*.916,.025,-10.604-j*.892,.906,.18,.883);
  for(let i=-1;i<=1;i++){
    const x=i*7,z=-12.08;
    add(tube,0x68766e,x,.117,z,.623,.012,.623);
    add(tube,stone,x,.125,z,.565,.011,.565);
    add(tube,grey,x,.132,z,.502,.012,.502);
    for(let j=0;j<8;j++){
      const a=PI*j/4;
      add(ball,pale,x+.287*sin(a),.14,z+.287*cos(a),.075,.008,.16,turn(a));
    }
    add(tube,[0xb05332,0xf4e3bf,0x41433c][i+1],x,.141,z,.14,.018,.14);
  }
  for(const s of [-1,1]){
    for(let j=-12;j<=12;j++){
      const x=.864*j,z=-15.63+s*2.63;
      box(grey,x,.214,z,.866,.49,.27);
      box(slabs[(j+15)%5],x,.488,z,.856,.093,.345);
    }
    for(let j=-3;j<=3;j++){
      const x=10.73*s,z=-15.63+j*.697;
      box(grey,x,.214,z,.27,.49,.698);box(pale,x,.488,z,.34,.093,.689);
    }
    for(const x of [-10.72,-3.49,3.49,10.72]){
      const z=-15.63+s*2.63;
      box(stone,x,.631,z,.31,.28,.31);box(pale,x,.772,z,.37,.062,.37);
      add(ball,stone,x,.891,z,.134,.16,.134);
    }
  }
  // A low parapet separates the pool from the slope without hiding the hill.
  for(let i=-6;i<=6;i++){
    const x=i*1.72;
    box(stone,x,.815,-18.28,.186,.58,.186);add(ball,pale,x,1.151,-18.28,.122,.15,.122);
    if(i===6)break;
    for(const y of [.625,.996])box(pale,x+.86,y,-18.28,1.61,.082,.095);
    for(let j=1;j<6;j++)box(stone,x+j*1.72/6,.81,-18.28,.068,.35,.067);
  }
  box(0x2b6663,0,.055,-15.63,21.44,.09,5.3);
  for(let j=0;j<210;j++){
    const x=10.4*sin(j*5.17),z=-15.63+2.38*sin(j*3.113),r=.078+.058*sin(j*1.3);
    add(rock,j%2?0x55877b:0x43726a,x,.107,z,r,.043,r*.72,turn(j));
  }
  for(const x of [-9.88,-5,-2,2.45,5.33,9.8]){
    for(let i=0;i<13;i++){
      const u=x+.536*sin(i*2.35),v=-17.18+.539*cos(i*3.67),r=.127+.052*sin(i*4);
      plants.add(tube,i%2?0x588556:0x89a451,u,.414+.002*i,v,r,.016,r);
    }
    for(let j=0;j<7;j++){
      const a=j*2*PI/7;
      plants.add(ball,j%2?0xffd4be:0xf2a3a1,x+.075*sin(a),.488,-17.18+.075*cos(a),.04,.068,.075,turn(a));
    }
    plants.add(ball,0xe2b032,x,.525,-17.18,.068,.047,.068);
  }
  body.finish(root);const lotus=plants.finish(root,craft.material.clone());buildGardenRoofs(T,root,roof);
  const pool=tanShoals(T,root);
  return (distance,season,school,t,hour)=>{
    const night=Math.max(0,Math.min(1,.52-sin((hour-6)*PI/12)*3.5));
    for(const [room,update] of rooms){
      room.visible=distance<63;if(room.visible)update(t,night);
    }
    orchard(distance,season,t);
    lotus.visible=season!==3;
    lotus.material.color.setHex([0xffffff,0xfaffff,0xffca90,0xffffff][season]);
    pool(distance,school,t,season);
  };
}

// Fish face local +X. Independent tail roots turn about the caudal peduncle.
// Three instanced body / fin pairs keep the near view inexpensive.
function tanShoals(T,root){
  const {sin,cos,PI}=Math,{batch,ball,V,axis,up}=gardenCraft(T);
  const surface=new T.Mesh(new T.PlaneGeometry(21.38,5.22,70,23),
    new T.MeshPhongMaterial({color:0x72c2b8,specular:0xfaffee,shininess:64,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}));
  surface.rotation.x=-PI/2;surface.position.set(0,.397,-15.63);root.add(surface);
  const sheet=surface.geometry.attributes.position;
  const shoals=[],matrix=new T.Matrix4(),tail=new T.Matrix4(),v=V(0,0,0);
  function copies(batch){
    const mesh=batch.finish(root);root.remove(mesh);
    const group=new T.InstancedMesh(mesh.geometry,mesh.material,5);
    group.frustumCulled=false;root.add(group);return group;
  }
  for(const [c,rim,brow] of [[0xeb5622,0xffbe6d,0xf54517],[0xfff7cf,0xffe4af,0xea3518],[0x262536,0xe7a643,0x363639]]){
    const body=batch(),fan=batch();
    body.add(ball,c,0,0,0,.205,.107,.104);
    body.add(ball,c,.137,.008,0,.107,.101,.102);
    body.add(ball,brow,.146,.076,0,.093,.055,.082);
    body.add(ball,rim,.231,-.024,0,.023,.014,.033);
    body.add(ball,c,-.173,.005,0,.102,.055,.049);
    body.add(ball,rim,-.04,.097,0,.093,.051,.009,new T.Quaternion().setFromAxisAngle(axis,-.28));
    for(const s of [-1,1]){
      body.add(ball,rim,.168,.039,s*.083,.037,.032,.032);
      body.add(ball,0x181621,.174,.052,s*.091,.026,.024,.025);
      body.add(ball,0xfffbe1,.181,.069,s*.102,.009,.01,.01);
      body.add(ball,rim,.016,-.021,.128*s,.105,.012,.043,new T.Quaternion().setFromAxisAngle(up,.59*s));
      for(let j=0;j<4;j++)body.add(ball,rim,.077-j*.049,.068,s*.068,.016,.008,.009);
      for(let j=0;j<5;j++){
        const a=s*(.19+.129*j);
        const q=new T.Quaternion().setFromAxisAngle(up,a);
        fan.add(ball,j<2?c:rim,-.131*cos(a),.013*cos(j),.131*sin(a),.16-.009*j,.011+.006*j,.028,q);
      }
    }
    shoals.push({body:copies(body),fan:copies(fan),interest:0});
  }
  const ripple=new T.InstancedMesh(new T.RingGeometry(.979,1,32),
    new T.MeshBasicMaterial({color:0xc3f5d8,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}),18);
  ripple.frustumCulled=false;root.add(ripple);
  let last=0;
  return (distance,school,t,season)=>{
    const close=distance<53,dt=Math.min(.1,t-last);last=t;
    surface.material.opacity=season===3?.33:.22;
    ripple.visible=close;
    shoals.forEach(({body,fan})=>body.visible=fan.visible=close);
    if(!close)return;
    for(let j=0;j<sheet.count;j++){
      const x=sheet.getX(j),z=sheet.getY(j);
      sheet.setZ(j,.012*sin(4*x+2.6*t+z*3)+.008*cos(5.1*z-1.9*t+x));
    }
    sheet.needsUpdate=true;surface.geometry.computeVertexNormals();
    for(let i=0;i<18;i++){
      const r=.09+.45*((t*.29+.176*i)%1);
      matrix.makeRotationX(-PI/2).scale(v.set(r,r,1)).setPosition(10*sin(4.28*i),.421,-15.67+1.82*cos(i*5.12));
      ripple.setMatrixAt(i,matrix);
    }
    ripple.instanceMatrix.needsUpdate=true;
    shoals.forEach((group,i)=>{
      const {body,fan}=group;
      group.interest+=((school===i?1:0)-group.interest)*(1-Math.exp(-1.32*dt));
      const f=group.interest;
      for(let j=0;j<5;j++){
        const k=j===0?1:.78-.053*j,p=t*(.389+.045*j)+1.26*j+i;
        const w=(2.49-.143*j)*(1-.51*f),d=(1.44-.114*j)*(1-.58*f);
        const x=(i-1)*7+w*cos(p),z=-15.49+f*1.08+d*sin(p),y=.24+.025*cos(3*p);
        const a=Math.atan2(-d*cos(p),-w*sin(p));
        matrix.makeRotationY(a).scale(v.set(k,k,k)).setPosition(x,y,z);
        body.setMatrixAt(j,matrix);
        tail.makeRotationY(.43*sin(t*6.5+4*j+i)).setPosition(-.219,0,0);
        fan.setMatrixAt(j,matrix.multiply(tail));
      }
      body.instanceMatrix.needsUpdate=fan.instanceMatrix.needsUpdate=true;
    });
  };
}
