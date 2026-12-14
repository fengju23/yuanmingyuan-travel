// The crossing keeps a clear central span in the existing channel.
function tongBridgeLevel(z){
  // A shallow rise at the landings and a long, level middle like the
  // flat bridge mentioned in the verse. Both planks and feet use this level.
  const u=Math.max(0,Math.min(1,(z-30.7)/4.8,(54.3-z)/4.8));
  return .175+.265*u*u*(3-2*u);
}
function buildTongBridge(T,root){
  const {gate,edge,hall}=tongCourt,{PI,sin,cos}=Math;
  const {V,up,tube,ball,wood,red,dark,gold,stone,pale,grey,green,batch,glow}=gardenCraft(T);
  let b=batch();
  const lamps=batch(),deck=batch(),ash=0x536166,tile=0x3b4849;
  const X=gate.x,Z=gate.z,amber=0xb97639,umber=0x874526;
  const post=(x,y,z,r,h,c)=>b.add(tube,c,x,y+h/2,z,r,h,r);
  function lantern(x,y,z){
    b.box(dark,x,y,z,.313,.074,.313);
    lamps.box(0xffd686,x,y+.238,z,.26,.4,.26);
    for(const side of [-1,1])for(const j of [-1,1])
      b.box(wood,x+.133*side,y+.24,z+.133*j,.029,.427,.029);
    b.box(dark,x,y+.464,z,.36,.073,.36);
    b.box(ash,x,y+.523,z,.247,.058,.247);
    b.add(ball,0xc88c44,x,y+.602,z,.061,.075,.061);
  }
  const colors=[0xbb824f,0xad7641,0xb88047,0xc48f59,0xbb8756];
  for(let i=0;i<60;i++){
    const z=30.7+.4*i,h=tongBridgeLevel(z);
    deck.box(colors[i%5],X,h-.064,z,3.26,.128,.396);
    for(const s of [-1,1]){
      b.box(wood,X+s*1.15,h-.201,z,.24,.188,.413);
      b.add(tube,dark,X+s*1.208,h+.003,z,.026,.005,.026);
      if(i%5&&i!==59)continue;
      const x=X+s*1.438;
      b.box(umber,x,h+.385,z,.149,1.258,.149);
      b.box(amber,x,h+.968,z,.204,.097,.204);
      b.box(wood,x,h+.202,z,.171,.148,.171);
      if(i===0||i===59)lantern(x,h+1.045,z);
      else b.add(ball,amber,x,h+1.053,z,.086,.103,.086);
      if(i===0)continue;
      const prev=z-(i===59?1.6:2),p=tongBridgeLevel(prev);
      for(const [height,r,c] of [[.241,.058,wood],[.792,.041,amber],[.923,.069,umber]])
        b.rod(c,V(x,h+height,z),V(x,p+height,prev),r);
      for(let j=1;j<5;j++){
        const a=j/5;
        b.box(amber,x,h*(1-a)+p*a+.515,z*(1-a)+prev*a,.054,.561,.047);
      }
    }
  }
  // Paired longitudinal timbers between the supports. End grain on the
  // projecting cross beams and a dark wet zone around each pile.
  for(const s of [-1,1]){
    b.box(0x5c3826,X+s*1.17,.095,42.5,.229,.14,14);
    for(let j=0;j<12;j++){
      const z=31.5+j*2,y=tongBridgeLevel(z);
      b.box(0x66422a,X+s*1.509,y-.163,z,.38,.113,.173);
    }
  }
  for(const z of [31.5,35.5,38.5,46.5,49.5,53.5]){
    const y=tongBridgeLevel(z)-.284;
    b.box(dark,X,y-.099,z,3.19,.218,.252);
    for(const s of [-1,1]){
      const x=X+s*1.162;
      post(x,-2.2,z,.144,y+2.18,wood);
      post(x,-.918,z,.153,.452,0x433529);
      b.box(0x8a5931,x,y-.251,z,.433,.129,.362);
      for(const dir of [-1,1])b.rod(wood,V(x,y-.983,z),V(x,tongBridgeLevel(z+dir*1.21)-.258,z+dir*1.21),.088);
    }
  }
  const beam=b.finish(root);beam.castShadow=true;beam.userData.riverside=true;
  root.userData.bankMirror=true;
  b=batch();
  function path(x,z,w,d,y=.087,along=true){
    b.box(grey,x,y-.128,z,w,.213,d);
    const count=Math.ceil((along?d:w)/.721),step=(along?d:w)/count;
    for(let j=0;j<count;j++){
      const a=step*(j+.5-count/2);
      for(let s=-1;s<=1;s++){
        const u=s*(along?w:d)/3;
        b.box([0xbfb8a4,0xc9c1a9,0xccc8b5][(j+1+s)%3],x+(along?u:a),y-.025,z+(along?a:u),
          (along?w/3:step)-.012,.05,(along?step:d/3)-.012);
      }
    }
  }
  path(X,55.35,2.97,1.7,.107);path(X,29.11,2.34,2.78);
  path((X+1.17)/2,28.47,-X-1.17,2.04,.087,false);
  path(0,27.28,2.31,4.39,.09);
  path(X,12.87,2.34,9.23);
  path(hall.x,6.09,2.24,.72,.124);
  path(-22.38,7.35,19.86,1.803,.124,false);
  path(X,-10.34,2.12,4.18,.085);
  path(-14.91,-7.35,4.92,1.81,.085,false);

  // Through openings in plaster return walls frame the old bridge and the south lane.
  function wall(x,z,len,side,c,open=false,height=2.41){
    const piece=(color,a,y,w,h,d)=>b.box(color,x+(side?0:a),y,z+(side?a:0),side?d:w,h,side?w:d);
    const count=open?Math.max(1,Math.round(len/3.12)):1;
    const width=len/count;
    piece(0x898679,0,.135,len,.61,.417);
    piece(c,0,.675,len,.482,.325);
    for(let i=0;i<count;i++){
      const a=width*(i+.5-count/2);
      if(!open){piece(c,a,1.509,width,1.19,.325);continue}
      for(const j of [-1,1]){
        piece(c,a+j*(width+1.22)/4,1.51,(width-1.22)/2,1.21,.325);
        piece(ash,a+.602*j,1.51,.075,1.22,.367);
        piece(ash,a,1.51+j*.596,1.265,.081,.373);
        for(const l of [-1,1]){
          const V2=(u,v)=>V(x+(side?0:a+u),1.51+v,z+(side?a+u:0));
          b.rod(green,V2(j*.556,0),V2(0,l*.556),.034);
          b.rod(wood,V2(j*.212,.558*l),V2(j*.558,.212*l),.026);
        }
      }
    }
    piece(c,0,(2.1+height)/2,len,height-2.1,.325);
    piece(ash,0,height,len+.04,.093,.498);
    piece(tile,0,height+.117,len+.117,.158,.646);
    piece(ash,0,height+.233,len+.117,.103,.346);
    for(let t=-len/2+.08;t<len/2;t+=.219)piece(0x596668,t,height+.167,.051,.092,.736);
  }
  function run(a,c,z,tint,open){wall((a+c)/2,z,c-a,false,tint,open)}
  function side(a,c){wall(edge,(a+c)/2,c-a,true,0xeee2c9,true)}
  run(edge,X-5.41,Z,0xe6ddc5,true);
  run(X+5.41,-1.56,Z,0xad5740,false);
  run(1.56,13.29,Z,0xad5740,false);
  side(-10,5.98);side(8.72,Z);
  run(edge,X-1.42,-10,0xebe2d2,true);
  run(X+1.42,-12.45,-10,0xebe2d2,false);
  function lintel(x,z,side,half,h){
    const along=(col,y,w,d,depth)=>b.box(col,x,y,z,side?depth:w,d,side?w:depth);
    for(const s of [-1,1]){
      const a=x+(side?0:s*half),c=z+(side?s*half:0);
      b.box(red,a,h*.5,c,.241,h,.241);
      post(a,0,c,.211,.29,stone);
      b.box(green,a,h-.32,c,side?.28:.584,.168,side?.584:.28);
    }
    along(wood,h-.134,half*2+.53,.268,.268);
    along(gold,h-.21,half*2+.527,.038,.281);
    along(ash,h+.065,half*2+.712,.174,1.023);
    along(tile,h+.19,half*2+.62,.174,.641);
    along(ash,h+.326,half*2+.536,.107,.294);
    for(let j=-9;j<=9;j++){
      const k=j*(half+.281)/9;
      b.box(0x647075,x+(side?0:k),h+.141,z+(side?k:0),side?1.08:.061,.091,side?.061:1.08);
    }
  }
  lintel(edge,7.35,true,1.37,2.74);
  lintel(X,-10,false,1.42,2.644);
  lintel(0,Z,false,1.554,2.815);
  for(const s of [-1,1]){
    const x=2.31*s;
    post(x,.02,Z+.58,.118,1.265,wood);lantern(x,1.285,Z+.58);
  }
  b.finish(root).castShadow=true;lamps.finish(root,glow);
  const boards=deck.finish(root),paint=boards.geometry.attributes.color,tints=paint.array.slice();
  boards.userData.riverside=true;
  let last=-1;
  return (season,night)=>{
    glow.emissiveIntensity=.127+night*.87;
    if(last===season)return;
    last=season;paint.array.set(tints);
    if(season===3)for(let i=0;i<paint.count;i++){
      if(boards.geometry.attributes.normal.getY(i)>.6)paint.setXYZ(i,.764,.836,.906);
    }
    paint.needsUpdate=true;
  };
}
