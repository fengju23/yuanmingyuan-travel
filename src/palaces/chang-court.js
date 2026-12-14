// The long axis looks through the hall and the moon gate to a roof over the water.
function buildChangCourt(T,root,painting){
  const {PI,sin,cos,abs}=Math;
  const craft=gardenCraft(T),{V,batch,axis,tube,ball,rock,wood,dark,red,gold,green,stone,grey,pale}=craft;
  const structure=batch(),light=batch(),detail=batch(),{box,add,rod}=structure;
  const {path,post,lantern,fence}=gardenJoinery(T,craft,structure,light,detail);
  const roofs=[],rooms=[],grove=xingOrchard(T,root,craft,changSite.trees);
  const ink=0x273d40,slate=0x59615e,plaster=0xe6dec8;
  const bamboo=[];
  for(const [i,h] of changHomes.entries()){
    const g=new T.Group();g.position.set(h.x,h.floor,h.z);
    g.rotation.y=h.s*PI/2;g.scale.set(h.w,h.h,h.w);root.add(g);
    rooms.push([g,furnishTianHalls(T,g,h.small?i-2:0,h.d/h.w,i===0?painting:null)]);
  }
  for(const s of [-1,1]){
    const g=new T.Group();g.position.set(32.67*s,0,-2.1);root.add(g);
    bamboo.push(bambooGrove(T,g,47+s));
    const v=new T.Group();v.position.set(25.2*s,0,15.97);v.scale.setScalar(.76);root.add(v);
    bamboo.push(bambooGrove(T,v,11+s));
  }
  path(0,34,3.94,5,7,.149);
  path(0,10.016,3.5,21.6,24,.097);
  path(0,-5.746,3.5,4.67,6,.097);
  path(0,-2.1,33.18,2.62,37,.096);
  for(const s of [-1,1]){
    path(17.26*s,21.07,2.04,12.5,14,.105);
    path(32.5*s,20.47,2,12.71,15,.105);
    path(24.88*s,27.76,17.24,1.86,18,.105);
    path(29.76*s,13.49,5.42,2,6,.105);
    // The long covered walks divide the inner garden into three courts.
    const x=s*9.42;
    path(x,3.61,2.88,22.44,26,.161);
    path(s*18.98,13.49,16.24,2.82,18,.161);
    roofs.push({x,y:3.39,z:3.31,w:3.94,d:23.35,kind:'gallery'});
    roofs.push({x:s*18.69,y:3.24,z:13.49,w:17.09,d:3.84,kind:'gallery'});
    for(const u of [8.17,10.67]){
      const a=u*s;
      for(const b of [-7.23,-3.78,-.42,3.27,7.12,10.32,13.41])post(a,b,.16,3.126,.112);
      for(const [z,v,n] of [[-7.23,-3.78,2],[-.42,7.12,4],[10.32,12.16,1]])fence(a,z,a,v,.161,n);
      for(const [h,c,b] of [[2.834,gold,.046],[2.952,green,.184],[3.094,red,.105],[3.267,ink,.162]])
        box(c,a,h,3.53,.207,b,22.33);
      for(let i=0;i<32;i++){
        const z=-7.1+i*.685;
        detail.box(i%2?gold:0x548e79,a,2.95,z,.226,.105,.105);
      }
      // Slatted frames inset into the bays, clear of both cross paths.
      if(u===10.67){
        for(const v of [1.45,5.172]){
          for(const f of [-1,1]){
            box(wood,a,1.827,v+f*1.61,.084,1.69,.106);
            box(wood,a,1.827+f*.82,v,.084,.1,3.24);
          }
          for(let j=-3;j<=3;j++){
            box(wood,a,1.82,v+.443*j,.061,1.59,.031);
            detail.box(gold,a,2.421,v+.443*j,.073,.076,.078);
          }
          for(const h of [1.212,2.421])box(wood,a,h,v,.056,.036,3.21);
        }
      }
    }
    for(const z of [-5.45,1.48,5.12,11.82])lantern(x,3.241,z);
    for(const z of [12.25,14.73]){
      for(const u of [11.01,15.57,18.95,23.78,26.63])post(u*s,z,.16,3.116,.111);
      for(const [u,v] of [[10.8,15.63],[18.89,23.93]])fence(u*s,z,v*s,z,.161,3);
      for(const [h,c,b] of [[2.845,gold,.056],[2.976,green,.207],[3.151,red,.108]])
        box(c,18.75*s,h,z,16.66,b,.196);
    }
    for(const u of [13.04,21.31])lantern(u*s,3.12,13.49);
    // Ground planting, in small groups around the existing pines and rockeries.
    for(const [a,b] of [[5,7.2],[5.12,-5.3],[14.48,20.08],[12.46,6.05],[5.36,-34.41]]){
      for(let i=0;i<14;i++){
        const v=a+1.123*sin(i*4.82),z=b+1.182*cos(i*2.86);
        const r=.312+.134*sin(i*1.68);
        add(rock,i%2?0x737b63:0x9a9682,v*s,.09,z,r,.69*r,r*.931);
        add(rock,i%2?0x717e44:0x59734a,(v-.037)*s,.182+r*.47,z,r*.75,r*.47,.8*r);
      }
    }
  }
  // A physical circular cutout rather than a texture, looking onto the real shore.
  const r=1.691,cy=1.257;
  const arch=new T.Shape();arch.moveTo(-2.77,-.09);arch.lineTo(-2.77,3.016);
  arch.lineTo(2.77,3.016);arch.lineTo(2.77,-.09);
  const alpha=Math.asin((cy+.09)/r);
  for(let j=0;j<=68;j++){
    const t=-alpha+(PI+2*alpha)*j/68;
    arch.lineTo(r*cos(t),cy+r*sin(t));
  }
  arch.closePath();
  const opening=new T.ExtrudeGeometry(arch,{depth:.812,bevelEnabled:false});
  add(opening,plaster,0,0,-29.804,1,1,1);opening.dispose();
  const rim=new T.TorusGeometry(r,.089,8,72,PI+2*alpha);
  const rotation=new T.Quaternion().setFromAxisAngle(axis,-alpha);
  for(const s of [-1,1]){
    add(rim,slate,0,cy,-29.4+s*.415,1,1,1.16,rotation);
    box(plaster,19.772*s,1.467,-29.4,34.025,2.94,.811);
    box(grey,19.773*s,.29,-29.4,34.03,.58,.962);
    box(stone,19.77*s,.627,-29.4,34.04,.12,.923);
    for(const z of [-28.75,-30.05])lantern(2.25*s,2.998,z);
  }
  rim.dispose();
  for(const [h,b,d,c] of [[2.98,.135,.979,stone],[3.099,.131,1.253,ink],[3.218,.134,.964,slate],[3.369,.168,.48,grey]])
    box(c,0,h,-29.4,73.58,b,d);
  for(let i=-129;i<=129;i++)detail.box(i%2?slate:grey,i*.283,3.189,-29.4,.088,.151,1.385);
  // The path rises over the existing bank, without changing terrain or water.
  for(let i=0;i<30;i++){
    const z=-25.46-(i+.5)*.818;
    box(i%2?stone:0xb0a993,0,changPath(z)-.187,z,3.44,.374,.814);
  }
  path(4.55,-78.75,12.54,3.5,14,.16);
  // The crown of the arch stays level under the open-sided pavilion.
  const mid=-63.5,top=changPath(mid);
  root.userData.bankMirror=true;
  changArch(T,root,mid,structure);
  for(let i=0;i<90;i++){
    const z=-50-(i+.5)*.3,h=changPath(z),delta=abs(z-mid);
    const w=delta<3.12?5.86:4.08;
    box([0xc4bba5,0xb6af9b,0xbdb6a7][i%3],0,h-.095,z,w,.19,.299);
    for(const s of [-1,1])box(stone,s*(w/2-.089),h-.25,z,.181,.193,.303);
  }
  for(const s of [-1,1]){
    const x=s*1.885;
    for(const f of [-1,1]){
      for(let j=0;j<=8;j++){
        const z=mid+(3.15+j*1.29375)*f,y=changPath(z);
        box(stone,x,y+.427,z,.182,.956,.182);
        box(pale,x,y+.911,z,.233,.106,.233);
        add(ball,pale,x,y+1.063,z,.123,.169,.123);
        if(j===8)continue;
        const b=z+f*1.29375;
        for(const h of [.18,.72])rod(pale,V(x,y+h,z),V(x,changPath(b)+h,b),.068);
        for(let k=1;k<4;k++){
          const v=z+f*1.29375*k/4;
          box(stone,x,changPath(v)+.446,v,.085,.554,.087);
        }
      }
      post(2.46*s,mid+f*2.48,top,top+3.18,.136);
      box(green,0,top+3.064,mid+2.48*s,5.68,.23,.194);
      box(gold,0,top+2.929,mid+2.48*s,5.69,.041,.214);
      box(red,0,top+3.252,mid+2.48*s,5.68,.142,.222);
    }
    box(green,s*2.46,top+3.064,mid,.194,.23,5.68);
    box(gold,s*2.46,top+2.929,mid,.222,.041,5.68);
    box(red,s*2.46,top+3.252,mid,.222,.142,5.68);
    fence(s*2.56,mid-2.45,s*2.56,mid+2.45,top,4);
    for(const f of [-1,1]){
      fence(s*1.89,mid+f*3.093,s*2.78,mid+f*3.093,top,1);
      box(wood,2.173*s,top+.216,mid+f*1.12,.47,.417,.143);
      lantern(1.808*s,top+3.07,mid+f*2.24);
    }
    box(wood,s*2.167,top+.473,mid,.609,.104,2.975);
    box(gold,s*2.167,top+.447,mid,.614,.022,2.996);
  }
  box(dark,0,top+3.241,mid,5.35,.197,5.35);
  for(let i=-3;i<=3;i++)box(wood,i*.662,top+3.063,mid,.12,.188,4.955);
  roofs.push({x:0,y:top+3.34,z:mid,w:7.2,d:7.14,kind:'hall'});
  // Birds wade just east of the bridge. Keep the original wildlife album independent.
  const cranes=[[3.88,-.056,-49.95,-1.86,1.62],[6.07,-.048,-48.53,-1.07,1.52]].map(([x,y,z,a,k],i)=>{
    const bird=makeEgret9(T,i,true);
    bird.root.position.set(x,y,z);bird.root.rotation.y=a;bird.root.scale.setScalar(k);
    root.add(bird.root);return bird;
  });
  const marsh=batch();
  for(const [x,z] of [[3.3,-50.92],[5.38,-49.55],[7.43,-48.17],[8.35,-47.76],[-4.9,-53.86]]){
    for(let i=0;i<15;i++){
      const u=x+.446*sin(i*2.3),v=z+.278*cos(i*3.48),h=.296+.162*sin(i*1.287);
      const tip=V(u+.145*cos(i),h,v+.09*sin(i*2.82));
      marsh.rod(i%2?0x71874b:0x8c9c59,V(u,-.321,v),tip,.014);
      if(i%4===0)marsh.add(ball,0xa27a48,tip.x,tip.y,tip.z,.021,.089,.021);
    }
  }
  const reeds=marsh.finish(root,craft.material.clone());
  const full=structure.finish(root);full.castShadow=true;full.userData.riverside=true;
  const trim=detail.finish(root),glow=light.finish(root,craft.glow);
  const roof=buildGardenRoofs(T,root,roofs);roof.name='长春仙馆 · 两重折廊与湖心桥亭';
  return (distance,season,t,hour)=>{
    const night=Math.max(0,Math.min(1,.52-sin((hour-6)*PI/12)*3.5));
    trim.visible=distance<85;glow.visible=distance<122;
    craft.glow.emissiveIntensity=.176+night*.89;
    grove(distance,season,t);
    reeds.material.color.setHex([0xf8ffed,0xffffff,0xffba76,0xe8d5b7][season]);
    const bankDistance=Math.hypot(we.x-changSite.X-2.34,we.z-changSite.Z+49.51);
    for(const [i,bird] of cranes.entries()){
      bird.root.visible=bankDistance<53;
      if(bird.root.visible)bird.update(t*.74,0,Math.max(0,cos(t*.71+i*3.21))**4,0);
    }
    if(distance<75)for(const item of bamboo)item.update(t,season);
    for(const [g,update] of rooms){g.visible=distance<67;if(g.visible)update(t,night)}
  };
}

