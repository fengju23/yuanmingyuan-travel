// The maze is sampled from the existing solid-wall collision raster. No duplicate
// route drawing is needed if the cells or the pavilion steps are edited.
function makeMazeMap(floor){
  const W=315,H=505,N=W*H,CX=157,CZ=248;
  // The world centres are x=516.06 and z=-814.98. Sample each 20 cm
  // terrain cell at its exact centre, then convert back into garden metres.
  const X=i=>(i%W-CX)*.2-.06,Z=i=>((i/W|0)-CZ)*.2-.02;
  const index=(x,z)=>Math.round(x*5+.3)+CX+(Math.round(z*5+.1)+CZ)*W;
  const walls=new Uint8Array(N),clearance=new Uint16Array(N);
  const cost=new Float64Array(N),next=new Int32Array(N);
  let built=false,plate;
  const goal=index(0,5.6);
  function build(){
    if(built)return;
    built=true;
    for(let i=0;i<N;i++){
      const x=X(i),z=Z(i),h=floor(x,z);
      walls[i]=h>=.599?1:0;
      // Stay inside the walled garden; never skirt the outer perimeter.
      const apron=z>44.1&&z<50.6&&Math.abs(x)<4.6;
      const garden=Math.abs(x)<29.17&&z> -44.13&&z<=44.1;
      if(!walls[i]&&(garden||apron))clearance[i]=999;
    }
    // Chamfer distance in tenths of a cell, including the diagonal walls.
    for(let i=W+1;i<N-W-1;i++)if(clearance[i]){
      clearance[i]=Math.min(clearance[i],clearance[i-W]+10,clearance[i-1]+10,clearance[i-W-1]+14,clearance[i-W+1]+14);
    }
    for(let i=N-W-2;i>W;i--)if(clearance[i]){
      clearance[i]=Math.min(clearance[i],clearance[i+W]+10,clearance[i+1]+10,clearance[i+W-1]+14,clearance[i+W+1]+14);
    }
    // One reverse weighted wavefront. Penalize scraping the walls and keep
    // diagonal movement from squeezing through two touching wall corners.
    const heap=new Int32Array(N+1),slot=new Int32Array(N);
    let size=0;
    cost.fill(Infinity);next.fill(-1);
    function offer(i,d,via){
      if(cost[i]<=d)return;
      cost[i]=d;next[i]=via;
      let k=slot[i]||++size;
      while(k>1&&d<cost[heap[k>>1]]){
        heap[k]=heap[k>>1];slot[heap[k]]=k;k>>=1;
      }
      heap[k]=i;slot[i]=k;
    }
    const dirs=[1,-1,W,-W,1+W,-1+W,1-W,-1-W];
    offer(goal,0,-1);
    while(size){
      const id=heap[1],tail=heap[size--];
      let k=1;
      while(k*2<=size){
        let a=k*2;
        if(a<size&&cost[heap[a+1]]<cost[heap[a]])a++;
        if(cost[tail]<=cost[heap[a]])break;
        heap[k]=heap[a];slot[heap[k]]=k;k=a;
      }
      heap[k]=tail;slot[tail]=k;slot[id]=0;
      for(let j=0;j<8;j++){
        const d=dirs[j],i=id+d,q=clearance[i];
        if(q<24||cost[i]<=cost[id])continue;
        if(j>=4&&(clearance[id+dirs[j%2]]<24||clearance[id+(j<6?W:-W)]<24))continue;
        const penalty=q<30?4:q<50?.0035*(50-q)*(50-q):q<74?.00021*(74-q)*(74-q):0;
        offer(i,cost[id]+(j<4?1:Math.SQRT2)*(1+penalty),id);
      }
    }
  }
  function free(x,z){
    return floor(x,z)<.599&&floor(x+.24,z)<.599&&floor(x-.24,z)<.599&&floor(x,z+.24)<.599&&floor(x,z-.24)<.599;
  }
  // Exact segment traversal for a player starting closer to a wall than
  // the wavefront allows. Check each translated side probe separately.
  function ray(x,z,a,b){
    let i=index(x,z),last=index(a,b);
    const dx=a-x,dz=b-z,sx=dx<0?-1:1,sz=dz<0?-1:1;
    const tx=dx===0?Infinity:.2/Math.abs(dx),tz=dz===0?Infinity:.2/Math.abs(dz);
    let u=dx===0?Infinity:(X(i)+sx*.1-x)/dx;
    let v=dz===0?Infinity:(Z(i)+sz*.1-z)/dz;
    let n=Math.abs(i%W-last%W)+Math.abs((i/W|0)-(last/W|0));
    if(walls[i]||walls[last])return false;
    while(n-->0&&i!==last){
      if(u<v){i+=sx;u+=tx}else{i+=sz*W;v+=tz}
      if(walls[i])return false;
    }
    return i===last;
  }
  function recover(x,z,a,b){
    return ray(x,z,a,b)&&ray(x+.24,z,a+.24,b)&&ray(x-.24,z,a-.24,b)&&ray(x,z+.24,a,b+.24)&&ray(x,z-.24,a,b-.24);
  }
  function link(x,z,a,b,loose=false){
    const n=Math.ceil(Math.hypot(a-x,b-z)*19);
    for(let j=1;j<=n;j++){
      const px=x+(a-x)*j/n,pz=z+(b-z)*j/n,i=index(px,pz);
      if(clearance[i]<24){
        return loose&&recover(x,z,a,b);
      }
    }
    return true;
  }
  function path(x,z){
    if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>30.9||z< -45||z>50.5)return [];
    if(Math.hypot(x,z-5.6)<.035)return [];
    build();
    const cell=index(x,z);
    let i=cell;
    if(!Number.isFinite(cost[cell])){
      // A player hugging a parapet may not be at a grid centre. Attach only
      // if the player's actual four side probes have a clear straight route.
      if(!free(x,z))return [];
      let best=Infinity;i=-1;
      for(let r=1;r<=9&&i<0;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
        if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
        const id=cell+a+b*W;
        if(!Number.isFinite(cost[id]))continue;
        const s=cost[id]+Math.hypot(X(id)-x,Z(id)-z)*6;
        if(s<best&&recover(x,z,X(id),Z(id))){i=id;best=s}
      }
      if(i<0)return [];
    }
    const chain=[[x,z]],out=[];
    if(i!==cell)chain.push([X(i),Z(i)]);
    while(i!==goal&&i>=0){
      i=next[i];if(i>=0&&i!==goal)chain.push([X(i),Z(i)]);
    }
    if(i!==goal)return [];
    chain.push([0,5.6]);
    // Reduce a staircase of tiny grid steps to broad lines. A bounded lateral
    // error keeps the route close to each corridor's midline through curves.
    for(let first=0;first<chain.length-1;){
      const [ax,az]=chain[first];
      let last=first+1;
      while(last+1<chain.length){
        const [bx,bz]=chain[last+1],dx=bx-ax,dz=bz-az;
        const margin=.36*Math.hypot(dx,dz);
        let good=true;
        for(let j=first+1;j<=last;j++)if(Math.abs((chain[j][0]-ax)*dz-(chain[j][1]-az)*dx)>margin){good=false;break}
        if(!good||!link(ax,az,bx,bz,first===0))break;
        last++;
      }
      const [bx,bz]=chain[last];
      if(!link(ax,az,bx,bz,first===0))return [];
      out.push([Math.round(bx*100)/100,Math.round(bz*100)/100]);first=last;
    }
    return out;
  }

  const mapX=x=>180+x*5.56,mapZ=z=>273+z*5.56;
  function disc(p,x,y,r,c){
    p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill();
  }
  function polygon(p,x,y,n,r,c,a=0){
    p.fillStyle=c;p.beginPath();
    for(let i=0;i<n;i++){let b=i*2*Math.PI/n+a;p.lineTo(x+r*Math.sin(b),y-r*Math.cos(b))}
    p.closePath();p.fill();
  }
  function parchment(){
    const c=document.createElement('canvas');c.width=720;c.height=1124;
    const p=c.getContext('2d');p.scale(2,2);
    const paper=p.createRadialGradient(185,264,36,180,267,359);
    paper.addColorStop(0,'#fff8e4');paper.addColorStop(1,'#efd9af');p.fillStyle=paper;p.fillRect(0,0,360,562);
    for(let i=1;i<3200;i++){
      const x=i*971%359,y=i*i*91%563;
      p.fillStyle=i%2?'#92652a14':'#fffeef81';p.fillRect(x,y,1.2,.44);
    }
    // Cache the wall scanlines at double resolution, including curved walls.
    const runs=[];
    for(let z=0;z<H;z++){
      const a=z*W,end=a+W;
      for(let i=a;i<end;i++){
        if(!walls[i])continue;
        let k=i;
        while(k+1<end&&walls[k+1])k++;
        runs.push([mapX(X(i))-.56,mapZ(Z(i))-.56,(k-i+1)*1.112]);i=k;
      }
    }
    for(const [d,e,pad,ink] of [[.8,1.28,.46,'#b4905a'],[0,0,.26,'#214a46'],[0,-.15,-.12,'#45685c']]){
      p.fillStyle=ink;
      for(const [x,y,w] of runs)p.fillRect(x+d-pad,y+e-.17,w+pad*2,1.45);
    }
    const x=mapX(0),y=mapZ(0);
    for(const [r,fill]of [[22,'#754b30'],[20,'#e4af52'],[18,'#fff5d8'],[16,'#aa422a']])polygon(p,x,y,8,r,fill,Math.PI/8);
    p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fff8df';p.font='bold 19px KaiTi,STKaiti,serif';p.fillText('亭',x,y+.7);
    p.font='bold 13px KaiTi,STKaiti,serif';p.fillStyle='#684427';
    p.fillText('北',180,12);p.fillText('南 门',230,538);
    p.strokeStyle='#a6804b';p.lineWidth=1;
    for(let s of [-1,1]){
      p.beginPath();p.moveTo(180+s*17,11);p.lineTo(180+s*66,11);p.stroke();
      polygon(p,180+s*69,11,4,2.7,'#a6804b');
    }
    return c;
  }
  function paint(canvas,x,z,yaw,hint,trail=[]){
    build();plate??=parchment();
    const p=canvas.getContext('2d');
    p.save();p.setTransform(canvas.width/360,0,0,canvas.height/562,0,0);
    p.drawImage(plate,0,0,360,562);p.lineJoin='round';p.lineCap='round';
    function way(nodes,c,w,dash=[]){
      if(!nodes?.length)return;
      p.beginPath();p.setLineDash(dash);
      for(let i=0;i<nodes.length;i++){
        const [a,b]=nodes[i];
        if(!i||nodes===trail&&Math.hypot(a-nodes[i-1][0],b-nodes[i-1][1])>3.5)p.moveTo(mapX(a),mapZ(b));
        else p.lineTo(mapX(a),mapZ(b));
      }
      p.lineWidth=w;p.strokeStyle=c;p.stroke();p.setLineDash([]);
    }
    way(trail,'#ad7041',2.05,[1.3,3.1]);
    if(hint){
      const route=[[x,z],...path(x,z)];
      way(route,'#fff5d5',3.65);way(route,'#ba3b21',2.36);
      let total=11;
      for(let i=1;i<route.length;i++){
        const [a,b]=route[i-1],[c,d]=route[i],l=Math.hypot(c-a,d-b);
        for(;total<l;total+=10.5){
          const px=mapX(a+(c-a)*total/l),py=mapZ(b+(d-b)*total/l);
          polygon(p,px,py,3,4.2,'#bd3b20',Math.atan2(c-a,b-d));
        }
        total-=l;
      }
    }
    p.translate(mapX(x),mapZ(z));p.rotate(yaw);
    disc(p,0,0,10.9,'#fffcdf');disc(p,0,0,9.25,'#143b40');disc(p,0,0,7.79,'#0a827c');
    p.beginPath();p.moveTo(0,-13);p.lineTo(6.2,5.6);p.lineTo(0,2.3);p.lineTo(-6.2,5.6);p.closePath();
    p.lineWidth=1.39;p.strokeStyle='#173e3c';p.stroke();p.fillStyle='#fff4c1';p.fill();
    p.restore();
  }
  return {path,paint};
}

