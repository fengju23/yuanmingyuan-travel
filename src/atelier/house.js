// 丹青鸢坊. The long facade faces local +Z. Floor datum is .32 m.
function makeHouse8(T){
  const root=new T.Group();root.name='丹青鸢坊';
  const {PI,sin,cos,abs,min,max,atan2,hypot}=Math,S=[-1,1],tau=2*PI;
  const pine=0x592b21,cedar=0x873720,lacquer=0xa34224,vermilion=0xb1502d,deep=0x3e2420,
    gold=0xeeb964,brass=0xb87938,cream=0xffdda5,stone=0xc2b8a5,slate=0x263d43,blue=0x365861,
    jade=0x12605e,teal=0x418c7c,sea=0x8ab7a0,plaster=0xffe5bd;
  const v=(...a)=>new T.Vector3(...a),up=v(0,1,0),tmp=new T.Object3D(),meshes=new Map();
  const parts={box:new T.BoxGeometry(),pole:new T.CylinderGeometry(1,1,1,16),bar:new T.CylinderGeometry(1,1,1,6,1,true),
    roll:new T.CylinderGeometry(1,1,1,5,1,true),cap:new T.SphereGeometry(1,7,4),
    ball:new T.SphereGeometry(1,12,8),ring:new T.TorusGeometry(1,.082,6,32)};
  const wood=new T.MeshLambertMaterial({emissive:0x291305}),lit=new T.MeshBasicMaterial({color:0xffffff}),
    paper=new T.MeshLambertMaterial({color:0xffedbe,emissive:0x563110,transparent:true,opacity:.69,depthWrite:false});
  const groups=new Map();
  let parent=root;
  function part(id,c,x,y,z,w,h,d,r=0,m=wood){
    const key=parent.id+'-'+id+'-'+m.id;
    if(!groups.has(key))groups.set(key,{owner:parent,id,m,items:[]});
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
    if(typeof r==='number')tmp.rotation.set(0,r,0);else tmp.quaternion.copy(r);
    tmp.updateMatrix();groups.get(key).items.push([tmp.matrix.clone(),new T.Color(c)])
  }
  const box=(...p)=>part('box',...p),post=(c,x,y,z,r,h)=>part('pole',c,x,y,z,r,h,r),
    orb=(c,x,y,z,r,h=r,d=r,m=wood)=>part('ball',c,x,y,z,r,h,d,0,m),
    hoop=(c,x,y,z,r,a=0)=>part('ring',c,x,y,z,r,r,r,a),
    axis=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
  function bar(c,p,q,r,id='bar'){
    let a=v(...p),b=v(...q),dir=b.clone().sub(a);a.lerp(b,.5);
    part(id,c,a.x,a.y,a.z,r,dir.length()+.012,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function quad(m,pts,c=0xffffff,repeat=1){
    if(!meshes.has(m))meshes.set(m,{p:[],rgb:[],uv:[],idx:[]});
    const {p,rgb,uv,idx}=meshes.get(m),k=p.length/3,col=new T.Color(c);
    for(const point of pts){p.push(...point);rgb.push(col.r,col.g,col.b)}
    uv.push(0,0,repeat,0,repeat,1,0,1);idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  // Painted brackets, a carved shop tablet, and knotty floorboards.
  function paint(w,h,fn,unlit=false){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');fn(c,w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=T.RepeatWrapping;
    const opts={map,side:T.DoubleSide,vertexColors:true};
    return unlit?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial({...opts,emissiveMap:map,emissive:0x5c412e})
  }
  function curls(c,x,y,k,mirror=1){
    c.save();c.translate(x,y);c.scale(k*mirror,k);c.lineWidth=4;
    c.beginPath();c.moveTo(-82,22);c.bezierCurveTo(-33,13,12,24,24,-5);
    c.bezierCurveTo(43,-56,-37,-42,-19,-11);c.bezierCurveTo(-12,0,9,-5,3,-19);
    c.moveTo(-42,17);c.bezierCurveTo(-82,1,-48,-33,-40,-6);
    c.moveTo(1,14);c.bezierCurveTo(30,12,64,26,74,-4);c.bezierCurveTo(82,-26,46,-26,49,-8);c.stroke();c.restore()
  }
  const plaque=paint(1024,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#153638');g.addColorStop(.55,'#134948');g.addColorStop(1,'#0f2d33');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.strokeStyle='#efbf71';c.lineWidth=4;c.strokeRect(12,12,w-24,h-24);
    c.lineWidth=2;c.strokeRect(22,22,w-44,h-44);
    for(const d of S){
      const x=512+d*408;curls(c,x,132,.76,d);
      for(const e of S)c.strokeRect(512+d*460-22,128+e*73-22,44,44)
    }
    c.textBaseline='middle';c.textAlign='center';c.font='bold 166px KaiTi, STKaiti, "Noto Serif SC", serif';
    c.shadowColor='#1b1208';c.shadowOffsetX=4;c.shadowOffsetY=8;c.shadowBlur=6;
    c.fillStyle='#ffdb8f';[...'丹青鸢坊'].forEach((s,i)=>c.fillText(s,512+(i-1.5)*168,138))
  },true);
  const frieze=paint(512,96,(c,w,h)=>{
    c.fillStyle='#135252';c.fillRect(0,0,w,h);
    c.strokeStyle='#fcce79';curls(c,111,52,1,1);curls(c,401,52,1,-1);
    for(const d of S){c.fillStyle='#84bf97';c.fillRect(0,44+39*d,w,7);c.fillStyle='#f9b86b';c.fillRect(0,46+30*d,w,3)}
    c.translate(256,48);c.rotate(Math.PI/4);c.fillStyle='#f2bd69';c.fillRect(-30,-30,60,60);
    c.fillStyle='#9d3923';c.fillRect(-25,-25,50,50);
    for(let i=0;i<8;i++){c.rotate(PI/4);c.beginPath();c.ellipse(0,14,5,9,0,0,tau);c.fillStyle='#ffdc86';c.fill()}
  });
  const timber=paint(1024,256,(c,w,h)=>{
    c.fillStyle='#dda975';c.fillRect(0,0,w,h);
    for(let j=0;j<330;j++){
      const x=(j*541)%1180-200,y=(j*151)%256;
      c.strokeStyle=j%4?'#622c1024':'#fff0b53b';c.lineWidth=.5+(j%9)*.18;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+60,y-3,x+120,y+sin(j)*16,x+300,y);c.stroke()
    }
    c.strokeStyle='#673820';c.lineWidth=4;c.strokeRect(0,0,w,h)
  });
  // A raised masonry platform, staggered hardwood joints and a flagged porch.
  box(0x89796c,0,.104,.3,10.64,.34,7.48);box(stone,0,.264,.3,10.79,.086,7.59);
  for(let i=0;i<16;i++){
    const z=i*.4-3.2;
    for(let j=0;j<5;j++){
      const x=max(-5,-5+j*2.5-(i%2)*1.25),u=min(5,-5+(j+1)*2.5-(i%2)*1.25);
      if(u>x)quad(timber,[[x,.32,z+.4],[u,.32,z+.4],[u,.32,z],[x,.32,z]],[0xfff0d5,0xe8cbac,0xeddec6,0xffe3b7][(i*7+j)%4])
    }
  }
  for(let j=-5;j<=5;j++)box(j%2?stone:0xd1c8b6,j*.968,.297,3.65,.962,.046,.894);
  for(let i=0;i<2;i++)for(let j=-1;j<=1;j++){
    let h=i?.108:.215;
    box(0x9e9080,1.13*j,h/2-.021,4.275+i*.35,1.126,h-.042,.35);box(0xe3d7c1,1.13*j,h-.021,4.275+i*.35,1.125,.042,.35)
  }
  // Reusable wall frame. Its horizontal coordinate follows each facade.
  function wall(a,x,z,width,open=false,moon=false){
    const cs=cos(a),sn=sin(a),at=(u,y,d)=>[x+u*cs+d*sn,y,z-u*sn+d*cs];
    const slat=(c,u,y,d,w,h,t,m)=>box(c,...at(u,y,d),w,h,t,a,m);
    slat(plaster,0,.74,0,width,.84,.164);
    for(const s of S){
      slat(pine,0,.424,.092*s,width,.18,.056);
      slat(cedar,0,.92,.096*s,width,.052,.047);
      slat(brass,0,.955,.1*s,width,.012,.046);
      slat(jade,0,3.205,.09*s,width,.28,.06);
    }
    slat(cedar,0,1.138,0,width,.129,.28);slat(pine,0,3.036,0,width,.15,.265);
    slat(pine,0,3.376,0,width,.143,.28);
    const W=width/2;
    if(moon){
      for(const r of [.855,.966])hoop(r>.9?pine:brass,...at(0,2.076,0),r,a);
      for(const s of S){
        const h=1.64;
        for(let i=0;i<7;i++){
          const u=.14*i,H=Math.sqrt(max(0,.94*.94-u*u));
          for(const e of S)if(i||e<0)slat(cedar,u*e,2.076+s*(H+.93)/2,0,.038,max(.035,.93-H),.082)
        }
        slat(pine,s*1.032,2.075,0,.088,h+.15,.146);
      }
      return
    }
    if(!open)slat(0xffffff,0,2.07,0,width,1.825,.009,paper);
    const n=Math.max(2,Math.round(width/.57));
    for(let i=0;i<=n;i++){
      const u=i*width/n-W;
      slat(cedar,u,2.076,0,.048,1.804,.096);
      if(i===n)break;
      const cx=u+.5*width/n;
      for(const s of S){
        const y=2.077+s*.644;
        slat(cedar,cx,y,0,.031,.464,.07);
        for(const e of S)bar(lacquer,at(cx+e*.144,y,0),at(cx,y+s*.15,0),.021);
        for(const e of S)bar(lacquer,at(cx+e*.144,y,0),at(cx,y-s*.15,0),.021)
      }
      if(!open)slat(lacquer,cx,2.076,0,.024,.813,.049)
    }
    for(const s of S)for(const off of [.408,.47,.819])slat(cedar,0,2.076+off*s,0,width,.03,.082)
  }
  for(const s of S){
    wall(0,s*3.16,3.2,3.48);wall(PI,s*3.08,-3.2,3.62,true);
    for(const e of S)wall(s*PI/2,5*s,1.6*e,3.14,e<0)
  }
  wall(PI,0,-3.2,2.46,true,true);

  // Covered columns are kept in the wall plane. No interior supports.
  function column(x,z){
    post(lacquer,x,1.936,z,.145,3.25);
    for(const [y,r,h,c] of [[.396,.214,.15,stone],[.507,.183,.08,0xaca191],[.56,.171,.03,gold],[.61,.159,.064,pine],[3.1,.152,.04,brass],[3.172,.169,.086,jade],[3.24,.17,.034,gold]])post(c,x,y,z,r,h);
    for(let j=0;j<3;j++){
      const y=3.305+j*.108;
      box([cedar,jade,teal][j],x,y,z,.34+.24*j,.112,.48+.14*j);
      for(const e of S)box(j?gold:jade,x+e*(.13+.106*j),y+.036,z,.096,.102,.508+.153*j)
    }
  }
  for(const e of S){
    for(const s of S){
      column(5*s,3.2*e);column(1.36*s,3.2*e);
      box(cedar,1.319*s,1.626,3.2,.238,2.612,.255);
    }
    column(5*e,0);
    box(pine,0,3.565,e*3.205,10.83,.31,.393);
    box(jade,5*e,3.566,0,.31,.29,7.57);
    for(const d of S){
      const z=e*3.205+d*.2;
      quad(frieze,[[-5,3.454,z],[5,3.454,z],[5,3.677,z],[-5,3.677,z]],0xffffff,6)
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.45;
    box(cedar,x,3.565,i?0:-.25,.162,.343,i?7.99:7.49);
    for(const s of S)quad(frieze,[[x+.082*s,3.48,3.191],[x+.082*s,3.48,-3.191],[x+.082*s,3.672,-3.191],[x+.082*s,3.672,3.191]],0xffffff,4)
  }
  for(let i=-10;i<=10;i++)box(i%2?0x8f4b2d:0x804027,i*.523,3.757,0,.521,.087,7.78);
  for(let i=-4;i<=4;i++)box(i%2?jade:pine,0,3.68,i*.794,10.62,.07,.081);
  const leaves=[];
  box(pine,0,3.179,3.2,2.67,.606,.242);box(gold,0,2.91,3.2,2.66,.03,.272);
  box(cedar,0,3.34,3.52,2.54,.703,.152);box(gold,0,3.34,3.594,2.46,.642,.031);
  quad(plaque,[[-1.21,3.039,3.614],[1.21,3.039,3.614],[1.21,3.641,3.614],[-1.21,3.641,3.614]]);
  for(const s of S){
    parent=new T.Group();parent.position.set(s*1.196,0,3.191);root.add(parent);leaves.push({s,door:parent});
    const x=-s*.596;
    box(cedar,x,.885,0,1.186,1.08,.088);box(pine,x,2.81,0,1.186,.134,.089);
    for(const e of S){
      box(lacquer,x+e*.544,1.607,0,.108,2.525,.144);
      box(vermilion,x,.9,e*.054,.877,.718,.032);
      for(const d of S){
        box(brass,x+d*.428,.9,e*.076,.022,.7,.016);
        box(brass,x,.9+d*.339,e*.076,.86,.022,.016)
      }
      box(jade,x,.9,e*.079,.372,.372,.022,axis(0,0,PI/4));
      box(gold,x,.9,e*.092,.281,.281,.018,axis(0,0,PI/4));
      box(lacquer,x,.9,e*.104,.217,.217,.018,axis(0,0,PI/4));
      for(let i=-2;i<=2;i++)box(cedar,x+i*.162,2.079,e*.029,.033,1.366,.055);
      for(const y of [1.51,1.663,2.477,2.639])box(cedar,x,y,e*.035,.983,.04,.058);
      for(const y of [1.574,2.568])for(let j=-1;j<=1;j++)box(cedar,x+j*.324,y,e*.066,.156,.156,.021,axis(0,0,PI/4));
      box(brass,-1.021*s,1.393,e*.068,.144,.207,.044);
      box(gold,-1.021*s,1.405,e*.108,.078,.069,.069)
    }
    box(0xffffff,x,2.079,0,1.013,1.37,.01,0,paper);
    box(pine,x,1.379,0,1.19,.118,.114);
    parent=root
  }
  // Folded hip roof. Taper each trapezoidal slope back to the ridge.
  const tiles=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x041314});
  function roofPoint(s,side,t,u){
    const f=1-t,yy=3.918+1.825*f*f+.47*t**5*abs(u)**5;
    return side?[s*(2.12+3.71*t),yy,u*4.34*t]:[u*(2.12+3.71*t),yy,s*4.34*t]
  }
  for(const s of S)for(const side of [false,true]){
    const point=(t,u)=>roofPoint(s,side,t,u),n=side?38:52;
    for(let i=0;i<n;i++){
      const a=2*i/n-1,b=2*(i+1)/n-1;
      for(let j=0;j<8;j++){
        const t=j/8,t1=(j+1)/8,p=point(t,a),q=point(t1,a);
        quad(tiles,[p,q,point(t1,b),point(t,b)],[0x324e54,0x3e5a60,0x32505c][i%3]);
        bar(i%2?blue:0x45696d,p,q,.041,'roll')
      }
      let p=point(1,a),q=point(1,b);
      bar(pine,p,q,.126);p[1]-=.09;q[1]-=.09;bar(jade,p,q,.075);
      part('cap',0x55807d,...point(1,a),.086,.086,.086)
    }
  }
  bar(jade,[-2.29,5.74,0],[2.29,5.74,0],.157);
  bar(brass,[-2.25,5.868,0],[2.25,5.868,0],.051);
  for(const s of S){
    for(const e of S){
      const x=5.82*s,z=4.34*e;
      for(let j=0;j<9;j++)bar(0x547675,roofPoint(e,false,j/9,s),roofPoint(e,false,(j+1)/9,s),.111);
      bar(jade,[x-.075*s,4.376,z],[x+.13*s,4.64,z+.16*e],.088);
      orb(brass,x+.13*s,4.655,z+.16*e,.063)
    }
    orb(jade,s*2.217,5.824,0,.191,.292,.126);orb(brass,s*2.217,6.086,0,.076)
  }
  // Covered silk lanterns, with a bright lining at dusk.
  for(const s of S)for(const z of [3.814,-2.726]){
    const x=s*(z>0?1.958:3.011);
    post(pine,x,3.365,z,.024,.69);
    orb(0xffbf57,x,2.899,z,.224,.288,.224,lit);
    for(let j=0;j<10;j++){
      const a=j*tau/10,P=t=>[x+cos(a)*.226*cos(t),2.899+.287*sin(t),z+sin(a)*.226*cos(t)];
      for(let i=-2;i<2;i++)bar(i%2?vermilion:cedar,P(i*.558),P((i+1)*.558),.01)
    }
    for(const e of S){
      post(lacquer,x,2.899+e*.269,z,.139,.071);
      post(gold,x,2.899+e*.234,z,.142,.021)
    }
    orb(gold,x,2.571,z,.048);orb(lacquer,x,2.448,z,.046,.102,.046)
  }
  for(const [m,{p,rgb,idx,uv}] of meshes){
    const g=new T.BufferGeometry();
    for(const [k,a,size] of [['position',p,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,size));
    g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;root.add(mesh)
  }
  for(const {owner,id,m,items} of groups.values()){
    const mesh=new T.InstancedMesh(parts[id],m,items.length);
    items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)});
    mesh.receiveShadow=m===wood;owner.add(mesh)
  }
  groups.clear();meshes.clear();
  function update(t,door=0,night=0){
    for(const item of leaves)item.door.rotation.y=-item.s*min(1,max(0,door))*PI*.5;
    const dusk=min(1,max(0,night));
    wood.emissive.setRGB(.018+dusk*.081,.008+dusk*.028,.002+dusk*.01);
    timber.emissive.setRGB(.126+.33*dusk,.081+.212*dusk,.056+.133*dusk);
    paper.emissive.setRGB(.09+dusk*.31,.036+dusk*.14,.012+dusk*.034);
    lit.color.setScalar(1+dusk*(.86+.04*sin(2.7*t)))
  }
  update(0);return {root,update}
}