// Rebuild the underside independently of the walking surface. Stones meet
// along radial joints, with one key at the crown and darker submerged feet.
function changArch(T,root,mid,structure){
  const {V,C,batch}=riverWorkshop(T,1212),stone=batch();
  const mortar=C(0x847f70),colours=[0xb9b09b,0xb5ae9c,0xc8bda8,0xbcb7a3,0xc5bba2].map(C);
  function face(points,c,k=1){
    const ids=points.map(p=>stone.point(p,c,k*(.66+.34*Math.min(1,Math.max(0,p.y+.63)))));
    stone.quad(...ids);
  }
  function course(width,l,r,c,ends=false){
    const [a,b]=l,[d,e]=r;
    for(const s of [-1,1]){
      const x=s*width;
      face([V(x,...a),V(x,...d),V(x,...e),V(x,...b)],c);
      if(ends){
        const [low,high]=s<0?l:r;
        face([V(x,...low),V(-x,...low),V(-x,...high),V(x,...high)],c,.81);
      }
    }
    face([V(-width,...a),V(width,...a),V(width,...d),V(-width,...d)],c,.68);
    if(ends)face([V(-width,...b),V(width,...b),V(width,...e),V(-width,...e)],c);
  }
  function edge(t,r=0){
    const a=t*Math.PI;
    return [-.54+(2.48+r)*Math.cos(a),mid+(6+r)*Math.sin(a)];
  }
  const cap=z=>[changPath(z)-.131,z];
  function wall(t){
    const p=edge(t);
    return [p,cap(p[1])];
  }
  const count=37;
  for(let i=0;i<count;i++){
    const t=i/count-.5,v=(i+1)/count-.5,key=i===18;
    course(1.938,wall(t),wall(v),mortar);
    const rim=u=>[edge(u,-.021),edge(u,key?.45:.33)];
    course(key?2.055:2.009,rim(t+.00056),rim(v-.00056),colours[i%5],true);
  }
  // The shoulders run underneath the two projecting seats, leaving the arch open.
  for(let i=0;i<90;i++){
    const z=mid-13.5+.3*i;
    if(i<25||i>=65)course(1.938,[[-1.52,z],cap(z)],[[-1.52,z+.3],cap(z+.3)],mortar);
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const z=mid+s*(6.49+i*1.24);
      structure.box(0x888477,0,-.72,z,4.13,.89,1.23);
    }
    for(let j=-2;j<=2;j++){
      const z=mid+j*1.35;
      for(let k=0;k<3;k++)structure.box(k===2?0xc5bca4:0xaaa28f,s*(2.01+.136*k),2.069+k*.123,z,.41+.28*k,.13,.316+.046*k);
    }
    for(let row=0;row<7;row++){
      const y=-.47+row*.406;
      for(let i=-15;i<15;i++){
        const z=mid+i*.98+(row%2)*.49;
        const l=Math.max(mid-13.486,z-.48),r=Math.min(mid+13.486,z+.48);
        if(l>=r)continue;
        // Trim the individual blocks to the arch and deck. A block may
        // finish in a triangle where its bed meets the curve.
        const outer=u=>-.54+2.81*Math.sqrt(Math.max(0,1-((u-mid)/6.33)**2));
        const top=u=>changPath(u)-.187;
        const left=Math.max(y,outer(l)),right=Math.max(y,outer(r));
        const a=Math.min(y+.393,top(l)),b=Math.min(y+.393,top(r));
        if(left>=a&&right>=b)continue;
        const c=colours[(i+15+row*3)%5],x=s*1.947;
        if(left>=a||right>=b){
          const t=(a-left)/(a-left+right-b);
          const point=(h,u)=>stone.point(V(x,h,u),c,.87);
          const tip=point(left+(right-left)*t,l+(r-l)*t);
          if(left<a)stone.triangle(point(left,l),point(a,l),tip);
          else stone.triangle(tip,point(b,r),point(right,r));
        }else face([V(x,left,l),V(x,right,r),V(x,b,r),V(x,a,l)],c,.87);
      }
    }
  }
  const ring=stone.finish(root,'桥亭 · 拱券与雁翅');ring.castShadow=true;
}