// 黄花阵 · 花灯。Only attach ornament to the original entrance, cornice and wall caps.
function mazeGala(T,root,floor){
  const g=new T.Group();g.name='黄花阵 · 花灯';root.add(g);
  const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0),{sin,cos,PI}=Math,TAU=2*PI;
  const gold=0xe1a94c,red=0x962d1c,wood=0x51251e,jade=0x155752,ivory=0xffdaa0;
  const shapes={box:new T.BoxGeometry(),bar:new T.CylinderGeometry(1,1,1,9),
    cap:new T.CylinderGeometry(.548,1,1,8),pearl:new T.SphereGeometry(1,8,5)};
  const inst={box:[],bar:[],cap:[],pearl:[]},q=new T.Object3D(),ps=new Map(),glows=[];
  const bronze=new T.MeshPhongMaterial({specular:0x925128,shininess:26,emissive:0x3c1a08});
  function part(k,c,p,x,y,z,r=0){
    q.position.copy(p);q.scale.set(x,y,z);if(typeof r==='number')q.rotation.set(0,r,0);else q.quaternion.copy(r);
    q.updateMatrix();inst[k].push([q.matrix.clone(),new T.Color(c)]);
  }
  const box=(c,x,y,z,w,h,d,r)=>part('box',c,v(x,y,z),w,h,d,r);
  const bar=(c,a,b,r)=>{
    const dir=b.clone().sub(a),h=dir.length(),qt=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    part('bar',c,a.clone().lerp(b,.5),r,h+.003,r,qt);
  };
  function quad(m,a,b,c,d){
    if(!ps.has(m))ps.set(m,{p:[],uv:[],idx:[]});
    const u=ps.get(m),j=u.p.length/3;
    for(const p of [a,b,c,d])u.p.push(p.x,p.y,p.z);u.uv.push(0,0,1,0,1,1,0,1);u.idx.push(j,j+1,j+2,j,j+2,j+3);
  }
  function panel(m,x,y,z,w,h){quad(m,v(x-w/2,y-h/2,z),v(x+w/2,y-h/2,z),v(x+w/2,y+h/2,z),v(x-w/2,y+h/2,z))}
  function texture(w,h,fn){
    const el=document.createElement('canvas');el.width=w;el.height=h;const ctx=el.getContext('2d');fn(ctx,w,h);
    const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffdb91,side:T.DoubleSide});
  }
  function flower(c,x,y,r,n){
    c.save();c.translate(x,y);c.scale(r,r);
    for(let i=0;i<n;i++){
      c.rotate(TAU/n);
      for(let [s,a,b,k]of [[.52,1.55/n,.445,'#f5ba36'],[.45,.87/n,.344,'#fff1ac']]){
        c.fillStyle=k;c.beginPath();c.ellipse(0,s,a,b,0,0,TAU);c.fill();
      }
    }
    c.fillStyle='#ec7826';c.beginPath();c.arc(0,0,.173,0,TAU);c.fill();
    c.restore();
  }
  const silks=['#b73620','#c06514','#237571'].map((color,i)=>texture(192,384,(c,w,h)=>{
    let e=c.createRadialGradient(96,188,1,96,188,211);
    e.addColorStop(0,'#fff093');e.addColorStop(.64,color);e.addColorStop(1,'#5b201c');
    c.fillStyle=e;c.fillRect(0,0,w,h);c.strokeStyle='#fcd580';
    for(let p of [5,14]){c.lineWidth=p===5?8:3;c.strokeRect(p,p,w-p*2,h-p*2)}
    for(let n=0;n<48;n++){
      c.fillStyle='#230e031e';c.fillRect(0,n*8,w,2);
    }
    c.beginPath();c.arc(96,192,76,0,TAU);c.fillStyle=color;c.fill();c.lineWidth=4;c.stroke();
    flower(c,96,192,68,i===0?8:i===1?12:6);
    for(let y of [62,322]){
      c.save();c.translate(96,y);c.rotate(PI/4);
      c.fillStyle='#943519';c.fillRect(-28,-28,56,56);c.strokeRect(-28,-28,56,56);
      flower(c,0,0,24,6);c.restore();
    }
  }));
  const inscription=texture(768,192,(c,w,h)=>{
    c.fillStyle='#113e45';c.fillRect(0,0,w,h);
    c.strokeStyle='#f4c879';for(let n of [6,17]){c.lineWidth=n===6?8:2;c.strokeRect(n,n,w-n*2,h-n*2)}
    for(let x of [98,670])flower(c,x,96,55,13);
    c.font='bold 145px brush,KaiTi,serif';c.textAlign='center';c.textBaseline='middle';
    [...'黄花阵'].forEach((s,j)=>{c.fillStyle='#78401c';c.fillText(s,227+160*j,109);c.fillStyle='#ffe7ac';c.fillText(s,224+160*j,106)});
  });
  const ribbon=texture(512,96,(c,w,h)=>{
    c.fillStyle='#1e5758';c.fillRect(0,0,w,h);
    for(let n=0;n<4;n++){
      c.strokeStyle='#dfa24e';c.lineWidth=4;c.beginPath();
      for(let i=0;i<=128;i++)c.lineTo(i+128*n,48+22*sin(i*TAU/128));c.stroke();
      flower(c,128*n+64,48,38,9);
    }
    for(let y of [4,12,84,92]){c.fillStyle='#f5bf69';c.fillRect(0,y-2,w,4)}
  });
  const rosette=texture(512,512,(c,w,h)=>{
    c.fillStyle='#0c444d';c.fillRect(0,0,w,h);
    for(let n=0;n<8;n++){
      c.save();c.translate(256,256);c.rotate(n*PI/4);
      c.fillStyle='#428a85';c.beginPath();c.ellipse(0,157,51,72,0,0,TAU);c.fill();
      flower(c,0,172,43,9);c.restore();
    }
    c.strokeStyle='#ffa948';for(let r of [115,224,236]){c.lineWidth=r===236?6:3;c.beginPath();c.arc(256,256,r,0,TAU);c.stroke()}
    flower(c,256,256,118,12);
  });
  function lamp(x,y,z,s,kind,hanging){
    const P=(a,k,b)=>v(x+a*s,y+k*s,z+b*s),pos=(i,r,h)=>P(sin(i*PI/3+PI/6)*r,h,cos(i*PI/3+PI/6)*r);
    for(let i=0;i<6;i++){
      const a=pos(i,.309,-.41),b=pos(i+1,.309,-.41),c=pos(i+1,.344,.419),d=pos(i,.344,.419);
      quad(silks[kind],a,b,c,d);bar(gold,a,d,.014*s);
    }
    for(let [h,c,r,H]of [[-.44,wood,.307,.092],[-.395,gold,.326,.034],[.421,gold,.36,.039],[.474,red,.347,.072]]){
      part('bar',c,P(0,h,0),r*s,H*s,r*s);
    }
    part('cap',jade,P(0,.571,0),.407*s,.148*s,.407*s);
    part('pearl',gold,P(0,.684,0),.117*s,.089*s,.117*s);
    if(hanging){
      bar(gold,P(0,-.472,0),P(0,-.749,0),.023*s);
      part('pearl',gold,P(0,-.602,0),.078*s,.079*s,.078*s);
      part('cap',red,P(0,-.829,0),.087*s,.333*s,.087*s);
      for(let j=0;j<3;j++){
        const a=pos(j*2,.259,-.448),b=pos(j*2,.254,-.676);
        bar(gold,a,b,.013*s);part('pearl',gold,b,.036*s,.055*s,.036*s);
      }
    }else{
      part('bar',jade,P(0,-.59,0),.131*s,.263*s,.131*s);
      box(wood,x,y-.754*s,z,.65*s,.106*s,.65*s);
      box(gold,x,y-.679*s,z,.585*s,.057*s,.585*s);
    }
    glows.push([v(x,y,z),s,kind]);
  }
  // The entrance pillars in unit 87 stand at ±1.78. Brace the lights above head height.
  for(let side of [-1,1]){
    const x=side*1.78;
    for(const y of [.623,2.498])part('bar',gold,v(x,y,44.02),.362,.071,.362);
    for(let h of [.778,2.36])part('bar',jade,v(x,h,44.02),.346,.18,.346);
    box(wood,x,3.014,44.659,.089,.119,1.241);
    bar(gold,v(x,2.626,44.272),v(x,2.998,45.114),.041);
    bar(gold,v(x,3.041,45.191),v(x,2.512,45.191),.022);
    lamp(x,1.944,45.191,.853,0,true);
    for(let sign of [-1,1]){
      const d=sign*.51;
      bar(gold,v(x,3.13,44.281),v(x+d,3.13,44.47),.036);
    }
  }
  box(wood,0,3.754,44.355,2.63,.714,.118);
  box(gold,0,3.754,44.421,2.553,.664,.053);
  panel(inscription,0,3.754,44.466,2.486,.612);
  for(const z of [43.703,44.334])for(const s of [-1,1])for(let k=0;k<22;k++){
    panel(ribbon,s*(2.856+1.148*k),1.151,z,1.148,.178);
  }
  // Eight enamel faces and corner lamps leave all sight-lines through the central pavilion open.
  const radial=(a,r,y)=>v(sin(a)*r,y,cos(a)*r);
  for(let k=0;k<8;k++){
    const a=(k+.5)*PI/4,b=a+PI/4;
    for(let [h,c,d]of [[2.134,gold,.222],[2.234,jade,.218],[4.724,jade,.207],[4.831,gold,.213]]){
      part('bar',c,radial(a,3.259,h),d,.087,d);
    }
    quad(ribbon,radial(a,3.38,5.012),radial(b,3.38,5.012),radial(b,3.38,5.391),radial(a,3.38,5.391));
    for(let y of [4.998,5.415])bar(gold,radial(a,3.38,y),radial(b,3.38,y),.038);
    bar(jade,radial(a,3.27,5.249),radial(a,3.896,5.584),.093);
    bar(gold,radial(a,3.896,5.584),radial(a,3.896,5.271),.02);
    const u=radial(a,3.896,4.769);lamp(u.x,u.y,u.z,.732,k%2?0:1,true);
  }
  quad(rosette,v(-2.265,5.366,-2.265),v(2.265,5.366,-2.265),v(2.265,5.366,2.265),v(-2.265,5.366,2.265));
  // Check local collision heights so a lamp never sits in a path or floats in an opening.
  for(let sign of [-1,1])for(let side of [-1,1]){
    const line=[[4.6,44.02],[12,44.02],[19.3,44.02],[27.1,44.02],
      [25.9,37.4],[28.96,27],[28.96,15],[25.92,8],
      [1.51,31],[13,37.76],[19.44,30.2],[14.84,23.2],
      [7.6,17.6],[3.6,13.04],[11.92,10.2],[6.45,2.32],[20.24,18.03]];
    for(let i=0;i<line.length;i++){
      const [X,Z]=line[i],x=X*side,z=Z*sign,h=floor(x,z);
      if(!(h>=1.33&&h<=1.46))continue;
      const size=i<4?.639:i%2?.534:.58;
      lamp(x,h+size*.79,z,size,i<4?0:i%3,false);
    }
  }
  for(let [k,items]of Object.entries(inst)){
    const m=new T.InstancedMesh(shapes[k],bronze,items.length);
    items.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)});m.receiveShadow=true;g.add(m);
  }
  for(const [m,{p,uv,idx}]of ps){
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(p,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    shape.setIndex(idx);shape.computeVertexNormals();g.add(new T.Mesh(shape,m));
  }
  // Additive camera-facing lantern halos, in a single pass without extra scene lights.
  const positions=[],offsets=[],tints=[],indices=[];
  glows.forEach(([p,s,k],i)=>{
    const tint=new T.Color([0xff813b,0xffb94d,0x58d6c9][k]);
    for(let [u,b]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      positions.push(p.x,p.y,p.z);offsets.push(u,b,s);tints.push(tint.r,tint.g,tint.b);
    }
    const j=i*4;indices.push(j,j+1,j+2,j,j+2,j+3);
  });
  const geom=new T.BufferGeometry();
  for(let [name,list]of [['position',positions],['sizeVec',offsets],['tint',tints]])geom.setAttribute(name,new T.Float32BufferAttribute(list,3));
  geom.setIndex(indices);
  const amount={value:0},halom=new T.ShaderMaterial({
    uniforms:{amount},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:'attribute vec3 sizeVec,tint; varying vec2 coord; varying vec3 glow; void main(){vec4 eye=modelViewMatrix*vec4(position,1.);coord=sizeVec.xy;glow=tint;eye.xy+=coord*sizeVec.z*1.54;eye.z+=sizeVec.z*.39;gl_Position=projectionMatrix*eye;}',
    fragmentShader:'uniform float amount;varying vec2 coord;varying vec3 glow; void main(){float a=max(0.,1.-length(coord));gl_FragColor=vec4(glow,a*a*a*amount);}'
  });
  const halos=new T.Mesh(geom,halom);halos.renderOrder=4;g.add(halos);
  function update(time=0,season=0,night=0){
    bronze.emissiveIntensity=.03+.792*night;
    for(let j=0;j<3;j++)silks[j].emissiveIntensity=.21+night*(1.51+.084*sin(time*1.72+j*1.5));
    ribbon.emissiveIntensity=.121+.54*night;inscription.emissiveIntensity=.206+night*.845;
    rosette.emissiveIntensity=.084+night*.516;
    amount.value=.109+night*(.804+.075*sin(time*1.88));halos.visible=night>.025;
  }
  update();return update;
}

