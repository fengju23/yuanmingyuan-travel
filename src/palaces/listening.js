// Listening Garden. Local +Z is south. The same layout describes masonry and collision.
function buildListeningCourt(T,root){
  const {sin,cos,PI}=Math, up=new T.Vector3(0,1,0);
  const stone=0xbcb09a, edge=0xe4d6b6, wall=0xf5eddb, black=0x293635, wood=0x542218,
    red=0x983323, gold=0xe0ad55, blue=0x205458, jade=0x397763, grass=0x687c47;
  const shapes={block:new T.BoxGeometry(),shaft:new T.CylinderGeometry(1,1,1,16),
    pearl:new T.SphereGeometry(1,12,8),round:new T.TorusGeometry(1,.055,8,56)};
  const buckets={}, stamp=new T.Object3D(), obstacles=[];
  function add(key,color,x,y,z,w,h,d,yaw=0){
    stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.set(0,yaw,0);
    if(yaw instanceof T.Quaternion)stamp.quaternion.copy(yaw);
    stamp.updateMatrix();
    (buckets[key]??=[]).push([stamp.matrix.clone(),new T.Color(color)]);
  }
  const box=(...v)=>add('block',...v);
  const post=(c,x,y,z,r,h)=>add('shaft',c,x,y,z,r,h,r);
  function beam(c,x,y,z,X,Y,Z,w,d=w){
    const dir=new T.Vector3(X-x,Y-y,Z-z);
    box(c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,dir.length(),d,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  function plaque(text,x,y,z,w){
    const c=document.createElement('canvas');c.width=768;c.height=224;
    const g=c.getContext('2d');g.fillStyle='#123538';g.fillRect(0,0,768,224);
    g.strokeStyle='#cba564';g.lineWidth=5;g.strokeRect(9,9,750,206);
    g.lineWidth=2;g.strokeRect(20,20,728,184);
    g.textAlign='center';g.textBaseline='middle';g.font='146px brush,KaiTi,serif';g.fillStyle='#ffe3a4';
    [...text].reverse().forEach((letter,i)=>g.fillText(letter,384+(i-(text.length-1)/2)*161,117));
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const sign=new T.Mesh(new T.PlaneGeometry(w,w*224/768),new T.MeshBasicMaterial({map}));
    sign.position.set(x,y,z);root.add(sign);
    box(wood,x,y,z-.078,w+.13,w*224/768+.12,.128);
  }
  const block=(x,z,w,d)=>obstacles.push([x,z,w/2,d/2]);
  // Sandstone plinth and a meandering stone walk. Keep the centre of the moon gate clear.
  box(0x958e7a,0,-.38,0,31.8,.76,54.4);
  box(0x9c9a80,0,.01,0,30.8,.02,53.5);
  for(let i=0;i<4;i++)box(edge,-2,-.065-.12*i,27.38+.45*i,5.8,.13,.5);
  for(const x of [-4.89,.89])box(stone,x,-.12,28.01,.26,.55,1.72);
  for(const x of [-8.64,6.14])box(grass,x,.04,20.25,9.55,.056,7.84);
  for(const x of [-9.2,9.2])box(grass,x,.04,-17.83,6.5,.052,15.72);
  for(const side of [-1,1]){
    box(grass,side*13.84,.036,2.87,2.31,.06,22.64);
    for(const z of [-5.1,12.82])box(grass,side*7.17,.04,z,4.23,.05,3.93);
  }
  function walk(x,z,xx,zz,width){
    const a=Math.atan2(xx-x,zz-z),length=Math.hypot(xx-x,zz-z);
    const n=Math.ceil(length/.84),sx=cos(a),sz=-sin(a);
    for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){
      const t=(i+.5)/n;
      box([0xd1c5ac,0xc9bea5,0xc6bca9,0xd1c8b4][(i+j+4)%4],
        x+(xx-x)*t+sx*j*width/3,.05, z+(zz-z)*t+sz*j*width/3,
        width/3-.014,.046,length/n-.012,a);
    }
  }
  walk(-2,27.21,-2,22,3.85);walk(-2,22,-.72,15.24,3.35);walk(-.72,15.24,0,11.55,3.5);
  walk(0,-4.87,0,-13.4,4.1);
  for(const s of [-1,1]){
    walk(s*11.7,16.67,s*11.7,-10.1,2.48);
    walk(-.88,16.21,s*11.7,17.48,2.23);
    walk(0,-9.36,s*11.8,-10.18,2.44);
  }
  // Radial paving marks the transition from screened forecourt to open water.
  for(let n=0;n<76;n++){
    const a=n*PI/38;
    for(const [r,d,c] of [[6.83,.28,edge],[7.66,1.36,0xc3b8a1],[8.99,1.27,0xcfc4aa],[9.72,.16,edge]]){
      box(c,sin(a)*r,.065,cos(a)*r+4.1,.0823*r,.058,d,a);
    }
  }
  const springBase=new T.Group();springBase.position.set(0,.084,4.1);root.add(springBase);
  const spring=buildJadeSpring(T,springBase);
  const trees=plantListeningGarden(T,root);
  for(const [x,z] of [[-6.2,21],[5.4,19.9],[-7.8,12.5],[7.7,-5.6],[-7.9,-17.8],[7.9,-17.8]])block(x,z,1.2,1.3);
  function boundary(x,z,w,depth,h){
    box(wall,x,h/2,z,w,h,depth);
    box(0x766858,x,.27,z,w+.04,.57,depth+.04);
    for(const [y,r,t] of [[h,.14,.22],[h+.13,.28,.11],[h+.23,.08,.08]])box(black,x,y,z,w+r,t,depth+r);
    block(x,z,w,depth);
  }
  boundary(0,-26,31,.37,3.4);
  for(const side of [-1,1]){
    boundary(side*15.33,-.29,.35,51.75,3.26);
    boundary(side<0?-9.88:7.83,24.15,side<0?10.96:14.94,.42,3.06);
  }
  // A true open circular portal: plaster infill follows the circle rather than a painted arch.
  const gx=-.72,gz=15.24,r=2.46,cy=2.04;
  for(const side of [-1,1]){
    const a=side<0?-9.4:9.4,b=gx+side*r;
    const mid=(a+b)/2, width=Math.abs(a-b);
    for(const [y,h] of [[.5,1],[3.89,2.22]])box(wall,mid,y,gz,width,h,.41);
    for(const v of [-1,1])box(wall,mid+v*(width/4+.87),1.89,gz,width/2-1.74,1.78,.41);
    for(const v of [-1,1]){
      box(black,mid+v*1.74,1.9,gz,.1,1.92,.44);
      box(black,mid,1.9+v*.89,gz,3.6,.11,.44);
    }
    for(let j=-5;j<=5;j++)for(const sign of [-1,1]){
      const offset=j*.46,lo=Math.max(-1.72,offset-.86),hi=Math.min(1.72,offset+.86);
      if(hi>lo)beam(wood,mid+lo,1.89+(lo-offset)*sign,gz,mid+hi,1.89+(hi-offset)*sign,gz,.046,.08);
    }
    block(mid,gz,width,.35);
    for(let i=0;i<64;i++){
      const x=(i+.5)/64*r,dy=Math.sqrt(r*r-x*x),low=Math.max(0,cy-dy),high=cy+dy;
      box(wall,gx+side*x,(5+high)/2,gz,r/64+.002,5-high,.418);
      if(low>0)box(wall,gx+side*x,low/2,gz,r/64+.002,low,.418);
    }
  }
  for(const dz of [-.2,0,.2])add('round',0x475350,gx,cy,gz+dz,r,r,2.4);
  for(const [y,h,w,d] of [[5,.14,19,.57],[5.16,.19,19.22,.73],[5.31,.13,19.05,.45]])box(black,0,y,gz,w,h,d);
  for(let i=-47;i<=47;i++)box(0x465251,i*.2,5.215,gz,.115,.14,.91);
  function column(x,z,h,base=0,small=false){
    const r=small?.122:.19;
    post(red,x,base+h/2,z,r,h);
    for(const [v,k,d,c] of [[.14,1.65,.28,stone],[.32,1.34,.09,edge],[.415,1.1,.06,gold],[h-.58,1.23,.054,gold]])post(c,x,base+v,z,r*k,d);
    for(let j=0;j<3;j++){
      box(j%2?gold:jade,x,base+h-.45+j*.117,z,.48+j*.31,.129,.39);
      box(j%2?jade:wood,x,base+h-.397+j*.121,z,.27,.086,.59+j*.35);
    }
    block(x,z,r*2,r*2);
  }
  function lantern(x,y,z){
    post(wood,x,y+.39,z,.023,.45);
    add('pearl',0xdc4526,x,y,z,.235,.31,.235);
    for(const d of [-1,1])post(gold,x,y+.29*d,z,.145,.08);
    post(red,x,y-.486,z,.032,.34);
  }
  const specs=[];
  function pavilion(x,z,w,d,y,h,kind){
    for(const side of [-1,1]){
      for(const dir of [-1,1])column(x+side*w/2,z+dir*d/2,h,y);
      box(blue,x,y+h-.15,z+side*d/2,w+.65,.41,.38);
      box(gold,x,y+h-.34,z+side*d/2,w+.68,.042,.41);
      box(red,x+side*w/2,y+h-.15,z,.3,.29,d+.33);
      lantern(x+side*(w/2-.43),y+h-1,z+d/2+.21);
      for(let j=-5;j<=5;j++){
        const u=x+j*w/12;
        box(j%2?jade:gold,u,y+h-.14,z+side*(d/2+.211),.11,.11,.038);
      }
    }
    specs.push({x,y:y+h,z,w:w+2,d:d+2,kind});
  }
  pavilion(-2,24.15,4.8,2.8,0,4.02,'gate');
  plaque('听泉别院',-2,3.52,25.89,2.52);
  // Open colonnades run along both sides of the pool.
  for(const side of [-1,1]){
    const x=side*11.7;
    for(const offset of [-1.19,1.19]){
      for(let i=0;i<7;i++)column(x+offset,-7.8+i*4,3.36,0,true);
      for(const [y,h,c] of [[3.2,.34,blue],[3,.046,gold],[2.91,.09,wood]])box(c,x+offset,y,4.2,.235,h,24.62);
      if(offset*side>0){
        for(let i=0;i<6;i++){
          const z=-5.8+4*i;
          box(red,x+offset,.61,z,.22,.105,3.94);
          box(stone,x+offset,.28,z,.32,.18,3.94);
          for(let j=-4;j<=4;j++)box(wood,x+offset,.46,z+.39*j,.087,.34,.077);
        }
        block(x+offset,4.2,.17,24);
      }
    }
    specs.push({x,y:3.36,z:4.2,w:3.7,d:26.39,kind:'gallery'});
    // A pair of short screen walls, deliberately staggered.
    const screenZ=side<0?-6.18:-7.55;
    boundary(side*6.37,screenZ,5.58,.32,2.31);
    // Openwork medallions on both faces of the low wall.
    for(const face of [1,-1]){
      const x=side*6.37,z=screenZ+face*.175;
      for(let k=0;k<8;k++){
        const a=PI*k/4;
        add('round',0x647267,x+.33*cos(a),1.46+.33*sin(a),z,.205,.205,.27);
      }
      add('round',0x44594e,x,1.46,z,.641,.641,.466);
      add('round',0x647267,x,1.46,z,.594,.594,.27);
      for(const j of [-1,1]){
        box(edge,x+j*1.65,1.416,z,1.68,.84,.07);
        for(const k of [-1,1]){
          const u=x+j*1.65;
          box(0x887850,u,1.416+k*.344,z,1.49,.026,.088);
          box(0x887850,u+k*.74,1.416,z,.026,.71,.088);
          for(const v of [-1,1]){
            beam(0x817151,u+k*.536,1.416,z,u,1.416+v*.288,z,.036,.102);
            beam(0x817151,u+k*.632,1.416,z,u+k*.26,1.416+v*.288,z,.023,.088);
          }
        }
      }
    }
  }
  box(stone,0,.39,-17.95,11.48,.76,7.59);
  box(edge,0,.8,-17.95,11.73,.09,7.73);
  for(let i=0;i<5;i++)box(edge,0,.149+i*.151,-12.42-i*.389,4.8,.157,.408);
  pavilion(0,-17.95,9.8,5.8,.85,4.56,'hall');
  for(const s of [-1,1]){
    column(s*2.08,-15.05,4.56,.85);
    for(const z of [-15.05,-20.85]){
      const x=s*3.49;
      box(wood,x,1.37,z,2.79,1.06,.17);
      box(jade,x,4.65,z,2.78,.98,.16);
      for(let j=-5;j<=5;j++){
        box(red,x+.236*j,3.07,z,.047,2.51,.104);
        if(j%2===0)box(gold,x+.236*j,3.36,z,.078,.1,.123);
      }
      for(let j=-3;j<=3;j++)box(wood,x,3.07+j*.354,z,2.8,.056,.089);
      block(x,z,2.79,.16);
    }
    box(wood,s*4.9,1.34,-17.96,.16,.98,5.84);
    block(s*4.9,-17.96,.16,5.86);
    for(let j=-8;j<=8;j++)box(red,s*4.9,3.41,-17.96+j*.341,.107,3.22,.055);
    box(wood,3.59*s,1.36,-17.78,1.11,.148,3.42);
    for(const u of [-1,1])for(const v of [-1,1])box(wood,3.59*s+.39*u,1.08,-17.78+1.48*v,.145,.52,.13);
    box(blue,3.59*s,1.488,-17.78,1.08,.134,2.65);
    block(3.59*s,-17.78,1.14,3.49);
  }
  plaque('听泉轩',0,4.55,-14.66,2.5);
  // Silk landscape behind the tea table, with a narrow double frame.
  box(wood,0,2.97,-20.93,4.27,4.24,.22);
  box(jade,0,2.98,-20.79,4.09,3.97,.107);
  for(const side of [-1,1]){
    box(gold,1.96*side,2.98,-20.72,.038,3.76,.04);
    box(gold,0,2.98+1.86*side,-20.72,3.94,.044,.035);
    box(gold,0,3.14+1.28*side,-20.62,3.84,.041,.057);
    lantern(side*1.58,4.35,-19.85);
  }
  const picture=new T.Texture(hallPrintImage);
  picture.colorSpace=T.SRGBColorSpace;picture.repeat.set(.494,.491);picture.offset.set(.502,.506);
  if(hallPrintImage.naturalWidth)picture.needsUpdate=true;
  else hallPrintImage.addEventListener('load',()=>picture.needsUpdate=true,{once:true});
  const image=new T.Mesh(new T.PlaneGeometry(3.8,2.49),new T.MeshBasicMaterial({map:picture}));
  image.position.set(0,3.14,-20.665);root.add(image);
  block(0,-20.8,4.25,.22);
  for(let i=-9;i<=9;i++)box(wood,i*.545,.862,-17.95,.538,.019,5.83);
  box(blue,0,.88,-17.84,3.48,.015,2.29);
  for(const v of [-1,1]){
    box(gold,v*1.63,.893,-17.84,.027,.016,2.1);
    box(gold,0,.893,-17.84+v*1.036,3.27,.016,.027);
  }
  // Low tea table faces the pool.
  box(wood,0,1.47,-19.32,2.83,.14,1.18);
  for(const i of [-1,1])for(const j of [-1,1])box(red,i*1.25,1.14,-19.32+j*.44,.082,.62,.115);
  add('pearl',0x649385,0,1.74,-19.32,.31,.21,.23);
  post(gold,0,1.934,-19.32,.145,.043);
  post(black,0,1.99,-19.32,.042,.083);
  beam(0x649385,-.17,1.71,-19.32,-.437,1.9,-19.32,.1);
  for(const a of [-.77,.77])post(edge,a,1.622,-19.32,.098,.162);
  block(0,-19.32,2.83,1.2);
  buildGardenRoofs(T,root,specs);
  const mat=new T.MeshLambertMaterial();
  for(const [key,items] of Object.entries(buckets)){
    const mesh=new T.InstancedMesh(shapes[key],mat,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);
  }
  return {obstacles,update(t,season){spring.update(t);trees.season(season)}};
}
