function buildInterior(T,root,isSpring,paintings,flowers,theme){
  const {sin,cos,PI}=Math;
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  const up=vec(0,1,0);
  const gold=0xe5ad55,red=isSpring?0x7c3526:0x90271d,wood=0x4d251b,teal=isSpring?0x286050:0x13444a;
  const shapes={box:new T.BoxGeometry(),post:new T.CylinderGeometry(1,1,1,20),
    pearl:new T.SphereGeometry(1,12,8),stalk:new T.CylinderGeometry(.57,1,1,6)};
  const groups=new Map(),dummy=new T.Object3D();
  function piece(type,col,x,y,z,w,h,d,rotation){
    dummy.rotation.set(0,0,0);if(rotation)dummy.quaternion.copy(rotation);
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
    if(!groups.has(type))groups.set(type,[]);
    groups.get(type).push([dummy.matrix.clone(),new T.Color(col)]);
  }
  const box=(...args)=>piece('box',...args);
  const post=(c,x,y,z,r,h)=>piece('post',c,x,y,z,r,h,r);
  const pearl=(...args)=>piece('pearl',...args);
  function branch(p,q,r,color=wood){
    const d=q.clone().sub(p),c=p.clone().lerp(q,.5);
    piece('stalk',color,c.x,c.y,c.z,r,d.length(),r,new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function plane(canvas,x,y,z,w,h,rx=0,ry=0,repeat=1,repeatY=1,glow=.12){
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(repeat,repeatY);
    const surface=new T.MeshLambertMaterial({map:texture,emissiveMap:texture,emissive:new T.Color(glow,glow*.92,glow*.74)});
    const p=new T.Mesh(new T.PlaneGeometry(w,h),surface);p.position.set(x,y,z);p.rotation.set(rx,ry,0);
    root.add(p);return p;
  }
  function art(size,paint){
    const tile=document.createElement('canvas');tile.width=tile.height=size;
    const ctx=tile.getContext('2d');ctx.scale(size/512,size/512);paint(ctx);return tile;
  }
  function lotus(g,x,y,size,n){
    g.save();g.translate(x,y);g.scale(size/100,size/100);
    for(let ring=0;ring<2;ring++){
      g.rotate(PI/n);
      for(let j=0;j<n;j++){
        g.rotate(2*PI/n);g.fillStyle=ring?'#c97439':'#559887';g.strokeStyle='#ebc278';g.lineWidth=2.4;
        g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-26,39,-18,79,0,100);g.bezierCurveTo(18,79,26,39,0,8);g.fill();g.stroke();
        g.beginPath();g.moveTo(0,20);g.lineTo(0,80);g.stroke();
      }
      g.scale(.58,.58);
    }
    g.fillStyle='#f3bf61';g.beginPath();g.arc(0,0,41,0,PI*2);g.fill();g.restore();
  }
  const ceiling=art(512,g=>{
    g.fillStyle=isSpring?'#2c5a4e':'#15404a';g.fillRect(0,0,512,512);
    for(const [n,color,w] of [[4,'#51251a',16],[18,'#d09b4b',6],[27,'#942f21',8],[38,'#e5bb72',3],[69,'#6da091',5],[80,'#d19848',4]]){
      g.lineWidth=w;g.strokeStyle=color;g.strokeRect(n,n,512-2*n,512-2*n);
    }
    for(let j=0;j<4;j++){
      g.translate(512,0);g.rotate(PI/2);
      for(let k=0;k<12;k++)g.strokeRect(43+k*35,46,21,14);
      lotus(g,104,104,38,8);
    }
    for(const r of [151,158,167]){
      g.beginPath();g.arc(256,256,r,0,PI*2);g.stroke();
    }
    lotus(g,256,256,145,16);
  });
  const carpet=art(768,g=>{
    g.fillStyle=isSpring?'#205354':'#7c201d';g.fillRect(0,0,512,512);
    g.strokeStyle='#d59f54';
    for(const x of [6,18,41,45,467,471,494,506])g.fillRect(x,0,1,512);
    for(let i=0;i<16;i++){
      for(const x of [24,488]){
        g.lineWidth=2;g.strokeRect(x-13,i*32+2,26,26);g.strokeRect(x-7,i*32+8,14,14);
      }
    }
    g.translate(256,256);g.rotate(PI/4);g.lineWidth=3;
    g.strokeRect(-134,-134,268,268);g.strokeRect(-128,-128,256,256);
    lotus(g,0,0,115,12);
    for(let k=0;k<4;k++){lotus(g,98,98,32,7);g.rotate(PI/2)}
  });
  const bricks=art(512,g=>{
    g.fillStyle='#575149';g.fillRect(0,0,512,512);
    for(let row=0;row<4;row++)for(let col=-1;col<4;col++){
      const x=col*128+(row%2)*64,y=row*128;
      const color=g.createLinearGradient(x,y,x+128,y+128);
      color.addColorStop(0,'#bba98d');color.addColorStop(1,(row+col)%3?'#93836c':'#a3937a');
      g.fillStyle=color;g.fillRect(x+1,y+1,126,126);
    }
    for(let j=0;j<9000;j++){g.fillStyle=j%2?'#53312116':'#fff6c925';g.fillRect((j*653.71)%512,(j*j*23.43)%512,2,1)}
  });
  const shadow=art(128,g=>{
    const fade=g.createRadialGradient(256,256,10,256,256,254);
    fade.addColorStop(0,'#150805d0');fade.addColorStop(.55,'#1c0d0b60');fade.addColorStop(1,'#170d0400');g.fillStyle=fade;g.fillRect(0,0,512,512);
  });
  const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false});
  function contact(x,z,w,d){
    const p=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat);
    p.rotation.x=-PI/2;p.position.set(x,.047,z);root.add(p);
  }
  plane(bricks,0,.016,0,31.68,11.92,-PI/2,0,8,3,.04);
  plane(carpet,0,.033,1.98,3.78,8.05,-PI/2,0,1,2.2);
  plane(ceiling,0,5.83,0,32.14,12.08,PI/2,0,14,5,.23);
  for(let i=-3;i<=3;i++){
    const a=i*4.55;
    box(teal,a,5.65,0,.31,.32,12.03);
    box(gold,a,5.48,0,.34,.036,12.06);
  }
  for(const side of [-1,1]){
    for(const z of [-3.62,3.62]){
      box(wood,0,5.52,z,31.89,.42,.37);
      box(gold,0,5.32,z,31.75,.06,.39);
      for(const col of [4.61,10.92]){
        const x=side*col;
        post(red,x,2.78,z,.215,5.37);
        for(const [y,r,h,c] of [[.14,.36,.28,0xa39980],[.31,.29,.12,0xd1bc95],[.42,.238,.09,gold],[4.84,.239,.11,gold],[5,.282,.2,teal]]){
          post(c,x,y,z,r,h);
        }
        for(let j=0;j<4;j++){
          box(j%2?teal:gold,x,5.1+.1*j,z,.81+.21*j,.1,.52);
          box(red,x,5.14+.1*j,z,.42,.12,.67+.17*j);
        }
        contact(x,z,2.4,2.4);
      }
    }
    for(let i=0;i<2;i++){
      const x=side*(6.9+6.28*i);
      const z=-5.71;
      box(wood,x,2.62,z,4.11,4.52,.15);
      for(const offset of [-1,1]){
        box(gold,x+offset*1.94,2.62,z+.088,.043,4.3,.046);
        box(gold,x,2.62+offset*2.08,z+.088,3.92,.036,.046);
      }
      plane(flowers[side<0?1-i:2+i],x,2.65,z+.087,3.65,3.89,0,0,1,1,.33);
    }
    // Book cabinets on the two end walls leave a continuous route behind each side table.
    for(const offset of [-2.31,2.31]){
      const a=side*15.13;
      box(wood,a,2.02,offset,.65,3.92,4.22);
      for(let shelf=0;shelf<6;shelf++){
        const h=.29+shelf*.648;
        box(red,a-side*.18,h,offset,.88,.076,4.16);
        box(gold,a-side*.63,h,offset,.024,.018,4.15);
        for(let n=0;n<5;n++){
          const zz=offset-1.62+n*.81;
          if((n+shelf)%4===0){
            pearl(0x90bfac,a-side*.44,h+.26,zz,.167,.21,.167);
            post(0x6a8f7f,a-side*.44,h+.46,zz,.076,.14);
          }else for(let k=0;k<4;k++){
            const height=.31+.11*Math.sin(n+3*k+shelf);
            const c=zz+(k-1.5)*.132;
            box([0x37545a,0x774532,0x2b4742,0xa18a58][(n+k+shelf)%4],a-side*.46,h+.06+height/2,c,.33,height,.118);
            box(0xdcc397,a-side*.632,h+height-.036,c,.014,.116,.06);
          }
        }
      }
    }
  }
  function desk(x,z,w){
    box(wood,x,.97,z,w,.124,1.27);
    box(gold,x,.922,z,w+.012,.024,1.29);
    box(red,x,.841,z,w-.13,.12,1.08);
    for(const i of [-1,1]){
      for(const j of [-1,1]){
        const a=x+i*(w*.5-.19);
        box(wood,a,.447,z+j*.47,.121,.863,.12);
        box(gold,a,.18,z+j*.47,.133,.04,.133);
      }
      box(wood,x,.3,z+i*.47,w-.36,.063,.064);
    }
    contact(x,z,w+1.76,2.85);
  }
  function vase(x,y,z,seasonIndex,size=1){
    const flower=[0xff9aae,0xffc5b8,0xe99e22,0xdf4a36][seasonIndex];
    const at=(a,b,c)=>vec(x+a*size,y+b*size,z+c*size);
    const top=glazedVase(T,root,seasonIndex,x,y,z,size);
    post(wood,x,y+(top-.047)*size,z,.076*size,.02);
    post(0x312017,x,y-.002,z,.28*size,.014);
    post(gold,x,y+.006,z,.23*size,.008);
    const lotus=seasonIndex===1;
    for(let j=0;j<9;j++){
      const angle=j*2.4,v=at(0,top-.065,0);
      const mid=at(.26*cos(angle),.85+j*.024,.145*sin(angle));
      const tip=at((.52+.26*cos(j*2))*cos(angle),1.10+.226*sin(j*4)+j*.049,.32*sin(angle));
      branch(v,mid,.018*size,lotus?0x437949:wood);branch(mid,tip,.014*size,lotus?0x60904a:wood);
      if(lotus){
        if(j%3===0||j===5){
          for(let k=0;k<12;k++){
            const a=k*Math.PI/6;
            const r=k%2?.053:.089;
            const dir=vec(1.05*cos(a),k%2?1.9:.86,1.05*sin(a)).normalize();
            piece('pearl',k%2?0xffc7cd:0xec809c,tip.x+size*r*cos(a),tip.y+.03*size,tip.z+size*r*sin(a),.047*size,.098*size,.042*size,new T.Quaternion().setFromUnitVectors(up,dir));
          }
          pearl(gold,tip.x,tip.y+.071*size,tip.z,.05*size,.03*size,.05*size);
        }else pearl(0x36734f,tip.x,tip.y,tip.z,.21*size,.023*size,.19*size);
        continue;
      }
      if(seasonIndex!==3)for(let k=0;k<6;k++){
        const leaf=mid.clone().lerp(tip,k*.115),a=angle+k*2.5;
        const dir=vec(cos(a),.4+.3*cos(k),sin(a)).normalize();
        leaf.addScaledVector(dir,.079*size);
        piece('pearl',k%2?0x528447:0x295c40,leaf.x,leaf.y,leaf.z,.048*size,.104*size,.018*size,new T.Quaternion().setFromUnitVectors(up,dir));
      }
      for(let k=0;k<5;k++){
        const bud=tip.clone().lerp(mid,k*.124);
        bud.x+=.071*size*sin(k*4);bud.z+=.065*size*cos(k*4);
        if(k)branch(mid,bud,.006*size);
        for(let p=0;p<5;p++){
          const a=p*PI*.4+j,r=size*(seasonIndex===2?.028:.036);
          pearl(p%2?flower:[0xffcbce,0,0xffcf59,0xf87a6c][seasonIndex],bud.x+r*cos(a),bud.y+r*sin(a),bud.z,r*.81,r*.83,r*.54);
        }
        pearl(gold,bud.x,bud.y,bud.z+.013*size,.012*size,.015*size,.014*size);
      }
    }
  }
  let furnishings;
  if(theme){
    furnishings=furnishStudio(T,root,theme,{box,post,pearl,branch,vec,desk,contact,plane,vase,art});
  }else if(!isSpring){
    furnishHall(T,root);
    contact(0,-3.15,10.05,5.56);
    for(const i of [-1,1]){
      desk(i*7,.22,3.93);
      vase(i*8.36,1.04,.22,i>0?3:0,.84);
      for(let k=0;k<4;k++)box(k%2?teal:0xd7b97e,i*5.75,1.07+k*.078,.2,.64,.073,.53);
      plane(paintings[2],7*i,1.037,.22,1.35,.96,-PI/2);
      for(const d of [-.69,.69])branch(vec(i*7+d,1.09,-.32),vec(i*7+d,1.09,.77),.076,gold);
    }
  }else{
    // Two pairs of flower stands flank the long central gallery.
    for(const [i,x] of [-12.65,-6.98,6.98,12.65].entries()){
      desk(x,.22,2.68);
      vase(x,1.04,.22,i,1.035);
      const card=art(512,g=>{
        g.fillStyle='#163e39';g.fillRect(0,0,512,512);
        g.strokeStyle='#d0a765';g.lineWidth=15;g.strokeRect(8,12,496,486);
        g.font='220px KaiTi,serif';g.textAlign='center';g.fillStyle='#f5d897';
        g.scale(1,1.76);g.fillText(['海棠','荷风','丹桂','寒梅'][i],256,218);
      });
      plane(card,x,.77,.887,.85,.38,0,0,1,1,.37);
    }
    for(let i=-3;i<=3;i++){
      const x=i*1.01,z=-4.05+Math.abs(i)*.15;
      box(wood,x,2.31,z,1,4.54,.102);
      for(const j of [-1,1]){
        box(gold,x+j*.462,2.31,z+.065,.025,4.3,.035);
        box(teal,x,2.31+j*2.13,z+.08,.92,.125,.036);
      }
      const panel=art(1024,g=>g.drawImage(paintings[0],(i+3)*146,182,147,596,0,0,512,512));
      plane(panel,x,2.31,z+.065,.884,3.96,0,0,1,1,.3);
      box(wood,x,.125,z,1.01,.205,.62);
    }
    desk(0,-2.69,5.4);
    for(const i of [-1,1])vase(2.04*i,1.04,-2.69,i>0?0:3,1.19);
    box(0x2a1d1b,0,1.105,-2.57,2.81,.137,.485);
    for(let j=-3;j<=3;j++)box(gold,0,1.18,-2.57+j*.048,2.76,.01,.01);
    for(let j=0;j<13;j++)pearl(0xf7e9bd,-1.24+j*.204,1.189,-2.37,.019,.015,.019);
  }
  const material=new T.MeshLambertMaterial();
  for(const [name,data] of groups){
    const mesh=new T.InstancedMesh(shapes[name],material,data.length);
    data.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)});
    mesh.receiveShadow=true;root.add(mesh);
  }
  return furnishings;
}

