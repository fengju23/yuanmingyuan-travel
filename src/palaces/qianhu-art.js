// A reversible open ferry. All parts share a local frame centered on the deck.
function buildQianhu(T,banks,boat,ridge){
  const root=new T.Group(),ferry=new T.Group(),flowers=new T.Group();
  root.name='前湖 · 两汀相望';root.position.set(-671.16,0,130);an.add(root);
  ferry.name='兰舟 · 竹篷';root.add(ferry,flowers);
  const {sin,cos,PI,abs,sqrt}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
  const up=V(0,1,0),axis=V(0,0,1),v=V(),normal=V(),color=new T.Color();
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,8);
  const ball=new T.SphereGeometry(1,10,7),rock=new T.DodecahedronGeometry(1,0);
  const wood=0x603123,red=0x953d28,dark=0x431f1c,gold=0xd7a754,green=0x285f55;
  const stone=0xbbb39f,grey=0x867f73,pale=0xe2d8bd;
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb750});
  function batch(){
    const pos=[],norm=[],rgb=[],idx=[];
    function add(shape,c,x,y,z,w,h,d,q){
      const base=pos.length/3,{position:p,normal:n}=shape.attributes;
      color.setHex(c);
      for(let j=0;j<p.count;j++){
        v.fromBufferAttribute(p,j);v.set(v.x*w,v.y*h,v.z*d);
        normal.fromBufferAttribute(n,j);normal.set(normal.x/w,normal.y/h,normal.z/d).normalize();
        if(q){v.applyQuaternion(q);normal.applyQuaternion(q)}
        pos.push(x+v.x,y+v.y,z+v.z);norm.push(normal.x,normal.y,normal.z);
        rgb.push(color.r,color.g,color.b);
      }
      if(shape.index){for(const k of shape.index.array)idx.push(base+k)}
      else for(let i=0;i<p.count;i++)idx.push(base+i);
    }
    function rod(c,a,b,r){
      const dir=b.clone().sub(a),len=dir.length(),mid=a.clone().lerp(b,.5);
      add(tube,c,mid.x,mid.y,mid.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
    }
    function finish(group,mat=material){
      const g=new T.BufferGeometry();
      for(const [key,data] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      g.setIndex(idx);g.computeBoundingSphere();
      const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;group.add(mesh);return mesh;
    }
    return {add,box:(...a)=>add(cube,...a),rod,finish};
  }
  const hull=batch(),silk=batch(),both=[-1,1];
  const turn=(a,dir=axis)=>new T.Quaternion().setFromAxisAngle(dir,a);
  const width=z=>1.68-.67*(z/4.2)**4;
  // Tapered carvel planks, hardwood strakes and gilded gunwales.
  for(let i=0;i<42;i++){
    const z=(i-20.5)*.2,w=width(z);
    hull.box([0xaa673c,0xb6764a,0xbc8254,0xb2774d][i%4],0,-.04,z,w*2,.08,.196);
    for(let j=0;j<5;j++)hull.box([wood,0x542c20,0x50291c,0x43211b,0x35211b][j],0,-.16-j*.168,z,w*(1.96-j*.099),.172,.202);
  }
  for(const s of both){
    for(let j=0;j<28;j++){
      const a=j*.3-4.2,b=a+.3;
      for(const [h,r,c] of [[.016,.055,dark],[.065,.022,gold],[-.23,.035,red],[-.31,.021,gold]]){
        const p=z=>V(s*(width(z)+.31*h),h+.11*(z/4.2)**4,z);
        hull.rod(c,p(a),p(b),r);
      }
    }
    for(let j=0;j<=8;j++){
      const z=(j-4)*.94,x=s*(width(z)-.14);
      hull.box(red,x,.428,z,.115,.86,.115);
      hull.box(gold,x,.8,z,.135,.048,.135);
      hull.add(ball,gold,x,.91,z,.081,.094,.081);
      if(j===8)continue;
      const end=width(z+.94)-.14;
      const p=(f,y)=>V(x+(s*end-x)*f,y,z+.94*f);
      for(const y of [.16,.56,.739])hull.rod(y===.56?gold:red,p(0,y),p(1,y),y===.56?.025:.046);
      for(let k=0;k<2;k++){
        const a=k*.5;
        hull.rod(gold,p(a,.35),p(a+.25,.54),.023);hull.rod(gold,p(a+.25,.54),p(a+.5,.35),.023);
        hull.rod(red,p(a,.35),p(a+.25,.17),.032);hull.rod(red,p(a+.25,.17),p(a+.5,.35),.032);
      }
    }
    for(const z of [-1.86,0,1.86]){
      const x=s*1.49;
      hull.add(tube,red,x,1.16,z,.076,2.32,.076);
      for(const y of [.12,.88,2.08,2.21])hull.add(tube,gold,x,y,z,.091,.053,.091);
      hull.box(green,x,2.26,z,.27,.21,.25);
      hull.box(gold,x,2.36,z,.36,.04,.3);
      hull.rod(wood,V(x,1.91,z),V(s*1.14,2.38,z),.053);
    }
    hull.box(green,1.51*s,2.3,0,.16,.17,4.23);
    hull.box(gold,1.51*s,2.29,0,.17,.023,4.26);
    hull.box(dark,1.72*s,2.32,0,.106,.11,4.45);
    // Narrow benches leave a 2.1 unit clear centre passage.
    hull.box(wood,1.27*s,.414,0,.413,.102,3.56);
    hull.box(gold,1.061*s,.422,0,.017,.024,3.53);
    for(const z of [-1.51,0,1.51])hull.box(red,1.27*s,.18,z,.29,.36,.135);
    for(const t of both){
      const x=s*1.21,z=t*2.07;
      hull.add(tube,gold,x,2.33,z,.018,.47,.018);
      silk.add(ball,0xffdc8f,x,2.048,z,.169,.193,.169);
      for(const h of [1.88,2.217])hull.add(tube,gold,x,h,z,.099,.037,.099);
      hull.add(tube,red,x,1.708,z,.028,.317,.028);
      for(let k=0;k<6;k++){
        const a=k*PI/3,dx=.17*cos(a),dz=.17*sin(a);
        for(const r of both)hull.rod(0xb57a40,V(x+dx,2.048,z+dz),V(x+dx*.43,2.048+.17*r,z+dz*.43),.008);
      }
    }
  }
  for(let i=0;i<32;i++){
    const a=-1.724+i*.10775,b=a+.10775,arch=x=>2.954-.211*x*x;
    const dy=arch(b)-arch(a),angle=Math.atan2(dy,b-a);
    hull.box([0xbf843f,0xd79d51,0xd09245,0xc48a40][i%4],(a+b)/2,(arch(a)+arch(b))/2,0,
      Math.hypot(b-a,dy)+.013,.078,4.42,turn(angle));
    for(let k=-4;k<=4;k++){
      const z=.55*k,r=Math.abs(k)===4?.061:.025;
      hull.rod(k%2===0?wood:gold,V(a,arch(a),z),V(b,arch(b),z),r);
      if(k%2===0)hull.rod(k===0?green:red,V(a,arch(a)-.075,z),V(b,arch(b)-.075,z),.052);
    }
  }
  hull.finish(ferry);silk.finish(ferry,glow);
  let seed=3317;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const banksMesh=batch(),lamps=batch(),lotus=batch();
  function beacon(x,y,z,k){
    const stonePart=(c,h,w,t)=>banksMesh.box(c,x,y+h*k,z,w*k,t*k,w*k);
    stonePart(grey,.064,.65,.128);stonePart(pale,.165,.56,.075);
    stonePart(stone,.376,.37,.371);
    for(const n of both){
      banksMesh.add(ball,grey,x+.185*k*n,y+.35*k,z,.015*k,.117*k,.099*k);
      banksMesh.add(ball,grey,x,y+.35*k,z+.185*k*n,.099*k,.117*k,.015*k);
    }stonePart(grey,.567,.5,.075);
    stonePart(pale,.65,.62,.095);
    lamps.box(0xffdf9d,x,y+.903*k,z,.38*k,.4*k,.38*k);
    for(const s of both)for(const t of both){
      banksMesh.box(grey,x+.215*s*k,y+.89*k,z+.215*t*k,.066*k,.425*k,.066*k);
      banksMesh.box(stone,x+.215*s*k,y+.89*k,z,.029*k,.425*k,.029*k);
      banksMesh.box(stone,x,y+.89*k,z+.215*t*k,.029*k,.425*k,.029*k);
    }
    stonePart(stone,1.125,.61,.087);
    stonePart(grey,1.195,.82,.062);
    const hip=new T.CylinderGeometry(.106,.567,.242,4);
    banksMesh.add(hip,pale,x,y+1.343*k,z,k,k,k,turn(PI/4,up));
    for(const a of both)for(const b of both){
      banksMesh.rod(stone,V(x,y+1.49*k,z),V(x+a*.414*k,y+1.225*k,z+b*.414*k),.028*k);
      banksMesh.rod(stone,V(x+a*.414*k,y+1.225*k,z+b*.414*k),V(x+a*.48*k,y+1.233*k,z+b*.48*k),.024*k);
    }
    banksMesh.add(ball,stone,x,y+1.518*k,z,.092*k,.122*k,.092*k);
  }
  for(const bank of banks){
    const {dir,length}=bank,X=bank.x+671.16,Z=d=>bank.z-130-dir*d;
    // 0.5 treads set across the saddle, low rough edging and two stone lights.
    for(let j=0;j<length*2;j++){
      const d=(j+.5)*.5,y=d<5.5?.04:ridge(d,length),w=d<5.5?2.56:1.64;
      const z=Z(d),base=d<5.5?2.12:.92,cx=X+qianhuBend(d,bank);
      banksMesh.box(grey,cx,y-base/2-.038,z,2*w,base,.5);
      const p=[-w,-w+.26,j%2?-.14:-.58,j%2?.86:.5,w-.26,w];
      for(let k=0;k<5;k++){
        const tone=[0xc0b59d,0xd4c8af,0xc8c1b2,0xd3cdb9,0xbeb6a1][Math.floor(rand()*5)];
        banksMesh.box(k===0||k===4?stone:tone,cx+(p[k]+p[k+1])/2,y-.04,z,p[k+1]-p[k]-.012,.08,.492);
      }
      for(const s of both){
        if(d<5.5){
          banksMesh.box(pale,X+s*(w-.094),.112,z,.19,.146,.497);
        }else if(d<length-1.5){
          if(abs(d-9)<1.1||sin(.58*d+s*2.7)<-.53)continue;
          const x=cx+s*(2.04+rand()*.52),y0=Math.max(mt.land(x,z+130),y-.36);
          banksMesh.add(rock,[0x817e6d,0x9a967c,0x999781,0x646b5d][j%4],x,y0-.07,z,
            .28+.27*rand(),.26+rand()*.46,.33+rand()*.21,turn(rand()*3,up));
          const tuft=rand()>.32?0x637333:0x465936;
          for(let k=0;k<5;k++){
            const tilt=rand()*1.6-.8;
            banksMesh.add(rock,tuft,x+s*.33,y0+.21,z+.21*rand(),.046,.19+rand()*.28,.051,turn(tilt));
          }
        }
      }
    }
    // Low, isolated outcrops. Keep the middle of the saddle below the hall sill.
    for(const [dx,d,k] of [[3.62,12,1.43],[-3.82,16.8,1.31],[-4.01,6.68,.91],[4.45,21.83,.87]]){
      for(let j=0;j<8;j++){
        const x=X+dx+rand()-.5,z=Z(d)+rand()*2-1;
        const y=mt.land(x,z+130),size=k*(.45+.55*rand());
        banksMesh.add(rock,[0x716f65,0x8e8a79,0x64665c,0x78786f][j%4],x,y+size*.16,z,.58*size,size*rand()+.34,.69*size,turn(rand()*3,up));
        banksMesh.add(rock,0x63703f,x+.29,y+size*.16,z+.31,.54*size,.28*size,.46*size);
      }
    }
    for(const s of both){
      beacon(X+1.88*s,.04,Z(.91),1);
      beacon(X+2.24*s,.389,Z(9),.82);
      banksMesh.box(stone,X+2.24*s,.115,Z(9),.63,.58,.64);
      for(let k=0;k<4;k++){
        const x=X+s*2.43,z=Z(.235+k*1.66);
        banksMesh.box(stone,x,.47,z,.212,.86,.212);
        banksMesh.box(pale,x,.874,z,.252,.098,.252);
        banksMesh.add(ball,stone,x,.991,z,.12,.137,.12);
      }
      for(const y of [.36,.698])banksMesh.box(pale,X+s*2.43,y,Z(2.725),.113,.096,4.98);
      for(let j=0;j<28;j++){
        const x=X+s*(3.1+rand()*10.6),z=Z(3.6+rand()*3.45);
        const h=mt.land(x,z+130),k=.3+rand()*.63;
        if(h>-.98)banksMesh.add(rock,j%2?0x8a887b:0x6d7463,x,h-.016,z,k,k*(.43+rand()),k*.84,turn(j,up));
      }
      for(let j=0;j<41;j++){
        const x=X+s*(3.36+rand()*10),z=Z(1.8-rand()*6.1),w=.148+rand()*.273;
        if(mt.land(x,z+130)>-.73)continue;
        lotus.add(tube,[0x3e755a,0x5c8a51,0x66864f,0x789153][j%4],x,-.629+rand()*.032,z,w,.024,w*.84,turn(j,up));
        if(j%6)continue;
        const h=rand()*.24-.3;
        lotus.rod(green,V(x,-.69,z),V(x,h,z),.015);
        for(let k=0;k<9;k++){
          const a=k*PI*2/9;
          lotus.add(ball,k%2?0xe19daa:0xffdada,x+.085*sin(a),h+.05,z+.085*cos(a),.047,.135,.067,
            turn(a,up).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),.84)));
        }
        lotus.add(ball,gold,x,h+.129,z,.067,.041,.067);
      }
    }
  }
  banksMesh.finish(root);lamps.finish(root,glow);lotus.finish(flowers);
  const wake=new T.Group();ferry.add(wake);
  const ripple=new T.MeshBasicMaterial({color:0xd1f7dd,transparent:true,depthWrite:false,side:T.DoubleSide});
  const ring=new T.RingGeometry(.978,1,52);
  for(let i=0;i<4;i++){
    const m=new T.Mesh(ring,ripple);m.rotation.x=-PI/2;m.position.y=-.666;wake.add(m);
  }
  function update(t,night,season,speed){
    ferry.position.set(boat.x+671.16,.04,boat.z-130);
    glow.emissiveIntensity=.07+night*1.42;
    flowers.visible=season<2;
    wake.visible=season!==3;
    ripple.opacity=.17+.24*speed;
    wake.children.forEach((m,i)=>{
      const r=(i+t*.46)%4;
      m.scale.set(1.77+.31*r,4.34+.46*r,1);
    });
  }
  return {root,update};
}
