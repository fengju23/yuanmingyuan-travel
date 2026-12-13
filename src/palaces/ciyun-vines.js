// 慈云普护图咏左下的灰瓦小轩与藤架。以图中轮廓取形，轩内格扇、坐凳和藤花为游览创作。
function buildCiyunVines(T,root){
  const {abs,PI,cos,sin}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
  const X=V(1,0,0),Y=V(0,1,0),color=new T.Color();
  const red=0x973f29,wood=0x683827,walnut=0x4b3627,azure=0x436960,brass=0xc09148;
  const stone=0xc9c5b1,ash=0x838980,white=0xf2e6cb,ink=0x354841;
  const floor=.104,mid=5.24;
  let seed=1707;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function batch(){
    const pos=[],idx=[],rgb=[];
    function face(c,a,b,d,e){
      const k=pos.length/3;color.setHex(c);
      for(const v of e?[a,b,d,e]:[a,b,d]){
        pos.push(v.x,v.y,v.z);rgb.push(color.r,color.g,color.b);
      }
      idx.push(k,k+1,k+2);if(e)idx.push(k,k+2,k+3);
    }
    function block(c,x,y,z,w,h,d){
      const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,s=z+d/2;
      const a=V(l,b,n),f=V(r,b,n),g=V(r,t,n),u=V(l,t,n);
      const i=V(l,b,s),j=V(r,b,s),k=V(r,t,s),m=V(l,t,s);
      face(c,i,j,k,m);face(c,f,a,u,g);face(c,a,i,m,u);
      face(c,j,f,g,k);face(c,m,k,g,u);face(c,a,f,j,i);
    }
    function pole(c,a,b,r,t=r,sides=5){
      const axis=b.clone().sub(a).normalize(),u=axis.clone().cross(abs(axis.y)>.9?X:Y).normalize();
      const v=axis.clone().cross(u);
      let f=a.clone().addScaledVector(u,r),g=b.clone().addScaledVector(u,t);
      for(let i=1;i<=sides;i++){
        const angle=i*PI*2/sides,h=u.clone().multiplyScalar(cos(angle)).addScaledVector(v,sin(angle));
        const s=a.clone().addScaledVector(h,r),z=b.clone().addScaledVector(h,t);
        face(c,f,s,z,g);f=s;g=z;
      }
    }
    function finish(name){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
      const m=new T.Mesh(g,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:7,specular:0x232018}));
      m.receiveShadow=true;m.name=name;root.add(m);return m;
    }
    return {face,block,pole,finish};
  }
  const room=batch(),tiles=batch(),vines=batch(),bloom=batch();
  const {block,pole,face}=room;
  block(ash,5.423,.005,20.95,4.464,.17,6.74);
  for(let j=0;j<12;j++)for(let i=0;i<4;i++){
    block([0xbebba9,0xcac7b9,0xc8c4b0,0xb3b4a9][(i+j*3)%4],
      3.749+i*1.116,.096,17.58+(j+.5)*6.74/12,1.106,.016,6.74/12-.009);
  }
  for(const s of [-1,1]){
    block(ink,mid+s*1.128,.105,20.95,.039,.012,6.74);
    block(stone,mid+s*1.182,.106,20.95,.066,.012,6.74);
  }
  // 两扇门的明间敞开，柱间格心镂空，坐凳沿西墙让出视线。
  for(const z of [18.02,20.915]){
    for(const x of [3.395,4.234,6.246,7.418]){
      block(stone,x,.214,z,.231,.219,.228);
      pole(red,V(x,.266,z),V(x,2.673,z),.084,.084,8);
      block(wood,x,2.475,z,.21,.212,.21);
      for(const y of [.348,2.353])block(brass,x,y,z,.175,.043,.175);
    }
    block(wood,5.407,2.597,z,4.197,.166,.201);
    block(azure,mid,2.461,z,1.941,.164,.148);
    block(brass,mid,2.39,z,1.947,.02,.152);
    for(const [l,r] of [[3.462,4.19],[6.311,7.362]]){
      const c=(l+r)/2,w=r-l;
      block(wood,c,.499,z,w,.746,.104);block(red,c,.499,z,w-.123,.562,.127);
      for(const y of [.939,1.168,2.129,2.381])block(red,c,y,z,w,.082,.092);
      for(let i=1;i<6;i++){
        const x=l+w*i/6;
        block(i===3?wood:red,x,1.654,z,.026,1.37,.037);
      }
    }
  }
  for(const x of [3.395,7.418]){
    block(ash,x,.233,19.46,.177,.263,2.911);
    block(white,x,.648,19.46,.153,.604,2.902);
    for(const y of [.985,2.259,2.528])block(wood,x,y,19.46,.182,.089,2.908);
    for(const y of [1.223,2.035])block(red,x,y,19.46,.055,.037,2.912);
    for(let j=1;j<16;j++){
      block(j%4?red:wood,x,1.624,18.02+j*2.895/16,.065,1.245,j%4?.038:.067);
    }
    // 山面随瓦口收拢。
    for(let i=0;i<12;i++){
      const a=(i-6)/6,b=(i-5)/6;
      face(white,V(x,2.514,19.46+a*1.442),V(x,2.514,19.46+b*1.442),
        V(x,3.369-.617*Math.pow(abs(b),.73),19.46+b*1.442),V(x,3.369-.617*Math.pow(abs(a),.73),19.46+a*1.442));
    }
  }
  for(const z of [18.667,20.243]){
    block(wood,3.745,.292,z,.335,.371,.086);
    block(wood,7.045,.292,z,.335,.371,.086);
  }
  for(const x of [3.745,7.045]){
    block(wood,x,.46,19.455,.381,.118,2.118);
    block(0xb37946,x,.537,19.455,.419,.047,2.181);
  }
  block(white,5.402,2.724,19.457,4.106,.067,3.052);
  for(const z of [18.361,18.876,19.46,20.044,20.559])block(wood,5.401,2.635,z,4.128,.136,.113);
  block(azure,5.242,2.537,19.46,.153,.111,2.91);
  // 瓦垄在两端缓缓翘起，卷棚脊不出高吻。
  function eave(x,v,dy=0){
    const t=abs(v),lift=.193*t*t*Math.pow(abs(x-5.43)/2.362,5);
    return V(x,3.407-.931*t+.202*t*t+lift+dy,19.46+1.906*v);
  }
  const left=3.068,right=7.792;
  for(let i=0;i<30;i++){
    const a=left+(right-left)*i/30,b=left+(right-left)*(i+1)/30;
    for(let j=-4;j<4;j++){
      const v=j/4,w=(j+1)/4;
      tiles.face(i%2?0x5d6861:0x65706a,eave(a,v),eave(a,w),eave(b,w),eave(b,v));
      tiles.pole(0x77847a,eave(a,v,.016),eave(a,w,.016),.029,.029,4);
    }
    for(const s of [-1,1]){
      tiles.face(ink,eave(a,s),eave(b,s),eave(b,s,-.116),eave(a,s,-.116));
    }
  }
  tiles.block(ink,5.43,3.413,19.46,4.798,.133,.182);
  tiles.block(ash,5.43,3.49,19.46,4.83,.052,.117);
  for(const x of [left,right]){
    for(let j=-4;j<4;j++){
      const v=j/4,w=(j+1)/4;
      tiles.face(ink,eave(x,v),eave(x,w),eave(x,w,-.129),eave(x,v,-.129));
    }
  }

  // 东山墙的短折接粉墙，西面与南面敞开。
  block(white,7.752,1.166,21.952,.236,2.211,2.338);
  block(ash,7.752,.213,21.952,.277,.323,2.369);
  tiles.block(ink,7.752,2.286,21.952,.36,.094,2.426);
  tiles.block(ash,7.752,2.382,21.952,.255,.124,2.426);
  // 藤架枋木交搭，攀枝从柱脚起，棚底给过客留净高。
  for(const x of [3.53,7.29]){
    for(const z of [21.478,23.931]){
      block(stone,x,.226,z,.256,.247,.256);
      pole(0x6b6942,V(x,.279,z),V(x,2.505,z),.081,.072,7);
      for(const y of [.393,2.288])block(wood,x,y,z,.175,.107,.175);
      const side=x<mid?1:-1;
      pole(wood,V(x,1.985,z),V(x+.424*side,2.463,z),.052);
      let a=V(x,.136,z-.119);
      for(let i=1;i<=18;i++){
        const t=i*.523,b=V(x+.12*sin(t),.136+i*.139,z-.12*cos(t));
        pole(i<8?walnut:0x795d3c,a,b,.039-i*.0011,.037-i*.0011,4);a=b;
      }
    }
    block(wood,x,2.449,22.676,.121,.124,3.055);
  }
  for(let j=0;j<8;j++){
    const z=21.459+j*.373;
    block(j%2?0x735134:0x66543b,5.402,2.509,z,4.242,.108,.118);
  }
  for(let i=0;i<9;i++){
    const x=3.601+i*.451;
    block(0x745e42,x,2.586,22.692,.083,.087,3.093);
    let a=V(x,2.633,21.429);
    for(let j=0;j<8;j++){
      const z=21.461+j*.353,b=V(x+.107*sin(j*1.69+i),2.678+.055*rand(),z);
      pole(walnut,a,b,.024,.019,4);a=b;
      for(let k=0;k<8;k++){
        const t=k*PI/4+i*.311,h=.128+rand()*.111;
        const u=b.clone().add(V(.073*cos(t),.017+.054*rand(),.073*sin(t)));
        const tip=u.clone().add(V(h*cos(t),.117*rand()-.118,h*sin(t)));
        const m=u.clone().lerp(tip,.5);m.y+=.024;
        const l=m.clone().add(V(.065*sin(t),-.031,-.065*cos(t)));
        const r=m.clone().add(V(-.067*sin(t),-.04,.067*cos(t)));
        vines.face(k%2?0x95ac5f:0x6d934b,u,l,tip,m);
        vines.face(k%3?0x7b9d46:0x527641,u,m,tip,r);
      }
      if((i+j*2)%3)continue;
      const c=V(b.x+.062,2.604,b.z+.106),len=.292+rand()*.184;
      bloom.pole(0x7d8845,c,c.clone().add(V(0,-len,0)),.01,.005,4);
      for(let k=0;k<13;k++){
        const t=2.4*k,r=.077-.0036*k,y=c.y-len*(k+.5)/13;
        const m=V(c.x+r*cos(t),y,c.z+r*sin(t));
        const u=m.clone().add(V(.046*sin(t),-.032,-.046*cos(t)));
        const v=m.clone().add(V(-.046*sin(t),-.032,.046*cos(t)));
        const down=m.clone().add(V(.026*cos(t),-.091,.026*sin(t)));
        bloom.face(k<7?0xb6a1db:0xded1f1,m,u,down,v);
      }
    }
  }
  room.finish('藤阴小轩 · 朱格与素枋');
  const roof=tiles.finish('藤阴小轩 · 灰瓦卷棚');
  const green=vines.finish('藤架 · 碧叶'),flowers=bloom.finish('藤架 · 垂花');
  function height(x,z){
    if(x<3.19||x>7.935||z<17.58||z>24.32)return null;
    if(x>7.581&&z>=20.71&&z<=23.21)return 4;
    if(z>17.837&&z<21.108){
      if(x<3.576||x>7.239)return 4;
      if((x<4.384||x>6.093)&&(z<18.217||z>20.716))return 4;
      if((x<4.018||x>6.777)&&z>18.235&&z<20.702)return 4;
    }
    if((abs(x-3.53)<.226||abs(x-7.29)<.226)&&(abs(z-21.478)<.221||abs(z-23.931)<.221))return 4;
    return x<7.655?floor:null;
  }
  let last=-1;
  function update(time,season,night=0){
    if(season!==last){
      last=season;
      green.visible=season!==3;flowers.visible=season===0||season===1;
      green.material.color.setHex([0xe2faaf,0xb4dab4,0xffb55f,0xffffff][season]);
      roof.material.color.setHex(season===3?0xe2edf2:0xffffff);
      flowers.material.color.setHex(season===1?0xe1dcff:0xffedff);
    }
    green.position.x=.008*sin(time*1.314);
    flowers.position.x=.016*sin(time*1.237);
    flowers.material.emissive.setRGB(.078*night,.045*night,.124*night);
  }
  update(0,0,0);
  return {height,update};
}
