// River banks, garden architecture and the north climb. All elevations
// use the same local coordinates as the collision surface.
function buildWuling(T,root,painting){
  const craft=gardenCraft(T),{V,ball,rock,tube,batch,red,green,wood,dark,gold,stone,pale,grey}=craft;
  const {PI,sin,cos,abs,min,max}=Math,ink=0x203f43,jade=0x357368;
  const timber=batch(),light=batch(),fine=batch(),banks=batch(),{box,rod,add}=timber;
  const {path,lantern,post,fence}=gardenJoinery(T,craft,timber,light,fine);
  const roofs=[],rooms=[];
  for(const [i,h] of wulingHomes.entries()){
    const g=new T.Group();g.position.set(h.x,h.floor,h.z);g.rotation.y=h.s*PI/2;
    g.scale.set(h.w,h.h,h.w);root.add(g);
    rooms.push([g,furnishTianHalls(T,g,h.small?i-2:0,h.d/h.w,i===0?painting:null)]);
  }
  // Plate 14 shows a low crossing with red, open rails. Span and
  // support spacing are fitted to the two channels of the game.
  const spans=batch(),{box:beam,rod:brace}=spans;
  for(const b of wulingBridges){
    const [start,end,,w]=b,len=end-start,n=len>15?15:7;
    const top=z=>wulingPlanks(z,b);
    const lacquer=0x8b3223,wear=0x9e3e26,cut=0x652819;
    const tilt=(h,d)=>new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.atan(h/d));
    for(let j=0;j<n*7;j++){
      const dz=len/(n*7),z=start+(j+.5)*dz,y=top(z);
      const turn=tilt(top(z+dz/2)-top(z-dz/2),dz);
      beam([0xb88859,0xaf8051,0xad7746,0xbe8f5e,0xb07d51][j%5],0,y-.06,z,2*w+.322,.12,dz-.005,turn);
      for(const s of [-1,1]){
        beam(wood,s*(w-.1),y-.251,z,.221,.262,dz+.012,turn);
        beam(lacquer,s*(w+.102),y-.116,z,.126,.162,dz+.012,turn);
        fine.add(tube,0x51352b,s*(w-.176),y+.002,z,.017,.007,.017,turn);
        if(j%3===1)fine.box(0xb6885d,.52*s,y+.002,z,.57,.004,.007,turn);
      }
    }
    for(let i=0;i<=n;i++){
      const z=start+i*len/n,y=top(z);
      beam(wood,0,y-.288,z,2*w+.555,.18,.202);
      if(i===0||i===n){
        beam(grey,0,-.523,z,2*w+.61,1.075,.574);
        beam(stone,0,-.053,z,2*w+.689,.19,.629);
      }
      const pier=n===7?i===2||i===5:i===3||i===6||i===9||i===12;
      if(pier)beam(dark,0,y-.477,z,2*w+.441,.228,.322);
      for(const s of [-1,1]){
        const x=s*(w+.037);
        if(pier){
          const a=s*(w-.206);
          beam(wood,a,(y-2.58)*.5,z,.249,y+1.56,.247);
          beam(0x44332b,a,-.797,z,.263,.588,.261);
          for(const dir of [-1,1])
            brace(wood,V(a,y-1.07,z),V(a,y-.306,z+dir*.748),.072);
        }
        const ht=i===0||i===n?1.068:.963;
        beam(lacquer,x,y+ht/2-.113,z,.135,ht+.225,.135);
        beam(cut,x,y+ht-.035,z,.165,.047,.167);
        beam(wear,x,y+ht+.016,z,.141,.055,.142);
        if(i===n)continue;
        const dz=len/n,h=top(z+dz),turn=tilt(h-y,dz);
        for(const [rise,c,width,depth] of [[.138,cut,.132,.113],[.405,lacquer,.049,.054],[.8,wear,.121,.123]]){
          beam(c,x,(y+h)*.5+rise,z+dz/2,width,depth,Math.hypot(h-y,dz)+.01,turn);
        }
        for(const t of [.25,.75]){
          beam(lacquer,x,y+(h-y)*t+.464,z+dz*t,.058,.583,.057);
          beam(cut,x,y+(h-y)*t+.738,z+dz*t,.093,.051,.112);
        }
      }
    }
  }
  const bridges=spans.finish(root,craft.material.clone());bridges.name='桃溪 · 朱栏木桥';
  bridges.castShadow=true;bridges.userData.riverside=true;
  bridges.material.customProgramCacheKey=()=>'bridgeTimber';
  bridges.material.onBeforeCompile=s=>{
    s.uniforms.boards=terrainFibres;
    s.vertexShader='varying vec3 plankP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n plankP=position;');
    s.fragmentShader='varying vec3 plankP;uniform sampler2D boards;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 grain=plankP.xz*vec2(.12,2.39)+plankP.y*.17;
      vec3 rings=texture2D(boards,grain).rgb;
      diffuseColor.rgb*=.64+.48*rings.g+.17*rings.r+.086*rings.b;
    `);
  };
  path(0,82.03,3.57,10.09,12,.14);path(0,39.77,3.7,16.54,20,.14);
  path(0,19.63,3.66,1.68,3,.105);path(0,1.09,3.74,9.39,12,.106);
  path(0,-3.82,32.52,2.62,32,.105);
  // Lower wing walls end well before the central lane. The two cottages
  // keep the peach-tree views on either side of the valley.
  for(const s of [-1,1]){
    path(s*13.85,31.73,24.02,1.87,26,.102);
    path(s*24.96,30.12,2.47,1.49,3,.103);
    for(let i=0;i<5;i++){
      const x=s*(8.78+2.23*i);
      post(x,26,.032,2.68,.102);post(x,23.33,.032,2.68,.102);
      if(i<4){
        fence(x,23.33,x+s*2.23,23.33,.085,2);
        box(ink,x+s*1.115,2.58,26,2.24,.204,.176);
        box(red,x+s*1.115,2.58,23.33,2.24,.198,.176);
      }
      if(i%2===1)lantern(x,2.78,24.665);
    }
    path(s*12.66,24.665,10.57,3.19,14,.084);
    roofs.push({x:s*12.66,y:2.747,z:24.665,w:11.41,d:4.13,kind:'gallery'});
  }
  // Retaining wall, plinth and broad stone stairs on the high side.
  box(grey,0,.78,-19.04,27.65,2,20.98);
  for(const [y,w,h,d,c] of [[.168,28.04,.286,21.21,stone],[1.571,27.88,.15,21.08,stone],
       [1.722,27.98,.149,21.2,grey],[1.841,28.08,.158,21.23,pale]])
    box(c,0,y,-19.04,w,h,d);
  for(let j=0;j<12;j++){
    const z=-3.64-.4*(j+.5),h=wulingSteps(z);
    box(j%2?stone:0xc6bfac,0,h/2-.026,z,4.44,h+.052,.405);
    box(pale,0,h-.042,z+.204,4.45,.069,.053);
  }
  for(const s of [-1,1]){
    for(let j=0;j<=4;j++){
      const z=-3.64-1.2*j,h=.106+j*.4535;
      box(pale,s*2.16,h+.364,z,.201,1.054,.206);
      add(ball,stone,s*2.16,h+.948,z,.117,.131,.117);
      if(j<4)for(const o of [.12,.771])
        rod(stone,V(s*2.16,h+o,z),V(s*2.16,h+o+.4535,z-1.2),.082);
    }
    for(const z of [-8.56,-29.4])fence(s*2.17,z,s*13.69,z,1.92,8);
    fence(s*13.76,-8.56,s*13.76,-29.4,1.92,14);
    box(0x987355,s*1.864,1.606,-30.53,.193,.652,2.49);
    fence(s*1.84,-29.48,s*1.84,-31.5,1.92,2);
  }
  box(stone,0,1.662,-30.499,3.902,.516,2.033);
  for(let i=0;i<36;i++){
    const z=-31.5-.45*(i+.5),h=wulingSteps(z);
    box(i%2?0xb8b099:0xbfbba8,0,h/2-.054,z,3.88,h+.108,.454);
    for(const s of [-1,1])box(grey,s*1.846,h+.028,z,.236,.149,.456);
  }
  for(const s of [-1,1])for(let i=0;i<=12;i++){
    const x=s*1.818,z=-31.5-i*1.35,h=1.92+i*.48;
    box(wood,x,h+.455,z,.13,1.169,.135);
    box(gold,x,h+.931,z,.157,.055,.162);
    if(i<12)for(const o of [.22,.81])rod(red,V(x,h+o,z),V(x,h+o+.48,z-1.35),.057);
  }
  const y=7.68,z=-51.22;
  box(grey,0,5.71,z,7.04,3.64,7.1);
  box(stone,0,7.55,z,7.31,.26,7.22);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      post(2.64*s,z+t*2.64,y,y+3.08,.138);
      lantern(s*2.038,y+3.094,z+t*2.21);
    }
    if(s<0)fence(s*3.37,z-3.41,s*3.37,z+3.41,y,5);
    else for(const f of [-1,1])fence(3.37,z+f*1.82,3.37,z+f*3.41,y,1);
    fence(s*1.76,z+3.41,s*3.37,z+3.41,y,1);
    if(s<0)box(wood,s*2.85,y+.471,z,.66,.114,2.8);
    if(s<0)for(const t of [-1,1])box(wood,s*2.85,y+.231,z+t*1.06,.511,.465,.167);
    for(const [h,c,w] of [[2.893,green,.197],[3.026,gold,.044],[3.152,red,.176]]){
      box(c,s*2.64,y+h,z,.213,w,5.65);box(c,0,y+h,z+s*2.64,5.65,w,.213);
    }
  }
  fence(-3.37,z-3.416,3.37,z-3.416,y,5);
  box(dark,0,y+3.28,z,5.61,.165,5.61);
  for(let k=-4;k<=4;k++)box(wood,k*.572,y+3.162,z,.094,.084,5.27);
  roofs.push({x:0,y:y+3.33,z,w:7.57,d:7.57,kind:'hall'});
  // The second viewpoint is reached on foot from the east side of the pavilion.
  function stairRow(x,z,w,d,h){
    box(stone,x,h-1.56,z,w,3.114,d);
    box(pale,x,h-.053,z,w+.014,.105,d+.007);
  }
  function rail(x,z,u,v,h,k){
    box(wood,x,h+.385,z,.119,1.158,.119);
    box(gold,x,h+.952,z,.153,.048,.153);
    for(const r of [.22,.827])rod(red,V(x,h+r,z),V(u,k+r,v),.059);
  }
  for(let j=0;j<72;j++){
    const x=3.6+(j+.5)*.4;
    stairRow(x,z,.399,3.74,wulingRidge(x,z));
    if(j%2===0)for(const s of [-1,1]){
      const a=3.6+j*.4,b=a+.8;
      rail(a,z+s*1.812,b,z+s*1.812,wulingRidge(a+.01,z),wulingRidge(b+.01,z));
    }
  }
  box(grey,34.6,17.56,z,4.405,3.98,3.81);
  path(34.6,z,4.42,3.821,5,19.56);
  fence(32.4,z-1.82,36.62,z-1.82,19.56,3);
  fence(36.62,z-1.82,36.62,z+1.94,19.56,3);
  for(let j=0;j<16;j++){
    const a=-49.32+j*.4;
    stairRow(34.6,a+.2,3.76,.401,wulingRidge(34.6,a+.2));
    if(j%2===0)for(const s of [-1,1])rail(34.6+s*1.81,a,34.6+s*1.81,a+.8,
      wulingRidge(34.6,a+.01),wulingRidge(34.6,a+.81));
  }
  box(grey,34.6,20.21,-40.16,8.22,4.2,5.68);
  path(34.6,-40.16,8.24,5.67,10,22.44);
  // Flank paths stay passable after the stream cut. Short slab spans rest
  // on three paired piers; no high rail crosses the view from the moon windows.
  for(const s of [-1,1]){
    const x=33.25*s;
    path(x,12.34,2.58,14.45,22,.206);
    for(const a of [-1,1]){
      box(grey,x+a*1.18,.034,12.34,.145,.378,14.44);
      for(let i=0;i<=6;i++){
        const v=5.12+i*2.407;
        box(stone,x+a*1.17,.444,v,.14,.643,.14);
        box(pale,x+a*1.17,.784,v,.186,.074,.186);
        if(i<6)box(stone,x+a*1.17,.664,v+1.203,.113,.107,2.41);
        if(i%2===1)box(grey,x+a*.9,-.902,v,.384,2.1,.512);
      }
    }
  }
  for(const b of wulingCrossings){
    const [x,w]=b;
    for(let i=0;i<32;i++){
      const z=5+(i+.5)*.5,h=wulingCauseway(z,b);
      box(i%2?stone:0xc4b99f,x,h-.135,z,w*2+.22,.27,.501);
      for(const s of [-1,1])box(grey,x+s*w,h-.23,z,.16,.425,.501);
    }
    for(const s of [-1,1])for(let i=0;i<=8;i++){
      const z=5+2*i,h=wulingCauseway(z,b),u=x+s*w;
      box(pale,u,h+.395,z,.155,.86,.155);
      add(ball,stone,u,h+.872,z,.102,.105,.102);
      if(i===2||i===6)box(grey,x,-.65,z,2*w-.16,3.26,.66);
      if(i<8)for(const y of [.298,.677])rod(stone,V(u,h+y,z),V(u,wulingCauseway(z+2,b)+y,z+2),.062);
    }
  }
  // Open timber shelter on the upper terrace. Low stone balusters leave
  // the south view clear from a scaled visitor's eye height.
  const top=22.44;
  for(const s of [-1,1]){
    for(const t of [-1,1])post(34.6+3.11*s,-40.16+t*2.096,top,top+3.24,.133);
    box(jade,34.6,top+3.04,-40.16+s*2.096,6.5,.24,.207);
    box(gold,34.6,top+2.892,-40.16+s*2.096,6.49,.042,.219);
    box(ink,34.6+s*3.11,top+3.064,-40.16,.26,.32,4.4);
    lantern(34.6+s*2.63,top+3.053,-41.96);
  }
  box(wood,34.6,top+3.28,-40.16,6.58,.197,4.63);
  for(let i=0;i<=8;i++){
    const x=30.62+i*.995;
    box(pale,x,22.82,-37.5,.109,.774,.123);
    if(i<8)for(const h of [22.594,23.088])box(stone,x+.497,h,-37.5,.99,.09,.099);
  }
  roofs.push({x:34.6,y:top+3.373,z:-40.16,w:8.312,d:5.97,kind:'hall'});
  for(const s of [-1,1]){
    fence(34.6+3.98*s,-37.5,34.6+3.98*s,-42.91,22.44,4);
    fence(34.6+3.98*s,-42.91,34.6+1.84*s,-42.91,22.44,2);
  }
  const roof=buildGardenRoofs(T,root,roofs);roof.name='望溪亭和谷口游廊';
  root.userData.bankMirror=true;
  const tips=[],bamboo=[];
  // Alternate detailed flowering boughs with lighter background plantings.
  const grove=xingOrchard(T,root,craft,wulingPeaches.filter(([x,z],i)=>{
    if(![0,1,2,3,12,13,14,15,16,17,22,23].includes(i))return true;
    const g=new T.Group();g.position.set(x,-.03,z);g.rotation.y=2.32*i;
    const river=i>=12&&i<=17;
    if(river){
      // Long shoots grow out above the water. Leave the centre of the bridge clear.
      g.rotation.y=(i<14?1.16:-1.48)+.29*cos(i*5);
      g.userData.riverside=true;
    }
    const size=river?[1.05,.854,.935,1.09,.76,1.04][i-12]:.81+.103*cos(i);
    g.scale.set(size,size*(.94+.159*sin(i*2.6)),size);root.add(g);
    tips.push([g,plantPeach(T,g,702+i,river?i-11:0)]);return false;
  }));
  for(const s of [-1,1]){
    const g=new T.Group();root.add(g);g.position.set(s*32.55,.012,-5.35);
    bamboo.push(bambooGrove(T,g,43+s));
  }
  // Layer stones in irregular ledges and let the stream stay open between them.
  let seed=1744;
  function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  function outcrop(x,y,z,w,h,d){
    const tilt=new T.Quaternion().setFromAxisAngle(V(.71,0,.71),(rnd()-.5)*.56);
    banks.add(rock,[0x7b8075,0x696c63,0x858a77,0x74756b][Math.floor(rnd()*4)],x,y,z,w,h,d,tilt);
    if(h>.8)banks.add(rock,0x718354,x,y+h*.64,z,w*.66,h*.39,d*.7,tilt);
  }
  const waterline=gardenWaterline(T,root,1744);
  for(const s of [-1,1]){
    const edge=[];
    for(let x=-41;x<=40;x++)edge.push([x,wulingCreek(x)+s*wulingWidth(x,s)]);
    waterline.along(edge,-s,x=>abs(x)<2.36||abs(abs(x)-33.25)<1.64);
  }
  for(const [x,z,h] of [[-10.8,4.74,1.79],[13.7,5.731,1.28],[11.08,18.91,1.624],[-15.82,18.93,1.11]]){
    waterline.group(x,z,h,x*.19);
  }
  const refreshBank=waterline.finish();
  const tendWillow=bankWillows(T,root,[[-12.35,4.225,.91,1.18]],142);
  for(const s of [-1,1]){
    for(const [x,z,r] of [[11.7,39,1.43],[19.6,38.23,2.28],[19,-22,1.5],[7,-35.5,1.58]]){
      for(let j=0;j<13;j++){
        const a=2.391*j,q=Math.sqrt(j)*r*.522;
        outcrop((x+q*cos(a))*s,-.354,z+q*sin(a),r*(.63+.66*rnd()),r*(2.13-.148*j),r);
      }
    }
  }
  // Weathered stone faces and umbrella pines break up the exposed ridge.
  function crag(x,z,w,h){
    const y=mt.land(...wulingWorld(x,z));
    for(let k=0;k<9;k++){
      const angle=k*2.399,r=w*.27*Math.sqrt(k);
      outcrop(x+r*cos(angle),y-h*.24,z+r*sin(angle),w*(.53+.26*rnd()),h*(.61+.34*rnd()),w*.68);
    }
  }
  for(const row of [[31.56,-37.16,2.47,4.26],[36.9,-37.76,2.34,4.8],[38.92,-41,2.46,4.1],
      [29.05,-42.83,1.73,3.1],[41.64,-44.05,2.62,4.17],[40.05,-36.7,2.63,5.63],
      [34.34,-33.26,2.33,4.47],[27.41,-37,1.85,2.93],[15.77,-49.1,1.55,2.88],
      [-55,11.85,3.69,4.07],[-52,13.61,1.83,2.64],[-45,9.03,1.7,2.83]])crag(...row);
  for(const s of [-1,1])for(let j=0;j<60;j++){
    const x=39+.403*j;
    if(abs(x-51.36)<3.4)continue;
    const z=wulingCreek(x)+s*(3.31+.42*rnd());
    outcrop(x,-.634,z,.47+.39*rnd(),.63+.69*rnd(),.562);
    for(let k=0;k<4;k++){
      const end=V(x+.233*cos(k),.27+rnd()*.44,z+.29*sin(k));
      banks.rod(0x718946,V(x,-.841,z),end,.021);
      if(k===1)banks.add(ball,0x986436,end.x,end.y,end.z,.034,.124,.034);
    }
  }
  const needles=batch();
  function pine(x,z,h){
    const y=mt.land(...wulingWorld(x,z))-.371;
    const foot=V(x,y,z),joint=V(x-h*.172,y+.59*h,z+.132*h),end=V(x+h*.058,y+h,z);
    banks.rod(wood,foot,joint,h*.051);
    banks.rod(wood,joint,end,h*.029);
    for(let i=0;i<6;i++){
      const a=i*2.42+x,u=i/6,t=joint.clone().lerp(end,u),d=(.47-u*.34)*h;
      const p=V(t.x+d*cos(a),t.y+h*.1,t.z+d*sin(a));
      banks.rod(wood,t,p,.021*h);
      for(let j=0;j<7;j++){
        const b=j*2.4,v=.081*h*Math.sqrt(j);
        needles.add(rock,[0x355a46,0x476742,0x546e44][j%3],p.x+v*cos(b),p.y+h*(.035+rnd()*.049),
          p.z+v*sin(b),h*.19,h*.075,h*.155);
      }
    }
  }
  for(const row of [[41,-40,7.3],[40.66,-34,5.67],[37,-31.5,5],[33,-32,4.76],[28,-38.37,3.6],
      [24.08,-43.77,4.12],[29.15,-46.78,4.86],[18.15,-39.52,5.41],[14.83,-46.23,4.1],
      [-44,8.8,5.11],[-53.6,15,6.4],[-49.3,10,4.8],[-36.47,-8.81,5.34],[38.1,2.11,5.618],
      [-14,40.37,5.8],[16.29,39.27,6.06]])pine(...row);
  const boughs=needles.finish(root,craft.material.clone());
  const drift=peachDrift(T,root,tips);
  const structure=timber.finish(root);structure.castShadow=true;
  const trim=fine.finish(root),lamps=light.finish(root,craft.glow),rockery=banks.finish(root,craft.material.clone());
  return (d,season,t,hour)=>{
    const night=max(0,min(1,.52-sin((hour-6)*PI/12)*3.5));
    trim.visible=d<109;lamps.visible=d<138;
    craft.glow.emissiveIntensity=.204+.83*night;
    boughs.material.color.setScalar(season===3?2.36:1);
    rockery.material.color.setHex(season===3?0xc7d2db:0xffffff);
    grove(Math.min(d,Math.abs(we.z-wulingSite.Z-60)+16),season,t);
    const eye=wulingEye();
    refreshBank(d,season,t);tendWillow(d,season,t);
    for(const [g,f] of tips){
      g.visible=g.position.distanceTo(eye)<82;
      if(g.visible)f(t,season,night);
    }
    drift(d,season,t);
    if(d<84)for(const f of bamboo)f.update(t,season);
    for(const [g,f] of rooms){g.visible=d<105;if(g.visible)f(t,night)}
  };
  function wulingEye(){const [x,z]=wulingLocal(we.x,we.z);return V(x,we.y,z)}
}
