// A garden composed to be seen through both doors of the five-bay hall.
// The lip of the raised basin, the footway and the gate share their collision
// profiles with their models. Coordinates are in metres relative to the hall.
function buildTianGarden(T,group){
  const {PI,sin,cos,abs,hypot}=Math,tau=PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
  const Z=-12.13,gate=-17.9,level=.177;
  const up=V(0,1,0),X=V(1,0,0),Y=up;
  const rot=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  const stone=0xbcb8a7,ivory=0xfff0d6,ink=0x3d4949,tile=0x526264;
  let seed=25192;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const block=new T.BoxGeometry(),shaft=new T.CylinderGeometry(1,1,1,6);
  const egg=new T.SphereGeometry(1,7,4),edge=new T.CylinderGeometry(.91,1,1,8);
  const p=V(),n=V(),rgb=new T.Color(),identity=new T.Quaternion();
  function batch(){
    const pts=[],norm=[],tint=[],tri=[];
    function put(g,c,x,y,z,w,h,d,q=identity){
      const {position,normal}=g.attributes,first=pts.length/3;
      rgb.set(c);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
        n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
        pts.push(x+p.x,y+p.y,z+p.z);norm.push(n.x,n.y,n.z);tint.push(rgb.r,rgb.g,rgb.b);
        if(!g.index)tri.push(first+i);
      }
      if(g.index)for(const i of g.index.array)tri.push(first+i);
    }
    function rod(c,a,b,r){
      const v=b.clone().sub(a),o=a.clone().lerp(b,.5);
      put(shaft,c,o.x,o.y,o.z,r,v.length(),r,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    }
    function mesh(name,options={}){
      const geo=new T.BufferGeometry();
      for(const [k,data] of [['position',pts],['normal',norm],['color',tint]])
        geo.setAttribute(k,new T.Float32BufferAttribute(data,3));
      geo.setIndex(tri);geo.computeBoundingSphere();
      const object=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,...options}));
      object.name=name;object.receiveShadow=true;group.add(object);return object;
    }
    return {put,rod,mesh};
  }
  const wall=batch(),shore=batch(),silk=batch(),pads=batch(),buds=batch(),fish=batch();
  const box=(...args)=>wall.put(block,...args);
  // A continuous cut edge, including the inside of the aperture. Both faces
  // have a second moulding, visible on the return walk from the north.
  const plaster=new T.Shape();
  const r=1.86,cy=1.46;
  const start=Math.asin((cy+.07)/r);
  plaster.moveTo(r*cos(start),-.07);
  for(const [x,y] of [[2.63,-.07],[2.63,3.97],[-2.63,3.97],[-2.63,-.07],[-r*cos(start),-.07]])plaster.lineTo(x,y);
  plaster.absarc(0,cy,r,PI+start,-start,true);
  plaster.closePath();
  const section=new T.ExtrudeGeometry(plaster,{depth:.48,curveSegments:40,bevelEnabled:false});
  wall.put(section,0xeee4ce,0,0,gate-.24,1,1,1);
  const loop=new T.TorusGeometry(r+.027,.101,8,80);
  const piping=new T.TorusGeometry(r+.166,.029,6,80);
  for(const s of [-1,1]){
    for(const [g,c] of [[loop,tile],[piping,0x89908b]])
      wall.put(g,c,0,cy,gate+s*.245,1,1,1);
    // Four open windows. Quarter-turns of the same fret form a flower.
    for(let i=0;i<2;i++){
      const x=s*(4.93+i*4.6),y=1.667;
      box(0xe7dfca,x,.397,gate,4.6,.93,.38);
      box(0xeee5d1,x,2.825,gate,4.6,.718,.38);
      box(0x7c8580,x,.154,gate,4.6,.376,.443);
      for(const t of [-1,1]){
        box(0xeee5d1,x+t*1.683,y,gate,1.234,1.612,.38);
        box(tile,x+t*1.064,y,gate,.102,1.691,.42);
        box(ink,x,y+t*.803,gate,2.27,.095,.467);
        box(stone,x,y+t*.899,gate,2.45,.113,.526);
        box(ink,x+t*.669,y,gate,.052,1.56,.104);
        for(const j of [-1,1]){
          box(ink,x+t*.857,y+.493*j,gate,.37,.057,.1);
          wall.rod(ink,V(x+t*.669,y+.447*j,gate),V(x+t*.383,y+.753*j,gate),.029);
        }
      }
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        const pt=(b,d)=>V(x+d*cos(b),y+d*sin(b),gate);
        wall.rod(tile,pt(a,.256),pt(a+PI/4,.256),.031);
        wall.rod(ink,pt(a,.256),pt(a+.231,.638),.026);
        wall.rod(ink,pt(a,.256),pt(a-.231,.638),.026);
        wall.rod(ink,pt(a+.231,.638),pt(a+PI/4-.231,.638),.026);
      }
    }
    box(tile,11.791*s,1.56,gate,.237,3.287,.503);
    box(stone,11.791*s,3.231,gate,.411,.096,.594);
  }
  // The roof rises over the central ring. Rounded pan tiles project over
  // both sides of the plaster, so the coping reads cleanly in silhouette.
  function cap(x,y,w){
    box(ink,x,y,gate,w,.158,.559);
    box(tile,x,y+.104,gate,w+.11,.071,.841);
    box(ink,x,y+.208,gate,w+.17,.092,.141);
    const count=Math.ceil(w/.204);
    for(let i=0;i<count;i++){
      const a=x+w*((i+.5)/count-.5);
      wall.rod(i%3?tile:0x637175,V(a,y+.14,gate-.451),V(a,y+.14,gate+.451),.063);
    }
  }
  cap(0,3.946,5.65);for(const s of [-1,1])cap(s*7.287,3.166,9.31);
  box(stone,0,.047,gate,2.165,.136,.943);
  wall.mesh('天然图画 · 月门与海棠漏窗');

  // Use a non-circular basin with a low stone rim. The water surface is
  // opaque so the original ground beneath it never shows through.
  const radial=a=>1+.072*sin(3*a+.11)+.062*cos(5*a+.44)+.037*sin(7*a);
  const outline=a=>V(8.25*cos(a)*radial(a),level,Z+3.24*sin(a)*radial(a));
  const basin=[0,level,Z],faces=[];
  const N=88;
  for(let i=0;i<N;i++){
    const a=outline(i*tau/N),b=outline((i+1)*tau/N),d=b.clone().sub(a),o=a.clone().lerp(b,.5);
    basin.push(a.x,a.y,a.z);faces.push(0,(i+1)%N+1,i+1);
    if(abs(o.x)<1.04)continue;
    const turn=rot(Y,-Math.atan2(d.z,d.x));
    shore.put(block,0x717d78,o.x,.047,o.z,d.length()+.071,.292,.279,turn);
    shore.put(block,i%3===0?stone:0xb1b2a6,o.x,.216,o.z,d.length()+.024,.084,.362,turn);
  }
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(basin,3));
  surface.setIndex(faces);surface.computeVertexNormals();
  const clock={value:0},ice={value:0};
  const jade=new T.MeshPhongMaterial({color:0x4a968b,shininess:52,specular:0x7eb4b2});
  jade.onBeforeCompile=shader=>{
    shader.uniforms.tianClock=clock;shader.uniforms.tianIce=ice;
    shader.vertexShader='varying vec2 pondXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npondXZ = position.xz;');
    shader.fragmentShader='varying vec2 pondXZ;uniform float tianClock,tianIce;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p = pondXZ+vec2(0.,12.13);
      float t = tianClock*(1.-tianIce);
      float wave = sin(p.x*8.7+t*.96+sin(p.y*9.)) + sin(23.*p.y + sin(p.x*5.+t) - t*1.42);
      vec2 q = vec2(abs(p.x),p.y) - vec2(3.37+.66*sign(p.x),.27);
      float d = length(q);
      float ring = sin(32.*d-t*5.+.19*wave)*max(0.,1.-d*.71);
      float rim = .65+.26*smoothstep(0.,1.1,abs(p.x)-.76)-.31*dot(p/vec2(9.,3.9),p/vec2(9.,3.9));
      diffuseColor.rgb *= rim + .047*wave;
      diffuseColor.rgb += .22*smoothstep(1.82,2.,wave) + vec3(.27,.39,.39)*max(0.,ring);
    `);
  };
  const water=new T.Mesh(surface,jade);water.name='浅池 · 双漪';group.add(water);
  // The rectangular joints are narrow enough for a continuous walk. Varying
  // end lengths make the causeway resemble individually laid stepping stones.
  const paving=[0xb5b3a4,0xc6c4b6,0xa9afa8,0xb7bba8];
  for(let i=0;i<11;i++){
    const z=-8.398-.77*i,w=1.15+.111*sin(i*2.84),x=.074*sin(2*i);
    shore.put(block,0x737e75,x,.056,z,w*1.74,.358,.648);
    shore.put(block,paving[i%4],x,.265,z,w*2,.141,.708);
    shore.put(block,0xd6d4c3,x,.336,z+.331,w*1.994,.006,.027);
  }
  for(const [z,h] of [[-6.398,.115],[-7.04,.147],[-7.68,.229],[-16.756,.231],
                        [-17.332,.151],[-18.679,.115],[-19.318,.097],[-19.96,.085]])
    shore.put(block,stone,0,h/2-.04,z,2.113,h+.08,.623);

  // Lotus pads, darting carp and flowers, each sharing a single draw.
  const leaf=new T.CircleGeometry(1,14,0,tau-.24);
  const rim=leaf.attributes.position;
  for(let j=1;j<rim.count;j++)rim.setZ(j,.121+.051*sin(j*1.76));
  leaf.computeVertexNormals();
  for(const [x,z] of [[-2.47,-10.6],[-5.53,-12.4],[-3.36,-13.94],[2.89,-13.77],[5.15,-10.79],[6.6,-12.27]]){
    for(let j=0;j<9;j++){
      const a=j*2.398,k=.268*Math.sqrt(j),w=.176+.137*rnd(),h=level+.033+.163*rnd();
      const b=V(x+cos(a)*k,h,z+sin(a)*k);
      pads.rod(0x49734d,V(b.x-.066,level-.011,b.z),b,.009);
      pads.put(leaf,[0x487847,0x789f59,0x629441][j%3],b.x,h,b.z,w,w,w,rot(Y,a).multiply(rot(X,-PI/2+.259*sin(j))));
    }
    buds.rod(0x688547,V(x,level-.02,z),V(x,.651,z),.014);
    for(let j=0;j<14;j++){
      const a=2.398*j,w=j<9?.107:.055;
      buds.put(egg,j<9?0xf18499:0xffcfce,x+w*sin(a),j<9?.621:.675,z+w*cos(a),.065,.124,.032,
        rot(Y,a).multiply(rot(X,j<9?.981:.436)));
    }
    buds.put(egg,0xffc55e,x,.711,z,.053,.059,.053);
  }
  const foliage=pads.mesh('浮叶',{side:T.DoubleSide}),lotus=buds.mesh('夏荷');
  fish.put(egg,0xef6826,0,0,0,.218,.038,.067);
  fish.put(egg,0xffead0,.057,.014,0,.077,.028,.061);
  for(const s of [-1,1]){
    fish.put(egg,0xf28c41,-.217,0,s*.036,.092,.014,.039,rot(Y,s*.53));
    fish.put(egg,0x422c20,.146,.024,.031*s,.013,.011,.013);
  }
  const koi=fish.mesh('双鲤 · 汀步西'),twin=koi.clone();
  twin.name='双鲤 · 汀步东';group.add(twin);

  const obstacles=[];
  function lantern(x,z){
    for(const [y,w,h,c] of [[.11,.316,.275,tile],[.239,.286,.102,stone],[.447,.136,.414,tile],
      [.66,.293,.08,stone],[1.098,.285,.088,ink],[1.174,.218,.103,tile],[1.27,.119,.126,stone]]){
      shore.put(edge,c,x,y,z,w,h,w,rot(Y,PI/8));
    }
    shore.put(egg,stone,x,1.389,z,.073,.11,.073);
    silk.put(block,0xffd993,x,.867,z,.289,.375,.289);
    for(const s of [-1,1])for(const t of [-1,1]){
      shore.put(block,ink,x+s*.156,.861,z+t*.156,.048,.419,.048);
      shore.put(block,tile,x+s*.15,.831,z+t*.047,.026,.269,.016);
      shore.put(block,tile,x+t*.047,.831,z+s*.15,.016,.269,.026);
    }
    obstacles.push([x,z,.304]);
  }
  lantern(-1.76,-8.09);lantern(1.777,-16.436);
  const lamps=silk.mesh('汀步 · 双灯',{emissive:0xff8d27});
  // Eroded stone ribs leave irregular pinholes under the tree canopies.
  const rock=new T.IcosahedronGeometry(1,1);
  const pos=rock.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const k=1+.13*cos(x*7.17+y*4.32)*sin(6.23*z+2.12*y)+.079*sin(10*y-3*z);
    pos.setXYZ(i,k*x+.139*y,k*y,k*z);
  }
  rock.computeVertexNormals();
  function crag(x,z,k){
    for(const [a,y,b,w,h,d] of [[0,.233,0,.719,.422,.45],[-.378,.788,0,.247,.74,.277],
      [.233,.76,0,.206,.608,.29],[.12,1.264,-.02,.576,.224,.298],[-.109,1.497,.036,.292,.486,.245],
      [.494,.28,.204,.226,.524,.26]]){
      shore.put(rock,y>1.38?0x9ba58a:y>.73?0x828d82:0x687771,x+k*a,k*y,z+k*b,k*w,k*h,k*d);
    }
    obstacles.push([x,z,.659*k]);
  }
  crag(-3.49,-16.241,.876);crag(4.557,-15.97,1.14);
  crag(8.313,-10.031,.922);crag(-8.956,-11.22,1.233);crag(-5.829,-8.57,.654);
  // Mixed leaf and blossom sprays on a loose, leaning framework. Only their
  // colours change at a season boundary, not the geometry or the walk mesh.
  const coords=[],indices=[],types=[],value=[];
  function petal(o,a,d,h,w,type){
    const side=V(-w*sin(a),w*(rnd()-.48),w*cos(a));
    const tip=o.clone().add(V(d*cos(a),h,d*sin(a))),mid=o.clone().lerp(tip,.57);
    mid.y+=d*.183;
    const u=types.length,k=.8+.22*rnd();
    for(const v of [o,mid.clone().add(side),tip,mid.sub(side)]){
      coords.push(v.x,v.y,v.z);types.push(type);
    }
    value.push(.69*k,k,1.1*k,k*.89);
    indices.push(u,u+1,u+2,u,u+2,u+3);
  }
  function spray(o,k){
    for(let j=0;j<16;j++){
      const a=j*2.399,r=.312*k*rnd();
      const b=o.clone().add(V(r*cos(a),k*(rnd()-.5)*.367,r*sin(a)));
      petal(b,a,k*(.123+.201*rnd()),k*(.328*rnd()-.16),k*.082,j%2);
      if(j%6===0)for(let m=0;m<5;m++)petal(b,a+tau*m/5,.091*k,.031*k,.039*k,2);
    }
  }
  function tree(x,z,k,direction){
    let a=V(x,-.065,z);
    for(let j=0;j<6;j++){
      const b=a.clone().add(V(direction*k*(j%2?.337:-.143),k*(.568+rnd()*.239),.246*k*sin(j*2.3)));
      shore.rod(0x503e32,a,b,k*(.166-.021*j));
      if(j>0)for(let t=0;t<3;t++){
        const angle=j*1.94+t*tau/3;
        const c=b.clone().add(V(k*.798*cos(angle),k*(.275+rnd()*.46),k*.651*sin(angle)));
        shore.rod(0x604632,b,c,k*.049);
        for(let f=-1;f<=1;f++){
          const v=angle+f*.816;
          const e=c.clone().add(V(k*.754*cos(v),k*(rnd()-.21)*.672,k*.756*sin(v)));
          shore.rod(0x664834,c,e,k*.023);spray(e,k);
          spray(c.clone().lerp(e,.48),k*.72);
        }
      }
      a=b;
    }
    obstacles.push([x,z,.316*k]);
  }
  tree(-4.85,-16.26,1.195,1);tree(8.995,-14.15,.853,-1);
  tree(2.643,-19.916,.937,-1);
  for(const [x,z] of [[-8.629,-15.945],[3.569,-16.619],[-9.419,-10.133],[9.835,-9.483]]){
    for(let j=0;j<7;j++){
      const a=V(x+.76*(rnd()-.5),-.04,z+.551*(rnd()-.5));
      const b=a.clone().add(V(.98*(rnd()-.5),2.742+1.697*rnd(),.551*(rnd()-.5)));
      shore.rod(0x637547,a,b,.023);
      for(let t=3;t<8;t++){
        const o=a.clone().lerp(b,t/8);
        for(let i=0;i<7;i++)petal(o,j+t*2.399+i*.322,.218+.244*rnd(),.21-.39*rnd(),.034,3);
      }
    }
    obstacles.push([x,z,.415]);
  }
  for(let i=0;i<N;i++){
    const o=outline(i*tau/N);
    if(abs(o.x)<2||sin(4.2*i)<-.063)continue;
    o.x*=1.056;o.y=.022;o.z=Z+(o.z-Z)*1.123;
    for(let j=0;j<21;j++)petal(o,2.399*j,.126+.368*rnd(),.094+.449*rnd(),.038,j%3?3:4);
    shore.put(rock,i%2?0x848873:0x7c897a,o.x,.079,o.z,.239,.22*rnd()+.133,.262,rot(Y,i));
  }
  shore.mesh('汀步 · 沿池山石与竹木');
  const leaves=new T.BufferGeometry(),colors=new T.BufferAttribute(new Float32Array(coords.length),3);
  leaves.setAttribute('position',new T.Float32BufferAttribute(coords,3));leaves.setAttribute('color',colors);
  leaves.setIndex(indices);leaves.computeVertexNormals();
  const canopy=new T.Mesh(leaves,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  canopy.name='隔水花枝 · 四时';group.add(canopy);
  const palettes=[
    [0xe991a3,0xffc1c7,0xffe4d8,0x518344,0x8fab57],
    [0x528444,0x83ab59,0xc2d478,0x3e7640,0x769547],
    [0xbb381e,0xe37b2e,0xffbf52,0x70834a,0xce9947],
    [0x858b87,0xd6e0df,0xfffdf1,0x72938b,0xe7ece7]
  ].map(row=>row.map(c=>new T.Color(c)));
  let current=-1;
  function update(time,season,night=0){
    const winter=season===3;
    if(season!==current&&palettes[season]){
      current=season;
      for(let i=0;i<types.length;i++){
        const c=palettes[season][types[i]],v=value[i];colors.setXYZ(i,c.r*v,c.g*v,c.b*v);
      }
      colors.needsUpdate=true;
      foliage.visible=koi.visible=twin.visible=!winter;lotus.visible=season===1;
      ice.value=winter?1:0;jade.color.set(winter?0xbbd6d9:0x579e94);
      foliage.material.color.set(season===2?0xe59948:0xffffff);
    }
    clock.value=time;lamps.material.emissiveIntensity=.16+night*(1+.044*sin(time*3));
    if(winter)return;
    foliage.position.y=.012*sin(time*1.619);lotus.position.y=foliage.position.y;
    for(const f of [koi,twin]){
      const s=f===koi?-1:1,a=time*.439+s*1.42;
      f.position.set(s*3.58+1.469*cos(a),level+.003,Z+.704*sin(a));
      f.rotation.y=Math.atan2(-.704*cos(a),-1.469*sin(a))+.093*sin(4.5*time);
    }
  }
  function height(x,z){
    if(abs(x)>12.2||z> -6.06||z< -20.5)return null;
    if(abs(z-gate)<.328&&abs(x)<11.91&&abs(x)>1.06)return 4;
    for(const [a,b,r] of obstacles)if((x-a)**2+(z-b)**2<r*r)return 4;
    if(abs(x)<=1.043){
      if(z> -6.72)return .115;
      if(z> -7.36)return .147;
      if(z> -8.006)return .229;
      if(z> -16.465)return .336;
      if(z> -17.045)return .231;
      if(z> -17.52)return .151;
      if(z> -19)return .115;
      if(z> -19.64)return .097;
      if(z> -20.28)return .085;
    }
    const a=x/8.25,b=(z-Z)/3.24;
    if(hypot(a,b)<radial(Math.atan2(b,a))+.018)return 4;
    return null;
  }
  for(const g of [block,shaft,egg,edge,section,loop,piping,leaf,rock])g.dispose();
  update(0,0,0);return {height,update};
}
