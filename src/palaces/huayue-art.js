function huayueArt(T,root,image){
  const {x:X,y:Y,z:Z,k,gate,half}=flowerStudy;
  root.position.x=X;
  const {V,up,axis,rock,wood,dark,gold,green,stone,grey,pale,tube,ball,batch}=gardenCraft(T);
  const b=batch(),tile=0x3a4a4e,ash=0x626f71,lime=0xece3cd;
  const q=(a,r)=>new T.Quaternion().setFromAxisAngle(a,r),pi=Math.PI;
  const back=7.15;
  function coping(x,z,len,h,side=false){
    const strip=(c,y,w,d,l)=>b.box(c,x,y,z,side?d:l,w,side?l:d);
    strip(tile,h,.085,.49,len+.06);
    strip(ash,h+.086,.11,.68,len+.17);
    strip(tile,h+.179,.12,.43,len+.1);
    strip(ash,h+.26,.066,.22,len);
    for(let t=-len/2+.12;t<len/2;t+=.225)
      b.rod(tile,V(side?x-.37:x+t,h+.12,side?z+t:z-.37),V(side?x+.37:x+t,h+.12,side?z+t:z+.37),.042);
  }
  function wall(x,z,len,h,side=false){
    b.box(lime,x,h/2-.08,z,side?.32:len,h+.16,side?len:.32);
    b.box(grey,x,.19,z,side?.4:len,.53,side?len:.4);
    coping(x,z,len,h,side);
  }
  const opening=new T.Shape();
  opening.moveTo(-2.34,-.08);opening.lineTo(2.34,-.08);opening.lineTo(2.34,3.48);
  opening.lineTo(-2.34,3.48);opening.closePath();
  const hole=new T.Path();hole.absarc(0,1.58,1.54,0,2*pi,true);opening.holes.push(hole);
  b.add(new T.ExtrudeGeometry(opening,{depth:.37,bevelEnabled:false,curveSegments:42}),lime,0,0,gate-.185,1,1,1);
  const ring=new T.TorusGeometry(1.563,.078,8,80);
  for(const s of [-1,1]){
    b.add(ring,tile,0,1.58,gate+s*.176,1,1,1);
    b.add(ring,grey,0,1.58,gate+s*.181,1.085,1.085,.42);
    b.box(ash,2.26*s,1.73,gate,.21,3.52,.49);
    b.box(tile,2.26*s,.32,gate,.36,.64,.56);
    // Perforated lozenge windows with open sightlines through the wall.
    const len=half-2.34,mid=(half+2.34)/2*s,h=2.52;
    b.box(lime,mid,.365,gate,len,.91,.32);
    b.box(grey,mid,.126,gate,len,.44,.44);
    b.box(lime,mid,2.27,gate,len,.50,.32);
    for(const [l,r] of [[2.34,3.913],[5.353,8.787],[10.227,half]]){
      b.box(lime,(l+r)*s/2,1.42,gate,r-l,1.2,.32);
    }
    for(const x of [4.633,9.507]){
      const a=x*s;
      for(const j of [-1,1]){
        b.box(tile,a,1.42+.601*j,gate,1.56,.085,.39);
        b.box(tile,a+j*.716,1.42,gate,.076,1.2,.38);
        b.box(wood,a+.49*j,1.42,gate,.039,1.14,.075);
      }
      for(const r of [.53,.385])for(const j of [-1,1])for(const t of [-1,1]){
        b.box(r>.5?wood:green,a+j*r/2,1.42+t*r/2,gate,r*1.44,.045,.085,q(axis,-j*t*pi/4));
      }
      b.box(wood,a,1.42,gate,.22,.22,.085,q(axis,pi/4));
      b.box(gold,a,1.42,gate,.155,.155,.095,q(axis,pi/4));
    }
    coping(mid,gate,len,h);
  }
  coping(0,gate,4.77,3.48);
  wall(half,(gate+back)/2,gate-back,2.67,true);
  wall(-half,(back+18.5)/2,18.5-back,2.67,true);
  wall(-half,(gate+21.5)/2,gate-21.5,2.67,true);
  coping(-half,20,3,2.67,true);
  b.box(wood,-half,2.57,20,.4,.20,3.18);
  // A low sill under the north opening borrows distant foliage for the desk window.
  for(const s of [-1,1])wall(s*(half+2.53)/2,back,half-2.53,2.48);
  b.box(lime,0,.487,back,5.06,.996,.32);
  b.box(ash,0,1.002,back,5.12,.094,.42);
  coping(0,back,5.06,2.48);
  for(const [x,y,r,w,h] of [[-1.6,.77,.12,.73,.56],[-1.52,1.42,-.25,.48,.8],
    [-1.28,1.96,.22,.43,.36],[-.84,.68,.35,.39,.35],[-1.93,1.58,.06,.35,.37]]){
    b.add(rock,y>1?0x827e72:grey,x,y,8.46,w,h,.43,q(axis,r));
  }
  // Raised drawing room, an extra low tread, paving and a flower motif on the landing.
  b.box(grey,0,.151,Z,13.04*k,.38,7.45*k);
  b.box(stone,0,.11,Z+4.97*k,3.84*k,.296,.34);
  b.box(stone,0,.024,26,2.52,.132,13.42);
  b.box(stone,-6.955,.024,19.75,11.39,.132,1.84);
  for(let i=0;i<13;i++)for(const s of [-1,1])
    b.box((i+s)%3?0xc8bda5:0xd4c8ac,-1.71-.875*i,.084,19.75+s*.456,.861,.014,.897);
  for(let i=-1;i<=1;i++)for(let j=0;j<16;j++){
    b.box([0xd4c8ac,0xc8bda5,0xcec5ad][(j+1+i)%3],i*.82,.084,19.72+.834*j,.805,.014,.818);
  }
  b.box(pale,0,.117,gate,1.9,.076,.88);
  for(const s of [-1,1])b.box(grey,s*1.24,.084,26,.056,.04,13.43);
  b.add(tube,grey,0,.095,20.21,.77,.008,.77);
  for(let j=0;j<8;j++){
    const t=j*pi/4;
    b.add(ball,pale,.38*Math.sin(t),.1,20.21+.38*Math.cos(t),.119,.012,.31,q(up,t));
  }
  b.add(tube,stone,0,.11,20.21,.16,.009,.16);
  const floor=Y+.456*k,top=floor+.823,dz=Z-.49;
  function table(x,z,w,d){
    b.box(dark,x,top-.055,z,w,.11,d);
    b.box(wood,x,top-.025,z,w+.035,.042,d+.035);
    b.box(gold,x,top-.053,z,w+.012,.013,d+.012);
    for(const s of [-1,1]){
      for(const side of [-1,1]){
        const a=x+(w/2-.096)*s,c=z+(d/2-.09)*side;
        b.box(wood,a,floor+.38,c,.094,.76,.094);
        b.box(dark,a,floor+.054,c,.129,.101,.121);
      }
      b.box(wood,x,top-.153,z+s*(d/2-.09),w-.19,.105,.062);
      b.box(wood,x+s*(w/2-.096),floor+.215,z,.068,.059,d-.18);
    }
  }
  table(0,dz,2.47,.96);
  for(const s of [-1,1]){
    table(3.88*s,Z,.67,2.59);
    b.add(ball,green,3.88*s,top+.25,Z,.23,.26,.23);
    b.add(tube,green,3.88*s,top+.49,Z,.105,.15,.105);
    b.add(tube,gold,3.88*s,top+.632,Z,.139,.019,.139);
    for(let i=0;i<6;i++){
      const a=3.88*s+.245*Math.sin(i),h=top+.87+.082*i,z=Z+.31*Math.cos(i);
      b.rod(wood,V(3.88*s,top+.59,Z),V(a,h,z),.013);
      for(let j=0;j<5;j++)b.add(ball,i%2?0xe38d89:0xf9dfbc,a+.055*Math.cos(j*1.26),h+.056*Math.sin(j*1.26),z,.06,.066,.047);
    }
    b.rod(wood,V(s*1.035,top+.058,dz-.43),V(s*1.035,top+.058,dz+.43),.057);
    b.add(tube,gold,s*1.035,top+.058,dz+.446,.044,.029,.044,q(V(1,0,0),pi/2));
  }
  b.box(pale,0,top+.012,dz,2.08,.028,.766);
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(image.complete&&image.naturalWidth)map.needsUpdate=true;
  else image.addEventListener('load',()=>map.needsUpdate=true,{once:true});
  const work=new T.Mesh(new T.PlaneGeometry(1.95,.65),new T.MeshBasicMaterial({map}));
  work.position.set(0,top+.03,dz);work.rotation.x=-pi/2;root.add(work);
  b.finish(root).castShadow=true;
}
