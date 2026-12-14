// The four arms share the same timber, but each has its own silk painting.
function buildWanHall(T){
  const root=new T.Group();
  root.name='万方安和 · 水心四翼';root.position.set(wanSite.X,0,wanSite.Z);an.add(root);
  const craft=gardenCraft(T);
  const {V,tube,ball,batch,dark,wood,red,gold,green,pale,glow}=craft;
  const main=batch(),light=batch(),fine=batch(),{box,add}=main;
  const ink=0x234049,jade=0x39847b,sand=0xd8b973,ivory=0xffebc5,brick=0x87321f;
  const {lantern}=gardenJoinery(T,craft,main,light,fine);
  const {PI,sin,cos}=Math;
  const u=wanSite.bay;
  function bay({x,z,side,style}){
    const door=style==='door'||style==='entry',wide=style==='entry';
    function part(c,t,y,w,h,d=.12,b=0,group=main){
      if(side)group.box(c,x+b,y,z+t,d,h,w);
      else group.box(c,x+t,y,z+b,w,h,d);
    }
    part(ink,0,3.77,u,.37,.212);
    part(jade,0,3.82,u,.105,.23);
    part(gold,0,3.61,u,.041,.245);
    part(brick,0,3.04,u,.1,.16);
    part(sand,0,3.109,u,.034,.17);
    for(let j=-8;j<=8;j++){
      const t=j*.239;
      part(j%2?wood:brick,t,3.35,.041,.47,.091,0,fine);
      if(j%2)part(gold,t,3.34,.143,.069,.106,0,fine);
    }
    if(!door){
      part(brick,0,.697,u,.66,.143);
      part(dark,0,.454,u,.097,.18);
      part(wood,0,1.04,u,.11,.233);
      part(gold,0,.956,u,.029,.168);
      for(let i=-1;i<=1;i++){
        part(wood,i*1.314,.721,1.219,.354,.157);
        part(red,i*1.314,.721,1.113,.272,.163);
      }
    }
    const span=wide?1.762:door?1.334:style==='round'?1.058:style==='screen'?.643:1.167;
    for(const sign of [-1,1]){
      const center=sign*(span+2.051)/2,width=2.051-span;
      part(dark,sign*span,1.704,.093,2.62,.195);
      part(gold,sign*(span-.043),1.875,.014,2.166,.157,0,fine);
      if(door)part(red,center,.78,width,.79,.14);
      part(door?wood:green,center,1.144,width,.104,.157);
      for(let j=1;j<=3;j++)part(wood,sign*(span+width*j/4),2.04,.031,1.87,.062);
      for(let j=0;j<6;j++)part(wood,center,1.26+.314*j,width,.031,.076);
      for(const y of [1.386,2.653])part(gold,center,y,width*.37,.041,.084,0,fine);
      if(!door)for(const y of [1.186,2.891])part(wood,sign*(span-.17),y,.36,.142);
    }
    if(style==='round'){
      const q=side?new T.Quaternion().setFromAxisAngle(V(0,1,0),PI/2):null;
      for(const [r,d,c] of [[.936,.083,wood],[.86,.021,gold],[1.026,.026,red]]){
        const ring=new T.TorusGeometry(r,d,6,40);
        main.add(ring,c,x,2.04,z,1,1,1,q);ring.dispose();
      }
    }
  }
  wanBays.forEach(bay);
  // One straight run and its return. Offset the overlapping corner boards.
  function surface(x,z,w,d,h){
    box(0x916143,x,.372,z,w,.027,d);
    const n=Math.round(d/.339);
    for(let j=0;j<n;j++)box([0xa97150,0xa66c4b,0x9d6444,0xab7455][j%4],x,h,z-d/2+(j+.5)*d/n,w,.016,d/n-.009);
    box(0x3f2620,x,4.035,z,w,.072,d);
    for(const s of [-1,1]){
      box(ink,x+s*(w/2-.105),3.936,z,.182,.19,d);
      box(sand,x+s*(w/2-.108),3.843,z,.192,.022,d);
    }
  }
  surface(10.6125,0,16.98,4.245,.393);surface(16.98,-10.6125,4.245,16.98,.393);
  for(let i=0;i<25;i++){
    const a=2.33+i*.675;
    fine.box(wood,a,3.965,0,.078,.085,4.232);
    fine.box(wood,16.98,3.965,-a,4.232,.085,.078);
  }
  for(let i=1;i<=4;i++)for(const turn of [false,true]){
    const x=turn?16.98:u*i-u/2,z=turn?u/2-u*i:0;
    for(const [y,c,w,h] of [[3.773,green,.224,.273],[3.619,gold,.237,.041],[3.544,ink,.269,.11]])
      box(c,x,y,z,turn?u:w,h,turn?w:u);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const a=s*(1.97-j*.109),b=.37+j*.228;
      box([wood,jade,gold][j],x+(turn?a:0),3.227+j*.097,z+(turn?0:a),turn?b:.273,.092,turn?.273:b);
    }
  }
  // Narrow pierced partitions frame each view out of the central hall.
  for(const s of [-1,1]){
    const x=u*1.5,z=s*1.669;
    box(wood,x,1.883,z,.18,3,.626);
    box(green,x,1.79,z,.193,2.394,.452);
    box(sand,x,1.768,s*1.365,.213,2.76,.047);
    for(let i=0;i<8;i++)fine.box(gold,x,.789+i*.279,z,.208,.059,.117);
    for(let i=0;i<4;i++)box(i%2?red:dark,x,2.789+.16*i,s*(1.257-.083*i),.21,.167,.217+.166*i);
  }
  box(green,u*1.5,3.399,0,.215,.248,3.23);
  box(gold,u*1.5,3.257,0,.223,.039,3.23);
  function carpet(x,z,w,d,tone,h){
    const layers=[dark,sand,tone,sand,tone];
    for(let j=0;j<5;j++){
      const inset=[0,.047,.09,.195,.23][j];
      box(layers[j],x,h+j*.002,z,w-inset,.006,d-inset);
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      const a=x+s*(w/2-.24),b=z+t*(d/2-.24);
      fine.box(sand,a,h+.013,b,.19,.002,.19);
      fine.box(tone,a,h+.016,b,.127,.002,.126);
    }
  }
  carpet(10.611,0,15.04,1.83,0x265555,.408);
  carpet(16.98,-9.87,1.82,17.26,0x265555,.409);
  function table(x,z,side,top,dx,dz){
    const plank=(c,y,w,h,d)=>box(c,x,y,z,side?d:w,h,side?w:d);
    for(const s of [-1,1])for(const t of [-1,1]){
      const a=x+s*((side?dz:dx)*.5-.1),b=z+t*((side?dx:dz)*.5-.1);
      box(wood,a,(.41+top)/2,b,.078,top-.416,.078);
      box(gold,a,.504,b,.083,.039,.083);
      box(dark,a,.451,b,.105,.082,.105);
    }
    plank(wood,top-.159,dx-.16,.137,dz-.16);plank(gold,top-.097,dx,.024,dz);
    plank(dark,top-.048,dx+.037,.081,dz+.042);plank(0x9e5530,top,dx-.04,.015,dz-.023);
  }
  table(8.49,1.53,false,1.16,2.19,.686);
  table(18.54,-8.49,true,.889,2.257,.682);
  // The long tables carry different furnishings so a returning visitor
  // can recognize each wing without a navigation marker.
  function arrange(group,i){
    const local=batch(),{add,rod}=local;
    if(i>0){
      // The east railing breaks at the bridge. The other three breaks face water.
      for(const y of [1.01,1.45])local.box(y===1.01?green:red,20.31,y,-3,.126,.092,3.55);
      for(let k=-4;k<=4;k++)local.box(green,20.31,.775,-3+k*.359,.063,.48,.064);
    }
    function lay(map,w,d){
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      const print=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map}));
      print.position.set(18.54,.936,-8.49);print.rotation.set(-PI/2,0,-PI/2);
      group.add(print);detail.push(print);
    }
    const block=(c,x,y,z,w,h,d)=>local.box(c,18.54+x,.91+y,z-8.49,w,h,d);
    const obj=(shape,c,x,y,z,w,h,d,q)=>add(shape,c,18.54+x,.91+y,z-8.49,w,h,d,q);
    const pt=(x,y,z)=>V(18.54+x,.91+y,z-8.49);
    const black=0x261a15,blue=0x234259,bone=0xffe8bb;
    if(i===0){
      // Seven silk strings across a gently tapered lacquered soundbox.
      block(black,0,.035,0,.302,.063,1.76);
      block(wood,0,.064,.105,.367,.041,1.23);
      block(black,0,.071,.47,.41,.048,.319);
      block(black,0,.09,-.776,.25,.043,.077);
      block(sand,0,.104,.79,.34,.045,.055);
      for(let k=-3;k<=3;k++)rod(bone,pt(k*.033,.123,-.806),pt(k*.05,.14,.78),.0043);
      for(let k=0;k<13;k++)obj(tube,bone,-.164,.104,-.445+k*.089,.011,.013,.011);
    }else if(i===1){
      block(wood,0,.031,0,.623,.059,.623);block(sand,0,.068,0,.609,.022,.609);
      for(let k=-9;k<=9;k++){
        block(black,k*.03,.081,0,.002,.003,.545);
        block(black,0,.081,k*.03,.545,.003,.002);
      }
      const played=[[-6,-6],[6,6],[-6,6],[6,-6],[4,7],[2,6],[4,4],[-4,7],[-3,-6],[-4,-7],[-4,-6],[0,0],[7,-4],[6,-3],[5,-4]];
      played.forEach(([a,b],j)=>obj(ball,j%2?ivory:black,a*.03,.092,b*.03,.014,.009,.014));
      for(const s of [-1,1]){
        obj(ball,wood,0,.093,s*.677,.16,.115,.16);
        obj(tube,black,0,.162,s*.677,.146,.034,.146);
        for(let k=0;k<24;k++){
          const r=.024*Math.sqrt(k);
          obj(ball,s===1?ivory:black,r*sin(2.4*k),.184+k*.00061,s*.677+r*cos(2.4*k),.022,.012,.022);
        }
      }
    }else if(i===2){
      for(const s of [-1,1])for(let j=0;j<(s===1?3:5);j++){
        const z=s*.731+.023*sin(j),y=.061*j;
        block(bone,.005*j,y+.032,z,.46,.052,.369);
        block(j%2?blue:green,.005*j,y+.062,z,.476,.011,.394);
        block(sand,.08,y+.069,z-.099,.224,.004,.064);
      }
      block(bone,0,.01,0,.508,.021,.646);
      block(wood,0,.023,0,.479,.002,.007);
      const paper=document.createElement('canvas');
      paper.width=768;paper.height=572;
      const g=paper.getContext('2d');g.fillStyle='#f4dfb9';g.fillRect(0,0,768,572);
      g.strokeStyle='#a2774a';g.lineWidth=4;g.font='68px KaiTi,STKaiti,serif';
      g.fillStyle='#413327';g.textAlign='center';
      for(const x of [18,400])g.strokeRect(x,15,350,542);
      g.fillRect(381,0,6,572);
      ['一桥横碧水','四面入清波','柳外轻舟远','窗前细雨多','春深燕子至','夏暖动新荷','秋月明枫浦','寒梅映雪柯'].forEach((line,k)=>{
        for(let j=0;j<5;j++)g.fillText(line[j],702-(k%4)*83-(k>3?382:0),104+j*98);
      });
      lay(new T.CanvasTexture(paper),.62,.47);
    }else{
      block(ivory,0,.008,0,.502,.021,1.24);
      for(const s of [-1,1]){
        rod(wood,pt(-.31,.057,s*.621),pt(.31,.057,s*.621),.042);
        rod(bone,pt(-.253,.057,s*.621),pt(.253,.057,s*.621),.055);
      }
      const silk=new T.TextureLoader().load('assets/images/songhe.jpg');
      silk.repeat.set(.979,.594);silk.offset.set(.01,.215);
      lay(silk,1.121,.447);
      obj(tube,wood,0,.152,.87,.12,.31,.12);
      obj(tube,black,0,.311,.87,.09,.009,.09);
      for(let j=-3;j<=3;j++)rod(j%2?dark:sand,pt(j*.018,.292,.87),pt(j*.052,.58+.091*sin(j),.87+.148*cos(j)),.016);
      block(black,0,.027,-.86,.276,.054,.22);
      obj(tube,0x514d45,0,.058,-.86,.078,.01,.078);
    }
    detail.push(local.finish(group));
  }
  for(const x of [7.895,8.307,8.718]){
    add(tube,ivory,x,1.246,1.52,.085,.149,.085);
    add(tube,jade,x,1.302,1.52,.088,.029,.088);
    add(tube,wood,x,1.326,1.52,.073,.01,.073);
  }
  add(ball,green,9.148,1.365,1.53,.182,.227,.182);
  add(tube,jade,9.148,1.58,1.53,.073,.19,.073);
  add(tube,gold,9.148,1.692,1.53,.098,.034,.098);
  for(let j=0;j<3;j++){
    const b=V(9.15,1.687,1.53),tip=V(9.15+(j-1)*.285,2.157+.127*(j%2),1.66-j*.117);
    fine.rod(wood,b,tip,.012);
    for(let k=0;k<6;k++){
      const p=b.clone().lerp(tip,(k+3)/8);
      fine.add(ball,k%2?0xffccbd:0xce5247,p.x+cos(k*2)*.05,p.y,p.z+sin(k*2)*.045,.049,.044,.052);
    }
  }
  // Silk scroll hung on a standing screen. It can be seen from the elbow.
  box(dark,16.98,1.925,-18.71,1.686,3.01,.159);
  box(gold,16.98,1.93,-18.623,1.474,2.863,.037);
  box(green,16.98,1.93,-18.593,1.418,2.81,.04);
  box(sand,16.98,1.93,-18.554,1.013,2.518,.048);
  for(const s of [-1,1]){
    box(wood,16.98+s*.788,.491,-18.685,.207,.179,.663);
    box(wood,16.98,1.93+s*1.288,-18.542,1.175,.063,.104);
  }
  for(const x of [16.98,4.245,12.735])lantern(x,3.963,0);
  for(const z of [-4.245,-12.735])lantern(16.98,3.968,z);
  const detail=[];
  const texture=new T.TextureLoader().load('assets/images/wan.jpg');
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const arm=new T.Group();
  const staticMesh=main.finish(arm);staticMesh.castShadow=false;
  fine.finish(arm).name='wanFine';light.finish(arm,glow);
  for(let i=0;i<4;i++){
    const group=arm.clone();group.rotation.y=i*PI/2;
    detail.push(group.getObjectByName('wanFine'));
    arrange(group,i);
    const paper=new T.PlaneGeometry(.914,2.43),uv=paper.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setX(k,(i+.004+uv.getX(k)*.992)/4);
    const painting=new T.Mesh(paper,new T.MeshBasicMaterial({map:texture}));
    painting.position.set(16.98,1.93,-18.527);group.add(painting);root.add(group);
  }
  const hub=batch();
  hub.box(wood,0,.377,0,u,.048,u);
  hub.box(ink,0,4.06,0,u,.09,u);
  for(let i=0;i<7;i++){
    const c=[wood,gold,jade,ink,gold,brick,gold][i];
    hub.add(tube,c,0,3.992-i*.047,0,1.95-.239*i,.063,1.95-.239*i);
    hub.add(tube,c,0,.406+i*.002,0,1.966-.245*i,.005,1.966-.245*i);
  }
  hub.finish(root);
  const shore=wanShore(T,root,craft);
  return {root,update(d,time,season){
    shore(d,season,Kt);
    for(const mesh of detail)mesh.visible=d<66;
    glow.emissiveIntensity=.27+.69*Math.max(0,Math.min(1,.52-sin((time-6)*PI/12)*3.5));
    craft.material.color.setScalar(season===3?1.13:1);
  }};
}

