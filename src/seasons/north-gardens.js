// North-west garden walks. Coordinates are offsets from existing site
// anchors in the game. The bridge approach does not fix the temple site.
function northPlanting(){
  return [
    {name:'山高水长 · 西河',site:{X:-971.36,Z:39.48},focus:0,
      pines:[[-36,-23,1.04,-2.6],[-38.2,19.7,1.13,2.59],[-71,-15,1.21,2.75]],
      elms:[[-34.4,27.3,1.17,1.95],[-43,-19,1.21,-.6],[-46,15,1.33,1.46],[-70,9,1.2,2.88]],
      willows:[[-48.5,-12.2,.99,-2.9],[-66.7,13,.91,.49]],
      contours:[[-51,0,1,-36,35,-1,5],[-64,0,1,-35,35,1,5]],
      crags:[[-49,-29,1.08,1.5],[-48,22,1.35,1.87],[-68,5,1.13,1.73]],
      remove:{pine:[[-38.2,19.7],[-34.4,27.3]],elm:[[-48.5,-1.9],[-37.3,-22.6],[-49.5,-23.5]],
        willow:[[-48.5,-12.2],[-65.5,9.4]],autumn:[[-40.1,-22.6]],rock:[[-63.6,-7.5],[-50.4,10.3],[-52.3,-22.6]]}},
    {name:'山高水长 · 后岗',site:{X:-971.36,Z:39.48},focus:4,
      pines:[[14.4,-16.9,1.15,-1.95],[18.3,-11,1.37,-.87],[19.1,7.5,1.23,.48],
        [15.4,16.9,1.07,2.94],[18.7,24,1.31,1.14],[34,-4,1.11,1.4]],
      elms:[[11.97,-4.7,.89,-.78],[12.57,10,1.05,1.27],[34,23,1.21,-.72]],
      contours:[[44,0,1,-27,34,1,6]],
      crags:[[12.6,-18.5,2.16,1.8],[14,-10,1.91,1.57],[13.1,3.5,1.59,1.15],[14.3,6.6,2.44,1.72],
        [15.9,15,2.25,1.8],[14,21,1.21,1.02],[23.9,9,2.6,1.4],[22,-17,2.4,1.15]],
      remove:{pine:[[14.4,-16.9],[19.1,7.5],[15.4,16.9]],elm:[[22.9,-13.2],[19.1,16.9],[19.1,22.6]]}},
    {name:'山高水长北 · 曲桥山口',site:{X:-963.271,Z:-30.891},focus:0,
      pines:[[-9.9,-16.5,1.24,-2.54],[-14.8,-19.6,1.42,2.2],[5.7,-9,1.11,-.33],[-20,-23,1.08,-1.68]],
      elms:[[-8.4,23.8,1.28,.27],[15.7,22,1.04,1.44],[-22.8,-12.2,1.26,2.67]],
      willows:[[-8.26,17.6,1.02,-.87],[11.77,18.73,.85,-2.08]],
      contours:[[0,15,0,-12,24,-1,7],[0,-2.8,0,-16,10,1,6],[0,-30,0,-27,-3,-1,6]],
      crags:[[-4.8,-14.1,1.66,-.3],[-7.47,-17.36,2.44,.66],[3.83,-10.5,1.86,1.06],
        [1.95,-16.1,1.17,1.36],[-11.1,-24,1.68,-.48],[-12,17.1,.91,.36]],
      span:[0,-1.2,1,0,.995115],
      remove:{elm:[[-4.9,30],[1.7,30.9]],willow:[[-5.9,18.7],[12,18.7]],rock:[[8.2,14],[-18.1,3.6],[-13.4,-31.1]]}},
    {name:'鸿慈永祜 · 宫前松径',site:{X:-1142.1,Z:-668.34},focus:68,
      pines:[[-14.1,67.7,1.52,.32],[-9.4,70.5,1.24,-1.38],[-4.7,73.3,1.3,2.8],
        [8.8,67.9,1.42,1.06],[14.8,72.6,1.32,2.7],[20,67,1.17,1.05],[29,62.3,1.29,.18]],
      crags:[[-11,75.8,1.86,.41],[-18.7,66.3,1.34,.2],[12.7,68.1,2.13,-.22],[24.23,71.4,1.69,.52]],
      remove:{pine:[[-14.1,67.7],[-9.4,70.5],[-4.7,73.3],[0,80.8]],elm:[[18.8,74.3],[-15,78]]}},
    {name:'鸿慈永祜 · 松庭',site:{X:-1142.1,Z:-668.34},focus:2,
      pines:[[-13.8,33,1.26,.83],[14.9,36,1.14,1.17],[-14.6,7,1.21,2.68],[13.8,2.3,1.1,.14]],
      paved:true,remove:{}},
    {name:'澹泊宁静 · 田畦',site:{X:-826.26,Z:-572.46},focus:9,
      elms:[[-21.8,-12.6,1.14,1.67],[20.9,-14.1,1.12,2.12],[-27,23,.93,2.54]],
      pines:[[-20.8,15.9,.97,1.99],[21.9,14.4,1.03,.42]],
      contours:[[0,35,0,-31,-10,1,8],[-40,0,1,-17,3,-1,5]],rice:true,
      remove:{elm:[[-21.8,-12.6],[20.9,-14.1]],pine:[[-20.8,15.9],[21.9,14.4]],rock:[[-31,32]]}},
    {name:'映水兰香 · 松溪',site:{X:-834.72,Z:-490.68},focus:7,
      pines:[[-18.7,9,1.31,-1.24],[-11,-3,1.28,1.67],[8.6,-4.8,1.16,.88],[-17.9,17.9,.96,1.86]],
      elms:[[16.6,4.4,.99,-.02],[-24,16.1,1.2,2.52]],
      willows:[[-3.3,10.67,.86,.81],[26,24.4,.89,-2.16]],
      contours:[[0,11,0,-2,32,1,5],[0,21,0,1,34,-1,4],[0,30,0,-29,-14,1,5]],
      crags:[[-14.2,3.7,1.39,.84],[-8.08,10.4,1.1,-.62],[12.7,8,1.05,.29]],
      span:[-.901531,-.241565,.258819,-.965926,.843198,-21.889,30.977],
      remove:{pine:[[-23.5,7.5],[-17.9,17.9],[8.6,-4.8]],willow:[[-4.7,18.8]],rock:[[22.6,9.4],[24.4,8.5],[23.5,21.6],[27.3,21.6]]}},
    {name:'水木明瑟 · 夹岸',site:{X:-919.32,Z:-406.08},focus:0,
      pines:[[-21.6,-3.8,1.28,.07],[-21,12,1.14,-1.04],[-24.6,20,1.19,2.54],[19.5,-15,1.31,.3]],
      elms:[[20.7,16.47,1.29,2.12],[23.5,-1.6,1.24,.57]],
      willows:[[25.7,11,.86,.21]],contours:[[29,0,1,-29,32,1,6]],
      crags:[[24.7,-10.8,1.76,1.03],[26,4.1,1.31,1.82],[-19.3,6,2.24,1.78],[-20.9,-12,1.56,1.25]],
      remove:{pine:[[-21.6,-3.8]],autumn:[[-21.6,-11.3]],rock:[[27.3,-14.1],[27.3,-5.6],[27.3,10.3],[29.1,23.5]]}}
  ];
}

