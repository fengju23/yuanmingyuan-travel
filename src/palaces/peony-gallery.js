// The two turns are open on the inside. Both cross paths pass between the same
// posts that support the eaves. Local +z is the approach from the peony hall.
function buildPeonyGallery(T,root){
  const {PI,abs,hypot,sin,cos}=Math, half=PI/2;
  const deep=0x51261e, vermilion=0x993729, cinnamon=0x7b3626, ink=0x1c4548,
        jade=0x387263, ochre=0xb98a4d, gold=0xe2b666, sandstone=0xcaba9e, marble=0xecdabc;
  const b=new T.BoxGeometry(),p=new T.CylinderGeometry(1,1,1,12),orb=new T.SphereGeometry(1,6,4);
  const silk=new T.SphereGeometry(1,12,8),parts=new Map(),stamp=new T.Object3D();
  const floor=[],blocks=[],frieze=[];
  function add(g,c,x,y,z,w,h,d,yaw=0,tilt=0){
    stamp.rotation.set(0,yaw,tilt,'YXZ');stamp.position.set(x,y,z);stamp.scale.set(w,h,d);
    stamp.updateMatrix();
    if(!parts.has(g))parts.set(g,[]);
    parts.get(g).push([stamp.matrix.clone(),c]);
  }
  const box=(...a)=>add(b,...a),shaft=(c,x,y,z,r,h)=>add(p,c,x,y,z,r,h,r);
  const block=(x,z,w,d)=>blocks.push([x,z,w/2,d/2]);
  function slab(x1,x2,z1,z2,top=.54){
    floor.push([x1,x2,z1,z2,top]);
    const w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2;
    box(0x908472,x,top/2-.08,z,w,top+.08,d);
    box(sandstone,x,top-.076,z,w,.093,d);
    const nx=Math.round(w/.68),nz=Math.max(1,Math.round(d/.72));
    const hues=[0xc0b39b,0xc5b99e,0xc8bea9,0xbdb3a0,0xcbbea8];
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      box(hues[(i+j*3+i*j)%5],x1+w*(i+.5)/nx,top-.016,z1+d*(j+.5)/nz,w/nx-.011,.032,d/nz-.012);
    }
  }
  slab(-1.42,1.42,-6.92,0);
  slab(-6.58,-1.42,-6.92,-4.08);
  slab(-9.42,-6.58,-13.88,-4.08);
  slab(-10.62,-5.38,-19.12,-13.88);
  slab(-1.31,1.31,0,.4,.36);slab(-1.31,1.31,.4,.8,.18);
  // A ring of inlaid petals marks the centre of the lookout.
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    for(const [r,c,s] of [[.56,ink,.21],[.92,ochre,.12]]){
      add(orb,c,-8+r*sin(a),.54,-16.5+r*cos(a),.086,.006,s,a);
    }
  }
  shaft(ochre,-8,.54,-16.5,.278,.013);
  shaft(jade,-8,.548,-16.5,.204,.006);
  function column(x,z,h,big=false){
    const r=big?.163:.117;
    shaft(vermilion,x,(.54+h)/2,z,r,h-.54);
    shaft(sandstone,x,.65,z,r*1.63,.22);
    shaft(marble,x,.776,z,r*1.43,.06);
    shaft(deep,x,.836,z,r*1.19,.084);
    for(const y of [.871,h-.65,h-.58])shaft(gold,x,y,z,r*1.05,.031);
    for(let n=0;n<3;n++){
      const y=h-.277+n*.108,span=.34+n*.215;
      box(n===1?ochre:jade,x,y,z,span,.116,.228);
      box(n===1?deep:ink,x,y+.046,z,.211,.102,span);
    }
    block(x,z,r*2.55,r*2.55);
  }
  for(const s of [-1,1]){
    for(const z of [-.24,-2.36])column(s*1.16,z,3.63);
    for(const x of [-9.16,-6.84,-4,-1.16,1.16])column(x,-5.5+s*1.16,4.06);
    for(const z of [-8.86,-11.84,-14.22])column(-8+s*1.16,z,3.64);
    for(const t of [-1,1])column(-8+s*2.15,-16.5+t*2.1,4.34,true);
  }
  // Components use a local horizontal axis along each run so the returns match.
  function run(x,z,endX,endZ,h,seat=0,paint=false){
    const length=hypot(endX-x,endZ-z),yaw=endX===x?-half:0;
    const ax=cos(yaw),az=-sin(yaw);
    const at=(u,v)=>[x+ax*u-az*v,z+az*u+ax*v];
    function rail(c,u,y,v,w,t,d,rot=0){
      const [X,Z]=at(u,v);box(c,X,y,Z,w,t,d,yaw,rot);
    }
    const m=length/2;
    for(const [y,c,t,d] of [[.081,deep,.16,.235],[.265,ink,.22,.212],[.396,gold,.034,.23],[.464,cinnamon,.102,.21]]){
      rail(c,m,h-y,0,length,t,d);
    }
    if(paint){
      for(const side of [-1,1]){
        const [X,Z]=at(m,.111*side);
        frieze.push([X,h-.265,Z,yaw+(side<0?PI:0),length-.38]);
      }
    }else{
      for(const offset of [-.17,0,.17])rail(offset?jade:gold,m+offset,h-.257,0,.107,.107,.22,PI/4);
    }
    // Corner brackets and a stepped hanging fretwork below the painted beam.
    for(const side of [-1,1]){
      const u=a=>side<0?a:length-a;
      rail(deep,u(.33),h-.706,0,.65,.106,.154,-side*.72);
      rail(ochre,u(.39),h-.741,0,.37,.033,.159,-side*.72);
      rail(cinnamon,u(.32),h-.896,0,.061,.23,.097);
      rail(cinnamon,u(.23),h-1.006,0,.235,.062,.097);
      rail(jade,u(.68),h-.6,0,.078,.197,.126);
      rail(ochre,u(.68),h-.704,0,.116,.044,.132);
    }
    if(!seat)return;
    const bench=abs(seat)===2,sign=Math.sign(seat),high=bench?1.275:1.09;
    rail(deep,m,.686,0,length,.125,.151);
    rail(vermilion,m,high,0,length,.09,.145);
    rail(ochre,m,high-.061,0,length,.024,.14);
    if(bench){
      rail(cinnamon,m,.938,sign*.121,length,.102,.406);
      rail(gold,m,.9,sign*.31,length,.022,.052);
    }
    const n=Math.round(length/.32);
    for(let i=1;i<n;i++){
      const u=i*length/n;
      rail(deep,u,.876,0,.062,.36,.075);
      if(bench){
        rail(vermilion,u,1.12,0,.057,.27,.072);
        rail(ochre,u,1.12,0,.088,.088,.08,PI/4);
      }
    }
    const [X,Z]=at(m,bench?.103*sign:0),t=bench?.443:.165;
    block(X,Z,ax*length+az*t,az*length+ax*t);
  }
  for(const s of [-1,1]){
    const x=s*1.16,X=-8+x;
    run(x,-2.36,x,-.24,3.63);
    run(x,-4.34,x,-2.36,3.63,s===1?1:0);
    run(X,-8.86,X,-6.66,3.64,-s);
    run(X,-11.84,X,-8.86,3.64,0,true);
    run(X,-14.22,X,-11.84,3.64,-s);
    run(-8+s*2.15,-18.6,-8+s*2.15,-14.4,4.34,2*s,true);
  }
  for(const z of [-6.66,-4.34]){
    run(-6.84,z,-4,z,4.06,z===-4.34?1:0,true);
    run(-4,z,-1.16,z,4.06,z===-4.34?1:0,true);
  }
  run(-9.16,-6.66,-9.16,-4.34,4.06,1,true);
  // Open the eastern rail toward the side gate, retaining both posts.
  run(1.16,-6.66,1.16,-4.34,4.06,0,true);
  slab(1.42,1.77,-6.39,-4.61,.39);
  slab(1.77,2.15,-6.39,-4.61,.24);
  run(-9.16,-4.34,-6.84,-4.34,4.06,-2);
  run(-1.16,-6.66,1.16,-6.66,4.06,2);
  run(-1.16,-.24,1.16,-.24,3.63,0,true);
  run(-10.15,-18.6,-5.85,-18.6,4.34,1,true);
  run(-10.15,-14.4,-5.85,-14.4,4.34,0,true);
  // Suspended silk lanterns. Keep tassels out of the central passage.
  function lantern(x,y,z){
    shaft(deep,x,y+.335,z,.014,.318);
    add(silk,0xffab56,x,y,z,.163,.228,.163);
    for(const s of [-1,1]){
      shaft(deep,x,y+s*.206,z,.093,.048);
      shaft(gold,x,y+s*.185,z,.109,.024);
    }
    for(let n=0;n<8;n++){
      const a=n*PI/4;
      add(orb,0xad4c22,x+.162*sin(a),y,z+.162*cos(a),.009,.135,.008);
    }
    shaft(ochre,x,y-.269,z,.028,.09);shaft(vermilion,x,y-.375,z,.025,.16);
  }
  for(const s of [-1,1]){
    lantern(.78*s,2.84,-.22);
    lantern(-4+s*2.41,3.25,-6.65);
    lantern(-8+s*.94,2.85,-11.8);
    lantern(-8+s*1.7,3.46,-14.25);
    lantern(-8+s*1.7,3.46,-18.6);
  }
  const glow=new T.MeshLambertMaterial({emissive:0xfd6a18,emissiveIntensity:.24});
  const mat=new T.MeshLambertMaterial(),color=new T.Color();
  for(const [geometry,list] of parts){
    const inst=new T.InstancedMesh(geometry,geometry===silk?glow:mat,list.length);
    list.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,color.setHex(c))});
    inst.receiveShadow=true;inst.name='折廊 · 木石与宫灯';root.add(inst);
  }
  buildGardenRoofs(T,root,[
    {x:0,z:-2.16,y:3.63,w:3.45,d:5.05,kind:'gallery'},
    {x:-4,z:-5.5,y:4.06,w:11.88,d:3.79,kind:'gallery'},
    {x:-8,z:-10.43,y:3.64,w:3.45,d:8.46,kind:'gallery'},
    {x:-8,z:-16.5,y:4.34,w:6.22,d:5.22,kind:'pavilion'}
  ]).name='折廊 · 瓦顶与歇山亭';

  // Shared painted cushions with a mountain-and-water landscape on the beam.
  const c=document.createElement('canvas');c.width=1024;c.height=104;
  const g=c.getContext('2d');
  g.fillStyle='#1d4947';g.fillRect(0,0,1024,104);
  g.lineWidth=3;g.strokeStyle='#d9b16d';g.strokeRect(2,3,1020,98);
  g.save();g.beginPath();g.ellipse(512,52,293,47,0,0,2*PI);
  g.fillStyle='#f8dfb1';g.fill();g.stroke();g.clip();
  g.fillStyle='#b34a32';g.beginPath();g.arc(580,35,17,0,2*PI);g.fill();
  for(let j=0;j<3;j++){
    g.fillStyle=['#bdb18c','#72948b','#356656'][j];
    g.beginPath();g.moveTo(170,104);
    for(let x=170;x<840;x+=3){
      const y=56+j*18+15*sin(.034*x+3*j)+6*sin(.153*x)+3*cos(.21*x+j);
      g.lineTo(x,y);
    }
    g.lineTo(840,104);g.fill();
  }
  g.restore();
  for(const x of [110,914]){
    g.save();g.translate(x,52);g.scale(1.9,1);
    for(let i=0;i<8;i++){
      g.rotate(PI/4);g.beginPath();g.ellipse(0,21,8,17,0,0,2*PI);
      g.fillStyle=i%2?'#c57349':'#659486';g.fill();g.stroke();
    }
    g.restore();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const banners=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map}),frieze.length);
  frieze.forEach(([x,y,z,a,w],i)=>{
    stamp.position.set(x,y,z);stamp.rotation.set(0,a,0);stamp.scale.set(w,.205,1);
    stamp.updateMatrix();banners.setMatrixAt(i,stamp.matrix);
  });
  banners.name='折廊 · 山水彩画';root.add(banners);
  function height(x,z){
    if(x< -10.63||x>2.15||z< -19.13||z>.8)return null;
    for(const [a,b,w,d] of blocks)if(abs(x-a)<w&&abs(z-b)<d)return 4;
    for(const [x1,x2,z1,z2,y] of floor)if(x>=x1&&x<=x2&&z>=z1&&z<=z2)return y;
    return null;
  }
  function update(t,season){
    glow.emissiveIntensity=(season===3?.53:.29)+.035*sin(t*2.36)+.023*cos(t*1.3);
  }
  return {height,update};
}
