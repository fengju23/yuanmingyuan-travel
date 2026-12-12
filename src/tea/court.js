// 湖畔石阶、茶柜、四时书屏与临水花坞。所有尺寸以成品地板为基准。
function makeTeaCourt13(T){
  const root=new T.Group(),snow=new T.Group(),{sin,cos,PI,abs,min,max}=Math;root.add(snow);
  const temp=new T.Object3D(),bins=new Map(),v=(...p)=>new T.Vector3(...p);
  let seed=71971;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const mat=new T.MeshLambertMaterial({emissive:0x20150e}),lit=new T.MeshBasicMaterial(),litSnow=new T.MeshLambertMaterial({emissive:0x444656});
  const geometry={b:new T.BoxGeometry(),p:new T.CylinderGeometry(1,1,1,14),cup:new T.CylinderGeometry(1,.64,1,12),cap:new T.CylinderGeometry(.38,1,1,6),rock:new T.IcosahedronGeometry(1,1),bead:new T.SphereGeometry(1,10,7),ring:new T.TorusGeometry(1,.055,6,32)};
  function part(n,c,x,y,z,w,h,d,i=0,j=0,k=0,m=mat){
    const id=n+'-'+m.id;
    if(!bins.has(id))bins.set(id,{n,m,arr:[]});
    temp.position.set(x,y,z);temp.rotation.set(i,j,k);temp.scale.set(w,h,d);temp.updateMatrix();
    bins.get(id).arr.push([temp.matrix.clone(),c])
  }
  const box=(...a)=>part('b',...a),white=0xf5faff,stone=0x8b918e,brass=0xe9b465,rose=0x824a29,ink=0x373533,red=0x723c25,tea=0x14544d;
  const frost=(x,y,z,w,h,d)=>box(white,x,y,z,w,h,d,0,0,0,litSnow);
  const orb=(c,x,y,z,r,m=mat)=>part('bead',c,x,y,z,r,r,r,0,0,0,m);
  const pile=(x,y,z,r,h,c)=>part('p',c,x,y,z,r,h,r);
  // Pier frame and snow-dusted path
  box(ink,0,-.56,0,14.7,.86,11.44);
  for(let i=0;i<38;i++)box(i%2?0xae7751:0xb68259,0,-.076,i*.30-5.55,14.66,.133,.295);
  for(const j of [-1,1]){
    box(red,0,-.254,j*5.71,14.71,.36,.1);
    box(brass,0,-.19,j*5.77,14.71,.036,.05);
    frost(j*6.93,.006,0,.56,.038,11.28);
    for(let i=0;i<=7;i++){
      const z=-5.52+i*1.57;
      box(ink,j*7.11,-1.24,z,.27,2.59,.27);box(rose,j*7.11,.43,z,.126,.92,.126);
      box(brass,j*7.11,.91,z,.18,.08,.18);orb(0x9f6c3c,j*7.11,1.031,z,.105);
      if(i===7)continue;
      for(const h of [.22,.8])box(rose,j*7.11,h,z+.785,.095,.095,1.57);
      frost(j*7.11,.863,z+.785,.124,.05,1.57);
      part('ring',brass,j*7.11,.51,z+.785,.235,.235,.235,0,PI/2);
      for(const s of [-1,1])box(red,j*7.11,.515,z+.785+s*.424,.056,.536,.067)
    }
    for(let i=0;i<4;i++){
      const x=j*(1.94+i*1.72);
      box(ink,x,-1.29,5.49,.235,2.72,.235);
      box(rose,x,.419,5.49,.149,.9,.148);
      box(brass,x,.897,5.49,.19,.087,.19);
      if(i===3)continue;
      for(let h of [.26,.8])box(rose,x+j*.86,h,5.49,1.73,.1,.11);
      frost(x+j*.86,.87,5.49,1.73,.056,.127);
      for(let k=0;k<6;k++)box(red,x+j*(.28+.233*k),.53,5.49,.055,.51,.055);
    }
  }
  for(let i=0;i<6;i++){
    const x=-6.9+i*2.76;box(rose,x,-.541,-5.57,.176,2.62,.16);
    if(i!==5){
      for(let h of [.19,.714])box(rose,x+1.38,h,-5.57,2.78,.082,.079);
      frost(x+1.38,.777,-5.57,2.78,.049,.1);
      box(ink,x,-1.23,-5.56,.25,2.57,.245)
    }
  }
  for(let i=0;i<5;i++){
    let z=5.9+.455*i,y=-(i+1)*.142;
    box(stone,0,y-.51,z,3.67,1.02,.46);box(0xcfbba4,0,y-.039,z,3.73,.079,.47);
    for(let j of [-1,1]){
      frost(j*1.59,y+.013,z,.6,.027,.447);
      box(0x807c75,j*1.86,y-.013,z,.24,.32,.484);
    }
  }
  for(let i=0;i<9;i++){
    const z=8.35+i*.67,y=mt.ground(165,z-111)-.728;
    for(let j=-1;j<=1;j++){
      box(i%2?0xb5ada4:0xc2bab0,j*1.048,y-.09,z,1.035,.194,.649,-.068);
      if(j)frost(j*1.271,y+.024,z,.54,.048,.644);
    }
  }
  const cvs=document.createElement('canvas');cvs.width=cvs.height=96;
  const ctx=cvs.getContext('2d'),rad=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [t,c] of [[0,'#fff9dc'],[.19,'#ffc68c99'],[.55,'#ff9a381c'],[1,'#ff891000']])rad.addColorStop(t,c);
  ctx.fillStyle=rad;ctx.fillRect(0,0,96,96);
  const halo=new T.SpriteMaterial({map:new T.CanvasTexture(cvs),blending:T.AdditiveBlending,transparent:true,opacity:.78,depthWrite:false});
  function lantern(x,z,y){
    for(let i=0;i<3;i++)box(i===1?0x827c71:stone,x,y+.08+i*.13,z,.77-.109*i,.155,.77-.109*i);
    part('cup',stone,x,y+.69,z,.19,.81,.19);
    box(ink,x,y+1.13,z,.688,.118,.688);
    box(0xffcc78,x,y+1.471,z,.38,.59,.38,0,0,0,lit);
    for(let i of [-1,1])for(let j of [-1,1])box(red,x+i*.212,y+1.45,z+j*.212,.046,.59,.046);
    for(let h of [1.287,1.564,1.706])box(red,x,y+h,z,.447,.029,.447);
    part('cap',0x4d5554,x,y+1.88,z,.56,.37,.56);
    part('cap',white,x,y+1.949,z,.552,.342,.552,0,0,0,litSnow);
    orb(stone,x,y+2.13,z,.109);
    const gl=new T.Sprite(halo);gl.position.set(x,y+1.47,z+.25);gl.scale.set(2.43,2.43,1);root.add(gl)
  }
  for(let j of [-1,1]){
    lantern(j*2.39,5.19,0);lantern(j*2.68,10.46,mt.ground(165+j*2.68,-100.54)-.78);
    lantern(j*5.07,-6.64,-.57)
  }
  for(const [x,z,r,h] of [[-2.53,-7.68,2.56,-.32],[4.54,-7.55,2.15,-.48],[-5.15,8.74,2.75,-.59],[5.37,8.7,2.79,-.63]]){
    part('rock',0x626c64,x,h-1.14,z,r,1.26,r*.72);
    for(let j=0;j<24;j++){
      const a=j*2.4,t=r*(.57+rand()*.49),X=x+t*sin(a),Z=z+.73*t*cos(a),y=h-.11+rand()*.35,w=.27+rand()*.46,H=.28+rand()*.43;
      part('rock',j%3===0?0x76867b:0x566861,X,y-.345,Z,w,H,w*.83,0,a,.34);
      part('rock',white,X,y+H*.59-.188,Z,w*.82,H*.29,w*.71,0,a,0,litSnow);
      if(j%3===0)for(let k=-2;k<=2;k++)part('bead',k%2===0?0x306a52:0x708347,X+.11*k,y+.243,Z,.045,.385+rand()*.33,.054,.23*k,j,-.26*k)
    }
  }
  // Cabinet of ceramic jars. Sides of the room frame the lake.
  function jar(x,y,z,s,c){
    part('bead',c,x,y+.19*s,z,.177*s,.201*s,.177*s);
    pile(x,y+.337*s,z,.116*s,.116*s,c);
    for(let h of [.09,.31,.399])pile(x,y+h*s,z,(h===.09?.155:h===.31?.149:.128)*s,.02*s,brass);
    part('cap',c,x,y+.43*s,z,.132*s,.064*s,.132*s);orb(brass,x,y+.481*s,z,.036*s)
  }
  for(let j of [-1,1]){
    const x=j*4.98;
    for(let z of [-1.16,1.16])for(let dx of [-.335,.335])box(red,x+dx,1.21,z,.074,2.42,.074);
    for(let y of [.22,.835,1.56,2.32]){
      box(rose,x,y,0,.81,.081,2.47);
      box(brass,x-j*.412,y+.023,0,.021,.021,2.49);
    }
    for(let k=0;k<3;k++){
      box(0x734125,x,.524,(k-1)*.747,.618,.53,.719);
      orb(brass,x-j*.32,.61,(k-1)*.747,.052)
    }
    for(let k=0;k<5;k++)for(let t=0;t<2;t++)
      jar(x,[.887,1.607][t],(k-2)*.451,k%2?1.16:.83,[0x3c867a,0xefe4cf,0xb97151,0x6b929d,0x45725d][(k+t)%5]);
    for(const z of [-2.81,2.82]){
      const x=j*3.6;
      pile(x,.145,z,.425,.27,red);pile(x,.311,z,.46,.102,0xb38d5a);pile(x,.386,z,.457,.093,0xc6a874);
      part('ring',0x88361e,x,.44,z,.329,.329,.329,PI/2)
    }
  }
  for(const {n,m,arr} of bins.values()){
    const o=new T.InstancedMesh(geometry[n],m,arr.length);
    arr.forEach(([a,c],i)=>{o.setMatrixAt(i,a);o.setColorAt(i,new T.Color(c))});(m===litSnow?snow:root).add(o)
  }
  const trees=[[-2.59,-7.51,-.24,1.06,0],[5.42,8.55,-.48,1.28,PI+.51],[-5.64,8.23,-.49,1.07,.34]].map(([x,z,y,s,a],i)=>{
    const plum=makePlum13(T,19+i*303);plum.root.position.set(x,y,z);plum.root.scale.setScalar(s);plum.root.rotation.y=a;root.add(plum.root);return plum
  });
  const motes=new Float32Array(750*3),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(motes,3));
  const veil=new T.PointsMaterial({size:.135,map:halo.map,depthWrite:false,transparent:true,opacity:.94});
  const dots=new T.Points(geo,veil);dots.frustumCulled=false;root.add(dots);
  function frame(t,s,night){
    snow.visible=s===3;halo.opacity=.35+night*.46;
    for(const tree of trees)tree.frame(t,s);
    const n=[255,114,275,750][s];
    geo.setDrawRange(0,n);veil.color.setHex([0xffcbc9,0xffea73,0xffb536,0xf2f9ff][s]);veil.size=[.143,.103,.194,.114][s];
    for(let j=0;j<n;j++){
      const x=12*sin(1.657*j)+.75*sin(t*.73+j),z=12.5*cos(j*.955)+.6*sin(t*.375+j);
      const y=abs(x)<6.84&&z<5.34&&z>-5.12?-3:s===1?1.27+.83*cos(j+t):8.43-((j*1.473+t*(.76+.27*sin(j)))%9.61);
      motes[3*j]=x;motes[3*j+1]=y;motes[3*j+2]=z
    }
    geo.attributes.position.needsUpdate=true
  }
  return {root,frame}
}