// Follow the real ground plane on either axis. Refine the contour rather
// than laying a straight revetment along the bounding box of the river.
function northShore(edge,plan,land,rand){
  for(const [cx,cz,vertical,low,high,toward,reach] of plan.contours||[]){
    let line=[];
    const flush=()=>{
      if(line.length>1)edge.along(line,vertical?-toward:toward,(x,z)=>
        plan.span&&Math.abs(x)<2.35&&z>12);
      line=[];
    };
    for(let a=low;a<=high;a+=.59){
      const at=t=>vertical?[cx+t*toward,a]:[a,cz+t*toward];
      let t=-reach;
      while(t<reach&&land(...at(t))>-.548)t+=.33;
      if(t>=reach||t===-reach){flush();continue}
      const p=at(t-.165),q=line[line.length-1];
      if(q&&Math.hypot(p[0]-q[0],p[1]-q[1])>1.67)flush();
      line.push(p);
    }
    flush();
  }
  // Strata strike across the hill. Each slab and low grass clump takes its
  // height from the slope so the far side remains embedded in the hillside.
  for(const [x,z,h,a] of plan.crags||[]){
    for(let j=0;j<13;j++){
      const t=j===0?0:(rand()-.5)*2.73,b=a+.22*(rand()-.5);
      const u=x+Math.cos(b)*t*h,v=z+Math.sin(b)*t*h;
      const y=land(u,v),k=h*(1-.52*Math.abs(t))*(j?.4+.52*rand():1);
      edge.ledge(u,v,y-.51*k,k*(.46+.21*rand()),k*.41,1.25*k,b);
      if(j%3===0)edge.ledge(u-.07*k,v+.031*k,y+.31*k,.52*k,.35*k,.51*k,b-.09);
      const r=u+.44*k*Math.sin(a),s=v-.44*k*Math.cos(a);
      edge.sedge(r,s,land(r,s)-.11,.46+.39*rand());
    }
  }
}