function waterWorks($,state,actions){
  const signs='子丑寅卯辰巳午未申酉戌亥',animals='鼠牛虎兔龙蛇马羊猴鸡狗猪';
  const goal=[6,10,12,6,13,3,11,11,3,11,10,10],spin=u=>(u<<1&15)|(u>>3);
  const seed=[1,1,2,0,0,3,1,3,2,0,0,1],bits=[1,2,4,8];
  const box=$('westPuzzle'),body=$('engine'),status=$('waterHint'),commands=$('waterButtons');
  const targets=[3,8,6];
  function label(k){return signs[k]+animals[k]}
  function r(i){let val=goal[i];for(let b=0;b<state.pipes[i];b++)val=spin(val);return val}
  function pressure(){
    const wet=new Set(),queue=[],tiles=goal.map((_,i)=>r(i));
    if(tiles[4]&8){wet.add(4);queue.push(4)}
    while(queue.length){
      let i=queue.shift();
      for(let m=0;m<4;m++){
        if(!(tiles[i]&bits[m])||m===3&&i%4===0||m===1&&i%4===3)continue;
        const j=i+[-4,1,4,-1][m];
        if(j<0||j>=12||wet.has(j)||!(tiles[j]&bits[(m+2)%4]))continue;
        wet.add(j);queue.push(j);
      }
    }
    const flows=[3,7,11].reduce((n,j,i)=>n|(wet.has(j)&&tiles[j]&2?1<<i:0),0);
    return {tiles,flows,wet};
  }
  function add(tag,parent,txt,cn){
    const e=document.createElement(tag);e.textContent=txt;e.className=cn||'';parent.appendChild(e);return e;
  }
  function btn(p,txt,fn,cn=''){
    const b=add('button',p,txt,cn);
    b.onclick=e=>{e.preventDefault();Xt.play('tap');fn()};return b;
  }
  function card(s,t,m,className){
    box.hidden=false;box.className=className;
    $('waterKicker').textContent=s;$('engineTitle').textContent=t;$('enginePitch').textContent=m;
    body.replaceChildren();commands.replaceChildren();status.textContent='';box.scrollTop=0;
  }
  function forward(i){
    if(state.done)btn(commands,'再看水舞',actions.show,'gem');
    else if(state.gears===7)btn(commands,'去远瀛观',()=>actions.go(3),'gem');
    else{
      const next=[0,1,2].find(j=>!(state.gears&(1<<j)));
      btn(commands,'去'+['海晏堂','黄花阵','大水法'][next],()=>actions.go(next),'gem');
    }
    btn(commands,'自由游览',actions.close);
  }
  function dial(){
    const clue=['清晨六点，日头刚升。','下午四点，太阳已西斜。','最后是正午十二点。'];
    let k=state.trials;
    card('海晏堂　/　生肖水钟','听水辨时',k===3?'选一尊生肖看它喷水。点「正午齐喷」看十二泉同时启动。':clue[k]+' 找出这个时辰当值的生肖。','zodiac');
    const tray=add('div',body,'','clockGrid');
    for(let i=0;i<12;i++){
      const time=String(i*2).padStart(2,'0');
      let b=btn(tray,label(i),()=>{
        actions.preview(i);
        if(state.trials===3){
          status.textContent=signs[i]+'时 · '+animals[i]+'　'+time+' 时';select(i);return;
        }
        if(targets[state.trials]!==i){
          status.textContent=label(i)+'对应'+time+'时。看看小字，再选一次。';select(i);return
        }
        state.trials++;
        if(state.trials===3){actions.get(1);actions.preview(6,true)}
        else Xt.play('gate');
        actions.save();dial();
        status.textContent=state.trials===3?'已得「时」字轮。正午一到，十二泉齐鸣。':label(i)+'答对了　·　'+state.trials+' / 3';
      });
      add('small',b,time+' 时');
    }
    function select(i){Array.from(tray.children).forEach((b,k)=>b.classList.toggle('chosen',i===k))}
    if(k===3){forward(0);btn(body,'正午齐喷',()=>{actions.preview(6,true);select(-1);status.textContent='十二泉齐喷　·　正午'},'fullValve')}
    else {status.textContent='答对三次可得「时」字轮　·　'+k+' / 3';btn(commands,'回池边',actions.close)}
  }
  function valves(){
    card('大水法　/　分水机关','接通三路水','点方砖转动铜管。让左侧进水口连到右边的犬、塔、鹿。','valves');
    let grid=add('div',body,'','pipeGrid');
    add('div',grid,'进水','inlet');
    const canvas=[];
    for(let i=0;i<12;i++){
      const tile=btn(grid,'',()=>{
        if(pressure().flows===7)return;
        state.pipes[i]=(state.pipes[i]+1)%4;
        refresh();actions.save();
      });
      tile.setAttribute('aria-label','第'+(1+Math.floor(i/4))+'排第'+(i%4+1)+'个水管');
      tile.style.gridArea=(1+Math.floor(i/4))+'/'+(i%4+2);
      let c=add('canvas',tile,'');c.width=c.height=116;canvas.push(c);
    }
    const taps=['犬','塔','鹿'].map((v,i)=>{let e=add('div',grid,v,'spout');e.style.gridArea=(i+1)+'/6';return e});
    function draw(i,k,wet){
      const c=canvas[i].getContext('2d');c.clearRect(0,0,116,116);
      c.save();c.translate(58,58);
      for(let [r,color]of [[37,'#171d21'],[31,'#ad7940'],[25,'#f0cc85'],[19,wet?'#138daa':'#755331'],[9,wet?'#94fff1':'#583c25']]){
        c.lineWidth=r;c.lineCap='round';c.strokeStyle=color;c.beginPath();
        for(let j=0;j<4;j++)if(k&bits[j]){c.moveTo(0,0);c.lineTo([0,62,0,-62][j],[-62,0,62,0][j])}
        c.stroke();
      }
      c.restore();
    }
    function refresh(){
      commands.replaceChildren();
      let {tiles,flows,wet}=pressure();
      canvas.forEach((c,i)=>{c.parentElement.classList.remove('needTurn');draw(i,tiles[i],wet.has(i))});
      taps.forEach((v,i)=>v.classList.toggle('live',!!(flows&1<<i)));
      if(flows===7){
        actions.get(4);status.textContent='三路已通　·　获得「泉」字轮';forward(2);
        btn(commands,'再试一次',()=>{state.pipes=seed.slice();actions.save();valves()});
      }else{
        status.textContent='已接通 '+taps.filter((_,i)=>flows&1<<i).length+' / 3 路　·　亮蓝色的管里有水';
        btn(commands,'提示一处',()=>{
          const i=tiles.findIndex((v,k)=>v!==goal[k]);
          if(i<0)return;canvas.forEach((c,j)=>c.parentElement.classList.toggle('needTurn',i===j));
          let v=tiles[i],turns=0;while(v!==goal[i]){v=spin(v);turns++}
          status.textContent='把亮框里的铜管再转 '+turns+' 次。';
        });btn(commands,'重排',()=>{state.pipes=seed.slice();refresh();actions.save()});
      }
    }
    refresh();
  }
  function clock(){
    card('远瀛观　/　天文水钟','让指针归位','十二泉一起喷水时，钟应指向哪个时辰？每次拨动一格，走两个小时。','clockwork');
    const read=add('div',body,'','readClock');
    const field=add('div',body,'','clockAdjust');
    function set(d){
      state.hand=(state.hand+d+12)%12;
      read.textContent=label(state.hand)+'　'+String(2*state.hand).padStart(2,'0')+' 时';
      status.textContent='从正上方的子时起，顺时针读钟。';actions.save();
    }
    btn(field,'逆拨一格',()=>set(-1));btn(field,'顺拨一格',()=>set(1));set(0);
    btn(commands,'敲钟试水',()=>{
      if(state.hand!==6){status.textContent='钟声还没对上。想想海晏堂正午齐喷的景象。';return}
      actions.win();
    },'gem');
  }
  function guide(){
    card('西洋楼　/　'+[1,2,4].filter(b=>b&state.gears).length+' 枚字轮','水法寻踪','集齐时、花、泉三枚字轮，再登上远瀛观，拨动水钟。','westLog');
    let grid=add('div',body,'','westList');
    ['海晏堂 · 听水辨时','黄花阵 · 寻找八方亭','大水法 · 接通水路','远瀛观 · 入殿校钟'].forEach((v,i)=>{
      const ok=i===3?state.done:state.gears&(1<<i);
      const b=btn(grid,v,()=>actions.go(i));add('small',b,ok?'已完成':'前往 ↗');
    });
    if(state.best>0)status.textContent='独自走出花阵的最快用时　'+state.best.toFixed(1)+' 秒';
    if(state.done){
      btn(commands,'重看水舞',actions.show,'gem');
      btn(commands,Tr===7?'换回湖青':'换上沧浪',()=>{gf(Tr===7?0:7);guide()});
    }
    btn(commands,'返回',actions.close);
    add('p',body,'西洋楼以铜版画和园方资料为创作参考。建筑尺度、殿内大钟与机关均为游戏演绎。','westNote');
  }
  return {dial,valves,guide,clock,seed,flow:()=>pressure().flows};
}