function furnishHall(T, scene) {
  const root = new T.Group();
  root.name = '御座与仪仗';
  scene.add(root);

  const {PI, sin, cos} = Math;
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const gold = 0xe3a23f, gilt = 0xffd677, ochre = 0xad601b, lacquer = 0x671e15;
  const cinnabar = 0x9e2e1c, umber = 0x371917, bronze = 0x705136, jade = 0x245956;
  const silks = 0xf2b847, ivory = 0xf8dfae;
  const surfaces = {
    timber: new T.MeshStandardMaterial({roughness:.62}),
    metal: new T.MeshStandardMaterial({roughness:.34, metalness:.24}),
    silk: new T.MeshStandardMaterial({roughness:.92}),
    light: new T.MeshBasicMaterial()
  };
  const shapes = {
    block: new T.BoxGeometry(),
    bead: new T.SphereGeometry(1,12,8),
    spindle: new T.CylinderGeometry(1,1,1,16),
    wire: new T.CylinderGeometry(1,1,1,7),
    cone: new T.CylinderGeometry(.44,1,1,12),
    glass: new T.CylinderGeometry(.85,1,1,8),
    canopy: new T.CylinderGeometry(.36,1,1,8)
  };
  const batches = new Map();
  const local = new T.Object3D(), up = v(0,1,0);
  function add(kind,color,x,y,z,w,h,d,finish,rotation) {
    const key = finish + kind;
    if (!batches.has(key)) batches.set(key,{kind,finish,parts:[]});
    local.position.set(x,y,z);
    local.scale.set(w,h,d);
    local.quaternion.identity();
    if (rotation) local.quaternion.copy(rotation);
    local.updateMatrix();
    batches.get(key).parts.push([local.matrix.clone(),new T.Color(color)]);
  }
  function box(color,x,y,z,w,h,d,finish='timber') {
    add('block',color,x,y,z,w,h,d,finish);
  }
  function bead(color,x,y,z,w,h=w,d=w,finish='metal') {
    add('bead',color,x,y,z,w,h,d,finish);
  }
  function post(color,x,y,z,r,h,finish='metal') {
    add('spindle',color,x,y,z,r,h,r,finish);
  }
  function rod(color,a,b,r,finish='metal') {
    const delta = b.clone().sub(a), length = delta.length();
    if (length < .0001) return;
    const p = a.clone().lerp(b,.5);
    add('wire',color,p.x,p.y,p.z,r,length+.003,r,finish,
      new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  function curve(color,points,r,steps=12) {
    const path = new T.CatmullRomCurve3(points.map(p=>v(...p))).getPoints(steps);
    for (let i=1;i<path.length;i++) rod(color,path[i-1],path[i],r);
  }
  function frame(x,y,z,w,h,r,color) {
    for (const s of [-1,1]) {
      box(color,x+s*w*.5,y,z,r,h+r,r,'metal');
      box(color,x,y+s*h*.5,z,w,r,r,'metal');
    }
  }
  function crest(x,y,z,width,height) {
    for (const s of [-1,1]) {
      const scroll = [[0,.76],[.19,1],[.29,.75],[.26,.57],[.19,.63],[.2,.78],
        [.38,.57],[.59,.35],[.75,.47],[.91,.29],[1,0]];
      curve(gold,scroll.map(([u,t])=>[x+s*width*u,y+t*height,z]),.034,24);
      curve(ochre,[[x,y+.54*height,z-.017],[x+s*width*.55,y+.23*height,z-.017],
        [x+s*width*.7,y+.05*height,z-.017],[x+s*width,y,z-.017]],.047);
      bead(gilt,x+s*width*.76,y+.3*height,z,.045);
    }
    bead(gold,x,y+.67*height,z,.085,.106,.055);
    bead(0x992716,x,y+.68*height,z+.046,.044,.063,.024);
  }

  // Paint the silk panels once. The long body follows an arc-length path so
  // the scales stay evenly spaced at the bends of the dragon's back.
  function brocade(kind) {
    const canvas = document.createElement('canvas');
    canvas.width=768; canvas.height=1152;
    const g=canvas.getContext('2d');
    g.scale(1.28,1.28);
    const base = g.createLinearGradient(0,0,500,900);
    const colors = kind==='seat' ? ['#9b3915','#681e10','#a74a16']
      : kind==='wing' ? ['#1b4644','#0d2829','#184444'] : ['#184948','#102d30','#236363'];
    colors.forEach((c,i)=>base.addColorStop(i*.5,c));
    g.fillStyle=base; g.fillRect(0,0,600,900);
    function line(path,color,width) {
      g.strokeStyle=color; g.lineWidth=width;
      g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(path));
    }
    function oval(x,y,rx,ry,color,angle=0) {
      g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*PI);g.fill();
    }
    function cloud(x,y,size,angle) {
      g.save();g.translate(x,y);g.scale(size,size);g.rotate(angle);
      line('M-64 9 C-37 8 -41 -14 -21 -11 C-21 -37 18 -39 21 -14 C49 -17 54 4 39 9 C30 15 21 7 27 1 C31 -4 36 0 34 2 M-51 13 C-5 16 -18 4 -2 0 C12 -4 11 -15 3 -16 C-7 -18 -9 -9 -5 -8 M-34 21 Q4 18 14 9','#d29a51',3.1);
      g.restore();
    }
    for (let j=0;j<9;j++) for (let i=0;i<4;i++) {
      cloud(80+147*i+(j%2)*29,64+j*95,.69+.17*sin(i+j*4),.4*sin(j*2+i));
    }
    for (let j=0;j<5;j++) for (let i=-1;i<9;i++) {
      const x=i*82+j%2*41, y=769+j*36;
      for(let r=11;r<53;r+=8) {
        g.beginPath();g.arc(x,y,r,PI,2*PI);
        g.strokeStyle=j%2?'#77a499':'#b19459';g.lineWidth=3;g.stroke();
      }
    }
    if(kind==='wing'){
      for(let j=0;j<3;j++) {
        const y=160+256*j;
        for(let k=0;k<16;k++){
          const a=k*PI/8;
          oval(300+127*cos(a),y+81*sin(a),67,15,k%2?'#d9a04a':'#e9c270',a);
          oval(300+110*cos(a),y+72*sin(a),48,9,'#963e21',a);
        }
        oval(300,y,64,45,'#d6a246');oval(300,y,53,34,'#144143');
        for(let k=0;k<8;k++)oval(300+28*cos(k*PI/4),y+18*sin(k*PI/4),11,8,'#ffda8d');
      }
    } else {
      const spine = new T.CatmullRomCurve3([[314,280],[439,218],[490,305],[412,413],
        [183,396],[126,488],[216,565],[396,526],[465,578],[396,665],[231,649],[167,711],[222,740]]
        .map(([x,y])=>v(x,y,0))).getSpacedPoints(85);
      for(let i=spine.length-2;i>=0;i--) {
        const p=spine[i],d=spine[i+1].clone().sub(p);
        const r=52*(1-.89*(i/85)**3);
        g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(d.y,d.x));
        g.fillStyle='#9a4812';g.beginPath();g.moveTo(-17,-r*.64);g.lineTo(18,-r*1.6);g.lineTo(16,-r*.54);g.fill();
        oval(0,0,r*.96,r,'#7f3b13');oval(-3,1,r*.9,r*.91,'#ebac3d');
        for(let n=-2;n<=2;n++) {
          const rot=n*.32, dy=n*r*.34;
          oval((n%2)*6,dy,10,r*.17,'#a55717',rot);
          oval((n%2)*6-3,dy,9,r*.14,'#ffdc73',rot);
        }
        g.restore();
      }
      for(const side of [-1,1]) {
        g.save();g.translate(280,276);g.scale(side,1);
        line('M32 -37 Q114 -97 92 -159 M80 -99 L138 -127 M88 -128 L61 -147','#b46019',17);
        line('M32 -37 Q114 -97 92 -159 M80 -99 L138 -127 M88 -128 L61 -147','#ffda74',8);
        for(let i=0;i<6;i++) {
          const y=-55+i*18;
          line('M40 '+y+' q58 -42 92 '+(i*13-43)+' q-29 22 -45 19','#df8420',12);
        }
        g.restore();
      }
      oval(280,261,77,70,'#9c450e');oval(280,253,70,64,'#f1b343');
      oval(280,320,49,34,'#79200d');
      for (const s of [-1,1]){
        oval(280+s*38,254,23,19,'#fff0c0');oval(280+s*33,255,10,14,'#261f13');
        oval(280+s*43,232,43,11,'#923912',-s*.38);
        oval(280+s*32,316,6,17,'#fff0be',s*.1);
        g.save();g.translate(280,280);g.scale(s,1);
        line('M26 23 C115 98 128 -33 177 21 Q202 68 143 54','#ffdc79',5);
        g.restore();
      }
      oval(280,294,55,23,'#e89321');oval(258,291,9,6,'#713015');oval(302,291,9,6,'#713015');
      for(const [x,y,side] of [[154,400,-1],[391,420,1],[175,547,-1],[414,560,1]]){
        g.save();g.translate(x,y);g.scale(side,y>500?1:-1);
        line('M0 0 Q76 4 64 41 L94 76','#954417',28);line('M0 0 Q76 4 64 41 L94 76','#f7bf56',18);
        for(let i=-2;i<=2;i++)line('M94 76 q'+(17+i*11)+' '+(12-i*8)+' '+(13+i*14)+' '+(28-i*9),'#f6cf74',5);
        g.restore();
      }
      oval(161,196,30,30,'#f9bf55');oval(161,196,24,24,'#bb3923');oval(154,188,7,7,'#ffe3a3');
    }
    for(const i of [10,19,33]){
      g.strokeStyle='#e4b86a';g.lineWidth=i===19?5:2;g.strokeRect(i,i,600-i*2,900-i*2);
    }
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    return new T.MeshStandardMaterial({map:texture,roughness:.72,emissive:0x130900});
  }
  const panels={main:brocade('main'),wing:brocade('wing'),seat:brocade('seat')};
  const silkPlane = new T.PlaneGeometry();
  function panel(kind,x,y,z,w,h) {
    const surface=new T.Mesh(silkPlane,panels[kind]);
    surface.scale.set(w,h,1);surface.position.set(x,y,z);
    surface.receiveShadow=true;root.add(surface);
  }
  // Carved and gilded rails wrap the three steps and the raised dais.
  for (const [z,w,d,h] of [[-3.22,5.76,3,.126],[-3.31,5.54,2.82,.256],[-3.41,5.34,2.62,.385]]) {
    box(lacquer,0,h/2,z,w,h,d);
    box(ochre,0,h-.038,z,w+.025,.052,d+.022);
    box(gilt,0,h-.032,z,w+.028,.014,d+.029,'metal');
    box(umber,0,h-.005,z,w+.039,.02,d+.036);
    for(let n=-12;n<=12;n++)bead(gold,n*.207,h-.084,z+d/2,.021,.021,.012);
  }
  box(0x92251c,0,.393,-3.33,4.99,.012,2.37,'silk');
  for(const x of [-2.39,-2.33,2.33,2.39])box(silks,x,.401,-3.33,.024,.005,2.33,'silk');
  for(const z of [-4.46,-4.4,-2.21,-2.27])box(gilt,0,.401,z,4.79,.005,.022,'silk');
  for(const x of [-1.42,-.71,0,.71,1.42]) {
    for(let i=0;i<10;i++){
      const a=i*PI/5;
      bead(gold,x+.079*cos(a),.405,-2.41+.079*sin(a),.024,.005,.024,'silk');
    }
  }
  // Five graded screen leaves with raised frames and openwork crest rails.
  for(let i=-2;i<=2;i++){
    const level=Math.abs(i), w=[1.57,.83,.69][level],x=[0,1.245,2.042][level]*Math.sign(i);
    const z=-4.4+level*level*.074,h=[3.24,2.99,2.72][level],y=.692+h/2;
    box(umber,x,y,z,w,.99*h,.146);
    box(lacquer,x,y,z+.048,w-.035,h-.03,.118);
    frame(x,y,z+.121,w-.092,h-.113,.055,gold);
    frame(x,y,z+.144,w-.169,h-.195,.021,gilt);
    panel(level?'wing':'main',x,y,z+.139,w-.208,h-.246);
    for(const s of [-1,1]){
      const corner=x+s*(w/2-.026);
      post(ochre,corner,.553+h/2,z,.044,h+.33);
      post(gold,corner,.546,z,.079,.29);
      bead(gilt,corner,h+.744,z,.054,.1,.054);
    }
    crest(x,h+.662,z,w*.47,level?.223:.36);
    box(gold,x,h+.677,z,w+.022,.045,.205,'metal');
    box(ochre,x,.709,z,w,.12,.23,'metal');
    box(lacquer,x,.552,z,w*.93,.31,.22);
  }
  // Throne seat, curved dragon-head armrests, and the separate footrest.
  for(const [y,w,d,h,col] of [[.452,1.98,1.12,.099,ochre],[.532,1.92,1.09,.067,gold],
    [.645,1.76,.97,.19,lacquer],[.76,1.87,1.05,.061,gilt],[.877,1.93,1.08,.16,ochre],
    [.982,2.03,1.13,.065,gold],[1.026,1.91,1.03,.046,gilt],[1.105,1.68,.93,.127,silks]]) {
    box(col,0,y,-3.401,w,h,d,col===silks?'silk':'metal');
  }
  for(let j=-4;j<=4;j++) {
    const x=j*.188;
    bead(gilt,x,.871,-2.847,.083,.064,.025);
    bead(ochre,x,.871,-2.822,.059,.042,.012);
    bead(gilt,x,.871,-2.808,.026,.026,.009);
    box(gold,x,.63,-2.899,.051,.2,.052,'metal');
  }
  box(ochre,0,1.852,-3.84,1.61,1.5,.158,'metal');
  panel('seat',0,1.86,-3.741,1.38,1.287);
  frame(0,1.854,-3.725,1.44,1.354,.069,gilt);
  crest(0,2.551,-3.802,.785,.347);
  for(const s of [-1,1]){
    for(const j of [0,1]){
      const x=(.79+j*.105)*s;
      post(gold,x,1.801,-3.811,.062,1.578);
      bead(gilt,x,2.616,-3.811,.078,.114,.078);
      for(let n=0;n<11;n++) bead(n%2?ochre:gilt,x,1.262+n*.111,-3.746,.032);
    }
    const x=.876*s;
    for(let j=0;j<4;j++) {
      const z=-3.63+j*.222;
      post(gold,x,1.265,z,.042,.447);
      bead(gilt,x,1.245,z,.071,.102,.066);
    }
    curve(gold,[[x,1.76,-3.8],[x,1.53,-3.66],[x,1.433,-3.36],[x,1.553,-3.02],[x,1.535,-2.887]],.074);
    bead(gold,x,1.53,-2.875,.115,.103,.136);
    bead(gilt,x,1.487,-2.756,.094,.046,.087);
    for(const dx of [-.065,.065]){
      bead(umber,x+dx,1.565,-2.77,.017);
      rod(gilt,v(x+dx*.6,1.593,-2.93),v(x+dx*1.37,1.72,-2.989),.018);
    }
  }
  box(ochre,0,.508,-2.55,1.172,.19,.407);
  box(gold,0,.606,-2.55,1.234,.047,.433,'metal');
  box(silks,0,.648,-2.55,1.151,.055,.375,'silk');
  for(let i=-4;i<=4;i++)bead(gilt,i*.121,.526,-2.335,.028,.036,.012);
  // Paired ritual fans, tripod censers and octagonal standing lamps.
  for(const s of [-1,1]){
    const fx=s*1.56, fz=-3.69;
    post(umber,fx,.47,fz,.217,.13,'timber');
    post(gold,fx,.57,fz,.153,.076);
    post(cinnabar,fx,1.658,fz,.036,2.22,'timber');
    for(const h of [.74,1.95,2.06])post(gilt,fx,h,fz,.065,.062);
    for(let i=-8;i<=8;i++){
      const a=i*.104, t=cos(a), u=sin(a);
      const q=new T.Quaternion().setFromAxisAngle(v(0,0,1),-a);
      const length=.83-.18*Math.abs(u),size=.45*length;
      const center=v(fx+u*size,2.155+t*size,fz+.01);
      add('bead',gold,center.x,center.y,center.z,.093,size+.034,.023,'metal',q);
      add('bead',i%2?jade:0x167375,center.x,center.y,center.z+.019,.075,size,.02,'silk',q);
      rod(gilt,v(fx,2.14,fz+.05),v(fx+u*length,2.155+t*length,fz+.05),.009);
      const tip=v(fx+u*length*.925,2.155+t*length*.925,fz+.058);
      bead(gilt,tip.x,tip.y,tip.z,.036,.036,.015);
      bead(0x843920,tip.x,tip.y,tip.z+.011,.022,.022,.012);
    }
    bead(gilt,fx,2.16,fz+.056,.135,.145,.052);
    bead(cinnabar,fx,2.16,fz+.105,.091,.099,.031);
    for(const dx of [-.122,.122]){
      rod(gold,v(fx,2.153,fz),v(fx+dx,2.042,fz),.013);
      post(cinnabar,fx+dx,1.891,fz,.024,.287,'silk');
      bead(gold,fx+dx,2.02,fz,.032);
    }
    const x=s*1.866,z=-2.67;
    post(umber,x,.466,z,.377,.117,'timber');
    post(ochre,x,.529,z,.329,.046);
    for(let i=0;i<3;i++) {
      const a=2*PI*i/3;
      const at=(r,h)=>[x+r*sin(a),h,z+r*cos(a)];
      curve(bronze,[at(.253,.554),at(.212,.581),at(.169,.745),at(.212,.867)],.036,7);
      bead(gold,...at(.235,.58),.047,.023,.05);
    }
    bead(0x436862,x,.971,z,.293,.227,.293);
    for(const [h,r,d,col] of [[.801,.187,.046,bronze],[.927,.289,.024,gilt],[1.063,.275,.028,gold],
      [1.13,.253,.052,bronze],[1.168,.302,.041,gold],[1.202,.271,.022,ochre]]){
      post(col,x,h,z,r,d);
    }
    for(const dx of [-1,1]) {
      curve(gold,[[x+.213*dx,1.11,z],[x+.331*dx,1.074,z],[x+.361*dx,1.306,z],
        [x+.275*dx,1.308,z],[x+.243*dx,1.213,z]],.024);
    }
    for(let i=0;i<14;i++) {
      const a=2*PI*i/14;
      bead(gold,x+.289*sin(a),.993,z+.289*cos(a),.024,.047,.025);
      curve(bronze,[[x+.24*sin(a),1.204,z+.24*cos(a)],[x+.157*sin(a),1.307,z+.157*cos(a)],
        [x+.064*sin(a),1.34,z+.064*cos(a)]],.017,4);
    }
    post(ochre,x,1.343,z,.092,.048);bead(gilt,x,1.417,z,.062,.077,.062);
    const lx=s*3.04,lz=-2.643;
    for(const [h,r,d,col] of [[.063,.343,.126,umber],[.144,.302,.042,gold],[.209,.242,.094,lacquer],
      [.303,.189,.103,ochre],[.948,.063,1.254,lacquer],[.414,.106,.065,gold],[1.439,.109,.086,gold],
      [1.532,.156,.074,umber],[1.637,.254,.092,cinnabar],[1.716,.336,.059,gold],[2.558,.302,.054,gold],
      [2.628,.349,.071,umber],[2.751,.135,.045,gilt]])post(col,lx,h,lz,r,d);
    add('glass',0xffd081,lx,2.137,lz,.305,.793,.305,'light');
    add('canopy',lacquer,lx,2.694,lz,.393,.139,.393,'timber');
    bead(gilt,lx,2.866,lz,.071,.106,.071);
    for(let i=0;i<8;i++) {
      const angle=i*PI/4;
      const p=(r,h,t=angle)=>v(lx+r*sin(t),h,lz+r*cos(t));
      rod(cinnabar,p(.318,1.732),p(.273,2.551),.023);
      for(const h of [1.795,1.869,2.42,2.486]){
        const radius=.321-(h-1.72)*.057;
        rod(ochre,p(radius,h),p(radius,h,angle+PI/4),.012);
      }
      const mid=angle+PI/8;
      for(const direction of [-1,1]){
        rod(ochre,p(.282,2.007,mid),p(.282,2.144,mid+direction*.25),.009);
        rod(ochre,p(.282,2.144,mid+direction*.25),p(.282,2.295,mid),.009);
      }
      rod(gold,p(.132,2.76),p(.394,2.624),.014);
      if(i%2===1){
        const t=p(.325,1.53);
        post(cinnabar,t.x,t.y,t.z,.023,.361,'silk');
        bead(gilt,t.x,1.632,t.z,.032);
      }
    }
  }
  for (const {kind,finish,parts} of batches.values()){
    const instance=new T.InstancedMesh(shapes[kind],surfaces[finish],parts.length);
    instance.name='正殿陈设 · '+kind+' '+finish;
    parts.forEach(([matrix,color],i)=>{
      instance.setMatrixAt(i,matrix);
      instance.setColorAt(i,color);
    });
    instance.receiveShadow=finish!=='light';
    root.add(instance);
  }
  // Soft contact where the furnishings meet the platform, even without shadow maps.
  const shadow=document.createElement('canvas');
  shadow.width=shadow.height=128;
  const ctx=shadow.getContext('2d'), fade=ctx.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'rgba(25,10,5,.76)');
  fade.addColorStop(.51,'rgba(25,10,5,.53)');
  fade.addColorStop(1,'rgba(25,10,5,0)');
  ctx.fillStyle=fade;ctx.fillRect(0,0,128,128);
  const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false});
  const spots=new T.InstancedMesh(silkPlane,shade,5);
  local.rotation.set(-PI/2,0,0);
  const footprints=[[0,.412,-3.26,3.67,1.99],[-1.87,.41,-2.72,1.12,1.08],[1.87,.41,-2.72,1.12,1.08],
    [-3.04,.006,-2.64,.898,1.06],[3.04,.006,-2.64,.898,1.06]];
  footprints.forEach(([x,y,z,w,d],index)=>{
    local.position.set(x,y,z);local.scale.set(w,d,1);local.updateMatrix();
    spots.setMatrixAt(index,local.matrix);
  });
  root.add(spots);
  return root;
}
