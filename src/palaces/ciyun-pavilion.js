// 依《四十景》慈云普护图中塔东重楼的轮廓、配色与临水朝向创作。
// 尺度和室内陈设为游览设计，原点沿用北岸塔心，+z 向水。
function buildCiyunPavilion(T,root){
  const {abs,sin,cos,PI,hypot}=Math,X=14,Z=-3;
  const house=new T.Group();house.name='慈云普护 · 临水重楼';
  house.position.set(X,0,Z);root.add(house);
  const V=(x,y,z)=>new T.Vector3(x,y,z),p=V(),rgb=new T.Color();
  const Y=V(0,1,0),rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
  const unit=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,10);
  const hex=new T.CylinderGeometry(1,1,1,6),bud=new T.SphereGeometry(1,7,5);
  const petal=new T.IcosahedronGeometry(1,0);
  const stone=0xdbd5c2,ash=0xa5a99e,white=0xf2ead3,slate=0x405356;
  const red=0x9f3a24,wine=0x69231e,wood=0x532c21,gold=0xe4b365;
  const jade=0x357366,blue=0x1e4851,pale=0x79a68a;
  const paint=new T.MeshLambertMaterial({vertexColors:true,emissive:0x100c07});
  const silk=new T.MeshLambertMaterial({vertexColors:true,emissive:0xff862b});
  const foliage=new T.MeshLambertMaterial({vertexColors:true});
  const tiles=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});

  // One bay model is turned through 180 degrees for the opposing facades.
  // The curved roof uses indexed strips. Only seasonal tints change after build.
  function batch(){
    const xyz=[],colors=[],index=[];
    function point(x,y,z,c){
      xyz.push(x,y,z);rgb.setHex(c);colors.push(rgb.r,rgb.g,rgb.b);
    }
    function put(shape,c,x,y,z,w,h,d,q){
      const a=shape.attributes.position,base=xyz.length/3;
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i);p.set(p.x*w,p.y*h,p.z*d);
        if(q)p.applyQuaternion(q);
        point(x+p.x,y+p.y,z+p.z,c);
        if(!shape.index)index.push(base+i);
      }
      if(shape.index)for(const i of shape.index.array)index.push(base+i);
    }
    function rod(c,r,a,b,shape=hex){
      const dir=b.clone().sub(a),mid=a.clone().lerp(b,.5);
      put(shape,c,mid.x,mid.y,mid.z,r,dir.length(),r,new T.Quaternion().setFromUnitVectors(Y,dir.normalize()));
    }
    function sheet(m,n,f){
      const base=xyz.length/3;
      for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
        f(point,i,j);
        if(i<m&&j<n){
          const a=base+j*(m+1)+i,b=a+m+1;
          index.push(a,b,a+1,a+1,b,b+1);
        }
      }
    }
    function finish(name,material,pair=false){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
      const obj=pair?new T.InstancedMesh(g,material,2):new T.Mesh(g,material);
      if(pair)obj.setMatrixAt(1,new T.Matrix4().makeRotationY(PI));
      obj.name=name;obj.receiveShadow=true;house.add(obj);
    }
    return {put,rod,sheet,finish};
  }
  const room=batch(),face=batch(),roof=batch(),lamps=batch(),flowers=batch();
  const block=(...a)=>room.put(unit,...a),box=(...a)=>face.put(unit,...a);
  const round=(c,x,y,z,r,h)=>face.put(pole,c,x,y,z,r,h,r);
  const paired=[-1,1],row=[-4.36,-2.84,-1.32,1.32,2.84,4.36];

  // Shallow stone steps leave the whole central bay open to both shores.
  block(ash,0,.165,0,9.93,.38,5.12);
  block(stone,0,.364,0,10,.108,5.2);
  for(let i=0;i<12;i++)block(i%2?0xc7c0ac:0xcbc5b4,(i-5.5)*.792,.416,0,.785,.008,4.93);
  for(let i=0;i<2;i++){
    const h=.14*(2-i),z=2.81+i*.42;
    box(ash,0,h/2-.02,z,3.19,h+.04,.42);
    box(stone,0,h-.026,z,3.238,.052,.423);
  }
  for(const x of row)for(const h of [.42,3.58]){
    round(stone,x,h+.081,2.12,.186,.162);
    round(gold,x,h+.187,2.12,.134,.049);
    round(red,x,h+1.397,2.12,.112,2.406);
    round(wine,x,h+2.51,2.12,.132,.122);
    round(gold,x,h+2.45,2.12,.137,.031);
    // Crossed bracket arms and painted square bearings.
    box(blue,x,h+2.63,2.12,.35,.156,.41);
    box(pale,x,h+2.727,2.14,.63,.078,.266);
    box(jade,x,h+2.825,2.235,.187,.127,.979);
    for(const s of paired){
      box(gold,x+s*.24,h+2.787,2.14,.116,.057,.163);
      box(blue,x+s*.24,h+2.836,2.14,.153,.059,.189);
    }
  }
  for(const h of [.42,3.58]){
    box(wine,0,h+2.6,2.12,9.12,.15,.168);
    box(jade,0,h+2.744,2.1,9.1,.167,.176);
    box(gold,0,h+2.695,2.1,9.11,.023,.185);
    box(blue,0,h+2.948,2.278,9.61,.159,.48);
    for(let i=-6;i<=6;i++){
      const x=i*.677;
      box(pale,x,h+2.75,2.192,.113,.113,.018,rot(0,0,PI/4));
      box(gold,x,h+2.75,2.208,.062,.062,.018,rot(0,0,PI/4));
    }
    for(const x of row)block(wood,x,h+2.773,0,.155,.288,4.379);
    for(let i=-5;i<=5;i++)block(i%2?0x816041:0x765132,i*.81,h+2.957,0,.801,.092,4.26);
  }
  block(wood,0,3.48,0,9.69,.2,4.955);
  block(blue,0,3.5,0,9.74,.064,5.01);
  block(stone,0,3.559,0,9.81,.037,5.034);
  block(blue,0,6.583,0,9.844,.156,4.975);
  block(wood,0,6.647,0,10.08,.105,5.106);

  // Front and rear screens sit behind the columns. Leave an unobstructed
  // view through both openings and open lattice above the white sill walls.
  for(const h of [.42,3.58]){
    for(const s of paired){
      const x=2.83*s;
      box(white,x,h+.362,1.41,3.206,.724,.12);
      box(ash,x,h+.063,1.41,3.241,.125,.157);
      box(wine,x,h+.75,1.41,3.243,.105,.19);
      box(red,x,h+2.406,1.41,3.24,.312,.156);
      box(jade,x,h+2.339,1.41,3.249,.128,.163);
      box(gold,x,h+2.313,1.41,3.241,.018,.17);
      if(h>1)lamps.put(unit,0xffdc99,x,h+1.512,1.364,3.08,1.48,.023);
      for(let i=-2;i<=2;i++){
        const a=x+i*.765;
        box(wine,a,h+1.546,1.41,.079,1.524,.136);
        if(i<2){
          const u=a+.3825;
          box(red,u,h+2.031,1.411,.737,.05,.081);
          box(jade,u,h+2.145,1.41,.149,.149,.077,rot(0,0,PI/4));
          box(gold,u,h+2.145,1.41,.085,.085,.084,rot(0,0,PI/4));
          if(h>1)box(wood,u,h+1.394,1.41,.029,1.223,.078);
        }
      }
      box(red,s*1.23,h+1.291,1.41,.14,2.582,.226);
      box(gold,s*1.176,h+1.291,1.41,.018,2.578,.232);
    }
    // East and west gables each have a framed garden window.
    box(white,4.36,h+.389,0,.149,.778,4.24);
    box(wine,4.36,h+.785,0,.193,.09,4.23);
    box(white,4.36,h+2.437,0,.153,.74,4.25);
    box(wine,4.36,h+2.058,0,.189,.096,4.21);
    for(const s of paired){
      box(white,4.36,h+1.421,s*1.506,.148,1.273,1.219);
      box(red,4.36,h+1.413,s*.891,.195,1.251,.096);
      box(jade,4.36,h+1.413,s*.698,.155,1.249,.031);
      box(jade,4.36,h+1.413+s*.46,0,.155,.038,1.793);
    }
    box(blue,0,h+2.501,1.41,2.43,.213,.215);
    box(gold,0,h+2.429,1.41,2.43,.027,.22);
  }

  // The upper walkway is a viewing gallery in the elevation only.
  for(const h of [.42,3.58]){
    for(let j=0;j<5;j++){
      if(j===2 && h<1)continue;
      const x=(row[j]+row[j+1])/2,w=row[j+1]-row[j],n=j===2?6:4;
      box(red,x,h+.155,2.209,w,.111,.092);
      box(wine,x,h+.747,2.209,w,.088,.097);
      box(gold,x,h+.781,2.209,w,.018,.106);
      for(let i=0;i<n;i++)box(red,row[j]+w*(i+.5)/n,h+.441,2.209,.052,.564,.052);
    }
    for(const s of paired)box(wine,4.385,h+.48,s*1.762,.071,.585,.656);
    for(const s of paired){
      const x=s*1.769,y=h+2.151,z=2.41;
      box(wood,x,h+2.616,2.244,.055,.062,.47);
      round(gold,x,y+.318,z,.013,.298);
      lamps.put(hex,0xff8d38,x,y,z,.121,.292,.121);
      for(const b of paired){
        round(wine,x,y+b*.169,z,.133,.038);
        round(gold,x,y+b*.143,z,.129,.021);
      }
      round(jade,x,y-.207,z,.041,.052);
      round(red,x,y-.292,z,.024,.122);
    }
  }

  // Swept grey-tile roof. Raised courses and the upturned gable ends
  // share one profile so the ridge, drip edge and verge mouldings meet.
  const span=t=>4.944+.652*t*t;
  const rise=(u,t)=>6.502+1.792*(1-t)**1.52+.071*(1-t)+(.128+.33*t*t)*u**8;
  const point=(u,t)=>V(u*span(t),rise(u,t),3.052*t);
  const courses=46,rows=14;
  roof.sheet(courses*4,rows,(add,i,j)=>{
    const t=j/rows,u=i/(2*courses)-1,k=i%4;
    const a=point(u,t);
    add(a.x,a.y+[.069,.015,0,.015][k],a.z,k===0?0x7d9391:k===2?0x43565a:0x586e70);
  });
  for(let i=0;i<=courses;i++){
    const a=point(i*2/courses-1,1);
    face.put(hex,slate,a.x,a.y-.011,a.z,.081,.101,.081,rot(PI/2,0,0));
    face.put(hex,0x82978b,a.x,a.y-.011,a.z+.053,.051,.009,.051,rot(PI/2,0,0));
  }
  for(let i=0;i<24;i++){
    const a=point(i/12-1,1),b=point((i+1)/12-1,1);
    a.y-=.084;b.y-=.084;
    face.rod(blue,.092,a,b);
    a.y-=.094;b.y-=.094;
    face.rod(pale,.036,a,b);
  }
  for(const s of paired){
    for(let j=0;j<rows;j++){
      const a=point(s,j/rows),b=point(s,(j+1)/rows);
      face.rod(slate,.111,a,b);
      a.y+=.071;b.y+=.071;
      face.rod(0xa8af9b,.054,a,b);
    }
    for(let j=0;j<9;j++){
      const z=j/10,u=4.412/span(z),v=4.412/span(z+.1);
      const b=V(4.412,rise(u,z),3.052*z*s);
      const c=V(4.412,rise(v,z+.1),3.052*(z+.1)*s);
      face.rod(wood,.069,b,c);
    }
  }
  // Fill each gable below the roof. The hipped tips turn away from the eave.
  roof.sheet(18,1,(add,i,j)=>{
    const t=abs(i-9)/10;
    add(4.411,j?rise(4.411/span(t),t):6.58,(i-9)*.3052,white);
  });
  for(let j=0;j<16;j++){
    const a=point(j/16,0),b=point((j+1)/16,0);
    face.rod(slate,.144,a,b);
    a.y+=.11;b.y+=.11;
    face.rod(0x99a895,.061,a,b);
  }
  face.rod(slate,.114,V(4.92,8.479,0),V(5.043,8.766,0));
  face.put(bud,slate,5.044,8.772,0,.102,.099,.101);

  // A tea tray, a folded album and a flower vessel occupy the east bay.
  // The long timber seat opposite is low enough to see the pond over it.
  for(const s of paired){
    const x=s*3.374,y=s>0?1.214:.888;
    block(wood,x,y,0,.817,.092,1.758);
    block(0xa45d38,x,y+.059,0,.756,.025,1.691);
    for(const a of paired)for(const b of paired){
      block(wine,x+a*.321,(y+.41)/2,b*.75,.077,y-.406,.082);
      block(gold,x+a*.321,.534,b*.75,.08,.022,.087);
    }
    for(const b of paired)block(wine,x,y-.114,b*.75,.663,.131,.068);
  }
  block(blue,3.345,1.314,.511,.505,.052,.313);
  block(white,3.345,1.344,.511,.482,.016,.291);
  block(wood,3.345,1.354,.511,.02,.007,.289);
  for(let i=0;i<4;i++)block(ash,3.193+.037*i,1.356,.511,.01,.006,.208);
  room.put(bud,0x97b4a2,3.47,1.429,-.466,.14,.174,.14);
  room.put(pole,0x53827d,3.47,1.58,-.466,.073,.142,.073);
  room.put(pole,gold,3.47,1.649,-.466,.085,.016,.085);
  for(const x of [3.224,3.548]){
    room.put(pole,white,x,1.338,.026,.068,.103,.068);
    room.put(pole,0x895335,x,1.391,.026,.059,.005,.059);
  }
  for(let i=-1;i<=1;i++){
    const tip=V(3.47+i*.192,2.203-.174*abs(i),-.466+i*.081);
    room.rod(jade,.008,V(3.47,1.644,-.466),tip);
    flowers.put(bud,0xffe9ac,tip.x,tip.y,tip.z,.081,.054,.071);
  }

  // Sparse crowns flank the approach. Their centres remain outside the
  // north-south vista, even in spring when the pale flowers are most visible.
  const trees=[[-4.63,4.85,2.53],[4.64,5.13,2.08],[3.38,-5.37,3.47],[-3.67,-5.918,3.85]];
  let seed=1744;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(const [x,z,h] of trees){
    const foot=V(x,0,z),knee=V(x+.16,h*.31,z+.08),fork=V(x-.07,h*.68,z-.095);
    room.rod(wood,.087,foot,knee);room.rod(wood,.06,knee,fork);
    for(let j=0;j<8;j++){
      const a=j*PI*.75,b=.414+.28*rand();
      const tip=V(x+cos(a)*b,h*(.71+.079*(j%4)),z+sin(a)*b);
      const mid=V((tip.x+x)/2,tip.y-.45,(tip.z+z)/2);
      room.rod(wood,.034,j%2?fork:knee,mid);room.rod(wood,.019,mid,tip);
      for(let i=0;i<8;i++){
        const q=i*PI/4,d=.411*rand();
        flowers.put(petal,i%3?0xf5e5d6:0xc9ae97,tip.x+d*cos(q),tip.y+.22*rand(),tip.z+d*sin(q),
          .19+.1*rand(),.137+.118*rand(),.233,rot(rand(),q,.14));
      }
    }
    for(let j=0;j<8;j++){
      const a=PI/4*j;
      room.put(petal,j%3?0x69804a:0x68746a,x+.27*cos(a),.12+.14*rand(),z+.248*sin(a),.2,.179,.193);
    }
  }
  room.finish('石座、梁枋与窗下茶案',paint);
  face.finish('朱柱、白槛与青绿围廊',paint,true);
  roof.finish('灰瓦与山墙',tiles,true);
  lamps.finish('明窗和廊灯',silk,true);
  flowers.finish('水畔花枝',foliage);
  for(const shape of [unit,pole,hex,bud,petal])shape.dispose();

  function height(x,z){
    x-=X;z-=Z;
    const a=abs(x),b=abs(z);
    if(a>5 || b>6.6)return null;
    if(b>2.6){
      if(a<=1.619 && b<=3.44)return b<=3.02?.28:.14;
      for(const [u,v] of trees)if(hypot(x-u,z-v)<.456)return 4;
      return null;
    }
    if(abs(a-4.36)<.108 && b<2.21)return 4;
    if(a>1.15 && a<4.455 && (abs(b-1.41)<.119 || abs(b-2.209)<.076))return 4;
    if(a>=1.15 && (hypot(a-1.32,b-2.12)<.191 || hypot(a-2.84,b-2.12)<.191 || hypot(a-4.36,b-2.12)<.191))return 4;
    if(abs(a-3.374)<.42 && b<.888)return 4;
    return .42;
  }
  let previous=-1;
  function update(time,season,night){
    if(season!==previous){
      previous=season;
      foliage.color.setHex([0xffcdd6,0x799653,0xe9a34a,0xe2edec][season]);
      tiles.color.setHex(season===3?0xdde6e9:0xffffff);
    }
    silk.emissiveIntensity=.082+night*(.851+.026*sin(time*2.438));
  }
  update(0,0,0);
  return {height,update};
}
