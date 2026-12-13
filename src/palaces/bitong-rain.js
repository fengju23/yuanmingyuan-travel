// 竹引清泉. Coordinates and walking surfaces are local to the last book hall.
// A pair of different-height split bamboo rills feeds the two celadon jars.
function buildRainCourt(T,group){
  const {PI,abs,sin,cos,sqrt}=Math,tau=2*PI,gate=-11.24;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),Z=V(0,0,1);
  const rot=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,7,4);
  const post=new T.CylinderGeometry(1,1,1,8),stem=new T.CylinderGeometry(1,1,1,5);
  const coin=new T.CylinderGeometry(1,1,1,36),crown=new T.CylinderGeometry(.38,1,1,8);
  const stone=0x9a9b8d,edge=0xbcb8a6,slate=0x42565a,ink=0x2f4042,brass=0xc39b5c;
  const wood=0x5a3626,twine=0x553920,pale=0xe3d39c;
  let seed=673;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const q0=new T.Quaternion(),v=V(),n=V(),rgb=new T.Color();
  const obstacles=[],canes=[],springs=[];
  function batch(){
    const vertices=[],normals=[],colors=[],tri=[];
    function put(g,col,x,y,z,w=1,h=1,d=1,q=q0){
      const start=vertices.length/3,{position,normal}=g.attributes;
      rgb.setHex(col);
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i);
        v.set(v.x*w,v.y*h,v.z*d).applyQuaternion(q);
        n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
        vertices.push(x+v.x,y+v.y,z+v.z);normals.push(n.x,n.y,n.z);
        colors.push(rgb.r,rgb.g,rgb.b);
        if(!g.index)tri.push(start+i);
      }
      if(g.index)for(const j of g.index.array)tri.push(j+start);
    }
    function beam(col,a,b,w,d=w,g=box){
      const mid=a.clone().lerp(b,.5),dir=b.clone().sub(a),len=dir.length();
      put(g,col,mid.x,mid.y,mid.z,w,len,d,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
    }
    function rod(col,a,b,r,g=stem){beam(col,a,b,r,r,g)}
    function mesh(name,mat){
      const geo=new T.BufferGeometry();
      for(const [key,data] of [['position',vertices],['normal',normals],['color',colors]])
        geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
      geo.setIndex(tri);geo.computeBoundingSphere();
      const obj=new T.Mesh(geo,mat||new T.MeshLambertMaterial({vertexColors:true}));
      obj.receiveShadow=true;obj.name=name;group.add(obj);return obj;
    }
    return {put,beam,rod,mesh};
  }
  const base=batch(),glaze=batch(),glow=batch(),pools=batch(),frozen=batch();
  const block=(...a)=>base.put(box,...a);
  const shape3=(shape,z,depth)=>{
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:24});
    base.put(g,0xeee6cf,0,0,z-depth/2);g.dispose();
  };
  // The hexagon and the fanlights are openings, including from the garden side.
  const opening=[[-1.19,-.06],[-1.91,1.514],[-1.19,3.088],[1.19,3.088],[1.91,1.514],[1.19,-.06]];
  const middle=new T.Shape();middle.moveTo(-2.36,-.06);
  for(const [x,y] of opening)middle.lineTo(x,y);
  middle.lineTo(2.36,-.06);middle.lineTo(2.36,3.614);middle.lineTo(-2.36,3.614);middle.closePath();
  shape3(middle,gate,.5);
  for(const face of [-1,1]){
    const z=gate+face*.249;
    for(let i=0;i<5;i++){
      const point=([x,y],k)=>V(x*k,(y-1.514)*k+1.514,z);
      for(const [k,w,c] of [[1.017,.124,slate],[1.089,.034,stone]]){
        const a=point(opening[i],k),b=point(opening[i+1],k);
        base.beam(c,a,b,w,w);
        if(i)base.put(sphere,c,a.x,a.y,z,w*.6,w*.6,w*.56);
      }
    }
    for(const s of [-1,1]){
      const x=s*1.53;
      block(slate,x,3.285,z,.239,.239,.082,rot(Z,PI/4));
      block(brass,x,3.285,z+face*.045,.141,.141,.044,rot(Z,PI/4));
    }
  }
  function coping(x,y,width){
    block(ink,x,y,gate,width,.14,.538);
    block(0x728285,x,y+.067,gate,width+.083,.057,.693);
    block(slate,x,y+.17,gate,width+.132,.107,.205);
    const n=Math.round(width/.192);
    for(let i=0;i<n;i++){
      const a=x+width*((i+.5)/n-.5);
      base.rod(i%4?slate:0x536669,V(a,y+.107,gate-.397),V(a,y+.107,gate+.397),.061,post);
    }
    for(const s of [-1,1]){
      const a=x+s*width/2;
      base.beam(ink,V(a,y+.16,gate),V(a+s*.141,y+.291,gate),.086,.135);
    }
  }
  coping(0,3.61,4.94);
  for(const side of [-1,1]){
    const mid=side*5.52,l=mid-3.16,r=mid+3.16,x=side*4.98;
    const wing=new T.Shape();wing.moveTo(l,-.06);wing.lineTo(r,-.06);
    wing.lineTo(r,2.934);wing.lineTo(l,2.934);wing.closePath();
    const fan=new T.Path(),arc=(a,r,z)=>V(x+r*sin(a),.222+r*cos(a),z);
    for(let j=0;j<=24;j++){
      const v=arc(-.773+j*.773/12,2.286,gate);
      if(j)fan.lineTo(v.x,v.y);else fan.moveTo(v.x,v.y);
    }
    for(let j=24;j>=0;j--){
      const v=arc(-.773+j*.773/12,.912,gate);fan.lineTo(v.x,v.y);
    }
    fan.closePath();wing.holes.push(fan);shape3(wing,gate,.333);
    coping(mid,2.924,6.46);
    block(0x7f8981,mid,.149,gate,6.32,.324,.378);
    block(edge,mid,.342,gate,6.32,.073,.421);
    for(const x of [side*2.38,side*8.62]){
      block(0xd2cdb9,x,1.454,gate,.204,2.967,.457);
      block(slate,x,.307,gate,.256,.653,.494);
    }
    for(const face of [-1,1]){
      const z=gate+face*.161;
      for(const r of [.914,2.283]){
        for(let i=0;i<24;i++){
          const a=(i-12)*.773/12;
          base.beam(slate,arc(a,r,z),arc(a+.773/12,r,z),.089,.09);
        }
      }
      for(const a of [-.773,.773])base.beam(slate,arc(a,.876,z),arc(a,2.321,z),.088,.096);
    }
    for(let j=-5;j<=5;j++){
      const a=j*.1289;
      base.rod(ink,arc(a,.897,gate),arc(a,2.31,gate),.026);
      base.put(sphere,brass,...arc(a,1.193,gate).toArray(),.049,.049,.049);
    }
    for(let j=-6;j<6;j++){
      const a=j*.1289;
      for(const d of [1.193,1.977])base.rod(ink,arc(a,d,gate),arc(a+.1289,d,gate),.022);
      for(const b of [a,a+.1289])base.rod(ink,arc(b,1.977,gate),arc(a+.06445,2.138,gate),.019);
    }
  }

  // A continuous paved walk and two simple stone mats at the water's edge.
  const pav=[0xb8b6a7,0x989f98,0xafb2a4,0xc8c2ae];
  for(let j=0;j<15;j++){
    const z=-4.2-9.4*(j+.5)/15;
    block(pav[(3*j+1)%4],0,.013,z,1.779,.134,9.4/15-.009);
    for(const s of [-1,1]){
      block(0x7c8884,s*.974,.012,z,.16,.14,9.4/15-.007);
      if(j%2)block(edge,s*.974,.084,z,.086,.009,.086,rot(up,PI/4));
    }
  }

  // Fissured limestone and bamboo behind the fan-shaped window screens.
  const rock=new T.IcosahedronGeometry(1,1),raw=rock.attributes.position;
  for(let i=0;i<raw.count;i++){
    const x=raw.getX(i),y=raw.getY(i),z=raw.getZ(i),k=1+.169*sin(11*x+5*y)*cos(8*z+2*y);
    raw.setXYZ(i,x*k+.163*y,y*k,z*k);
  }
  rock.computeVertexNormals();
  const leaves=[],shades=[];
  function blade(a,b,width,c){
    const line=b.clone().sub(a),mid=a.clone().lerp(b,.49);
    mid.y+=width*.69;
    const across=V(line.z,.08*line.length(),-line.x).normalize().multiplyScalar(width);
    const plus=mid.clone().add(across),minus=mid.clone().sub(across);
    mid.y+=width*.37;
    for(const p of [a,mid,plus,plus,mid,b,a,minus,mid,mid,minus,b]){
      leaves.push(p.x,p.y,p.z);shades.push(c);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const x=s*(3.09+.636*j),z=-12.4+.34*sin(j*5.4),h=3.15+2.28*random();
      const lean=(random()-.5)*1.18;
      const pole=t=>V(x+lean*t*t,t*h,z+.11*sin(t*3.7));
      obstacles.push([x,z,.103]);
      for(let k=0;k<10;k++){
        const t=k/10,p=pole(t),end=pole(t+.1);
        base.rod(j%2?0x65714a:0x596b45,p,end,.057-.024*t);
        base.put(stem,0x97a165,end.x,end.y,end.z,.066-.024*t,.029,.066-.024*t);
        if(k<2)continue;
        const sign=k%2?1:-1,tip=p.clone().add(V(sign*(.38+random()*.34),.19+random()*.34,.29*sin(k)));
        base.rod(0x58673f,p,tip,.013);
        for(let i=0;i<8;i++){
          const a=tip.clone().lerp(p,random()*.64),theta=i*.518-2;
          blade(a,a.clone().add(V(sign*.399*cos(theta),.378*sin(theta)-.096,.27*(random()-.5))),.043,i%3);
        }
      }
    }
  }
  function bank(x,z,k){
    for(let i=0;i<16;i++){
      const a=i*2.39996,u=V(x+.18*cos(a),.044,z+.18*sin(a)),r=(.176+random()*.42)*k;
      const p=u.clone().add(V(r*cos(a),(.19+random()*.36)*k,r*sin(a)));
      blade(u,p,.064*k,i%3);
      if(i%5)continue;
      p.y+=.156*k;base.rod(0x4b6743,u,p,.0069);
      for(let j=0;j<5;j++){
        const b=j*tau/5;
        blade(p,p.clone().add(V(.105*k*cos(b),.07*k,.105*k*sin(b))),.049*k,i%2?3:4);
      }
    }
  }
  // Lanterns rest on low stone plinths flanking the path.
  for(const side of [-1,1]){
    const x=side*2.13,z=gate+.744;
    obstacles.push([x,z,.288]);
    for(const [y,r,h,c] of [[.087,.304,.188,stone],[.209,.265,.076,edge],[.401,.125,.329,slate],
      [.57,.228,.06,stone],[.628,.255,.05,ink],[1.09,.266,.061,ink],[1.271,.108,.054,brass]])
      base.put(post,c,x,y,z,r,h,r);
    base.put(crown,slate,x,1.178,z,.324,.14,.324);
    base.put(sphere,ink,x,1.357,z,.068,.104,.068);
    glow.put(post,0xffd989,x,.854,z,.201,.43,.201);
    for(let i=0;i<8;i++)block(wood,x+.196*cos(i*PI/4),.859,z+.196*sin(i*PI/4),.027,.431,.029);
  }
  const trough=new T.CylinderGeometry(.118,.118,1,12,1,true,0,PI);
  // Orient the open half towards the sky regardless of the rill's azimuth.
  function channel(a,b){
    const dir=b.clone().sub(a),len=dir.length();dir.normalize();
    const right=V().crossVectors(up,dir).normalize(),down=V().crossVectors(dir,right).negate();
    // Local +X points down; local +Y follows the length of the split bamboo.
    const normal=V().crossVectors(down,dir);
    const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(down,dir,normal));
    const pos=t=>a.clone().lerp(b,t);
    for(const [r,c] of [[1,0x738042],[.894,0xf5d69a]]){
      const p=pos(.5);base.put(trough,c,p.x,p.y,p.z,r,len,r,q);
    }
    for(const s of [-1,1]){
      const e=p=>p.clone().addScaledVector(normal,.111*s);
      base.rod(pale,e(a),e(b),.009);
    }
    for(const t of [.11,.49,.81]){
      const p=pos(t);
      base.put(trough,0x53592c,p.x,p.y,p.z,1.09,.053,1.09,q);
    }
    const lip=pos(.837);
    for(const side of [-1,1]){
      const u=lip.clone().addScaledVector(normal,.154*side);
      base.rod(0x88874b,V(u.x,0,u.z),u,.04,post);
      base.put(post,twine,u.x,u.y-.075,u.z,.049,.076,.049);
    }
    const cross=lip.clone();cross.y-=.163;
    base.rod(0x757344,cross.clone().addScaledVector(normal,.234),cross.clone().addScaledVector(normal,-.234),.044,post);
    const water=pos(.5).addScaledVector(down,.041);
    pools.put(box,0x75c5c0,water.x,water.y,water.z,.013,len,.188,q);
    canes.push([a.x,a.z,b.x,b.z]);
  }
  const bowl=new T.LatheGeometry([[0,.095],[.411,.095],[.433,.161],[.417,.183],[.629,.313],
    [.767,.528],[.793,.71],[.761,.887],[.727,.917],[.767,.943],[.759,.987],
    [.705,.99],[.689,.952],[.701,.892],[.749,.714],[.72,.544],[.479,.29],[0,.28]]
    .map(([r,h])=>new T.Vector2(r,h)),40);
  const rim=new T.TorusGeometry(1,.016,5,40);
  const ringQ=rot(V(1,0,0),PI/2);
  for(const s of [-1,1]){
    const left=s<0,x=left?-2.12:2.18,z=left?-7.58:-8.78,k=left?1:.84,level=.914*k;
    obstacles.push([x,z,.803*k]);
    for(let j=0;j<4;j++)block(pav[j],x+s*.159,.004,z+(j-1.5)*.572,2.62,.108,.563);
    base.put(coin,slate,x,.059,z,.72*k,.105,.72*k);
    glaze.put(bowl,left?0x4b978d:0x307384,x,0,z,k,k,k);
    for(const [y,r,c] of [[.155,.433,0x546b5f],[.483,.742,0x9bceb2],[.829,.779,0x9bceb2],
      [.889,.76,0x295e5f],[.979,.753,0xe5be71]])
      glaze.put(rim,c,x,y*k,z,r*k,r*k,r*k,ringQ);
    for(let j=0;j<16;j++){
      const a=j*PI/8,q=rot(up,a);
      for(const t of [-1,1]){
        const b=a+t*.063;
        glaze.put(sphere,j%2?0x92c8ad:0x7cb99f,x+.787*k*sin(b),.674*k,z+.787*k*cos(b),
          .034*k,.102*k,.012*k,q.clone().multiply(rot(Z,-t*.55)));
      }
      glaze.put(sphere,0xe5bd70,x+.791*k*sin(a),.622*k,z+.791*k*cos(a),.029*k,.029*k,.014*k);
    }
    pools.put(coin,0x438b93,x,level-.013,z,.699*k,.026,.699*k);
    const source=V(x+s*3.19,left?2.149:1.727,z-.426),lip=V(x+s*.309,left?1.773:1.36,z);
    const upper=V(source.x+s*.905,source.y+.659,source.z-.411);
    const pour=V(source.x-s*.169,source.y+.518,source.z);
    channel(source,lip);channel(upper,pour);
    for(const [p,h,dx] of [[lip,level,-s*.296],[pour,source.y-.061,-s*.157]]){
      const start=p.clone();start.y-=.047;
      const duration=(sqrt(.18*.18+19.62*(start.y-h))-.18)/9.81;
      springs.push({start,dx,duration});
      for(let j=-1;j<=1;j++){
        const d=.156*(j?1:1.86);
        frozen.put(crown,0xd4efef,p.x,p.y-.064-d*.5,p.z+.033*j,.031,d,.031,rot(Z,PI));
      }
    }
    for(const [dx,dz,w,h,d] of [[3.44,-.732,.597,1.85,.48],[4.35,-.692,.61,2.93,.516],
      [5.13,-.513,.47,1.561,.578],[3.428,.031,.701,1.104,.715],[2.716,-.517,.583,.639,.487],
      [2.866,.712,.631,.417,.639],[1.956,.572,.378,.233,.311],[5.552,.215,.673,.492,.54]]){
      const X=x+s*dx,Z=z+dz;
      base.put(rock,h>1.7?0x707e78:h>.9?0x879086:0x929889,X,.381*h,Z,w,.663*h,d,rot(up,random()*tau));
      obstacles.push([X,Z,Math.max(w,d)*.875]);
      bank(X-s*w*.586,Z+d*.744,.65+random()*.39);
    }
    bank(x+s*.88,z-.749,.88);bank(x+s*1.528,z-.261,.802);
  }
  base.mesh('六角景门 · 扇窗与引水竹槽',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  glaze.mesh('碧釉缸 · 缠枝莲纹',new T.MeshPhongMaterial({vertexColors:true,specular:0x778478,shininess:62}));
  const light=glow.mesh('引泉石灯',new T.MeshLambertMaterial({vertexColors:true,emissive:0xff8e35}));
  const ice=frozen.mesh('冬日 · 竹端凝冰');
  const water=pools.mesh('清泉 · 槽水与双缸',new T.MeshPhongMaterial({vertexColors:true,specular:0x8aaba9,shininess:72}));

  // Water drops leave each spout with horizontal momentum, accelerating until
  // they hit the lower rill or the jar. Rings originate at the impact point.
  const drop=new T.SphereGeometry(1,7,4);
  const spray=new T.InstancedMesh(drop,new T.MeshPhongMaterial({
    color:0xb3e8ed,emissive:0x245258,specular:0xc7fcff,shininess:75}),4*13);
  const wave=new T.InstancedMesh(new T.TorusGeometry(1,.014,5,40),
    new T.MeshBasicMaterial({color:0xd5ffed,transparent:true,opacity:.61,depthWrite:false}),6);
  spray.name='竹梢流泉';wave.name='缸中涟漪';
  spray.frustumCulled=wave.frustumCulled=false;
  for(const obj of [spray,wave]){
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(obj);
  }
  const matrix=new T.Matrix4(),r=V(),center=V(),q=new T.Quaternion();
  function rain(time){
    let count=0,w=0;
    for(const {start,dx,duration} of springs){
      const t=time/duration,vx=dx/duration;
      for(let i=0;i<13;i++){
        const k=(t+i/13)%1,dt=duration*k;
        center.set(start.x+vx*dt,start.y-.18*dt-4.905*dt*dt,start.z+.009*sin(23*dt+i));
        q.setFromUnitVectors(up,v.set(vx,-.18-9.81*dt,0).normalize());
        const a=.025-.012*k;
        spray.setMatrixAt(count++,matrix.compose(center,q,r.set(a,.029+.018*k,a)));
      }
      if(abs(dx)<.2)continue;
      center.set(start.x+dx,start.y-.18*duration-4.905*duration*duration+.003,start.z);
      for(let j=0;j<3;j++){
        const d=.039+.462*((time*.626+j/3)%1);
        wave.setMatrixAt(w++,matrix.compose(center,ringQ,r.set(d,d,.128)));
      }
    }
    spray.instanceMatrix.needsUpdate=wave.instanceMatrix.needsUpdate=true;
  }
  const green=new T.BufferGeometry();
  green.setAttribute('position',new T.Float32BufferAttribute(leaves,3));
  const colors=new T.Float32BufferAttribute(new Float32Array(leaves.length),3);
  green.setAttribute('color',colors);green.computeVertexNormals();green.computeBoundingSphere();
  const foliage=new T.Mesh(green,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  foliage.name='阶前兰草 · 窗后疏篁';group.add(foliage);
  const palettes=[
    [0x365b42,0x538445,0x8fa650,0xba89c5,0xffe9e0],
    [0x1d593d,0x438254,0x7f9941,0x8165bc,0xf8eee2],
    [0x555d31,0x9a8746,0xbd9e5a,0xd28542,0xe4b863],
    [0x475d4e,0x85998d,0xe7f3f4,0xf1f5f6,0xe3eceb]
  ].map(row=>row.map(c=>new T.Color(c)));
  let current=-1;
  function update(time,season,night=0){
    if(season!==current){
      const palette=palettes[season]||palettes[0];
      for(let i=0;i<shades.length;i++){
        const c=palette[shades[i]];colors.setXYZ(i,c.r,c.g,c.b);
      }
      colors.needsUpdate=true;current=season;
      spray.visible=wave.visible=season!==3;ice.visible=season===3;
      water.material.emissive.setHex(season===3?0xb4cfd8:0x05252b);
    }
    if(spray.visible)rain(time);
    light.material.emissiveIntensity=.17+night*(1+.042*sin(2.63*time));
  }
  function height(x,z){
    if(abs(x)>9||z> -4.2||z< -13.6)return null;
    if(abs(z-gate)<.284&&abs(x)>1.144&&abs(x)<8.733)return 4;
    if(abs(x)<1.056)return .083;
    for(const [a,b,r] of obstacles)if((x-a)**2+(z-b)**2<r*r)return 4;
    for(const [a,b,c,d] of canes){
      const dx=c-a,dz=d-b;
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      if((x-a-t*dx)**2+(z-b-t*dz)**2<.061)return 4;
    }
    if((x<0&&abs(x+2.279)<1.31&&abs(z+7.58)<1.144)||
      (x>0&&abs(x-2.339)<1.31&&abs(z+8.78)<1.144))return .059;
    return null;
  }
  for(const g of [box,sphere,post,stem,coin,crown,rock,trough,bowl,rim])g.dispose();
  update(0,0,0);return {height,update};
}