// Both bent bridges use the same baked mesh (unit 3). The centre lines
// and trestle stations are read in its unscaled frame, then placed with
// the affine transform of each copy. Neither the deck nor its walk grid moves.
function bentTimbers(T,root,[ux,uz,vx,vz,sy,x=0,z=0]){
  const craft=gardenCraft(T),b=craft.batch(),{V}=craft;
  const point=(u,v,y)=>V(x+ux*u+vx*v,y*sy,z+uz*u+vz*v);
  const axis=bentLine;
  for(let i=1;i<axis.length;i++){
    const [l,a]=axis[i-1],[r,d]=axis[i];
    for(const s of [-1,1]){
      const height=u=>.117-.32*Math.max(0,Math.abs(u)-10)/5;
      b.rod(0x6d3421,point(l,a+s*.84,height(l)),point(r,d+s*.84,height(r)),.081);
    }
  }
  const stations=[[-9.66,-10.34,0],[-7.66,-8.34,-2],[-6.66,-7.34,-3],[-4.447,-4.22,-3],
    [-3.34,-2.66,-3],[-1.34,-.66,-1],[.66,1.34,1],[2.66,3.34,3],[5.78,5.553,3],
    [7.34,6.66,3],[9.34,8.66,1],[10.34,9.66,0]];
  for(const [left,right,v] of stations){
    const q=(s,t,h)=>point((left+right)*.5+s*t*(left-right)*.5,v+.82*s*t,h);
    b.rod(0x5a3324,q(-1,1.52,-.09),q(1,1.52,-.09),.093);
    for(const s of [-1,1]){
      const p=q(s,1,0);
      b.box(0x45352a,p.x,-.645,p.z,.407,.223,.407);
      b.rod(0x74432d,q(s,1,-.63),q(s,.33,-.088),.063);
      b.box(0x885937,p.x,-.194*sy,p.z,.434,.078,.449);
    }
  }
  const trestle=b.finish(root);trestle.name='曲桥 · 横梁与撑木';
  trestle.castShadow=true;trestle.userData.riverside=true;
}

// Leave the original pair of pavilions, stone bases and paths clear.
const northPlots=[[-6.8,-20.28,12.9,6.4],[6.76,-20.28,12.45,6.4],
  [20.44,-19.55,12.45,4.6],[24.35,-5.7,6.75,9.52],[24.35,4.39,6.75,8.7]];
function inRiceBed(x,z){
  if(Math.abs(x+818)>25||Math.abs(z+580)>19)return false;
  return northPlots.some(([cx,cz,w,d])=>Math.abs(x+826.26-cx)<w*.5+.26&&Math.abs(z+572.46-cz)<d*.5+.26);
}

