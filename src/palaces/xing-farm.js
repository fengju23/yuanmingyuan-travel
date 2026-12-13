function buildXingFarm(T,root,image){
  const {gate,lane,beds,rows}=xingSite,{sin,cos,PI}=Math;
  const craft=gardenCraft(T),{V,batch,tube,ball,wood,dark,green,red,gold,stone,pale,grey,glow,up}=craft;
  const b=batch(),fine=batch(),light=batch(),reed=0xba9057,jade=0x376659,honey=0xc29951;
  const orchard=xingOrchard(T,root,craft);
  function post(x,z,y,h,r,c){b.add(tube,c,x,y+h/2,z,r,h,r)}
  function path(x,z,u,v,w,h,n){
    const dx=(u-x)/n,dz=(v-z)/n,len=Math.hypot(dx,dz),a=Math.atan2(dx,dz);
    const q=new T.Quaternion().setFromAxisAngle(up,a);
    for(let i=0;i<n;i++){
      const px=x+dx*(i+.5),pz=z+dz*(i+.5);
      b.box([0xbab099,0xb1a58d,0xc3b798][i%3],px,h-.098,pz,w,.196,len-.006,q);
      for(const s of [-1,1])b.box(grey,px+cos(a)*w*.48*s,h-.052,pz-sin(a)*w*.48*s,.088,.114,len-.006,q);
    }
  }
  for(const x of [gate,lane]){
    path(x,21.63,x,16.16,2,.102,10);
    path(x,11.68,x,x===gate?-2.41:-.37,2,.103,22);
    for(const side of [-1,1])for(let j=0;j<2;j++){
      const y=.224-j*.085,z=13.92+side*(1.723+j*.387);
      b.box(grey,x,y/2,z,2.15,y,.397);
      b.box(pale,x,y-.032,z,2.155,.065,.396);
      for(const s of [-1,1])b.box(stone,x+s*1.09,y*.5+.043,z,.145,y+.086,.391);
    }
  }
  path(-11.61,5.22,-8.02,5.22,1.95,.107,7);
  path(-8.48,-1.37,7.55,-1.37,1.51,.089,29);
  path(6.54,-1.86,6.54,-4.05,1.69,.109,5);
  // The northern path continues under the apricot boughs to the old south steps of Listening Garden.
  path(gate,-15.49,gate,-17.28,3.52,.079,4);
  path(gate-1.77,-16.41,-15.29,-16.41,1.742,.08,14);
  path(-15.29,-15.54,-15.29,-18.59,1.91,.081,6);
  for(const side of [-1,1]){
    const x=gate+side*2.66;
    b.box(stone,x,.194,-18.31,1.44,.38,.54);
    b.box(0x5e4431,x,.39,-18.31,1.32,.049,.423);
    for(let k=-4;k<=4;k++){
      const p=V(x+.143*k,.65+.183*cos(k*1.84),-18.29+.094*sin(k));
      fine.rod(0x64814a,V(p.x,.38,-18.31),p,.015);
      fine.add(ball,k%2?0xffd665:0xfbd7d2,p.x,p.y,p.z,.071,.079,.073);
      fine.add(ball,0x5f853b,p.x,p.y-.083,p.z,.081,.024,.096);
    }
  }
  function fence(x,z,u,v){
    const dx=u-x,dz=v-z,n=Math.ceil(Math.hypot(dx,dz)/1.24);
    for(let i=0;i<=n;i++){
      const px=x+dx*i/n,pz=z+dz*i/n;
      post(px,pz,0,.891,.059,reed);
      for(const y of [.25,.748])post(px,pz,y,.052,.065,wood);
      if(!i)continue;
      for(let k=1;k<6;k++)for(const dir of [-1,1]){
        const t=i-k/6;
        const at=(dt,h)=>V(x+dx*(t+dt)/n,h,z+dz*(t+dt)/n);
        fine.rod(dir===1?0x997445:0xcfa870,at(-.161*dir,.142),at(.161*dir,.81),.017);
      }
    }
    for(const h of [.198,.741])b.rod(reed,V(x,h,z),V(u,h,v),.039);
  }
  fence(7.99,-.329,7.99,10.69);fence(-.29,-.329,2.24,-.329);fence(4.01,-.329,7.99,-.329);
  // Nine plots. The irrigation board feeds individual channels across the paths.
  const flows=[],sprouts=batch(),leaf=batch(),snow=batch(),flower=batch();
  // Folded, veined leaves avoid the look of spheres on a grid.
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute([
    0,-1,0, -.61,-.42,.04,0,-.42,.17,.61,-.42,.04,
    -1,.25,-.02,0,.25,.29,1,.25,-.02,-.78,.78,-.12,0,.78,.21,.78,.78,-.12,0,1.06,.048
  ],3));
  const indices=[0,2,1,0,3,2,1,2,4,4,2,5,2,3,5,5,3,6,4,5,7,7,5,8,5,6,8,8,6,9,7,8,10,8,9,10];
  blade.setIndex(indices);blade.computeVertexNormals();
  const thin=new T.IcosahedronGeometry(1,0);
  b.box(0x8a7b5c,1.11,.006,5.25,13.59,.147,11.04);
  for(const [r,z] of rows.entries()){
    const water=batch(),d=z+1.298;
    b.box(0x51432e,1.073,.087,d,13.19,.044,.386);
    for(const side of [-1,1])b.box(0x9c8968,1.073,.122,d+side*.205,13.19,.084,.045);
    water.box(0x56b4ba,1.073,.123,d,13.19,.013,.36);
    for(let i=0;i<41;i++)water.box(0xb1e2dc,-5.414+i*.319,.132,d+.113*sin(i*2.12),.141,.006,.017);
    const flow=water.finish(root);flow.name='畦水 · '+r;flows.push(flow);
    for(const x of [lane,3.12]){
      for(let j=-2;j<=2;j++)b.box(j%2?0x966635:0xae7f4b,x,.155,d+j*.183,1.657,.069,.178);
      for(const s of [-1,1])for(const t of [-1,1]){
        post(x+s*.792,d+t*.4,.132,.289,.042,wood);
        post(x+s*.792,d+t*.4,.372,.032,.05,gold);
      }
    }
    for(const [k,x] of beds.entries()){
      b.box(0x6e4428,x,.158,z,3.027,.171,2.15);
      for(const sign of [-1,1]){
        b.box(0x9a6e40,x+sign*1.51,.173,z,.054,.193,2.178);
        b.box(0xa27445,x,.173,z+sign*1.049,3.018,.193,.057);
      }
      for(let i=-2;i<=2;i++){
        b.box(i%2?0x78502c:0x835534,x+i*.572,.23,z,.471,.079,1.967);
        snow.box(pale,x+i*.572,.26,z,.46,.057,1.951);
        for(let j=-1;j<=1;j++){
          const a=x+i*.58+.031*sin(i+z),c=z+j*.623;
          const kind=(r+k)%3;
          const h=.202+.052*cos(i*1.18+j*3+x);
          const tint=[0x75a247,0x548940,0x9fb847][kind];
          sprouts.add(ball,tint,a,.316,c,.107,.096,.106);
          for(let l=0;l<6;l++){
            const angle=l*PI/3+i;
            const length=h*(kind===1?1.45:1.079),w=kind===1?.049:.093;
            const q=new T.Quaternion().setFromAxisAngle(up,PI/2-angle)
              .multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),kind===1?.347:.754));
            const from=V(a,.256,c),mid=V(0,length,0).applyQuaternion(q).add(from);
            leaf.add(blade,l%2?tint:0x95b852,mid.x,mid.y,mid.z,w,length,w,q);
            leaf.rod(0xaabf61,from,V(0,1.78*length,.19*w).applyQuaternion(q).add(from),.006);
          }
          if(kind===2)flower.add(thin,0xf0b443,a,.304+.719*h,c,.089,.077,.089);
        }
      }
    }
  }
  const crop=sprouts.finish(root),tops=leaf.finish(root,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),fruit=flower.finish(root),frost=snow.finish(root);
  // An open vine shelter at the far side of the field.
  const cx=6.54,cz=-7.13;
  b.box(grey,cx,.079,cz,7.5,.25,6.46);
  for(let i=-5;i<=5;i++)b.box(i%2?stone:0xb6aa91,cx+i*.68,.202,cz,.672,.068,6.43);
  const vines=batch();
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      post(cx+s*3.29,cz+j*2.86,.234,3.13,.116,wood);
      post(cx+s*3.29,cz+j*2.86,.234,.22,.177,stone);
      for(let k=0;k<5;k++)fine.rod(green,V(cx+s*3.29,2.95,cz+j*2.86),V(cx+s*(3.23-.17*k),2.27+.253*cos(k),cz+j*2.9),.019);
    }
    b.box(wood,cx+s*3.29,3.264,cz,.183,.187,6.573);
    b.box(0x885130,cx,3.314,cz+s*2.86,7.65,.199,.164);
    for(const j of [-1,1])b.box(wood,cx+s*1.78,.499,-9.48+j*.213,.12,.51,.122);
  }
  b.box(wood,cx,.725,-9.48,4.476,.135,.676);
  for(let i=-7;i<=7;i++){
    b.box(0x935630,cx+i*.49,3.48,cz,.128,.154,6.82);
    for(let j=-7;j<=7;j++){
      const x=cx+i*.49+.11*sin(j),z=cz+j*.424;
      vines.add(thin,j%3?0x53783e:0x879f46,x,3.56+.158*sin(i*1.83+j*.31),z,.478,.136,.375);
      if((i*7+j)%6===0)vines.add(thin,0x627d38,x,3.236,z,.15,.336,.147);
    }
  }
  const shade=vines.finish(root);
  // Keep the sight line through both open doors. Furniture stays in world units.
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(image.complete&&image.naturalWidth)map.needsUpdate=true;
  else image.addEventListener('load',()=>map.needsUpdate=true,{once:true});
  const silk=new T.MeshBasicMaterial({map});
  function painting(x,y,z,w,angle){
    const frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=angle;root.add(frame);
    const panel=new T.Mesh(new T.PlaneGeometry(w,w/2),silk);frame.add(panel);
    const trim=batch();
    trim.box(dark,0,0,-.053,w+.217,w/2+.19,.082);
    for(const s of [-1,1]){
      trim.box(gold,s*(w/2+.02),0,.009,.04,w/2+.06,.02);
      trim.box(honey,0,s*(w/4+.02),.009,w+.073,.04,.02);
    }
    trim.finish(frame);
  }
  function desk(x,y,z,turn,width){
    const part=(c,u,h,v,w,t,d)=>b.box(c,x+(turn?v:u),y+h,z+(turn?-u:v),turn?d:w,t,turn?w:d);
    part(wood,0,.694,0,width,.095,.93);
    part(honey,0,.642,0,width-.04,.022,.899);
    part(0x71351d,0,.582,0,width-.11,.101,.827);
    for(const s of [-1,1])for(const t of [-1,1]){
      part(wood,s*(width/2-.168),.301,t*.332,.099,.602,.101);
      part(gold,s*(width/2-.168),.093,t*.332,.112,.028,.113);
    }
    part(jade,0,.749,.03,width*.692,.014,.774);
    if(turn){
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        part(reed,i*.233,.778,j*.232,.218,.069,.217);
      }
    }else{
      for(let i=0;i<4;i++)part(i%2?pale:blue,.62,.773+i*.053,-.07,.553,.052,.432);
      part(cream,-.226,.767,.05,.998,.016,.542);
      for(const s of [-1,1])b.rod(reed,V(x-.226+s*.496,y+.792,z-.25),V(x-.226+s*.496,y+.792,z+.34),.035);
    }
  }
  const cream=0xead8b8,blue=0x294553;
  for(const [i,h] of xingHomes.entries()){
    const y=.043493+h.h*.456,w=h.w*9.45,d=h.d*4.18;
    for(let j=0;j<21;j++){
      const u=(j-10)*w/21;
      b.box(j%2?0x98603d:0x9e6543,h.x+(i?0:u),y+.004,h.z+(i?u:0),i?d:w/21-.006,.015,i?w/21-.006:d);
    }
    for(const s of [-1,1]){
      const a=i?h.x:gate+s*2.881,z=i?h.z+s*3.67:h.z;
      if(!i){
        b.box(jade,a,y+.019,z,2.65,.014,2.53);
        for(const q of [-1,1]){
          b.box(honey,a+q*1.24,y+.029,z,.031,.009,2.41);
          b.box(honey,a,y+.029,z+q*1.177,2.51,.009,.034);
        }
        desk(a,y,z,false,2.04);
        b.box(wood,a,y+.398,z-2.625,2.067,.711,.382);
        for(let j=-3;j<=3;j++)b.box(j%2?blue:reed,a+j*.238,y+.963,z-2.644,.193,.41,.253);
        if(s<0)painting(a,y+1.874,z-2.383,2.33,0);
        else{
          post(a,z-2.61,y+1.18,.284,.115,jade);
          fine.add(ball,0xa5b49b,a,y+1.271,z-2.61,.202,.189,.198);
          for(let j=-3;j<=3;j++){
            const tip=V(a+j*.172,y+1.95+.161*cos(j),z-2.59+.069*sin(j));
            fine.rod(wood,V(a,y+1.37,z-2.61),tip,.016);
            fine.add(ball,0xffbeb1,tip.x,tip.y,tip.z,.099,.09,.092);
          }
        }
      }else{
        b.box(wood,a,y+.367,z,3.96,.704,.577);
        b.box(honey,a,y+.71,z,4.047,.079,.608);
        for(let j=-2;j<=2;j++){
          const x=a+j*.719;
          post(x,z,y+.756,.223,.243,reed);
          for(const v of [.79,.847,.917,.977])post(x,z,y+v,.021,.258,0x8e5929);
          for(let k=0;k<7;k++)fine.add(ball,j%2?0xe69032:0x8caa50,x+.156*cos(k*2.4),y+1.017+.042*sin(k),z+.139*sin(k*2.4),.079,.077,.079);
        }
        if(s>0)painting(a,y+1.839,z-.327,2.348,PI);
      }
      const lx=h.x+(i?0:s*3.21),lz=h.z+(i?s*2.24:0);
      post(lx,lz,y+2.274,.674,.022,wood);
      light.add(ball,0xe59641,lx,y+2.184,lz,.191,.207,.191);
      for(const ht of [1.992,2.349])post(lx,lz,y+ht,.055,.106,wood);
    }
    // Double fretwork borders under the beams. Leave the rear moon window unobstructed.
    const clear=h.h*3.04;
    for(const side of [-1,1]){
      const edge=(w-.18)*side/2;
      const piece=(c,u,v,dy,du,dv,dh)=>b.box(c,h.x+(i?v:u),y+dy,h.z+(i?-u:v),i?dv:du,dh,i?du:dv);
      for(const [z,c,l] of [[.193,wood,.36],[.397,honey,.026],[clear-.27,green,.21],[clear-.395,reed,.03]])
        piece(c,edge,0,z,.122,d,l);
      if(!i){
        const wainscot=0x715337;
        for(let j=-4;j<=4;j++){
          const v=j*.566;
          piece(wainscot,edge,v,1.36,.14,.055,1.889);
          for(const t of [-1,1]){
            const p=V(h.x+edge-side*.078,y+1.413+.296*t,h.z+v);
            for(const q of [-1,1])fine.rod(jade,p,V(p.x,y+1.413,h.z+v+.279*q),.022);
          }
        }
        for(const u of [.59,1.04,1.78,2.23])piece(wainscot,edge,0,u,.14,d,.046);
      }else{
        if(side<0)for(let l=-5;l<=5;l++)piece(wood,l*.626,0,clear-.156,.084,d,.124);
      }
    }
    if(!i)for(let j=-3;j<=3;j++){
      b.box(0x613c27,h.x+j*1.43,y+clear-.119,h.z,.109,.129,d);
      for(const side of [-1,1])b.box(0xa78348,h.x+j*1.43,y+clear-.191,h.z+side*2.49,.205,.069,.346);
    }
    if(i)desk(-18.35,y,5.22,true,2.56);
  }
  // The same four-bit channel masks drive the tabletop miniature and the water in the plots.
  const model=new T.Group();root.add(model);model.position.set(-18.35,.043493+.456*xingHomes[1].h+.82,5.22);
  model.rotation.y=PI/2;
  const sides=[],cut=new T.BoxGeometry(.045,.008,.12),woodCut=new T.MeshLambertMaterial({color:0x65432a});
  const stream=new T.MeshLambertMaterial({color:0x66c5c5});
  for(let i=0;i<9;i++){
    const x=(i%3-1)*.233,z=(Math.floor(i/3)-1)*.232;
    for(let j=0;j<4;j++){
      const part=new T.Mesh(cut,woodCut);part.rotation.y=-j*PI/2;
      part.position.set(x+sin(j*PI/2)*.05,0,z-cos(j*PI/2)*.05);
      model.add(part);sides.push(part);
    }
  }
  let previous;
  const structure=b.finish(root),detail=fine.finish(root);structure.castShadow=true;
  light.finish(root,glow);
  return (distance,season,water,time,hour)=>{
    const {wet,tiles,active}=water;
    model.visible=distance<27;
    if(previous!==water){
      previous=water;
      sides.forEach((part,n)=>{
        const i=Math.floor(n/4);
        part.visible=!!(tiles[i]&(1<<(n%4)));part.material=active.has(i)?stream:woodCut;
      });
    }
    orchard(distance,season,time);
    detail.visible=distance<61;shade.visible=season!==3;
    glow.emissiveIntensity=hour>18||hour<6?.85:.157;
    crop.visible=season!==3&&distance<60;tops.visible=crop.visible;
    tops.scale.y=season===2?.62:1;tops.position.y=season===2?.1:0;
    fruit.visible=crop.visible&&(season===1||season===2);frost.visible=season===3;
    flows.forEach((mesh,i)=>{
      mesh.visible=!!(wet&(1<<i));
      if(mesh.visible)mesh.position.x=.034*sin(time*2.51+i);
    });
  };
}