// Keep the peach tree, bridge and resident on their original bank. The path
// bends back towards the existing willow south of the eastern approach.
const wanGrove=[[40.73,5.25],[39.02,17.43],[43.37,-5.48]];
const wanApricots=[[46.35,5.89],[44.26,15.88],[41.81,23.24],[36.24,-5.85]];
const wanPath=[[32.14,-3],[39.62,-3],[42.35,.24],[43.65,6.51],[42.38,14.49],[39.49,21.34],[36.19,27.16]];
const wanLane=wanPath.slice(1).map(([u,v],i)=>{
  const [x,z]=wanPath[i],dx=u-x,dz=v-z,d=Math.hypot(dx,dz);
  return {x,z,dx:dx/d,dz:dz/d,d,h:.047+i*.001};
});
function wanShore(T,root,craft){
  const {batch,V}=craft,{sin,cos}=Math;
  const lane=batch();root.userData.bankMirror=true;
  const path=wanPath;
  for(const [x,z] of path.slice(1,-1))lane.add(craft.tube,0x8c8a75,x,-.054,z,1.197,.193,1.197);
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,d=Math.hypot(dx,dz),n=Math.ceil(d/.839);
    const turn=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.atan2(dx,dz));
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,h=wanLane[i-1].h;
      const a=x+t*dx,b=z+t*dz;
      lane.box([0xb3ab98,0xbcb19d,0xb3aa98,0xbeb5a4][(j*5+i)%4],a,h-.093,b,2.08,.186,d/n-.012,turn);
      for(const side of [-1,1]){
        const w=side*1.127;
        lane.box(0x8c8a75,a+w*dz/d,h-.098,b-w*dx/d,.145,.222,d/n-.009,turn);
      }
    }
  }
  const banks=[[31.7,2.48],[34.81,2.68],[37.5,2.65],[39.22,4.2],[39.86,8.31],[39.34,12.66],[38.26,16.07],[37.55,18.2],[35.1,21.5],[33.16,24.4]];
  const waterline=gardenWaterline(T,root,1317);
  waterline.along(banks,1);
  waterline.along([[32.23,-1.81],[31.96,-.13],[31.7,2.48]],1);
  waterline.group(39.52,4.45,1.578,.46);
  waterline.group(37.68,17.93,1.49,.06);
  waterline.group(34.77,22.92,.847,.67);
  const refreshBank=waterline.finish();
  const tendWillows=bankWillows(T,root,wanGrove.map(([x,z],i)=>[x,z,[.92,1.19,.87][i],[2.92,3.54,3.84][i]]),1307);
  const paving=lane.finish(root,craft.material.clone());
  const orchard=xingOrchard(T,root,craft,wanApricots);
  paving.material.customProgramCacheKey=()=>'eastBankSlabs';
  paving.material.onBeforeCompile=s=>{
    s.uniforms.pavingInk=terrainFibres;
    s.vertexShader='varying vec3 slab;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n slab=position;');
    s.fragmentShader='varying vec3 slab;uniform sampler2D pavingInk;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 grit=texture2D(pavingInk,slab.xz*.255).rgb;
      vec3 stain=texture2D(pavingInk,slab.xz*.046).rgb;
      diffuseColor.rgb*=.55+.41*stain.g+.239*grit.b+.16*grit.r;
    `);
  };
  const pond=new T.Group();root.add(pond);pond.position.y=-.65;
  const flowers=makeLotus(T,pond,[[9,-7.63,2.03],[-6,-6.36,1.15],[-8.2,8.8,1.89],[9.63,8.43,1.54],
    [23.76,2.82,1.68],[28.23,3.72,2.28],[32.61,5.49,1.57],[35.86,14.47,2.21],[35.74,9.43,1.64],
    [25.37,-8.51,1.92],[22.97,-13.86,1.52]].map(([x,z,r])=>({x,z,r})));
  let previous=-1;
  return (d,season,t)=>{
    const dist=Math.hypot(we.x-wanSite.X-39,we.z-wanSite.Z-10);
    orchard(dist,season,t);refreshBank(dist,season,t);tendWillows(dist,season,t);
    pond.visible=d<77;if(pond.visible)flowers(t,season);
    if(previous===season)return;
    previous=season;
    paving.material.color.setHex(season===3?0xfffaff:0xffffff);
  };
}