// Rice beds on level ground, leaving a continuous lane between plots.
// The same hills carry young shoots, long blades, nodding ears and stubble.
function northernFields(T,root,seed){
  const {V,C,radial,batch,rand}=riverWorkshop(T,seed),wind={value:0};
  const straw=batch(),blades=batch(),ears=batch(),craft=gardenCraft(T),beds=craft.batch();
  const green=C(0x789839),gold=C(0xdbac49),stalk=C(0xb79b53);
  const plots=northPlots;
  for(const [x,z,w,d] of plots){
    beds.box(0x685c38,x,.001,z,w,.037,d);
    for(const s of [-1,1]){
      beds.box(0x837340,x+s*w*.5,.031,z,.35,.133,d+.31);
      beds.box(0x8a7c43,x,.031,z+s*d*.5,w,.133,.34);
    }
    for(let i=-w/2+.44;i<w/2-.19;i+=.447)for(let j=-d/2+.47;j<d/2-.2;j+=.51){
      const origin=V(x+i+.106*rand(),.02,z+j+.084*rand()),size=.69+.39*rand();
      for(let m=0;m<8;m++){
        const a=m*2.4+rand(),r=.14+.16*rand(),h=size*(.44+.63*rand());
        const u=radial(a+1.57,.022,0),base=origin.clone().add(radial(a,.039,0));
        const tint=green.clone().lerp(C(0xb8ce54),.58*rand());
        const idx=straw.point(base.clone().add(u),stalk,.56);
        straw.point(base.clone().sub(u),stalk,.62);
        straw.point(base.clone().add(radial(a,.091,.125*size)),stalk,1.07);
        straw.triangle(idx,idx+1,idx+2);
        let last;
        for(let k=0;k<5;k++){
          const t=k/4,p=base.clone().add(radial(a,r*t*t,h*t*(1.45-.61*t)));
          const id=blades.point(p.clone().addScaledVector(u,1-.97*t),tint,.59+.69*t,t*t);
          blades.point(p.addScaledVector(u,.97*t-1),tint,.73+.51*t,t*t);
          if(k)blades.quad(last,last+1,id+1,id);
          last=id;
        }
      }
      const a=rand()*6.28,u=radial(a+1.57,.022,0);
      const base=ears.point(origin.clone().sub(u),stalk,.6);
      ears.point(origin.clone().add(u),stalk,.6);
      ears.point(origin.clone().add(u).add(V(0,.92*size,0)),gold,1,.87);
      ears.point(origin.clone().sub(u).add(V(0,.92*size,0)),gold,1,.87);
      ears.quad(base,base+1,base+2,base+3);
      for(let k=0;k<11;k++){
        const t=k*.1,p=origin.clone().add(radial(a,.25*t,size*(.88+.38*t-.54*t*t)));
        const id=ears.point(p.clone().add(u),gold,1.21,.87);
        ears.point(p.clone().sub(u),gold,.83,.87);
        ears.point(p.add(radial(a+(k%2?.62:-.62),.07,-.067)),gold,1,.9);
        ears.triangle(id,id+1,id+2);
      }
    }
  }
  beds.finish(root).name='小畦 · 田埂';
  const stems=blades.finish(root,'稻叶',wind),grain=ears.finish(root,'垂穗',wind),cut=straw.finish(root,'稻茬');
  const surface=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshPhongMaterial({color:0x728977,shininess:32}));
  surface.rotation.x=-Math.PI/2;
  const water=[];
  for(const [x,z,w,d] of plots){
    const pool=surface.clone();pool.position.set(x,.037,z);pool.scale.set(w, d,1);root.add(pool);water.push(pool);
  }
  return (dist,s,t)=>{
    wind.value=t;
    stems.visible=s!==3;cut.visible=s===3;grain.visible=s===2;
    stems.scale.y=s===0?.39:1;stems.material.color.setHex([0xeaefab,0xb8ed98,0xffb45b,0xffe9aa][s]);
    for(const pool of water)pool.visible=s<2;
  };
}

// Optional shared links. The regular landing page and saved destination
// remain untouched. Only these fixed, tested points can be addressed.
const northWalks=[
  ['gao','山高水长',-1001.36,27.78,Math.PI/2,-.103,39],
  ['bend','北曲桥',-963.271,-8.891,0,.042,43],
  ['anyou','鸿慈永祜 · 安佑宫',-1142.1,-588.34,0,.015,0],
  ['rice','澹泊宁静',-808.76,-567.43,1.07,.154,43],
  ['brook','映水兰香',-828.72,-466.68,-.38,.052,33],
  ['grove','水木明瑟',-897.32,-383.08,.151,.064,40]
];
function northWalkEntry(){
  const id=new URLSearchParams(location.search).get('walk');
  return northWalks.find(([key])=>key===id);
}
function beginNorthWalk(entry){
  if(entry){
    const [,,x,z,yaw,pitch]=entry;
    df(x,z,yaw);wn=pitch;mi();
  }
  $i();
}
function northWalkName(x,z){
  for(const [key,name,u,v,,,r] of northWalks){
    if(key==='anyou'&&Math.abs(x-u)<46&&z>v-139&&z<v+15)return name;
    if(key!=='gao'&&(x-u)**2+(z-v)**2<r*r)return name;
  }
  return '';
}

// The quantized park collision grid has occasional gaps on the diagonal
// approaches. Project onto the nearest deck segment inside the rails only.
const bentLine=[[-15,0],[-10,0],[-7,-3],[-3,-3],[3,3],[7,3],[10,0],[15,0]];
function bridgeFooting(plan){
  const [ux,uz,vx,vz,sy,x=0,z=0]=plan.span;
  const X=plan.site.X+x,Z=plan.site.Z+z,det=ux*vz-uz*vx;
  return (wx,wz)=>{
    const a=wx-X,b=wz-Z;
    if(Math.abs(a)>20||Math.abs(b)>20)return null;
    const u=(a*vz-b*vx)/det,v=(b*ux-a*uz)/det;
    if(Math.abs(u)>15||Math.abs(v)>4.2)return null;
    let best=Infinity,station=0;
    for(let j=1;j<bentLine.length;j++){
      const [l,p]=bentLine[j-1],[r,q]=bentLine[j],du=r-l,dv=q-p;
      const t=Math.max(0,Math.min(1,((u-l)*du+(v-p)*dv)/(du*du+dv*dv)));
      const d=(u-l-du*t)**2+(v-p-dv*t)**2;
      if(d<best){best=d;station=l+t*du}
    }
    if(best>.88*.88)return null;
    return sy*.3*Math.min(1,(15-Math.abs(station))/5);
  };
}
