// park.bin contains the original gzip bytes. The single-file export stores them in #world.
async function openParkStream(element) {
  const url = element.dataset.src;
  if (!url) {
    const bytes = Uint8Array.from(atob(element.textContent), c => c.charCodeAt(0));
    return new Blob([bytes]).stream();
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error("园林数据加载失败 " + response.status);
  return response.body;
}

// 嘉庆十四年后绮春园宫门区。依现有大宫门 0/27 定中线，尺寸为游戏推定。
const qichunEntry={x:699.36,z:722.08,screen:10.02,halfWidth:11.4,side:14.24,clear:1.35};
// 同治粘修记录（尺）。沿用当前基座总长，厚、通高只取其比例。
const screenLength=qichunEntry.halfWidth*2+.5;
const screenDepth=screenLength*5.5/91.5,screenHeight=screenLength*13.4/91.5;
const gateForecourt={west:664,east:735,north:727,south:751};
function trimForecourt(x,z,y){
  const b=gateForecourt;
  const edge=Math.min(x-b.west,b.east-x,(z-b.north)*3,b.south-z);
  const t=Math.max(0,Math.min(1,edge/9));
  return y-Math.max(0,y-.008)*t*t*(3-2*t);
}
// 园方记二宫门前有月河。沿迎晖殿院中线过水，河弯和石桥尺寸为拟合。
const qichunMoon={x:696.54,z:645.2,span:7.5,width:2.56,west:670,east:734,north:629,south:695};
// 既有两院轴线相差2.82。两头各留直段，在中间缓收，保留7/107原位置。
const moonSouth={start:qichunMoon.z+qichunMoon.span,end:692.16,half:2.53};
const southRows=54,southStep=(moonSouth.end-moonSouth.start)/southRows;
// 94/0 院坪。暂保留挡在中路的 7/107，依两侧净空布置绕行路。
const entryWalk={half:1.6,turn:696.48,cross:710.60,depth:1.8,hall:707.19,steps:715.54};
function moonRoadX(z){
  const t=Math.min(1,Math.max(0,(z-moonSouth.start-4)/(moonSouth.end-moonSouth.start-8)));
  return qichunMoon.x+(qichunEntry.x-qichunMoon.x)*t*t*(3-2*t);
}
function withinMoonBanks(x,z){
  const b=qichunMoon;
  return x>b.west&&x<b.east&&z>b.north&&z<b.south;
}
function qichunCut(x,z,y){
  if(!withinMoonBanks(x,z))return y;
  const b=qichunMoon;
  const smooth=a=>{const t=Math.max(0,Math.min(1,a));return t*t*(3-2*t)};
  const dx=x-b.x,dz=z-b.z;
  // 入西湾处放宽南缘，东端绕回坡脚。只在河床内压低标高，坡面逐渐接回原地形。
  const arc=dz+.012*Math.min(dx,17)**2;
  const join=smooth((-dx-4)/10);
  const d=Math.hypot(arc/(1+join*(arc>0 ? .58 : .21)),Math.max(0,dx-17));
  const blend=smooth((x-b.west)/8)*smooth((z-b.north)/5)*smooth((b.south-z)/6);
  const shoulder=smooth((18-d)/12.4);
  const ramp=smooth((10-Math.abs(dx))/6)*smooth((14-Math.abs(dz))/5);
  const bank=y+(Math.min(y,.018)-y)*Math.max(shoulder,ramp);
  const bed=-1.72+1.75*smooth((d-2.48)/3.36);
  const surface=d<5.84?Math.min(bank,bed):bank;
  const height=y+(surface-y)*blend;
  // The eastern slope must stay below the landing even during the north-bank blend.
  const apron=smooth((6.2-Math.abs(dx))/1.8)*smooth((z-629)/1.4)*smooth((640-z)/1.6);
  const shoulderPath=smooth((12-Math.abs(dx))/2.2)*smooth((z-629)/.84)*smooth((634-z)/1.95);
  const road=smooth((z-moonSouth.start+1.5)/1.5)*smooth((13-Math.abs(x-moonRoadX(z)))/8.6);
  return height-Math.max(0,height-.014)*Math.max(apron,shoulderPath,road);
}
// 正觉寺北山。坡脊按原池岸收脚，山口从北门向水池东折，标高为拟合。
const templeHill={west:455,east:518,north:555,south:584};
function templePassX(z){
  const t=Math.max(0,Math.min(1,(581-z)/20));
  return zhengTemple.x+(484-zhengTemple.x)*t*t*(3-2*t);
}
// 山口的游园土路沿坡间低处东折，北端收在岸前，不能用这条线推定桥位。
function onTemplePass(x,z){
  if(z<565||z>rearPath.start+.32||x<471||x>486)return false;
  if(z>=zhengTemple.north-rearSill.depth-.32)return Math.abs(x-zhengTemple.x)<rearSill.half+.32;
  const t=Math.max(0,Math.min(1,(z-561)/20)),slope=3.072*t*(1-t);
  const width=.97+.41*t*t*(3-2*t)+.11*Math.sin(2*z);
  return Math.abs(x-templePassX(z))<width*Math.hypot(1,slope)*Math.min(1,(z-565)/3);
}
function raiseTempleHill(x,z,y){
  const b=templeHill;
  if(x<=b.west||x>=b.east||z<=b.north||z>=b.south||y<0)return y;
  function knoll(cx,cz,w,d,rise,slant){
    const r=((x-cx)/w)**2+((z-cz+slant*(x-cx))/d)**2;
    return rise*Math.max(0,1-r)**2;
  }
  // 北门外两肩相错，西脊向池角回折，东脊分出朝寺内的缓坡。标高和支脊均推拟。
  const west=knoll(466.1,573.6,10.6,6.8,2.62,.37)+knoll(471.6,568.7,7.8,5.8,2.17,.23)
    +knoll(464.4,570.8,4.8,5.1,.91,-.43)+knoll(469.7,576.4,5.8,4.5,.94,-.31);
  const east=knoll(493.6,569.8,15.6,9.6,3.08,-.19)+knoll(505.2,565.6,11.4,7.6,2.27,.26)
    +knoll(490.8,565.1,6.6,5.4,1.41,-.49)+knoll(499.3,573.7,8.7,6.2,1.35,.39);
  const fade=v=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)};
  const shoulder=fade((Math.abs(x-templePassX(z))-2.1)/6);
  const edge=fade(Math.min((z-b.north)/3,(b.south-z)/3,(x-b.west)/3,(b.east-x)/3));
  // 原地表切到水边时逐渐收坡，不跨过零高线抬起浅滩。
  const ripple=.069*Math.sin(x*.74+z*.58)+.044*Math.sin(z*1.08-x*.37);
  return y+edge*fade(y/.24)*shoulder*(west+east)*(1+ripple);
}
function plantTempleHill(d,land){
  const b=templeHill;
  for(const trees of Object.values(d))for(const tree of trees){
    const x=tree[0],z=-tree[1];
    if(x>b.west&&x<b.east&&z>b.north&&z<b.south&&land(x,z)>.04)
      tree[2]=land(x,z)-.14;
  }
  for(const [x,z,angle,scale] of [[464,574,1,.83],[469,572,3.8,1],[471,566,2.3,.78],
      [466,570,5.1,.7],[491,564,4.5,.85],[503,567,2,.93],[506,566,.6,.73]])
    d.pine.push([x,-z,land(x,z)-.16,angle,scale,scale]);
}
// 盛时图石路以南另有河，东端北折。游戏南垣与图不合，先在墙内留岸。
const templeRiver={west:392,east:558,north:716,south:755,
  line:[[402,745],[412,737],[421,732],[431,729],[442,728.5],
    [529,727.2],[539,727],[543,726.2],[546,724.5],[548,721],[548.5,717]]};
function riverDistance(x,z){
  const line=templeRiver.line;
  let d2=Infinity;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    d2=Math.min(d2,(x-a-t*dx)**2+(z-b-t*dz)**2);
  }
  return Math.sqrt(d2);
}
function cutTempleRiver(x,z,y){
  const r=templeRiver;
  if(x<=r.west||x>=r.east||z<=r.north||z>=r.south||y< -3)return y;
  const d=riverDistance(x,z);
  if(d>=8.6)return y;
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  // 河肩逐渐贴回坡脚，东口仅下切，保留已有水湾。
  const bed=-1.8+1.85*smooth((d-3.36)/3.16);
  const blend=smooth((8.6-d)/2.46)*smooth((z-r.north)/4);
  return y+Math.min(0,bed-y)*blend;
}
function clearTempleRiver(trees,ground){
  const r=templeRiver;
  for(const kind of Object.keys(trees))trees[kind]=trees[kind].filter(tree=>{
    const x=tree[0],z=-tree[1];
    if(x<r.west||x>r.east||z<r.north||z>r.south||riverDistance(x,z)>8.6)return true;
    tree[2]=ground(x,z);
    return tree[2]>=-.1;
  });
}
// 东跨院与水岸之间的长山，保留东岸旧路，北头让出水口。
const eastRidge={west:529,east:546,north:597,south:691};
function raiseEastRidge(x,z,y){
  const b=eastRidge;
  if(x<=b.west||x>=b.east||z<=b.north||z>=b.south||y<0)return y;
  const axis=536.9+1.35*Math.sin((z-615)*.157)+.64*Math.sin((z-632)*.36);
  const width=6.41+.52*Math.sin((z-621)*.28);
  const shoulder=Math.max(0,1-((x-axis)/width)**2);
  const t=Math.min(1,(z-b.north)/9,(b.south-z)/11);
  const crest=3.2+.51*Math.cos((z-607)*.23)+.33*Math.sin(z*.53)+.2*Math.cos(x*.87+z*.7);
  // 临水坡几处露脊，顶面斜向岸边，以窄沟分开岩片。
  const outcrop=Math.max(0,1-Math.abs(x-axis-2.36)/3.65);
  const spur=Math.max(0,1-Math.abs(z-614)/11,1-Math.abs(z-640)/13,1-Math.abs(z-673)/16);
  // 临水一侧以两组斜向节理削出折面，薄层向东倾落。只在原有露岩范围起伏。
  const joint=Math.abs(Math.sin(.94*z+.51*x+.63*Math.sin(z*.65)));
  const split=Math.abs(Math.sin(.73*x-.39*z+.37*Math.sin(z*.83)));
  const rib=Math.min(1,joint*1.85,split*2.8);
  const layer=(x+.32*z+.15*Math.sin(z*.87))*.81;
  const bench=layer-Math.floor(layer);
  const lip=Math.min(bench,(1-bench)*3.8);
  return y+t*t*(3-2*t)*(shoulder**2*crest+outcrop*spur*(.42+.92*rib+.74*lip));
}
function plantEastRidge(trees,land){
  const b=eastRidge;
  for(const group of Object.values(trees))for(const tree of group){
    const x=tree[0],z=-tree[1];
    if(x>b.west&&x<b.east&&z>b.north&&z<b.south)tree[2]=land(x,z)-.18;
  }
  for(const [x,z,s] of [[535,616,.77],[538,624,.93],[536,640,.7],[539,654,.85],[537,671,.96],[535,680,.65]])
    trees.pine.push([x,-z,land(x,z)-.24,z%6,s,s]);
}
// 西山北肩贴近西墙，在两道斜路内侧向中段过渡，不占旧水口。
const westRidge={west:393,east:431,north:615,south:665};
function westShoulder(x,z){
  if(z<=615||z>=640)return 0;
  const t=(z-615)/25;
  const axis=429-11*t+.8*Math.sin(7*t);
  const across=Math.max(0,1-((x-axis)/(3.4+4.7*t))**2);
  const toe=Math.max(0,Math.min(1,(x+z-1047)/4,(431-x)/3));
  return 2.74*Math.sin(Math.PI*t)**2*across**2*toe*toe*(3-2*toe);
}
// 西山南端向西回收。横路北侧留出坡脚，东侧与墙外小径保持间隔。
function westReturn(x,z){
  const lobe=(cx,cz,w,d,tilt)=>{
    const u=x-cx,v=z-cz+tilt*u;
    return Math.max(0,1-(u/w)**2-(v/d)**2)**2;
  };
  const inner=lobe(418.5,654.7,8.5,9.3,.15);
  const outer=lobe(406.8,658,12.6,6.6,.05);
  return (2.69*inner+2.08*outer)*(1+.09*Math.sin(.82*x+.39*z));
}
function raiseWestRidge(x,z,y){
  const b=westRidge;
  if(x<=b.west||x>=b.east||z<=b.north||z>=b.south||y<0)return y;
  y+=westShoulder(x,z)+westReturn(x,z);
  if(z<=626||z>=660||x>=427)return y;
  const t=(z-626)/34;
  const axis=419.3-17*t*t+1.1*Math.sin(t*7);
  const span=6.1+3.2*Math.sin(Math.PI*t);
  const shoulder=Math.max(0,1-((x-axis)/span)**2);
  const edge=Math.min(1,(427-x)/3,(x-b.west)/3);
  const crest=2.45+.45*Math.sin(.48*z)+.24*Math.cos(.67*x+.32*z);
  return y+Math.sin(Math.PI*t)**2*shoulder**2*edge*edge*(3-2*edge)*crest;
}
function qichunMoonGround(grid){
  for(const [b,cut] of [[qichunMoon,qichunCut],[gateForecourt,trimForecourt],
      [templeHill,raiseTempleHill],[templeRiver,cutTempleRiver],[eastRidge,raiseEastRidge],
      [westRidge,raiseWestRidge]]){
    for(let z=b.north;z<=b.south;z++)for(let x=b.west;x<=b.east;x++){
      const i=(z+1100)*2800+x+1400;
      grid[i]=Math.round(100*cut(x,z,grid[i]/100));
    }
  }
}
// Refine shared edges where the old hillside has too few vertices for the banks.
function qichunMoonShape(T,mesh){
  refineQichunSlope(T,mesh,qichunMoon,qichunCut);
  refineQichunSlope(T,mesh,gateForecourt,trimForecourt);
  refineQichunSlope(T,mesh,templeHill,raiseTempleHill);
  refineQichunSlope(T,mesh,templeRiver,cutTempleRiver);
  refineQichunSlope(T,mesh,eastRidge,raiseEastRidge);
  refineQichunSlope(T,mesh,westRidge,raiseWestRidge);
}
function refineQichunSlope(T,mesh,bounds,cut){
  const sphere=mesh.boundingSphere;
  if(sphere.center.x+sphere.radius<bounds.west||sphere.center.x-sphere.radius>bounds.east||
     sphere.center.z+sphere.radius<bounds.north||sphere.center.z-sphere.radius>bounds.south)return;
  const xyz=Array.from(mesh.attributes.position.array),uv=Array.from(mesh.attributes.uv.array);
  const faces=[],cache=new Map(),indices=mesh.index.array;
  function length(a,b){
    const ax=xyz[3*a],az=xyz[3*a+2],bx=xyz[3*b],bz=xyz[3*b+2];
    if(Math.min(ax,bx)>bounds.east||Math.max(ax,bx)<bounds.west||
       Math.min(az,bz)>bounds.south||Math.max(az,bz)<bounds.north)return 0;
    return (ax-bx)**2+(az-bz)**2;
  }
  function facet(a,b,c,depth=0){
    const ab=length(a,b),bc=length(b,c),ca=length(c,a);
    if(depth>=18||Math.max(ab,bc,ca)<(bounds===eastRidge||bounds===templeHill?.42:1.44)){faces.push(a,b,c);return}
    if(bc>ab&&bc>=ca)[a,b,c]=[b,c,a];
    else if(ca>ab&&ca>bc)[a,b,c]=[c,a,b];
    const key=Math.min(a,b)+':'+Math.max(a,b);
    let m=cache.get(key);
    if(m===undefined){
      m=xyz.length/3;cache.set(key,m);
      for(let k=0;k<3;k++)xyz.push((xyz[a*3+k]+xyz[b*3+k])/2);
      for(let k=0;k<2;k++)uv.push((uv[a*2+k]+uv[b*2+k])/2);
    }
    facet(a,m,c,depth+1);facet(m,b,c,depth+1);
  }
  for(let i=0;i<indices.length;i+=3)facet(indices[i],indices[i+1],indices[i+2]);
  let changed=false;
  for(let i=0;i<xyz.length;i+=3){
    const y=cut(xyz[i],xyz[i+2],xyz[i+1]);
    if(y!==xyz[i+1]){xyz[i+1]=y;changed=true}
  }
  if(!changed&&!cache.size)return;
  mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.setIndex(faces);mesh.deleteAttribute('normal');mesh.computeVertexNormals();mesh.computeBoundingSphere();
}
function qichunMoonTrees(d,land){
  for(const kind of Object.keys(d))d[kind]=d[kind].filter(tree=>{
    const x=tree[0],z=-tree[1];
    if(!withinMoonBanks(x,z))return true;
    if(z>moonSouth.start&&Math.abs(x-moonRoadX(z))<4.3){
      tree[0]=moonRoadX(z)+(x<moonRoadX(z)?-7.1:7.1);
    }else if(z<=moonSouth.start&&Math.abs(x-qichunMoon.x)<4.3)return false;
    const y=land(tree[0],z);
    if(y<-.53)return false;
    tree[2]=y;return true;
  });
}
// 桥面三列转为甬路四列，边石沿两院之间的缓弯同缝收分。
function moonSouthHalf(z){
  const t=Math.min(1,Math.max(0,(z-moonSouth.start)/(2*southStep)));
  return moonSouth.half+(qichunMoon.width+.1235-moonSouth.half)*(1-t);
}
function buildMoonSouth(T,scene){
  const root=new T.Group(),road=moonSouth;
  root.name='绮春园 · 月河南岸中路';scene.add(root);
  const {stone,finish}=moonStones(T,root);
  const rows=southRows,step=southStep;
  const shades=[0xbab2a1,0xbdb5a6,0xb5ad9f,0xb9b09e,0xb3ad9f];
  for(let j=0;j<rows;j++){
    const u=road.start+j*step,v=u+step;
    const x=moonRoadX(u),X=moonRoadX(v),a=moonSouthHalf(u),b=moonSouthHalf(v);
    const p=a-(j===0 ? .247:.21),q=b-.21;
    stone(0x8c857a,-.063,.043,u,v,x-a,x+a,X-b,X+b);
    const joints=j===0?[-1,-1/3,1/3,1]:j%2?[-1,-.75,-.25,.25,.75,1]:[-1,-.5,0,.5,1];
    for(let i=1;i<joints.length;i++){
      const l=joints[i-1],r=joints[i];
      stone(shades[(j*2+i*3+j*i)%5],.042,.065,u+.005,v-.005,
        x+p*l+.006,x+p*r-.006,X+q*l+.006,X+q*r-.006);
    }
    const top=j===0 ? .159:.073;
    stone(0xa1998b,-.047,top,u+.003,v-.003,x-a,x-p,X-b,X-q);
    stone(0xa1998b,-.047,top,u+.003,v-.003,x+p,x+a,X+q,X+b);
  }
  finish();
}
// 96/0 中路原宽3.50，北接7/114南阶，南接0/29北阶。
// 7/114 原南阶四级，按实例取踏步与两侧垂带。只补这一座的面石。
const yingStair={toe:599.487,run:.2998,half:1.951,outer:2.27,first:.186,rise:.13955};
// 0/29 门殿两面为五级窄踏步，以南北檐中线镜排。
const yingGateStair={z:625.30,toe:3.84,half:3.1215,run:.1809,rise:.07958,first:.125};
const yingWalk={start:yingStair.toe,end:yingGateStair.z-yingGateStair.toe,rows:32};
// 0/29 明间朝北开扇，扇下内沿距轴约 .815，柱础内沿约 .874。
function yingGateFloor(box){
  const z=yingGateStair.z;
  for(const f of [-1,1]){
    const cuts=f<0?[.16,.57,.99,1.58,2.16,2.51,2.928]:[.16,.66,1.16,1.66,2.16,2.51,2.928];
    for(let i=1;i<cuts.length;i++){
      const n=cuts[i-1],s=cuts[i],mid=z+f*(n+s)/2;
      const w=f<0&&n<.99 ? .802 : .86;
      const edges=i%2 ? [-w,-.59,0,.59,w] : [-w,-.59,-.295,.295,.59,w];
      for(let j=1;j<edges.length;j++){
        const a=edges[j-1],b=edges[j];
        const color=j===1||j===edges.length-1 ? 0xb5aa98 : (i+j)%2 ? 0xc7bcac : 0xcfc5b4;
        box(color,(a+b)/2,.44,mid,b-a-.009,.02,s-n-.01);
      }
    }
  }
  box(0xbcb2a1,0,.44,z,1.604,.02,.312);
}
// 0/29 檐柱外沿距中线 2.507，南北台沿至 2.928。明间已有通道石。
function yingLanding(box){
  const t=yingGateStair;
  function row(f,side,n,s,edges,tint){
    for(let i=1;i<edges.length;i++){
      const a=edges[i-1],b=edges[i];
      box(tint[(i-1)%tint.length],side*(a+b)/2,.44,t.z+f*(n+s)/2,b-a-.009,.02,s-n-.008);
    }
  }
  for(const f of [-1,1])for(const side of [-1,1]){
    // 檐柱心距轴 1.085、3.075、4.884，方础宽 .342。石缝避开四角。
    const face=[0xc9beaa,0xc1b6a4];
    row(f,side,2.16,2.51,[.86,.914],face);
    row(f,side,2.16,2.51,[1.257,1.83,2.33,2.903],face);
    row(f,side,2.16,2.51,[3.247,3.73,4.23,4.712],face);
    row(f,side,2.16,2.51,[5.055,5.45],[0xc1b6a4]);
    // 山墙灰脚至台沿只余 .592。里排避让檐柱，外排通到南北角石。
    for(let j=0;j<4;j++)row(f,side,j*.54,(j+1)*.54,[4.982,5.45],[face[j%2]]);
    const edge=[.4,1.2,2,2.804];
    for(let j=1;j<edge.length;j++)row(f,side,edge[j-1],edge[j],[5.45,5.574],[0xd1c7b7]);
    if(f>0)row(f,side,-.4,.4,[5.45,5.574],[0xcfc3af]);
    const line=f<0 ? 1.58 : 1.66;
    // 次间门板厚 .096，两旁方础南出 .19、北出 .231。北面首两排让明间开扇。
    const stop=f<0 ? .232 : .19, start=f<0 ? 1.04 : .86;
    const mid=f<0 ? .57 : .66, last=f<0 ? .99 : 1.16;
    const ends=[1.296,2.08,2.864,3.286,4.00,4.73];
    row(f,side,.052,stop,ends.slice(0,3),[0xb5aa98]);
    row(f,side,stop,mid,[start,...ends],face);
    row(f,side,mid,last,[start,1.47,2.08,2.69,3.301,4.00,4.73],face);
    row(f,side,last,line,[.86,1.19,1.78,2.38,2.97,3.56,4.15,4.73],face);
    row(f,side,line,2.16,[.86,1.47,2.08,2.69,3.301,4.00,4.73],face);
    row(f,side,2.51,2.804,[.86,1.285,2.09,3.06,3.96,4.884,5.45],[0xcac1b0,0xc4baa8]);
    // 阶口对正最上一排踢面，垂带外侧另排，转角用整石。
    row(f,side,2.804,2.928,[.86,1.23,2.46,t.half,3.287,4.09,4.884,5.574],[0xd1c7b7,0xcfc3af]);
  }
}
function yingGateTreads(box,road){
  const t=yingGateStair;
  // 两道垂带脚在外沿以内，阶帮退到斜头底口，顶端分接台身和压石。
  for(const f of [-1,1]){
    yingCheeks(road,t.half+.009,3.268,t.z+f*2.876,t.z+f*3.811,.368,.0262);
    for(const side of [-1,1]){
      const x=side*3.198;
      box(0x9b968c,x,.062,t.z+f*2.895,.161,.128,.063);
      box(0xb3a999,x,.228,t.z+f*2.90,.148,.204,.052);
    }
  }
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const z=t.z+side*(t.toe-i*t.run),h=t.first+i*t.rise;
    const edges=i%2 ? [-t.half,-1.92,-.66,.66,1.92,t.half] : [-t.half,-2.46,-1.23,0,1.23,2.46,t.half];
    for(let k=1;k<edges.length;k++){
      const l=edges[k-1],r=edges[k],x=(l+r)/2,w=r-l-.009;
      box(k%2?0xcac0af:0xd1c7b6,x,h-.015,z-side*t.run/2,w,.03,t.run);
      box(0xb1a796,x,h-.055,z-side*.008,w,.05,.014);
    }
  }
}
function yingGateStepHeight(dx,z){
  const t=yingGateStair,d=Math.abs(z-t.z);
  // 原 .2 格高图把东山墙扩到 X701.70。仅在实测墙脚、角柱础以外取台面高。
  if(d<=2.928&&dx<=5.574&&dx>(d>=2.165&&d<=2.507 ? 5.055 : 4.982))return .45;
  if(d<t.toe-5*t.run||d>3.8532||dx>3.287)return null;
  if(dx>=t.half)return .1428+.3282*Math.min(1,(3.8532-d)/.9044);
  if(d>t.toe)return null;
  return t.first+t.rise*Math.min(4,Math.floor((t.toe-d)/t.run));
}
// 自台身向外排阶帮，顶面随原垂带底线下降，末块退在斜头内。
function yingCheeks(road,inner,outer,wall,toe,high,low){
  const height=z=>low+(high-low)*(toe-z)/(toe-wall)+.006;
  for(const f of [-1,1]){
    const l=f>0?inner:-outer,r=f>0?outer:-inner;
    const count=Math.ceil(Math.abs(toe-wall)/.46);
    for(let i=0;i<count;i++){
      const a=wall+(toe-wall)*i/count,b=wall+(toe-wall)*(i+1)/count;
      const n=Math.min(a,b)+.003,s=Math.max(a,b)-.003;
      road.stone(i%2?0xada392:0xb6ad9e,-.021,height(n),n,s,l,r,l,r,height(s));
    }
  }
}
function yingHallSteps(T,root,road){
  const {box,finish}=courtBuilder(T,root),t=yingStair;
  yingGateFloor(box);
  yingLanding(box);
  yingGateTreads(box,road);
  yingCheeks(road,1.969,t.outer-.026,598.182,599.43,.486,.0205);
  for(let i=0;i<4;i++){
    const z=t.toe-t.run*i,h=t.first+t.rise*i;
    const m=i%2 ? 1.13 : .68;
    const edges=[-t.half,-m,m,t.half];
    for(let k=1;k<edges.length;k++){
      const a=edges[k-1],b=edges[k],x=(a+b)/2,w=b-a-.01;
      box(k===2?0xd1c6b4:0xc3b9a7,x,h-.021,z-t.run/2,w,.042,t.run);
      box(0xafa694,x,h-.09,z-.012,w,.096,.022);
    }
  }
  finish();
}
function yingStairHeight(dx,z){
  const t=yingStair;
  if(dx>t.outer||z<t.toe-4*t.run||z>599.509)return null;
  if(dx>=t.half)return .2034+.4473*Math.min(1,(599.509-z)/1.199);
  if(z>t.toe)return null;
  return t.first+t.rise*Math.min(3,Math.floor((t.toe-z)/t.run));
}
function yingFlare(d){
  const t=Math.max(0,Math.min(1,1-d/3.45));
  return t*t*(3-2*t);
}
function yingWalkHalf(z){
  return 1.75+.52*yingFlare(z-yingWalk.start)+1.54*yingFlare(yingWalk.end-z);
}
// 两端分别避开压住原踏面的垂带。中段边石宽 .18。
function yingWalkPaving(z){
  return yingWalkHalf(z)-.18-(2.09-yingStair.half)*yingFlare(z-yingWalk.start)
    +(yingGateStair.half-3.11)*yingFlare(yingWalk.end-z);
}
function buildYingWalk(T,scene){
  const root=new T.Group(),walk=yingWalk;
  root.name='绮春园 · 二宫门内至迎晖殿';
  root.position.x=qichunMoon.x;scene.add(root);
  const road=moonStones(T,root),{stone,finish}=road;
  yingHallSteps(T,root,road);
  const step=(walk.end-walk.start)/walk.rows;
  const palette=[0xbab3a4,0xb4ac9b,0xc1b9a9,0xb9b0a1,0xb6ae9e];
  for(let j=0;j<walk.rows;j++){
    const n=walk.start+j*step,s=n+step;
    const a=yingWalkHalf(n),b=yingWalkHalf(s);
    const l=yingWalkPaving(n),r=yingWalkPaving(s);
    stone(0x8f877a,-.018,.049,n,s,-a,a,-b,b);
    // 各排石面与两侧缘石共用横缝，弯处两头按斜线内收，不把整根方石转出路外。
    const t=.006/step,u=l+(r-l)*t,v=r-(r-l)*t;
    for(let i=-5;i<5;i+=2){
      stone(palette[(3*j+(i+5)/2)%5],.049,.068,n+.006,s-.006,
        u*i/5+.006,u*(i+2)/5-.006,v*i/5+.006,v*(i+2)/5-.006);
    }
    const A=a+(b-a)*t,B=b-(b-a)*t;
    stone(0x9c9588,.049,.08,n+.006,s-.006,-A,-u,-B,-v);
    stone(0x9c9588,.049,.08,n+.006,s-.006,u,A,v,B);
  }
  finish();
}
function moonBridgeLevel(z){
  return .065+.54*Math.max(0,1-(z/qichunMoon.span)**2);
}
// 0/29 南踏跺外沿约 Z=629.15，宽 6.58。束窄到桥面，桥头不另起台阶。
const moonApron={start:629.14,end:qichunMoon.z-qichunMoon.span};
function apronHalf(z){
  const t=Math.min(1,Math.max(0,(z-moonApron.start)/3.15));
  return 3.29-(3.29-qichunMoon.width)*t*t*(3-2*t);
}
// 同排两端各取一次截面，路缘、灰底和侧路共用边界。坐标相对本组原点。
function moonStones(T,root){
  const pos=[],colors=[];
  function stone(color,y0,y1,z0,z1,l0,r0,l1,r1,southTop=y1){
    const c=new T.Color(color);
    function face(a,b,d,e){
      pos.push(...a,...b,...d,...a,...d,...e);
      for(let i=0;i<6;i++)colors.push(c.r,c.g,c.b);
    }
    const a=[l0,y1,z0],b=[r0,y1,z0],d=[l1,southTop,z1],e=[r1,southTop,z1];
    const A=[l0,y0,z0],B=[r0,y0,z0],D=[l1,y0,z1],E=[r1,y0,z1];
    face(a,d,e,b);face(a,b,B,A);face(d,D,E,e);
    face(a,A,D,d);face(b,e,E,B);
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}));
    mesh.receiveShadow=true;root.add(mesh);
  }
  return {stone,finish};
}
function buildMoonApron(T,scene){
  const root=new T.Group(),b=qichunMoon;
  root.name='绮春园 · 月河北桥头';root.position.set(b.x,0,moonApron.start);scene.add(root);
  const {stone,finish}=moonStones(T,root);
  const end=moonApron.end-moonApron.start;
  const tones=[0xbdb4a6,0xc6bcac,0xc3b9aa,0xb8afa3];
  // 前五道缝与角门外横路对齐，最后一道横缝单独让给接桥石。
  const joint=yingCorner.z+3.97-moonApron.start;
  const lines=Array.from({length:6},(_,j)=>joint*j/5);
  for(let j=1;j<=8;j++)lines.push(joint+(end-.526-joint)*j/8);
  lines.push(end);
  for(let j=0;j<lines.length-1;j++){
    const u=lines[j],v=lines[j+1],a=apronHalf(moonApron.start+u),b=apronHalf(moonApron.start+v);
    const last=v===end,rim=last ? .222:.229;
    stone(0x80796f,-.035,.047,u,v,-a,a,-b,b);
    for(let i=0;i<4;i++){
      const p=(a-rim)/2,q=(b-rim)/2;
      stone(tones[(i*3+j+i*j)%4],.046,.065,u+.006,v-.006,
        (i-2)*p+.007,(i-1)*p-.007,(i-2)*q+.007,(i-1)*q-.007);
    }
    const top=last ? .159:.078,color=last?0xafa597:0x9e968b,extra=last ? .106:0;
    stone(color,-.032,top,u+.002,v-.002,a-rim,a+extra,b-rim,b+extra);
    stone(color,-.032,top,u+.002,v-.002,-a-extra,-a+rim,-b-extra,-b+rim);
  }
  finish();
}
// 第十函第16项只著录一孔石券桥。圆弧、分块和起券水位据当前桥台净空拟合。
function addMoonVault(T,root){
  const half=3.735,spring=-.76,rise=.944,thickness=.245;
  const radius=(half*half+rise*rise)/(2*rise),center=spring+rise-radius;
  const angle=Math.asin(half/radius),positions=[],colors=[];
  function point(x,t,depth=0){
    return [x,center+(radius+depth)*Math.cos(t),(radius+depth)*Math.sin(t)];
  }
  function panel(a,b,c,d,tint){
    const rgb=new T.Color(tint);
    positions.push(...a,...b,...c,...a,...c,...d);
    for(let k=0;k<6;k++)colors.push(rgb.r,rgb.g,rgb.b);
  }
  const count=21;
  for(let i=0;i<count;i++){
    const t=angle*(2*i/count-1),u=angle*(2*(i+1)/count-1);
    // 连续暗底透出灰缝，迎水两面券石略凸出券肩。
    panel(point(-2.64,t,.013),point(2.64,t,.013),point(2.64,u,.013),point(-2.64,u,.013),0x655f56);
    const a=t+.00086,b=u-.00086;
    panel(point(-2.69,a),point(2.69,a),point(2.69,b),point(-2.69,b),i%2?0x948e82:0x9e9586);
    for(const side of [-1,1]){
      const x=2.69*side,p=point(x,a),q=point(x,b);
      const r=point(x,b,thickness),s=point(x,a,thickness);
      panel(p,q,r,s,[0xbdb3a3,0xb3aa9b,0xc7bead,0xbab1a2][i%4]);
      panel(s,r,point(2.55*side,b,thickness),point(2.55*side,a,thickness),0x8e8577);
      const l=point(2.615*side,t,.012),h=point(2.615*side,u,.012);
      const top=v=>[v[0],moonBridgeLevel(v[2])-.108,v[2]];
      panel(l,h,top(h),top(l),0x91897e);
    }
  }
  // 券肩石逐层交错，内缘随券背收分。上沿贴桥面侧石，不侵入水口。
  const outer=radius+thickness,foot=outer*Math.sin(angle);
  for(const side of [-1,1])for(const end of [-1,1]){
    const level=z=>moonBridgeLevel(z)-.102;
    const low=z=>z<foot?center+Math.sqrt(outer*outer-z*z):spring;
    const xyz=(x,y,z)=>[side*x,y,end*z];
    for(let i=0;i<32;i++){
      const l=i*.234,r=l+.234;
      panel(xyz(2.625,low(l)-.05,l),xyz(2.625,level(l),l),
        xyz(2.625,level(r),r),xyz(2.625,low(r)-.05,r),0x726d64);
    }
    for(let row=0;row<6;row++){
      const y=.468-row*.235;
      for(let col=0;col<9;col++){
        const start=(col-(row%2)*.5)*.956;
        const left=Math.max(0,start+.008),right=Math.min(7.47,start+.948);
        if(left>=right)continue;
        // 近平分点切片使灰缝在弧线上连续。
        const color=[0xada598,0xa69e90,0xb3aa9d,0xaba396][(row*3+col)%4];
        for(let n=0;n<8;n++){
          const a=left+(right-left)*n/8,b=a+(right-left)/8;
          const high=z=>Math.min(y,level(z));
          const bottom=z=>Math.min(high(z),Math.max(low(z)-.012,y-.219));
          if(bottom(a)>=high(a)&&bottom(b)>=high(b))continue;
          panel(xyz(2.637,bottom(a),a),xyz(2.637,high(a),a),
            xyz(2.637,high(b),b),xyz(2.637,bottom(b),b),color);
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const vault=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9}));
  vault.name='月河 · 单孔石券与券腹';
  vault.castShadow=vault.receiveShadow=true;root.add(vault);
}
function buildMoonBridge(T,scene){
  const root=new T.Group(),b=qichunMoon;
  root.name='绮春园 · 月河石桥';root.position.set(b.x,0,b.z);scene.add(root);
  const {box,finish}=courtBuilder(T,root);
  const n=24,step=b.span*2/n;
  for(let j=0;j<n;j++){
    const z=-b.span+(j+.5)*step,y=moonBridgeLevel(z);
    const tilt=-Math.atan2(moonBridgeLevel(z+step/2)-moonBridgeLevel(z-step/2),step);
    box(0x978f83,0,y-.226,z,b.width*2,.334,step+.022,tilt);
    for(const x of [-1,0,1])box([0xc8c2b5,0xc2baac,0xc9bfb2][(j+x+1)%3],x*1.69,y-.064,z,1.68,.128,step-.008,tilt);
    for(const s of [-1,1])box(0xada696,s*b.width,y+.041,z,.247,.332,step+.011,tilt);
  }
  for(const s of [-1,1]){
    box(0x908b83,0,-.865,s*5.62,5.22,1.81,3.46);
    // 台脚向岸坡斜收，顶面保持低于桥面。
    for(const side of [-1,1]){
      for(let j=0;j<6;j++){
        const len=1.91+.108*j;
        box(j%2?0x989085:0xa69e92,side*(2.94+.014*j),-.142-j*.243,
          s*(4.47+len*.47),.46+.026*j,.235,len,0,side*s*.397);
      }
      box(0xbab2a4,side*2.94,.004,s*5.37,.503,.078,1.96,0,side*s*.397);
    }
    for(let j=0;j<4;j++)box(j%2?0x9e978b:0xb3ab9c,0,-.762-.25*j,s*3.89,5.4,.245,.31);
  }
  addMoonVault(T,root);
  finish();
}
// 96/0 的两段南墙各退到第二根壁柱，保留门侧原柱和原院坪。
const yingCorner={offset:7.77,z:627.58,clear:1.11};
const yingPierEdge=outer=>outer ? 1.502 : 1.467;
function yingDoorFoot(box,f,outer){
  // 北面给内开门扇留槽，南面门枕接通道石。两层柱座均落在垫石上。
  function block(tint,l,r,b,t,n,s){
    box(tint,f*(l+r)/2,(b+t)/2,(n+s)/2,r-l,t-b,s-n);
  }
  // 96/0 两侧壁柱不等距。墙脚包至柱外皮，门枕三层止在石脚内边。
  const edge=yingPierEdge(outer);
  block(0x948a7c,1.11,edge,-.04,.134,-.635,.635);
  block(0xafa193,1.174,edge,.134,.414,-.59,-.222);
  block(0xafa193,1.11,edge,.134,.414,-.222,.59);
  block(0xc3b7a4,1.174,edge,.414,.489,-.613,-.222);
  block(0xc3b7a4,1.11,edge,.414,.489,-.222,.613);
  const far=outer ? 1.95 : 1.911;
  block(0x787974,edge,far+.04,-.036,.101,-.459,.459);
  block(0x696c6d,edge,far+.018,.101,.423,-.424,.424);
  block(0xaba797,edge,far+.032,.423,.512,-.447,.447);
  // 柱身仍在压石以内，壁柱顶加一层收分承帽。外侧墙脊收头落在帽上。
  block(0x943b2e,1.17,edge,.489,2.52,-.4025,-.222);
  block(0x943b2e,1.13,edge,.489,2.52,-.222,.4025);
  block(0x898881,edge,far+.045,2.116,2.155,-.45,.45);
  if(outer){
    block(0x777875,edge,1.66,2.299,2.38,-.354,.354);
    block(0x525959,edge,1.66,2.38,2.508,-.171,.171);
  }
  block(0x673227,1.11,1.13,.489,2.52,-.222,.341);
  block(0x75412e,1.11,1.176,.489,2.52,.341,.424);
}
// 二宫门角门的瓦面与飘落遮挡共用坡顶、出檐和垄距。
const yingRoof=(()=>{
  const pitch=.203,angle=.471,mid=.467,c=Math.cos(angle),s=Math.sin(angle);
  const eave=mid+.5325*c+.068*s;
  const top=z=>3.123+(mid-z)*Math.tan(angle)+.068/c;
  return {pitch,angle,mid,c,s,eave,top,edgeEnd:mid+.5385*c+.1025*s};
})();
function underYingCorner(u,d,y){
  const {pitch,eave,top,c,edgeEnd}=yingRoof;
  if(d<=.104&&u<=2.034)return y<=3.527;
  if(u>1.9615||d>eave+.061)return false;
  if(u>=1.8585&&d<=edgeEnd&&y<=top(d)+.0345/c)return true;
  if(d<=eave&&u<=1.9505&&y<=top(d))return true;
  const dx=u-Math.min(9,Math.round(u/pitch))*pitch,lip=top(eave)+.009;
  if(underOuterRoll(dx,d,y,.045,.082,top(.082)+.009,eave,lip))return true;
  if(d<eave-.073)return false;
  if(underOuterRoll(dx,d,y,.061,eave-.043,lip+.012,eave+.036,lip-.022))return true;
  // 瓦当端面与两垄之间的滴水分别判断，封山条外不延续半垄。
  if(d>=eave+.033&&d<=eave+.044&&dx*dx+Math.max(0,y-lip+.022)**2<=.04**2)return true;
  return u<=8.5*pitch+.0695&&Math.abs(dx)>=pitch/2-.0695&&d>=eave-.036&&d<=eave+.028&&y<=lip-.0475;
}
function yingCornerTiles(box,bar,f){
  const {pitch,angle,mid,c,s,eave,top}=yingRoof;
  box(0x42454a,0,3.123,f*mid,3.901,.136,1.065,f*angle);
  for(const k of [-1,1]){
    const x=k*1.91;
    box(0x51595b,x,3.123+.051*c,f*(mid+.051*s),.103,.103,1.077,f*angle);
    box(0x723729,x,3.123-.099*c,f*(mid-.099*s),.086,.066,1.06,f*angle);
  }
  box(0x673227,0,top(eave)-.156,f*(eave-.1),3.746,.084,.087);
  for(let j=-9;j<=9;j++){
    const x=j*pitch,y=top(eave)+.009;
    bar(0x616568,.045,[x,top(.082)+.009,f*.082],[x,y,f*eave]);
    bar(0x555c60,.061,[x,y+.012,f*(eave-.043)],[x,y-.022,f*(eave+.036)]);
    bar(0x343d42,.04,[x,y-.022,f*(eave+.033)],[x,y-.022,f*(eave+.044)]);
    if(j<9)box(0x555b5f,x+pitch/2,y-.085,f*(eave-.004),.139,.075,.064);
  }
}
// 角门通道按门枕南北边界分排，外踏石不伸入门内。
function yingCornerPaving(box){
  const field=[0xc5b9a4,0xbcb09f,0xc0b5a2,0xc8bca9],a=yingCorner.clear;
  function row(n,s,j,edges){
    const half=edges.at(-1),z=(n+s)/2;
    box(0x8e8476,0,.038,z,2*half,.152,s-n);
    for(let i=1;i<edges.length;i++){
      const l=edges[i-1],r=edges[i];
      box(field[(i+2*j)%4],(l+r)/2,.123,z,r-l-.012,.022,s-n-.012);
    }
  }
  const full=[-a,-.37,.37,a],stagger=[-a,-.74,0,.74,a];
  row(-1.185,-.635,0,[-1.38,-.83,0,.83,1.38]);
  row(-.635,-.222,1,full);
  row(-.222,.222,2,stagger);
  row(.222,.635,3,full);
  row(.635,1.185,4,[-1.38,-.83,0,.83,1.38]);
  box(0x928a7b,0,.045,1.3475,2.9,.146,.325);
  for(const x of [-1.21,0,1.21]){
    box(x?0xaea494:0xbfb39f,x,.131,1.3475,x ? .468 : 1.928,.03,.319);
  }
}
// 96/0 院坪南沿高 .014。首排石顺坡接平，末排边石接门内两肩。
const yingLaneStart=621.12,yingLaneStep=(yingCorner.z-1.185-yingLaneStart)/9;
function yingLaneHeight(z){
  return .014+.052*Math.min(1,Math.max(0,(z-yingLaneStart)/yingLaneStep));
}
function yingLaneHalf(z){
  return 1.34+.04*Math.max(0,1-(yingCorner.z-1.185-z)/yingLaneStep);
}
function paveYingLane(road,x,field){
  for(let j=0;j<9;j++){
    const n=yingLaneStart+j*yingLaneStep,s=n+yingLaneStep;
    const a=yingLaneHalf(n),b=yingLaneHalf(s);
    const y=yingLaneHeight(n),h=yingLaneHeight(s);
    road.stone(0x776e66,-.035,y-.016,n,s,x-a,x+a,x-b,x+b,h-.016);
    const edges=j%2 ? [-1.23,-.82,0,.82,1.23] : [-1.23,-.41,.41,1.23];
    const N=n+(j ? .006 : 0),S=s-.006;
    const top=yingLaneHeight(N),end=yingLaneHeight(S);
    for(let i=1;i<edges.length;i++){
      const l=x+edges[i-1]+.006,r=x+edges[i]-.006;
      road.stone(field[(i+2*j)%4],y-.018,top,N,S,l,r,l,r,end);
    }
    road.stone(0x918c83,y-.018,top,N,S,x-a,x-1.23,x-b,x-1.23,end);
    road.stone(0x918c83,y-.018,top,N,S,x+1.23,x+a,x+1.23,x+b,end);
  }
}
function openYingCorners(T,scene,unit){
  const a=unit.lods[0].geometry.attributes.position;
  const scale=unit.ms[0],center=unit.ms[14],gate=yingCorner;
  const cuts=[],caps=[];
  for(let i=0;i<a.count;i++){
    const dx=a.getX(i)*scale,dz=a.getZ(i)*unit.ms[10]+center-gate.z;
    if(Math.abs(Math.abs(dx)-6.05)<.012&&Math.abs(dz)<.49)cuts.push(i);
    // 只裁南墙四根壁柱的临门帽边，不缩窄柱身或其余墙帽。
    if(Math.abs(Math.abs(dz)-.5013)<.003){
      const x=Math.abs(dx);
      if(Math.abs(x-6.407)<.003)caps.push([i,gate.offset-yingPierEdge(false)]);
      if(Math.abs(x-9.173)<.003)caps.push([i,gate.offset+yingPierEdge(true)]);
    }
  }
  if(!cuts.length)return;
  for(const i of cuts)a.setX(i,Math.sign(a.getX(i))*9.43/scale);
  for(const [i,x] of caps)a.setX(i,Math.sign(a.getX(i))*x/scale);
  a.needsUpdate=true;
  const root=new T.Group();
  root.name='绮春园 · 二宫门角门';scene.add(root);
  const {box,bar,ball,pivot,finish}=courtBuilder(T,root);
  const road=moonStones(T,root);
  const red=0x943b2e,beam=0x673227,cap=0x616568;
  for(const s of [-1,1]){
    pivot(qichunMoon.x+s*gate.offset,0,gate.z);
    yingCornerPaving(box);
    for(const f of [-1,1]){
      yingDoorFoot(box,f,s===f);
      box(red,f*1.11,1.36,-.759,.103,2.411,1.036);
      bar(beam,.048,[f*1.11,.134,-.299],[f*1.11,2.535,-.299]);
      for(let j=0;j<4;j++){
        box(beam,f*1.043,.324+j*.681,-.759,.045,.068,1.002);
        for(const k of [-1,1])ball(0xb59152,f*1.016,.324+j*.681,-.759+k*.325,.028,.042,.042);
      }
      box(0x245446,0,2.817,f*.436,3.41,.137,.174);
      yingCornerTiles(box,bar,f);
    }
    box(red,0,2.625,0,3.372,.211,.871);
    box(0x27544d,0,2.94,0,3.563,.154,1.117);
    for(let j=0;j<5;j++)box(0x884134,0,3.039+.072*j,0,3.227,.081,1.306-.256*j);
    box(cap,0,3.456,0,4.068,.142,.208);
    // 内接旧坪，外折向桥头。横路以逐行变宽的石条与桥头收分相接。
    const field=[0xa49d8e,0xb4ac9f,0xaca598,0xb6ac9b];
    paveYingLane(road,qichunMoon.x+s*gate.offset,field);
    const end=gate.z+3.97;
    for(let j=0;j<5;j++){
      const u=moonApron.start+(end-moonApron.start)*j/5;
      const v=moonApron.start+(end-moonApron.start)*(j+1)/5;
      const z=j?u:gate.z+1.51;
      const a=apronHalf(u),b=apronHalf(v),outer=gate.offset+1.36;
      const x=r=>qichunMoon.x+s*r;
      function lay(color,low,top,gap,l,r,L,R){
        const edges=s>0?[x(l),x(r),x(L),x(R)]:[x(r),x(l),x(R),x(L)];
        road.stone(color,low,top,z+gap,v-gap,...edges);
      }
      lay(0x807b71,-.034,.058,0,a,outer,b,outer);
      for(let i=0;i<8;i++){
        const p=(outer-a)/8,q=(outer-b)/8;
        lay(field[(i+3*j)%4],.057,.08,.005,a+i*p+.006,a+(i+1)*p-.006,b+i*q+.006,b+(i+1)*q-.006);
      }
      lay(0xa09686,-.035,.082,.002,outer,outer+.162,outer,outer+.162);
    }
  }
  road.finish();
  finish();
}
// 大宫门外，东西相向。以现有门墙和散水为界试排，未占用门内原配殿。
const waitingHalls={offset:21.25,z:732.10,scale:.68,base:.044};
const officePorch=waitingHalls.offset-4.685*waitingHalls.scale;
const officeHalf=10.49*waitingHalls.scale;
// 7 号原型局部坐标，取挑口前缘，净踏面止于两道垂带内沿。
const officeStair={toe:6.061,run:.34,half:1.96,rise:.17,cap:.008};
// 夹道北九排、南八排。靠阶两肩改接横路，北端首块合并余量，避免留窄片。
function officePaving(path,s,edge,lines){
  const end=officePorch-.158,start=lines[0],stop=lines[lines.length-1];
  path.box(0x716b60,s*(edge+officePorch)/2,.01,(start+stop)/2,officePorch-edge,.078,stop-start);
  for(let i=1;i<lines.length;i++){
    const z=(lines[i]+lines[i-1])/2,d=lines[i]-lines[i-1]-.014;
    const cuts=i%2?[edge,end-.61,end]:[edge,edge+.53,end-.52,end];
    for(let j=1;j<cuts.length;j++){
      path.box((i+j)%2?0xb9b2a5:0xb2ab9d,s*(cuts[j-1]+cuts[j])/2,.052,z,cuts[j]-cuts[j-1]-.013,.018,d);
    }
    path.box(0x91897b,s*(end+.079),.055,z,.158,.024,d+.006);
  }
}
function officeLanding(path,side,center,outer){
  const h=waitingHalls,half=officeStair.half*h.scale;
  // 踏石与垂带前口不齐。中石压入首级踢面，边石另伸到垂带斜头下。
  const toe=h.offset-officeStair.toe*h.scale;
  const road=16.2,mid=road+(toe-road)*.49,end=toe+.028;
  path.box(0x777167,side*(road+officePorch)/2,.012,center,officePorch-road,.074,outer*2);
  for(const f of [-1,1]){
    const edge=h.offset-5.93*h.scale;
    path.box(0x9b9385,side*(road+edge)/2,.052,center+f*(outer+half)/2,edge-road-.009,.018,outer-half-.008);
  }
  for(const [a,b,seams] of [[road,mid,[-half,-.41,.41,half]],[mid,end,[-half,-.84,0,.84,half]]]){
    for(let j=1;j<seams.length;j++){
      const z=center+(seams[j]+seams[j-1])/2;
      path.box(j%2?0xbab2a3:0xc0b8a9,side*(a+b)/2,.052,z,b-a-.011,.018,seams[j]-seams[j-1]-.01);
    }
  }
}
// 台帮按 7 号原型各层外皮放线。首石让阶帮，端石包住山面转角。
const officeCourses=[
  [-.08,.095,4.685,10.49,2.28,0x918a7e],
  [.095,.503,4.585,10.39,2.252,0xafa797],
  [.503,.585,4.645,10.45,2.28,0xbeb4a3],
  [.585,.68,4.685,10.49,2.28,0xd1c7b6]
];
function officeFront(path,side,center){
  const h=waitingHalls,k=h.scale;
  for(const [i,[low,high,front,end,start,color]] of officeCourses.entries()){
    const seams=[start];
    for(let x=start+(i%2?.8:1.6);x<end-.72;x+=1.6)seams.push(x);
    seams.push(end+.026);
    for(let j=1;j<seams.length;j++){
      const a=seams[j-1],b=seams[j],depth=j===seams.length-1?.34:.068;
      const x=h.offset-(front+.026-depth/2)*k;
      for(const f of [-1,1]){
        path.box(color,side*x,h.base+(low+high)*k/2,center+f*(a+b)*k/2,
          depth*k,(high-low)*k,(b-a-.012)*k);
      }
    }
  }
}
// 两山接前角整石的折入面，后角整石改沿山面安放，四层留同样的接缝。
function officeEnds(path,side,center){
  const h=waitingHalls,k=h.scale;
  for(const [i,[low,high,front,end,,color]] of officeCourses.entries()){
    const start=.314-front,stop=front+.026;
    const count=i%2?7:6,run=(stop-start)/(count-(i%2));
    let a=start;
    for(let j=1;j<=count;j++){
      const b=j===count?stop:start+run*(j-(i%2)*.5);
      const x=side*(h.offset+(a+b)*k/2),depth=j===count?.34:.068;
      for(const f of [-1,1]){
        path.box(color,x,h.base+(low+high)*k/2,center+f*(end+.026-depth/2)*k,
          (b-a-.012)*k,(high-low)*k,depth*k);
      }
      a=b;
    }
  }
}
function officeRear(path,side,center){
  const h=waitingHalls,k=h.scale;
  // 后檐方础中心距轴 1.98、5.47、8.65、9.93。压石避开柱心，尽端接山面整石。
  const bays=[0,1.98,3.725,5.47,7.06,8.65];
  for(const [i,[low,high,front,end,,color]] of officeCourses.entries()){
    const half=end-.314;
    const joints=i%2?bays.slice(1).map((b,j)=>(b+bays[j])/2).concat(9.29):bays.slice(1);
    const lines=[-half,...joints.map(x=>-x).reverse(),...(i%2?[]:[0]),...joints,half];
    const x=side*(h.offset+(front-.008)*k);
    for(let j=1;j<lines.length;j++){
      const a=lines[j-1],b=lines[j];
      path.box(color,x,h.base+(low+high)*k/2,center+(a+b)*k/2,.068*k,(high-low)*k,(b-a-.012)*k);
    }
  }
}
function officeTreads(path,side,center){
  const h=waitingHalls,t=officeStair,k=h.scale;
  for(let i=0;i<4;i++){
    const edge=h.offset-(t.toe-i*t.run)*k,top=h.base+((i+1)*t.rise+t.cap)*k;
    const depth=i===3?officePorch-edge:t.run*k;
    const joints=i%2?[-t.half,-1.09,0,1.09,t.half]:[-t.half,-.58,.58,t.half];
    for(let j=1;j<joints.length;j++){
      const z=center+(joints[j-1]+joints[j])*k/2,w=(joints[j]-joints[j-1])*k-.009;
      path.box(j%2?0xc9bfaf:0xd1c7b6,side*(edge+depth/2),top-.017,z,depth,.034,w);
      path.box(0xb1a797,side*(edge+.006),top-.071,z,.012,.074,w);
    }
  }
}
// 随东西两座的朝向转到原型坐标。垂带斜头底口在 6.000，较顶口退 .09。
function officeCheeks(T,root,side,center){
  const h=waitingHalls,g=new T.Group();
  g.position.set(side*h.offset,h.base,center);
  g.rotation.y=-side*Math.PI/2;
  g.scale.setScalar(h.scale);
  root.add(g);
  const stones=moonStones(T,g);
  // 台身中层比顶沿缩入 .1。帮石从中层起，末段降到铺地以下。
  yingCheeks(stones,officeStair.half+.01,2.252,4.58,5.995,.548,-.019);
  stones.finish();
}
function buildWaitingHalls(T,scene,units){
  // 借用五间配殿的三档几何，单列实例，保持原有房屋编号、矩阵和交互。
  const model=units[7],h=waitingHalls,ms=new Float32Array(32),ctr=[];
  for(const side of [-1,1]){
    const m=new T.Matrix4().makeRotationY(-side*Math.PI/2);
    m.scale(new T.Vector3(h.scale,h.scale,h.scale));
    m.setPosition(qichunEntry.x+side*h.offset,h.base,h.z);
    m.toArray(ms,ctr.length*16);
    ctr.push(model.lods[0].geometry.boundingSphere.clone().applyMatrix4(m));
  }
  const lods=model.lods.map(source=>{
    const mesh=new T.InstancedMesh(source.geometry,source.material,2);
    mesh.name='绮春园 · 大宫门外东西朝房';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.visible=false;
    mesh.receiveShadow=true;mesh.castShadow=source.castShadow;
    scene.add(mesh);return mesh;
  });
  units.push({lods,ctr,ms,num:2,counts:model.counts,tree:false});
}
const officeAxes=[1.98,5.47,8.65,9.93];
const officeDeck=.706;
const officeBaseHalf=.26;
// 只填相邻方础之间的净档，侧廊尽端两柱间各留整石。
function officeBetweenPosts(path,side,center,f,a,b){
  const h=waitingHalls,k=h.scale,lo=a+officeBaseHalf,span=b-officeBaseHalf-lo;
  const n=Math.max(1,Math.round(span/1.12)),run=span/n;
  for(let j=0;j<n;j++){
    path.box(j%2?0xc3baab:0xb8b0a1,side*(h.offset-f*4.16*k),
      h.base+(officeDeck-.01)*k,center+(lo+(j+.5)*run)*k,(2*officeBaseHalf-.009)*k,.02*k,(run-.012)*k);
  }
}
// 两道内廊按柱心分段，内排退到隔扇下边，外排止于檐柱础内边。
function officePorchFloor(path,side,center){
  const h=waitingHalls,k=h.scale;
  const axes=[...officeAxes.map(v=>-v).reverse(),...officeAxes];
  for(const f of [-1,1])for(let i=1;i<axes.length;i++){
    const a=axes[i-1],span=axes[i]-a,count=Math.round(span/.86);
    officeBetweenPosts(path,side,center,f,a,axes[i]);
    for(const [n,lo,hi] of [[count,3.14,3.52],[count+1,3.52,3.9]]){
      const step=span/n;
      for(let j=0;j<n;j++){
        path.box((i+j+n)%2?0xbdb6a8:0xc6bfb1,side*(h.offset-f*(lo+hi)*k/2),
          h.base+(officeDeck-.01)*k,center+(a+(j+.5)*step)*k,(hi-lo-.009)*k,.02*k,(step-.012)*k);
      }
    }
  }
}
function waitingHallHeight(dx,z){
  const h=waitingHalls;
  const along=Math.abs(z-h.z)/h.scale,front=(h.offset-dx)/h.scale;
  // 7号几何局部坐标。檐下可走，隔扇、山墙及廊柱止步。
  if(along>10.49||front< -4.685||front>6.09)return null;
  const d=Math.abs(front);
  if(along<8.81&&d<3.05)return 3.2;
  if(Math.abs(d-4.16)<officeBaseHalf&&officeAxes.some(x=>Math.abs(along-x)<officeBaseHalf))return 3.2;
  if(Math.abs(along-9.93)<.26&&(d<.26||Math.abs(d-2.88)<.26))return 3.2;
  if(Math.abs(d-2.88)<.236&&officeAxes.slice(0,3).some(x=>Math.abs(along-x)<.236))return 3.2;
  if(front<=4.685){
    if(d>=3.14&&along<=9.93&&(d<=3.9||along<=9.93-officeBaseHalf&&d<=4.16+officeBaseHalf))
      return h.base+officeDeck*h.scale;
    return h.base+(along<=10.25&&d<=4.445 ? .69603 : .68)*h.scale;
  }
  const t=officeStair;
  if(along>2.28)return null;
  if(along>=t.half)return h.base+(.20146+.54499*Math.min(1,(6.09-front)/1.36))*h.scale;
  if(front>t.toe)return null;
  const step=Math.min(4,1+Math.floor((t.toe-front)/t.run));
  return h.base+(step*t.rise+t.cap)*h.scale;
}
// 乾隆三十八年后正觉寺。97/0 院墙前七段为贯通的北墙身、下碱与瓦顶。
const zhengTemple={x:473.76,north:585.345,rearClear:1.32,south:687.195};
// 仅取0/30的台阶、台基及歇山檐顶。width 单独收檐，plan 缩放整座平面。
function templeShell(T,scene,units,z,width,name,plan=1){
  const unit=units[0],slot=30,m=new T.Matrix4().fromArray(unit.ms,slot*16);
  const bounds=unit.ctr[slot].clone();
  bounds.center.z+=z-m.elements[14];m.elements[14]=z;
  if(plan!==1)m.scale(new T.Vector3(plan,1,plan));
  const source=unit.lods[2].geometry,xyz=source.attributes.position,index=source.index;
  const verts=xyz.clone(),indices=[],counts=[];
  const roof=i=>xyz.getY(i)*m.elements[5]+m.elements[13]>=5.03;
  if(width!==1)for(let i=232;i<xyz.count;i++)if(roof(i))verts.setX(i,xyz.getX(i)*width);
  // 0/30 五间柱头、额枋及金线在收檐后仍伸出三间墙面。仅剔除这个范围
  // 内的整片，保留跨到半宽 7.887、半深 5.197 的平板和外挑椽。
  const gate=z===zhengTemple.south;
  // 原踏跺两旁能从台脚下望穿。只将山门最下一层的底面落至地表以下。
  if(gate)for(let i=0;i<8;i++){
    if(verts.getY(i)*m.elements[5]+m.elements[13]<.06)
      verts.setY(i,(-.028-m.elements[13])/m.elements[5]);
  }
  const oldHead=i=>verts.getY(i)*m.elements[5]+m.elements[13]<5.79&&
    Math.abs(verts.getX(i)*m.elements[0])<7.64&&Math.abs(verts.getZ(i)*m.elements[10])<4.8;
  // 两座只取 0/30 五层台基、瓦顶。南北踏石与垂带分别按院路净宽重铺。
  for(let i=0;i<unit.counts[2];i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    if(Math.max(a,b,c)<40||roof(a)&&roof(b)&&roof(c)&&
      !(gate&&oldHead(a)&&oldHead(b)&&oldHead(c)))indices.push(a,b,c);
    if(unit.counts.includes(i+3))counts.push(indices.length);
  }
  const lods=unit.lods.map((part,i)=>{
    const g=new T.BufferGeometry();
    for(const [k,v] of Object.entries(source.attributes))g.setAttribute(k,k==='position'?verts:v);
    g.setIndex(indices);g.setDrawRange(0,counts[i]);
    const mesh=new T.InstancedMesh(g,part.material,1);
    mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;
    mesh.castShadow=part.castShadow;mesh.receiveShadow=true;scene.add(mesh);return mesh;
  });
  units.push({lods,counts,ctr:[bounds],ms:new Float32Array(m.elements),num:1,tree:false});
  return {verts,index,m:m.elements};
}
// 0/30 首档的南坡及西撒头、北坡及东撒头。仅取瓦面，跳过山花和装饰脊。
function gateTileFaces(shell,visit){
  const {verts,index,m}=shell;
  function at(i){
    const j=index.getX(i);
    return [verts.getX(j)*m[0],verts.getY(j)*m[5]+m[13],verts.getZ(j)*m[10]];
  }
  for(const start of [1360,2304])for(let i=start*3;i<(start+604)*3;i+=3)
    visit(at(i),at(i+1),at(i+2));
}
const gateTiles=new Map(),gateRoof={w:8.6943,d:6.1993,widthScale:.806};
function gateTileHeight(x,z){
  if(x>gateRoof.w||z>gateRoof.d)return -Infinity;
  if(x<=5.81&&z<=.176)return z<=.12?9.907+Math.sqrt(.12*.12-z*z):9.873;
  return tileFaceHeight(gateTiles,x,z,5.864);
}
// 0/30 横向缩至 .806，角脊平面投影也随之收窄。角梁从平板折边
// 伸入两排短椽交会处，沿瓦坡末两折上挑。梁身下皮与断面推拟。
function gateHipBeams(panel){
  const sections=[[5.09,5.98],[5.185,5.996],[5.4553,6.063],[5.8892,6.19],[6.098,6.257]];
  for(const sx of [-1,1])for(const sz of [-1,1]){
    let last;
    for(const [z,low] of sections){
      const x=gateRoof.w-(gateRoof.d-z)*gateRoof.widthScale;
      const high=gateTileHeight(x,z)-.087;
      const at=(d,y)=>[sx*(x+d),y,sz*(z-d*gateRoof.widthScale)];
      const row=[at(-.07,low),at(.07,low),at(.07,high),at(-.07,high)];
      if(!last)panel(...row,0x52291e);
      else{
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          panel(last[i],last[j],row[j],row[i],i===0?0x52291e:0x623124);
        }
      }
      last=row;
    }
    panel(...last,0x763e2b);
  }
}
function gateEaves(shell,panel,box){
  const {w,d}=gateRoof,half=7.887,depth=5.197;
  const cuts=[[0,half-.012],[0,-half+.012],[2,depth-.012],[2,-depth+.012]];
  // 先取瓦面在平板边线上的交点。角部依次裁两向，共用同一个折点。
  function clip(ring,axis,limit){
    const next=[];
    let a=ring.at(-1);
    for(const b of ring){
      const u=(a[axis]-limit)*Math.sign(limit),v=(b[axis]-limit)*Math.sign(limit);
      if(u*v<0)next.push(a.map((p,k)=>k===axis?limit:p+(b[k]-p)*u/(u-v)));
      if(v<=0)next.push(b);
      a=b;
    }
    return next;
  }
  // 原瓦垄下缘低于瓦面，翼角的两道弯折不可用一段直板跨过。
  const lip=([x,y,z])=>[x,y-.108,z],foot=([x,y,z])=>[x,5.742,z];
  gateTiles.clear();
  gateTileFaces(shell,(a,b,c)=>{
    indexTileFace(gateTiles,a,b,c);
    const face=[a,b,c];
    if(face.every(([x,,z])=>Math.abs(x)<half-.012&&Math.abs(z)<depth-.012))return;
    // 望板沿原三角面延伸至折边背后，避免裁分后板面和瓦垄相穿。
    const board=face.map(lip);
    panel(...board,null,0x653624);
    for(let i=0;i<3;i++){
      const j=(i+1)%3,p=face[i],q=face[j];
      if(Math.abs(p[0])>w-.001&&Math.abs(p[0]-q[0])<.001||
         Math.abs(p[2])>d-.001&&Math.abs(p[2]-q[2])<.001)
        panel(board[i],board[j],q,p,0x572c20);
    }
    const ring=cuts.reduce((r,[axis,limit])=>clip(r,axis,limit),board);
    for(let i=0;i<ring.length;i++){
      const p=ring[i],q=ring[(i+1)%ring.length];
      if(cuts.some(([axis,limit])=>p[axis]===limit&&q[axis]===limit))
        panel(foot(p),foot(q),q,p,0x522a21);
    }
  });
  for(const s of [-1,1]){
    box(0x613022,0,5.624,s*depth,2*half+.09,.116,.09);
    box(0x613022,s*half,5.624,0,.09,.116,2*depth);
  }
}
// 山门正背面沿原八根壁柱分石，券座宽于券脚，第一排退至座边。
const gatePier={inner:2.54,corner:7.05,half:.17,depth:.383};
const gateSeat={clear:1.325,outer:1.775,depth:.395,top:1.224};
function gateArchFoot(box,f,z,stone){
  const p=gateSeat;
  // 上下两道石沿用原券座外廓，座身退入。贴墙一侧与壁柱下碱相接。
  function slab(a,b,low,high,d,c){
    box(c,f*(a+b)/2,(low+high)/2,z,b-a,high-low,2*d);
  }
  slab(p.clear,p.outer,.8,.922,p.depth,0xbab19e);
  slab(p.clear+.028,p.outer,.922,1.135,.362,0xc7bda9);
  slab(p.clear,p.outer,1.135,p.top,p.depth,stone);
  slab(1.67,p.outer,p.top,1.266,.298,0x989083);
}
const gateGable={inner:6.735,outer:7.345};
// 石脚各层沿正背墙端部转过两山，长石收至壁柱座侧面。
const gateCourses=[
  [.861,.122,.328,4,gateSeat.outer,gatePier.half,0],
  [1.094,.344,.298,5,gateSeat.outer,.1425,.018],
  [1.302,.072,.328,4,1.67,.162,0]
];
function gateGableStones(box,f){
  for(const [y,h,d,n,,w,inset] of gateCourses){
    const a=gateGable.inner+inset,b=gateGable.outer-inset,c=gatePier.corner+w;
    const end=4.12-d,count=n+2,step=2*end/count;
    for(let j=0;j<count;j++)
      box(j%2?0x989083:0xa49b8d,f*(a+b)/2,y,(j+.5)*step-end,b-a,h,step-.009);
    for(const side of [-1,1])
      box(0x989083,f*(b+c)/2,y,side*4.12,b-c,h,2*d);
  }
}
function gatePierStones(box,edge,f,side,z){
  const p=gatePier;
  function stones(a,b,n,y,h,depth){
    const d=(b-a)/n;
    for(let j=0;j<n;j++)
      box(j%2?0x989083:0xa49b8d,f*(a+(j+.5)*d),y,z,d-.009,h,depth*2);
  }
  for(const x of [p.inner,p.corner]){
    const u=f*x;
    box(0x968d7e,u,.861,z+side*.025,2*p.half,.122,2*(p.depth-.025));
    box(0xada395,u,1.094,z+side*.025,.285,.344,.666);
    box(0xbdb3a1,u,1.324,z+side*.025,.324,.116,.714);
    box(edge,u,3.192,z+side*.27,.21,3.62,.116);
  }
  for(const [y,h,d,n,start,w] of gateCourses){
    stones(start,p.inner-w,1,y,h,d);
    stones(p.inner+w,p.corner-w,n,y,h,d);
  }
}
// 门内两侧的地面独立于原台身，边条在券座、短石和壁柱座前分段收止。
function gateBayFloor(box,f){
  const p=gatePier,a=gateSeat.clear,b=gateGable.inner,edge=3.36;
  const tones=[0xc6bfae,0xc9c2b1,0xc3bcad];
  function strip(l,r,lo,hi,n,i){
    const d=(r-l)/n,z=(lo+hi)/2;
    box(0x8f897e,f*(l+r)/2,.778,z,r-l,.05,hi-lo);
    for(let j=0;j<n;j++)
      box(tones[(i+j)%3],f*(l+(j+.5)*d),.781,z,d-.012,.058,hi-lo-.012);
  }
  const rim=.31,rows=10,d=2*edge/rows;
  for(let i=0;i<rows;i++)
    strip(a+rim,b-rim,i*d-edge,(i+1)*d-edge,7,i);
  for(const x of [a,b-rim])for(let i=0;i<5;i++)
    strip(x,x+rim,2*i*d-edge,2*(i+1)*d-edge,1,i);
  for(const s of [-1,1]){
    function border(l,r,depth,n){
      const z=s*(4.12-depth);
      strip(l,r,Math.min(s*edge,z),Math.max(s*edge,z),n,1);
    }
    border(a,gateSeat.outer,gateSeat.depth,1);
    border(gateSeat.outer,p.inner-p.half,gateCourses[0][2],1);
    border(p.inner-p.half,p.inner+p.half,p.depth-.05,1);
    border(p.inner+p.half,b,gateCourses[0][2],4);
  }
}
// 两道券下用通长门石，内侧错缝，向外各放宽一排接踏跺。
function gatePassage(box){
  const half=gateSeat.clear,outer=4.12+gateSeat.depth,inner=4.12-gateSeat.depth;
  const stones=[0xd2c7b4,0xd8cebd,0xd6cbb9];
  function row(z,d,w,n,shift,i){
    box(0x9c9386,0,.778,z,w*2,.05,d);
    const step=w*2/n;
    for(let j=0;j<n+shift;j++){
      const a=Math.max(0,j-shift)*step-w,b=Math.min(n,j+1-shift)*step-w;
      box(stones[(i+j)%3],(a+b)/2,.781,z,b-a-.012,.058,d-.012);
    }
  }
  const count=11,d=inner*2/count;
  for(let i=0;i<count;i++)row((i+.5)*d-inner,d,half,2,i%2*.5,i);
  for(const s of [-1,1]){
    row(s*4.12,outer-inner,half,1,0,1);
    const stair=s<0?kingStair:gateStair;
    row(s*(stair.head+outer)/2,stair.head-outer,stair.half,stair.blocks,.5,0);
  }
}
// 旧照可辨三间通檐，檐影下的木件断面未明。按壁柱线承托原平板。
function gateFrame(box){
  const {inner,corner}=gatePier;
  // 前后枋压两山端头。内侧封至平板下皮 5.609，避免从门内望穿。
  function rim(y,h,half,depth,w,tint){
    for(const s of [-1,1]){
      box(tint,0,y,s*(depth-w/2),2*half,h,w);
      box(tint,s*(half-w/2),y,0,w,h,2*(depth-w));
    }
  }
  rim(5.113,.256,7.39,4.445,.65,0x713124);
  rim(5.266,.05,7.425,4.48,.706,0x285750);
  rim(5.333,.084,7.474,4.534,.78,0x763027);
  box(0x582d22,0,5.492,0,14.62,.234,8.77);
  rim(5.564,.094,7.776,5.06,.196,0x5f3024);
  for(const s of [-1,1]){
    for(const x of [-corner,-inner,inner,corner]){
      box(0x562820,x,5.407,s*4.456,.414,.064,.388);
      box(0x284f49,x,5.472,s*4.746,.193,.09,.778);
      box(0x723426,x,5.471,s*4.942,.49,.092,.136);
    }
    for(const z of [-4.12,0,4.12]){
      box(0x562820,s*7.407,5.407,z,.36,.064,.414);
      box(0x284f49,s*7.53,5.472,z,.609,.09,.193);
      box(0x723426,s*7.678,5.471,z,.148,.092,.46);
    }
  }
}
// 园方记石额在外檐。1939 年正视照可辨横额边框，御书四体字形未核。
function gateTablet(panel,z,bottom,height,half){
  // 石边四角共点，从墙面向外出棱，再斜收至素心。
  function frame(inset,depth){
    const w=half-inset,y=bottom+inset,h=bottom+height-inset,d=z+depth;
    return [[-w,y,d],[w,y,d],[w,h,d],[-w,h,d]];
  }
  let ring=frame(0,0);
  for(const [inset,depth,tint] of [[0,.063,0x908578],[.026,.091,0xc4b9a8],
    [.089,.091,0xd5ccba],[.117,.066,0x9c9080]]){
    const next=frame(inset,depth);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      panel(ring[i],ring[j],next[j],next[i],tint);
    }
    ring=next;
  }
  panel(...ring,0xb5a994);
}
// 0/30 前四层的外缘与高程。顶层铺面和两阶的宽度各自保留。
const gateBase={edge:10.19170,body:10.09725,lip:10.15405,paving:9.96514};
const gateSkirt=[
  [gateBase.edge,5.35339,-.028,.15436,0x847e73,0x898277],
  [gateBase.body,5.25899,.15436,.59098,0xa49b8d,0xa99f90],
  [gateBase.lip,5.31554,.59098,.67836,0xb6ac9d,0xbcb2a2],
  [gateBase.edge,5.35339,.67836,.78023,0xd2c7b4,0xd8cebd]
];
function gateStoneRow(a,b,shift,lay){
  const count=Math.max(1,Math.round((b-a)/1.42)),step=(b-a)/count;
  for(let j=0;j<count+shift;j++){
    const l=a+Math.max(0,j-shift)*step,r=a+Math.min(count,j+1-shift)*step;
    lay((l+r)/2,r-l-.009,j%2);
  }
}
function gateEndStone(box,s,stair){
  // 阶帮自最外层起坡，台身中段却内收。补足其背面到台身之间的空隙。
  for(const f of [-1,1]){
    for(const [i,[wide,depth,low,high,dark,light]] of gateSkirt.entries()){
      const y=(low+high)/2,h=high-low;
      const start=i===3?stair.outer:stair.outer-.016;
      if(depth<stair.head)
        box(dark,f*start/2,y,s*(depth+stair.head)/2,start,h,stair.head-depth);
      // 上下层轮流包角。侧面按本层与八字墙的实交位置截断，后段长于前段。
      const turn=i%2===0,shift=turn?0:.5;
      gateStoneRow(start,wide+(turn ? .012 : -.020),shift,(x,len,odd)=>
        box(odd?dark:light,f*x,y,s*(depth-.004),len,h-.002,.032));
      const axis=templeWing.z+(wide-templeWing.inner)*wingSlope;
      const stop=s*axis+wingFootHalf(i)*wingSpan;
      gateStoneRow(stop,depth+(turn?-.020:.012),.5-shift,(z,len,odd)=>
        box(odd?dark:light,f*(wide-.004),y,s*z,.032,h-.002,len));
    }
  }
}
// 阶口中段由 gatePassage 铺到踏石。两侧让出中段与壁柱，向外接台沿。
function gateLanding(box,s,stair){
  const p=gatePier,inner=4.12+gateCourses[0][2],edge=5.12654;
  const corner=p.corner+p.half,tones=[0xc7bfae,0xcac2b1,0xc4bdad];
  for(const f of [-1,1]){
    function row(a,b,z,end,i){
      gateStoneRow(a,b,0,(x,len,odd)=>{
        box(tones[(i+odd)%3],f*x,.781,s*(z+end)/2,len,.058,end-z-.01);
      });
    }
    // 南北两条横排的首石分别从各自踏面外缘起，不跨进门中石。
    row(stair.half,corner,inner,edge,0);
    row(corner,gateBase.paving,inner,edge,1);
    row(stair.half,gateBase.edge,edge,stair.head,2);
    // 北阶比明间宽，内排到后墙石脚间尚有一道窄口。
    box(0xbdb4a4,f*(stair.half+gateSeat.outer)/2,.776,
      s*(inner+4.12+gateSeat.depth)/2,stair.half-gateSeat.outer,.048,4.12+gateSeat.depth-inner);
  }
}
// 两山台面从檐下横排起铺。靠明壁的一端顺墙脚斜裁，外条接前后台沿。
function gateSidePaving(panel){
  const b=gateBase,w=templeWing,wall=4.12+gateCourses[0][2];
  const colors=[0xc7bfae,0xcac2b1,0xc4bdad];
  for(const s of [-1,1])for(const f of [-1,1]){
    const start=x=>s*(w.z+(x-w.inner)*wingSlope)+wingCap*wingSpan;
    function run(a,end,limit,n,tone){
      const l=a+.005,r=end-.005;
      // 前几排齐缝，末排两端各按墙线取值，避免尖薄碎片。
      const step=(limit-Math.max(start(l),start(r)))/n;
      for(let i=0;i<n;i++){
        const high=limit-step*i-.005;
        const low=x=>(i===n-1?start(x):limit-step*(i+1))+.005;
        const points=[[l,high],[r,high],[r,low(r)],[l,low(l)]];
        if(s*f<0)points.reverse();
        const top=points.map(([x,z])=>[f*x,.81,s*z]);
        const foot=points.map(([x,z])=>[f*x,.769,s*z]);
        panel(...top,colors[(i+tone)%3]);
        for(let j=0;j<4;j++){
          const k=(j+1)%4;
          panel(top[k],top[j],foot[j],foot[k],0xa49b8d);
        }
      }
    }
    const mid=(gateGable.outer+b.paving)/2;
    run(gateGable.outer,mid,wall,s>0?4:6,0);
    run(mid,b.paving,wall,s>0?3:7,1);
    run(b.paving,b.edge,5.12654,s>0?2:4,2);
  }
}
function buildTempleGate(T,scene,units){
  (units[0].retired??=new Set()).add(30);
  const shell=templeShell(T,scene,units,zhengTemple.south,gateRoof.widthScale,'正觉寺 · 山门台基与歇山');
  const root=new T.Group();root.name='正觉寺 · 三间山门';
  root.position.set(zhengTemple.x,0,zhengTemple.south);scene.add(root);
  const {box,bar,finish}=courtBuilder(T,root);
  const red=0x9b392a,edge=0x843122,stone=0xd5ccba,grey=0x827b6f;
  kingSteps(T,root,box,-1);
  kingSteps(T,root,box,1,gateStair);
  gateEndStone(box,-1,kingStair);
  gateEndStone(box,1,gateStair);
  gatePassage(box);
  gateLanding(box,1,gateStair);
  gateLanding(box,-1,kingStair);
  for(const f of [-1,1])gateBayFloor(box,f);
  const pos=[],colors=[];
  function panel(a,b,c,d,tint){
    pos.push(...a,...b,...c);
    if(d)pos.push(...a,...c,...d);
    const col=new T.Color(tint);
    for(let k=0;k<(d?6:3);k++)colors.push(col.r,col.g,col.b);
  }
  gateSidePaving(panel);
  gateEaves(shell,panel,box);
  gateHipBeams(panel);
  gateFrame(box);
  // 1939 年正视照中石额宽约中券外宽的 55%，仅借晚期比例。保留券径和台明。
  const rad=1.39,outer=1.67,tabletH=.60,tabletBottom=4.985-.045-tabletH;
  const spring=tabletBottom-.05-outer;
  gateTablet(panel,4.12+.265,tabletBottom,tabletH,outer*.55);
  // 1939 年正视照中两次间券外宽约为中券的 .85。南面横带借券底标高，保留下碱。
  function sideArch(x){
    const face=4.385,sill=1.88,crown=3.965,field=0xc4b9a4;
    // 外弧顶、底石与原版同高，弧脚随半径下移。窗心深度和分缝仍为推拟。
    const R=outer*.85,r=rad*.85,spring=crown-R;
    const rim=0xdad1c0,shadow=0x9d9280;
    const point=(a,width,d)=>[x+width*Math.cos(a),spring+width*Math.sin(a),face+d];
    // 弧券与两脚共用同一断面，内斜面自素心起，外缘倒棱折回朱墙。
    function trim(a,b,tint){
      function band(u,v,f,g,c){panel(a(u,f),b(u,f),b(v,g),a(v,g),c)}
      band(r,r+.055,.034,.128,tint===grey?grey:shadow);
      band(r+.055,R-.044,.128,.128,tint);
      band(R-.044,R,.128,.082,tint);
      band(R,R,.082,0,tint);
    }
    const section=a=>(w,d)=>point(a,w,d);
    box(field,x,(sill+spring)/2,face+.013,2*r,spring-sill,.042);
    for(let j=0;j<17;j++){
      const a=j*Math.PI/17,b=(j+1)*Math.PI/17,m=a+(j ? .007 : 0);
      pos.push(...point(a,0,.034),...point(a,r,.034),...point(b,r,.034));
      const c=new T.Color(field);
      for(let i=0;i<3;i++)colors.push(c.r,c.g,c.b);
      if(j)trim(section(a),section(m),grey);
      trim(section(m),section(b),j%2?stone:rim);
    }
    for(const s of [-1,1]){
      const leg=y=>(w,d)=>[x+s*w,y,face+d];
      const mid=(spring+sill)/2;
      trim(leg(sill),leg(mid-.009),stone);
      trim(leg(mid-.009),leg(mid),grey);
      trim(leg(mid),leg(spring-.009),rim);
      trim(leg(spring-.009),leg(spring),grey);
    }
    // 浅带从中券外脚接至角柱。贴墙处收进，遇壁柱转出，券下仍出挑最远。
    const sign=Math.sign(x),center=Math.abs(x),half=R+.045;
    function course(a,b,projection){
      box(stone,sign*(a+b)/2,sill-.067,face+projection/2,b-a,.134,projection);
    }
    const {inner,corner}=gatePier,post=.105;
    course(outer,inner-post,.047);
    course(inner-post,inner+post,.092);
    course(inner+post,center-half,.047);
    course(center-half,center+half,.179);
    course(center+half,corner-post,.047);
    course(corner-post,corner+post,.092);
  }
  for(const s of [-1,1])sideArch(s*(gatePier.inner+gatePier.corner)/2);
  for(const side of [-1,1]){
    const z=side*4.12;
    box(red,side*7.04,3,0,.54,4.46,8.24);
    gateGableStones(box,side);
    for(const f of [-1,1]){
      // 砌体止于券石外缘，避免在洞内与门框共面。
      box(red,f*(7.31+outer)/2,2.97,z,7.31-outer,4.37,.53);
      gatePierStones(box,edge,f,side,z);
      gateArchFoot(box,f,z,stone);
      const jamb=f*(rad+outer)/2,base=gateSeat.top,course=(spring-base)/3;
      box(0xa19889,jamb,(spring+base)/2,z,outer-rad-.014,spring-base,.66);
      for(let j=0;j<3;j++){
        box(j===1?0xddd4c4:stone,jamb,base+course*(j+.5),z,outer-rad,course-.012,.68);
      }
    }
    const arc=(a,r,d)=>[r*Math.cos(a),spring+r*Math.sin(a),z+d];
    // 券面与券腹沿同一组径向缝分块，背后的红墙按外弧收口。
    function voussoir(a,b,face,soffit){
      const p=arc(a,rad,-.34),q=arc(b,rad,-.34);
      panel(p,q,arc(b,rad,.34),arc(a,rad,.34),soffit);
      for(const f of [-1,1]){
        const u=arc(a,outer,f*.265),v=arc(b,outer,f*.265);
        panel(u,v,[v[0],5.15,v[2]],[u[0],5.15,u[2]],red);
        panel(arc(a,rad,f*.34),arc(b,rad,f*.34),arc(b,outer,f*.34),arc(a,outer,f*.34),face);
      }
      panel(arc(a,outer,-.34),arc(b,outer,-.34),arc(b,outer,.34),arc(a,outer,.34),stone);
    }
    for(let i=0;i<19;i++){
      const a=i*Math.PI/19,b=(i+1)*Math.PI/19,seam=i ? .008 : 0;
      if(i)voussoir(a,a+seam,0xa49c8f,0x968d7e);
      voussoir(a+seam,b,[0xd4cab9,0xcfc5b2,0xded6c4][i%3],i%2?0xc2b9a8:0xb9b09f);
    }
  }
  box(0x414749,0,9.713,0,11.62,.32,.352);
  bar(0x5e6664,.12,[-5.86,9.907,0],[5.86,9.907,0]);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const arches=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.9}));
  arches.castShadow=arches.receiveShadow=true;root.add(arches);finish();
}
// 《成府村志》稿记壁心卷莲缠枝团花。试作同色浅浮雕，仅朝山门外。
function templeLotus(T){
  const xyz=[],rgb=[],indices=[],tau=Math.PI*2;
  // 每道曲面向墙面回落，花瓣与卷枝在同一面上连续起伏。
  function strip(rows,cols,tint,at){
    const base=xyz.length/3,c=new T.Color(tint);
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      xyz.push(...at(i/rows,2*j/cols-1));rgb.push(c.r,c.g,c.b);
      if(i&&j){
        const a=base+i*(cols+1)+j,b=a-cols-1;
        indices.push(b-1,b,a,a,a-1,b-1);
      }
    }
  }
  function around(angle,x,y,h){
    const c=Math.cos(angle),s=Math.sin(angle);
    return [x*c-y*s,x*s+y*c,h];
  }
  function petal(angle,r,len,width,lift,tint){
    strip(10,6,tint,(t,u)=>{
      const fold=Math.sin(Math.PI*t),w=width*fold**.72;
      return around(angle,r+len*t,w*u,.002+lift*fold*(1-u*u)*(.86+.14*Math.cos(2*Math.PI*u)));
    });
  }
  for(const r of [.733,.783]){
    strip(80,6,0xba6448,(t,u)=>around(t*tau,r+.018*u,0,.003+.025*(1-u*u)));
  }
  for(let i=0;i<8;i++){
    const angle=tau*i/8;
    petal(angle,.065,.446,.128,.094,0xc77255);
    petal(angle+tau/16,.052,.286,.076,.123,0xd08a69);
    const curl=t=>{
      const a=angle+tau/16,phi=-2.04+t*7.5,r=.214-.187*t;
      return around(a,.54+r*Math.sin(phi),r*Math.cos(phi),0);
    };
    strip(30,4,0xbf6c4c,(t,u)=>{
      const [x,y]=curl(t),[X,Y]=curl(t+.001),w=(.028-.013*t)*u/Math.hypot(X-x,Y-y);
      return [x-(Y-y)*w,y+(X-x)*w,.002+.044*(1-u*u)];
    });
    petal(angle,.45,.254,.054,.051,0xc77756);
  }
  strip(40,10,0xd19169,(t,u)=>around(t*tau,.097*(u+1)/2,0,.01+.105*(1-((u+1)/2)**2)));
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}));
}
// 沿97/0原墙第二对壁柱收边。八字墙从山门外侧向南展开，角门正对寺内。
const templeWing={inner:7.30,outer:11.36,z:.28,wall:2.10,door:13.20};
// 斜墙按各层实际边线截石，左右山同样处理。
const wingSlope=(templeWing.wall-templeWing.z)/(templeWing.outer-templeWing.inner);
const wingSpan=Math.hypot(1,wingSlope),wingCap=.435;
function wingFootHalf(layer){return layer<2 ? .415 : wingCap}
// 斜墙与角门短墙在两个墙心的交点转折。两面石棱分别交于角平分线。
const wingTurn=wingSlope/(wingSpan+1);
const wingPost={x:1.177,width:.405,depth:1.08,timber:.315,timberDepth:.91};
const wingSeatEnd=templeWing.door+wingPost.x+wingPost.width/2;
// 角门向院内敞开供游园。扇宽取半个轴距，横带朝门心，外皮避让柱座。
const wingLeaf={axis:.903,z:-.052,pin:.058,board:.098,rail:.039};
function cornerGateLeaf(box,bar,f){
  const h=wingLeaf,x=f*h.axis,z=h.z,wood=0x753024;
  const width=h.axis-h.pin,mid=z-h.pin-width/2;
  box(0xbeb4a2,x,.123,z,.138,.05,.192);
  box(wood,x,2.648,z,.166,.052,.196);
  bar(0x59241b,h.pin,[x,.148,z],[x,2.622,z]);
  for(let j=0;j<5;j++){
    const lap=j===0 ? .032 : 0;
    box(j%2?0x953829:0x993b2a,x,1.386,z-h.pin-(j+.5)*width/5+lap/2,
      h.board,2.428,width/5-.005+lap);
  }
  for(const y of [.36,1.37,2.41])
    box(wood,x-f*(h.board+h.rail)/2,y,mid,h.rail,.084,width-.026);
}
function wingDoorClear(d){
  const h=wingLeaf;
  if(d>=h.z-h.axis&&d<=h.z-h.pin)return h.axis-h.board/2-h.rail;
  if(Math.abs(d-h.z)<=.096)return h.axis-.069;
  return Math.abs(d)<=wingPost.depth/2?wingPost.x-wingPost.width/2:Infinity;
}
function wingJamb(box,f){
  const p=wingPost,x=f*p.x;
  box(0xa59c8e,x,.112,0,p.width,.236,p.depth);
  box(0xb5ac9c,x+f*.009,.345,0,p.width-.018,.23,p.depth-.052);
  box(0xc3b9a7,x,.5365,0,p.width,.153,p.depth);
  box(0x753024,x,1.794,0,p.timber,2.362,p.timberDepth);
}
function wingMasonry(T,root){
  const w=templeWing,b=gateBase,pos=[],colors=[];
  const block=new T.BoxGeometry().toNonIndexed(),v=block.attributes.position;
  function course(a,end,bottom,top,half,tint,flank=0){
    const c=new T.Color(tint);
    for(const s of [-1,1])for(let i=0;i<v.count;i++){
      // 只沿 Z 错切，切口与台明侧面平行。反向时同时反转箱体局部 X。
      const x=s*v.getX(i)>0?end:a;
      let d=v.getZ(i)*2*half;
      // 承托沿脊线分南北两半。短墙转平后脊线仍斜行至角门，分界随之偏移。
      if(flank&&d*flank<0)d=Math.max(0,Math.min(x,wingWallRoofEnd)-w.outer)*wingSlope;
      const u=x===w.outer?x-d*wingTurn:x;
      const z=x>=w.outer?w.wall+d:w.z+(x-w.inner)*wingSlope+d*wingSpan;
      let h=top;
      if(flank){
        const normal=(z-w.z-(Math.min(u,wingWallRoofEnd)-w.inner)*wingSlope)/wingSpan;
        h=wingTileTop(normal)-2*wingWallRoof.thick/Math.cos(wingWallRoof.angle);
      }
      pos.push(s*u,v.getY(i)>0?h:bottom,z);
      colors.push(c.r,c.g,c.b);
    }
  }
  const jamb=w.door-wingPost.x-wingPost.width/2;
  const tones=[0x888174,0x908779,0xb5ac9c,0xb5ac9c];
  for(const [i,[start,,lo,top]] of gateSkirt.entries()){
    const hi=Math.min(top,.7325),d=wingFootHalf(i),color=tones[i];
    course(start,w.outer,lo,hi,d,color);
    course(w.outer,jamb,lo,hi,d,color);
  }
  // 台上另起薄压石，外端跨下铺面落到阶条，止于壁心下框之下。
  course(w.inner,b.paving,.79532,.895,wingCap,0xb5ac9c);
  course(b.paving,b.edge,.78023,.895,wingCap,0xb5ac9c);
  // 墙身和檐下承托沿石脚的角平分线转折，分别止于门柱和额枋侧。
  const post=w.door-wingPost.x-wingPost.timber/2,lintel=w.door-cornerFrame.lower;
  const base=cornerGateBase+2.843-.169;
  course(w.inner,w.outer,.732,base,.35,0x9b392a);
  course(w.outer,post,.732,base,.35,0x9b392a);
  for(const f of [-1,1]){
    course(w.inner,w.outer,base,0,.425,0x753024,f);
    course(w.outer,wingWallRoofEnd,base,0,.425,0x753024,f);
  }
  course(wingWallRoofEnd,lintel,base,cornerGateBase+3.1-.09,.425,0x753024);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
}
// 角门外短阶落在草地，内侧接院中铺石。门扇与门枕随台明抬起。
const wingSill={top:.375,half:1.12,tread:.39,rise:.125,clear:1.18,outer:1.365,curb:.025};
// 97/0 院坪南沿 Z685.0943、面高 .0231。只在内阶脚至原院坪之间铺石。
const cornerPath={start:wingSill.half+2*wingSill.tread,
  end:zhengTemple.south+templeWing.wall-685.0943,levels:[.065,.055,.044,.033]};
const cornerRow=(cornerPath.end-cornerPath.start)/cornerPath.levels.length;
function cornerGatePath(box){
  const {clear}=wingSill,{start,end,levels}=cornerPath;
  box(0x908879,0,.001,-(start+end)/2,2*clear-.012,.044,end-start);
  levels.forEach((h,i)=>{
    const z=-start-(i+.5)*cornerRow;
    gateStoneRow(-clear,clear,i%2*.5,(x,len,odd)=>
      box(odd?0xc0b7a6:0xc8bfae,x,h/2,z,len,h,cornerRow-.008));
  });
}
function wingSillHeight(d){
  const {top,half,tread,rise}=wingSill;
  return top-rise*Math.max(0,Math.ceil((Math.abs(d)-half)/tread));
}
function cornerGateSteps(box,f){
  const {half,tread,rise,clear,outer,curb}=wingSill;
  for(let j=0;j<2;j++){
    const d=half+(j+.5)*tread,h=wingSillHeight(d),z=f*d;
    // 踏面与踢面为一块，外级错半石。芯部退到石缝下，内级后沿接台身。
    box(0x918c81,0,h/2-.014,z,clear*2,h+.008,tread-.012);
    gateStoneRow(-clear,clear,j*.5,(x,len,odd)=>
      box(odd?0xc6bcab:0xc0b6a5,x,h-rise/2,z,len,rise,tread-.006));
    for(const k of [-1,1]){
      const x=k*(clear+outer)/2,bottom=h+curb-.087;
      box(0x998f80,x,(bottom-.012)/2,z,outer-clear-.014,bottom+.012,tread);
      box(0xb5ac9c,x,bottom+.0435,z,outer-clear,.087,tread-.004);
    }
  }
}
function cornerGateLanding(box){
  const {top,half,clear}=wingSill,p=wingPost;
  const edge=p.x+p.width/2,inside=p.x-p.width/2,side=p.depth/2;
  // 台身直接承柱座；轴脚下两侧各一整块，石缝不穿门枕。
  box(0x827c70,0,(top-.124)/2,0,2*edge,top-.084,2*half);
  function slab(x0,x1,z0,z1,tone){
    box(tone,(x0+x1)/2,top-.052,(z0+z1)/2,x1-x0-.009,.104,z1-z0-.009);
  }
  const a=0xc4baaa,b=0xbeb4a2;
  slab(-inside,-.52,-side,side,b);
  slab(-.52,.52,-side,side,a);
  slab(.52,inside,-side,side,b);
  for(const f of [-1,1]){
    const lo=f<0?-half:side,hi=f<0?-side:half;
    slab(-edge,-clear,lo,hi,b);
    slab(-clear,0,lo,hi,a);
    slab(0,clear,lo,hi,b);
    slab(clear,edge,lo,hi,a);
  }
}
// 角门瓦面沿用原两坡。山尖取瓦底与承木顶面的交线，不再用四级叠木穿入瓦内。
const cornerGateRoof={half:1.838,mid:.421,y:3.372,angle:.503,run:.4985,thick:.068};
const cornerGateBase=wingSill.top-.098;
function cornerGateSlope(d){
  const r=cornerGateRoof;
  return r.y+(r.mid-d)*Math.tan(r.angle);
}
const cornerGateLip=cornerGateRoof.mid+cornerGateRoof.run*Math.cos(cornerGateRoof.angle)
  +cornerGateRoof.thick*Math.sin(cornerGateRoof.angle);
function cornerGateTop(d){
  const r=cornerGateRoof;
  return cornerGateSlope(d)+r.thick/Math.cos(r.angle);
}
// 保留原十七垄和檐宽。瓦当中心贴坡线，滴水在相邻瓦当之间，末垄外留封边。
function cornerGateTiles(box,bar,f){
  const r=cornerGateRoof,d=cornerGateLip,y=cornerGateTop(d),pitch=.21;
  box(0x444c4e,0,r.y,f*r.mid,2*r.half,2*r.thick,2*r.run,f*r.angle);
  for(let j=-8;j<=8;j++){
    const x=j*pitch;
    bar(0x636965,.05,[x,cornerGateTop(.085),f*.085],[x,y,f*d]);
    bar(0x575e5e,.067,[x,y-.012,f*(d-.042)],[x,y-.045,f*(d+.033)]);
    if(j<8)box(0x505657,x+pitch/2,y-.068,f*d,.103,.075,.078,f*r.angle);
  }
  for(const end of [-1,1])
    box(0x515859,end*(r.half-.04),r.y+.025,f*r.mid,.088,.204,2*r.run+.014,f*r.angle);
}
// 西南旧照中角门脊端略高。只取外轮廓，端部不另设兽形。
const cornerGateCrest=[[0,3.791],[1.43,3.791],[1.58,3.81],[1.69,3.862],[1.755,3.968],[1.833,3.968],[1.86,3.846]];
const cornerGateEdge=cornerGateCrest[cornerGateCrest.length-1][0];
// 角门两端起翘的正脊按逐段折线取高，两坡按整片瓦面拦截，瓦当外仍可飘落。
function underCornerGate(x,y,d){
  if(x>cornerGateEdge||d>cornerGateLip)return false;
  y-=cornerGateBase;
  if(d<=.124&&y<=3.744)return true;
  if(d<=.096){
    for(let i=1;i<cornerGateCrest.length;i++){
      const [b,k]=cornerGateCrest[i];
      if(x>b)continue;
      const [a,h]=cornerGateCrest[i-1];
      return y<=h+(k-h)*(x-a)/(b-a);
    }
  }
  return x<=cornerGateRoof.half&&y<=cornerGateTop(d);
}
function cornerGateRidge(T,root,group,box){
  const line=cornerGateCrest,edge=cornerGateEdge,z=.096,foot=3.738;
  // 脊脚压住两坡高端及筒瓦，脊身沿两端同一折线起落。
  box(0x444c4e,0,3.675,0,edge*2,.138,.248);
  const path=line.slice(1).reverse().map(([x,y])=>[-x,y]).concat(line);
  const pos=[];
  const face=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d);
  for(let i=1;i<path.length;i++){
    const [x,h]=path[i-1],[u,k]=path[i];
    face([x,foot,z],[u,foot,z],[u,k,z],[x,h,z]);
    face([u,foot,-z],[x,foot,-z],[x,h,-z],[u,k,-z]);
    face([x,h,z],[u,k,z],[u,k,-z],[x,h,-z]);
  }
  for(const s of [-1,1]){
    const x=s*edge,h=line[line.length-1][1];
    face([x,foot,s*z],[x,foot,-s*z],[x,h,-s*z],[x,h,s*z]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const ridge=new T.Mesh(g,new T.MeshStandardMaterial({color:0x505859}));
  ridge.applyMatrix4(group.matrix);ridge.castShadow=ridge.receiveShadow=true;root.add(ridge);
}
function cornerGateGable(T,root,group){
  const r=cornerGateRoof,top=cornerGateSlope(0)-r.thick/Math.cos(r.angle),base=3.19;
  const depth=(top-base)/Math.tan(r.angle),x=1.605;
  const a=[x,base,depth],b=[x,base,-depth],c=[x,top,0];
  const other=([,y,z])=>[-x,y,z],u=other(a),v=other(b),w=other(c);
  const g=new T.BufferGeometry();
  const faces=[a,b,c,u,w,v,a,c,w,a,w,u,b,v,w,b,w,c,a,u,v,a,v,b];
  g.setAttribute('position',new T.Float32BufferAttribute(faces.flat(),3));
  g.computeVertexNormals();
  const cap=new T.Mesh(g,new T.MeshStandardMaterial({color:0x753024}));
  cap.applyMatrix4(group.matrix);
  cap.castShadow=cap.receiveShadow=true;root.add(cap);
}
// 西南斜照只辨外侧浅框与暗色壁心，框宽与出墙深度推拟。框脚高于台上压石。
function wingPanelFrame(T,len){
  const points=[],half=len/2-.294;
  function rim(inset,z){
    const x=half-inset,y=.946-inset;
    return [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
  }
  // 四边共用角点，收坡止于红墙，不盖住团花外圈。
  const rims=[rim(0,.349),rim(.018,.384),rim(.089,.384),rim(.106,.349)];
  for(let i=1;i<rims.length;i++){
    const a=rims[i-1],b=rims[i];
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      points.push(...a[j],...a[k],...b[k],...a[j],...b[k],...b[j]);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
  const frame=new T.Mesh(g,new T.MeshStandardMaterial({color:0xc6bca8,roughness:.93}));
  frame.castShadow=frame.receiveShadow=true;
  return frame;
}
// 八字墙在山墙和角门承木处均沿南北线截断。d 是垂直墙心的距离，南为正。
const wingWallRoof={angle:.418,mid:.307,y:3.214,run:.345,thick:.0575,ridge:.1125,top:3.4865,
  edge:.145,pitch:.226,radius:.046};
const wingLip=wingWallRoof.mid+wingWallRoof.run*Math.cos(wingWallRoof.angle)+wingWallRoof.thick*Math.sin(wingWallRoof.angle);
const cornerFrame={lower:1.559,upper:1.673};
const wingWallRoofEnd=templeWing.door-cornerFrame.upper;
function wingTileTop(d){
  const r=wingWallRoof;
  return r.y+(r.mid-Math.abs(d))*Math.tan(r.angle)+r.thick/Math.cos(r.angle);
}
// 将东西两片斜墙镜像到同一坐标。先扣平脊和瓦面，再按到最近一垄的横距取筒瓦上缘。
function underWingWall(x,y,z){
  const w=templeWing,r=wingWallRoof;
  const normal=(z-w.z-(x-w.inner)*wingSlope)/wingSpan,d=Math.abs(normal);
  if(d>wingLip)return false;
  if(d<=r.ridge)return y<=r.top;
  const above=y-wingTileTop(d);
  if(above<=0)return true;
  const height=above*Math.cos(r.angle);
  if(height>r.radius)return false;
  const u=(x-(w.inner+w.outer)/2)*wingSpan+normal*wingSlope;
  const across=u-Math.round(u/r.pitch)*r.pitch;
  return across*across+height*height<=r.radius*r.radius;
}
function wingTiles(T,root,group,box,bar,s,len){
  const r=wingWallRoof,half=len/2,end=(wingWallRoofEnd-templeWing.inner)*wingSpan-half;
  const lip=wingLip,low=lip-2*r.thick*Math.sin(r.angle),y=wingTileTop(lip);
  const bottom=y-2*r.thick*Math.cos(r.angle),peak=wingTileTop(0)-2*r.thick/Math.cos(r.angle);
  // 一条折线贯穿瓦底、两坡和脊背，端面按斜墙投影切齐。
  const profile=[[-low,bottom],[-lip,y],[-r.ridge,wingTileTop(r.ridge)],[-r.ridge,r.top],
    [r.ridge,r.top],[r.ridge,wingTileTop(r.ridge)],[lip,y],[low,bottom],[0,peak]];
  const point=(u,[d,h])=>[s*(u+wingSlope*d),h,d],pos=[];
  function sweep(line,faces,left,right){
    const a=s>0?left:right,b=s>0?right:left;
    for(let i=0;i<line.length;i++){
      const m=line[i],n=line[(i+1)%line.length];
      const p=point(a,m),q=point(a,n),v=point(b,n),w=point(b,m);
      pos.push(...p,...q,...v,...p,...v,...w);
    }
    for(const [i,j,k] of faces){
      pos.push(...point(b,line[i]),...point(b,line[j]),...point(b,line[k]));
      pos.push(...point(a,line[i]),...point(a,line[k]),...point(a,line[j]));
    }
  }
  sweep(profile,[[0,1,2],[0,2,8],[8,2,5],[8,5,7],[7,5,6],[2,3,4],[2,4,5]],-half,end);
  // 斜墙两端顺山面封边。上口入脊脚，前端包住瓦口，留出筒瓦斜截的余量。
  for(const f of [-1,1]){
    const head=r.ridge-.008;
    const line=[[head,wingTileTop(head)+.06],[lip+.022,y+.05],
      [lip+.022,bottom-.014],[low-.006,bottom-.014],[head,wingTileTop(head)-.065]];
    for(const p of line)p[0]*=f;
    if(f<0)line.reverse();
    const faces=[[0,1,2],[0,2,3],[0,3,4]];
    sweep(line,faces,-half-.008,-half+r.edge);
    sweep(line,faces,end-r.edge,end+.008);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const cap=new T.Mesh(g,new T.MeshStandardMaterial({color:0x444c4e}));
  cap.applyMatrix4(group.matrix);cap.castShadow=cap.receiveShadow=true;root.add(cap);
  // 沿用原瓦距。瓦垄与檐口正交，端垄按各自与两山交点截短。
  const pitch=r.pitch;
  for(const f of [-1,1]){
    for(let j=-11;j<=11;j++){
      const u=j*pitch,k=f*wingSlope;
      // 垄心在坡面距离 d 处的沿墙投影为 u-k*d，取它与两条封边中线的交点。
      const a=(u+half-r.edge/2)/k,b=(u-end+r.edge/2)/k;
      const start=Math.max(.09,Math.min(a,b)),stop=Math.min(lip,Math.max(a,b));
      if(stop-start>.02)
        bar(0x5f6767,r.radius,[s*u,wingTileTop(start),f*start],[s*u,wingTileTop(stop),f*stop]);
      const edge=u-k*lip;
      if(edge>=-half+r.edge&&edge<=end-r.edge)
        bar(0x575e5e,.056,[s*u,y-.005,f*(lip-.032)],[s*u,y-.031,f*(lip+.025)]);
      const gap=edge+pitch/2;
      if(gap>-half+r.edge&&gap<end-r.edge)
        box(0x505657,s*(u+pitch/2),y-.054,f*lip,.106,.063,.048,f*r.angle);
    }
  }
}
function buildTempleWings(T,scene,unit){
  const w=templeWing,root=new T.Group();
  root.name='正觉寺 · 八字墙与左右角门';
  root.position.set(zhengTemple.x,0,zhengTemple.south);scene.add(root);
  const {box,bar,pivot,finish,group}=courtBuilder(T,root);
  const lotus=templeLotus(T);
  const a=unit.lods[0].geometry.attributes.position;
  // 97/0 南垣两端。原端柱整体平移会与门座相穿，按木柱、石座两条边分别收口。
  const timberEnd=w.door+wingPost.x+wingPost.timber/2;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i)*unit.ms[0],z=a.getZ(i)*unit.ms[10]+unit.ms[14];
    if(Math.abs(Math.abs(x)-10.50)<.46&&Math.abs(z-zhengTemple.south-w.wall)<.72){
      const j=i-(x<0?704:1264);
      const end=j>=152 ? (Math.abs(x)<10.5?timberEnd:14.80) : j>=8&&j<24?wingSeatEnd:timberEnd;
      a.setX(i,Math.sign(x)*end/unit.ms[0]);
    }
  }
  a.needsUpdate=true;
  const wood=0x753024;
  const dx=w.outer-w.inner,dz=w.wall-w.z,len=Math.hypot(dx,dz);
  const frame=wingPanelFrame(T,len);
  wingMasonry(T,root);
  for(const s of [-1,1]){
    pivot(s*(w.inner+w.outer)/2,0,(w.z+w.wall)/2,-s*Math.atan2(dz,dx));
    for(const [part,depth] of [[lotus.clone(),.35],[frame.clone(),0]]){
      part.position.set(0,1.848,depth);
      part.applyMatrix4(group.matrix);part.receiveShadow=true;root.add(part);
    }
    // 院内面没有同期近照，沿用原红框。
    for(const y of [.953,2.74])box(0xad5340,0,y,-.36,len-.44,.062,.052);
    for(const k of [-1,1])box(0xad5340,k*(len/2-.22),1.848,-.36,.064,1.845,.052);
    wingTiles(T,root,group,box,bar,s,len);
    pivot(s*w.door,cornerGateBase,w.wall);
    for(const f of [-1,1]){
      wingJamb(box,f);
      cornerGateLeaf(box,bar,f);
      cornerGateTiles(box,bar,f);
    }
    box(wood,0,2.843,0,2*cornerFrame.lower,.338,1.046);
    box(0x2a554e,0,3.1,0,2*cornerFrame.upper,.18,1.211);
    cornerGateGable(T,root,group);
    cornerGateRidge(T,root,group,box);
    pivot(s*w.door,0,w.wall);
    cornerGateLanding(box);
    for(const f of [-1,1])cornerGateSteps(box,f);
    cornerGatePath(box);
  }
  finish();
}
// 北门仍向院内敞开。以门枕内缘限定净口，门扇和上、下轴窝共用轴线。
const rearLeaf={axis:1.262,pin:.106,clear:1.166,end:1.256};
// 中条贯通两门枕，院内两排与甬路对缝，门外收向山脚草地。
const rearSill={half:1.88,depth:1.29,bed:.30,top:.101};
function rearSillHeight(z){
  const h=rearSill,d=Math.abs(z);
  if(d<=h.bed)return h.top;
  if(d<(h.depth+h.bed)/2)return z>0?.087:.079;
  return z>0?.072:.056;
}
function rearSillStones(box){
  const h=rearSill,w=rearLeaf.clear,center=rearPath.half-.16;
  box(0xbdb5a6,0,h.top/2,0,2*w-.006,h.top,h.bed*2-.006);
  for(const s of [-1,1]){
    const d=(h.depth-h.bed)/2;
    box(0xa8a092,s*(h.half+w)/2,.048,0,h.half-w-.006,.106,h.depth*2);
    for(let j=0;j<2;j++){
      const z=s*(h.bed+(j+.5)*d),y=rearSillHeight(z);
      box(j?0xc5bead:0xbab3a4,0,y-.05,z,2*center-.006,.1,d-.008);
      for(const side of [-1,1])
        box(0xaaa294,side*(center+w)/2,y-.05,z,w-center-.006,.1,d-.008);
    }
  }
}
// 北门和院墙小门进深不同。瓦板中心、倾角与厚度同时决定两山的收口。
const rearRoof={half:2.29,angle:.475,center:.522,y:3.521,thick:.138,length:1.195,
  ridge:3.876,span:2.38,lip:1.12,pitch:.216};
const rearPitch=Math.tan(rearRoof.angle);
const rearCrest=rearRoof.y+rearRoof.center*rearPitch+rearRoof.thick/(2*Math.cos(rearRoof.angle));
function rearTileTop(d){return rearCrest-d*rearPitch}
// 北门两侧短椽从枋边挑出，椽背沿瓦板下皮，椽头止于滴水以内。
function rearEaves(box,bar,side){
  const r=rearRoof,radius=.048;
  const axis=d=>rearTileTop(d)-(r.thick+radius)/Math.cos(r.angle)+.004;
  const inner=.643,outer=r.lip-.117,seat=.756;
  const top=axis(seat)-radius/Math.cos(r.angle)+.009;
  box(0x763124,0,top-.055,seat*side,4.22,.11,.169);
  for(const s of [-1,1]){
    const x=s*(zhengTemple.rearClear+.205);
    box(0x823628,x,top-.167,side*.641,.29,.114,.48);
    box(0x672e23,x,top-.256,side*.585,.225,.067,.349);
  }
  for(let j=-9;j<=9;j++){
    const x=j*r.pitch;
    bar(0x943b2b,radius,[x,axis(inner),side*inner],[x,axis(outer),side*outer]);
  }
}
function openZhengNorth(T,scene,unit){
  const gate=zhengTemple,source=unit.lods[0],geo=source.geometry;
  const a=geo.attributes.position,scale=unit.ms[0],half=a.getX(1)*scale;
  if(Math.abs(half-38.89)>.02||Math.abs(a.getZ(0)*unit.ms[10]+unit.ms[14]-585.75)>.02)return;
  const cut=gate.rearClear+.38;
  for(let i=0;i<7*8;i++)if(a.getX(i)>0)a.setX(i,-cut/scale);
  a.needsUpdate=true;
  // 原墙收至西门框；仅复制这七段的绘制范围，东半墙仍用原顶色和墙身。
  const wing=new T.BufferGeometry();
  wing.setIndex(geo.index);
  for(const [key,value] of Object.entries(geo.attributes))wing.setAttribute(key,value);
  wing.setDrawRange(0,7*36);
  const wall=new T.InstancedMesh(wing,source.material,1);
  const m=new T.Matrix4().fromArray(unit.ms);
  m.elements[12]+=half+cut;wall.setMatrixAt(0,m);
  wall.name='正觉寺 · 后门东墙';wall.castShadow=wall.receiveShadow=true;scene.add(wall);
  const root=new T.Group();root.name='正觉寺 · 北院园门';
  root.position.set(gate.x,0,gate.north);scene.add(root);
  const {box,bar,finish}=courtBuilder(T,root);
  const tile=0x42494a,stone=0xb6ae9e,red=0x88362a,wood=0x673126,r=rearRoof;
  rearSillStones(box);
  box(wood,0,2.994,0,3.68,.315,1.08);
  box(0x2e5751,0,3.229,0,4.22,.155,1.36);
  for(const side of [-1,1]){
    const x=side*(gate.rearClear+.205);
    box(stone,x,.315,0,.52,.53,1.22);
    box(red,x,1.755,0,.42,2.64,1.12);
    box(wood,x,2.775,0,.53,.18,1.34);
    const h=rearLeaf,u=side*h.axis,span=h.end-h.pin,mid=h.pin+span/2;
    const seat=2*(h.axis-h.clear);
    box(0x988d7b,u,.165,h.pin,seat,.13,.362);
    box(stone,u,.244,h.pin,seat-.012,.046,.245);
    box(wood,u,2.769,h.pin,seat,.144,.318);
    bar(wood,.057,[u,.226,h.pin],[u,2.803,h.pin]);
    for(const y of [.285,2.669])
      bar(0x51463b,.073,[u,y-.023,h.pin],[u,y+.023,h.pin]);
    // 轴头上下露出，门板避开门枕和上枋。横带的内缘与门枕对齐。
    for(let j=0;j<5;j++)
      box(j%2?red:0x8f3729,u,1.485,h.pin+(j+.5)*span/5,.103,2.336,span/5-.006);
    for(const y of [.426,1.42,2.526])
      box(wood,side*(h.clear+.024),y,mid,.048,.098,span-.014);
    box(tile,0,r.y,side*r.center,2*r.half,r.thick,r.length,side*r.angle);
    rearEaves(box,bar,side);
    for(let j=-10;j<=10;j++){
      const u=j*r.pitch,d=r.lip-.053;
      bar(0x606768,.052,[u,rearCrest,0],[u,rearTileTop(d),side*d]);
      bar(0x515a60,.069,[u,rearTileTop(d-.025),side*(d-.025)],
          [u,rearTileTop(r.lip),side*r.lip]);
      bar(0x353d42,.045,[u,rearTileTop(r.lip),side*r.lip],
          [u,rearTileTop(r.lip)-.005,side*(r.lip+.01)]);
      if(j<10)box(0x495156,u+r.pitch/2,rearTileTop(d)-.079,side*(d+.008),
        r.pitch-.064,.081,.094,side*r.angle);
    }
  }
  const peak=rearCrest-r.thick/Math.cos(r.angle)+.009;
  doorGableMesh(T,root,null,wood,1.935,3.304,peak,rearPitch);
  box(tile,0,r.ridge,0,2*r.span,.161,.25);
  finish();
}
// 山门内东西各一楼。楼位、层高、屋面曲线暂按现院宽度试排。
// 盛时图南北门间447格，双楼距山门约36格，各离轴约101格。
const templeTower={offset:23.02,z:678.9,base:4.12,wall:3.2};
const towerSteps={run:1.015,half:1.28,outer:1.44,levels:[.445,.305,.165]};
function towerCheek(d){return .493-.287*d/towerSteps.run}
function towerStair(T,root,box,s){
  const b=templeTower,h=towerSteps,depth=h.run/h.levels.length;
  // box 已转向院心。斜帮石单独挂在双楼的共同根节点上。
  for(const k of [-1,1]){
    stairCheek(T,root,s*(b.offset-b.base),k*(h.half+h.outer)/2,s>0?Math.PI:0,
      h.outer-h.half,h.run,towerCheek(0),towerCheek(h.run));
  }
  for(const [j,y] of h.levels.entries()){
    const mid=b.base+(j+.5)*depth;
    box(0x978e80,0,y/2,mid-.011,h.half*2+.034,y-.024,depth-.006);
    const joints=j%2?[-h.half,-.58,.58,h.half]:[-h.half,0,h.half];
    for(let i=1;i<joints.length;i++){
      const l=joints[i-1],r=joints[i];
      box((j+i)%2?0xc4bcac:0xcec6b6,(l+r)/2,y-.073,mid,r-l-.012,.146,depth);
    }
  }
}
// 楼内陈设依游戏净空试拟，回转截面逐段取色，外皮和端面共用口沿。
function towerVessel(T,root,x,y,profile,horizontal){
  const pos=[],colors=[],n=48;
  for(let i=1;i<profile.length;i++){
    const [r0,h0]=profile[i-1],[r1,h1,tone]=profile[i],c=new T.Color(tone);
    for(let j=0;j<n;j++){
      const p=(r,h,k)=>{
        const a=k*2*Math.PI/n;
        return [r*Math.cos(a),h,r*Math.sin(a)];
      };
      const a=p(r0,h0,j),b=p(r1,h1,j),d=p(r0,h0,j+1),e=p(r1,h1,j+1);
      pos.push(...a,...b,...e,...a,...e,...d);
      for(let k=0;k<6;k++)colors.push(c.r,c.g,c.b);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const body=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.74}));
  if(horizontal)body.rotation.z=-Math.PI/2;
  body.position.set(x,y,0);body.castShadow=body.receiveShadow=true;root.add(body);
}
// 鼓架按两道底木的位置取鼓腹下弧。与鼓腔共用 48 分圆及鼓腰折点。
function drumStand(T,root,x,box,profile){
  const faces=[],seat=6.58;
  const quad=(a,b,c,d)=>faces.push(...a,...b,...c,...a,...c,...d);
  for(const dir of [-1,1]){
    const z=dir*.58;
    box(0x6c2d21,0,5.34,z,2,.2,.23);
    for(const f of [-1,1]){
      box(0x85402a,f*.66,5.473,z,.252,.066,.218);
      box(0x793228,f*.66,5.611,z,.18,.21,.18);
    }
    box(0x6c2d21,dir*.66,5.571,0,.128,.112,.98);
    function edge(d,j){
      const i=profile.findIndex(([r,u])=>u>=d),[r,u]=profile[i-1],[s,v]=profile[i];
      const radius=r+(s-r)*(d-u)/(v-u),a=j*Math.PI/24;
      const w=radius*Math.sin(a),y=seat-radius*Math.cos(a);
      return [[x+dir*d,y,w],[x+dir*d,Math.min(y-.119,5.602+.145*Math.abs(w)),w]];
    }
    const cuts=[.465,.59,.695];
    for(let i=1;i<cuts.length;i++)for(let j=-8;j<8;j++){
      const [a,b]=edge(cuts[i-1],j),[c,d]=edge(cuts[i],j);
      const [e,f]=edge(cuts[i-1],j+1),[g,h]=edge(cuts[i],j+1);
      quad(a,c,g,e);quad(b,f,h,d);
      if(i===1)quad(a,e,f,b);
      if(i===2)quad(c,d,h,g);
      if(j===-8)quad(a,b,d,c);
      if(j===7)quad(e,g,h,f);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(faces,3));g.computeVertexNormals();
  const cradle=new T.Mesh(g,new T.MeshStandardMaterial({color:0x713326,side:T.DoubleSide}));
  cradle.castShadow=cradle.receiveShadow=true;root.add(cradle);
}
// 两楼朝院的闭门按原洞口试拟，门槛、门枕和铜环分别留出净距。
const towerDoor={outer:1.25,leaf:1.065,sill:3.41,foot:3.47,ring:3.512};
// 正面下两层止于门枕，压石退到抱框。相邻层交替用正面、侧面通长石压角。
const towerSkirt=templeTower.wall+.085;
function towerWallFoot(box){
  const wall=templeTower.wall;
  function row(low,high,r,turn,colors,n){
    const y=(low+high)/2,h=high-low,d=(wall+r)/2,w=r-wall;
    const end=turn?wall:r,side=turn?r:wall;
    function course(a,b,count,s,across){
      const step=(b-a)/count;
      for(let i=0;i<count;i++){
        const u=a+step*(i+.5),length=step-.008,c=colors[i%2];
        if(across)box(c,u,y,s*d,length,h,w);
        else box(c,s*d,y,u,w,h,length);
      }
    }
    for(const s of [-1,1]){
      course(-side,side,n,s,false);
      const stop=low<.752?towerDoor.outer+.022:towerDoor.outer;
      course(s<0?-end:stop,s<0?-stop:end,2,1,true);
    }
    course(-end,end,n,-1,true);
  }
  row(.48,.57,towerSkirt,false,[0x958c7d,0x9c9486],5);
  row(.57,.752,wall+.047,true,[0x857e73,0x8f887c],6);
  row(.752,.846,wall+.074,false,[0xb0a795,0xaaa18f],5);
  row(.846,.9,wall+.027,true,[0x988f80,0x918879],6);
}
function towerLeaves(box,bar,add){
  const h=towerDoor,wood=0x762b1d,metal=0xb18a46;
  box(0x472119,0,1.95,3.238,2.19,2.74,.10);
  box(0x5f271b,0,.578,3.299,h.leaf*2,.196,.222);
  box(wood,0,3.355,3.29,h.outer*2+.1,.205,.25);
  for(const s of [-1,1]){
    const post=s*(h.outer+h.leaf)/2;
    box(0xb2a896,post,.616,3.325,.229,.272,.29);
    box(wood,post,2.01,3.29,h.outer-h.leaf,2.516,.222);
    box(0x63261c,s*.535,1.96,3.3,1.044,2.576,.066);
    for(let i=0;i<4;i++)box(i%2?0x8a3021:0x913626,s*(.143+i*.261),1.96,3.333,.254,2.54,.061);
    for(const y of [.784,3.115])box(wood,s*.535,y,3.36,1.052,.138,.063);
    const x=s*.204;
    bar(0x89632c,.113,[x,1.76,3.36],[x,1.76,3.39]);
    bar(metal,.046,[x,1.76,3.39],[x,1.76,3.496]);
    add('ring',metal,x,1.672,3.47,.091,.104,.096);
  }
}
// 两楼台明沿用原轮廓。面院阶口在两条垂带处断缝，台身退进处补到梯帮。
function towerPlinth(box,stone){
  const w=templeTower.base,t=towerSteps.outer,inner=w-.31;
  box(0x928b80,0,.206,0,8,.292,8);
  box(0x827b70,0,.051,0,8.13,.086,8.13);
  box(0xa79f92,0,.339,0,8.15,.065,8.15);
  box(0x958d80,0,.411,0,8.21,.122,8.21);
  box(0x948c7e,0,.19,w-.065,2*t-.035,.32,.13);
  box(stone,0,.426,0,inner*2,.108,inner*2);
  for(const s of [-1,1]){
    const cuts=s>0?[-w,-t,-t/3,t/3,t,w]:[-w,-2.46,-.82,.82,2.46,w];
    for(let j=1;j<cuts.length;j++){
      const a=cuts[j-1],b=cuts[j];
      box(j%2?0xcec6b6:stone,(a+b)/2,.416,s*(w+inner)/2,b-a-.012,.128,w-inner-.01);
    }
    for(let j=0;j<5;j++)box(j%2?stone:0xcec6b6,s*(w+inner)/2,.416,
      inner*((j+.5)*2/5-1),w-inner-.01,.128,2*inner/5-.01);
  }
}
// 钟鼓楼两层共用的四坡折线，每行依次为离心距、正中瓦高、角端起翘。
const towerLower=[[4.87,4.16,.51],[4.18,4.31,.27],[3.55,4.55,.12],[2.53,5.13,0]];
const towerUpper=[[4.43,8.12,.61],[3.45,8.31,.31],[2.23,8.84,.15],[1.1,9.59,.05],[.08,10.46,0]];
function towerPoint([r,y,lift],u){return [r*u,y+lift*Math.abs(u)**3,r]}
// 取四坡中最高的遮挡面。先转回朝南的一坡，再按绘制时每格的对角线插值。
function underTowerRoof(x,y,z){
  const d=Math.max(Math.abs(x),Math.abs(z));
  if(d>towerLower[0][0])return false;
  if(d<=.08)return y<=10.46;
  const rows=d<=towerUpper[0][0]?towerUpper:towerLower;
  const across=d===Math.abs(z)?(z>0?x:-x):(x>0?-z:z);
  const u=12*across/d,i=Math.max(-12,Math.min(11,Math.floor(u)));
  const low=Math.abs(i/12)**3,high=Math.abs((i+1)/12)**3;
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j];
    if(d<b[0])continue;
    const t=(a[0]-d)/(a[0]-b[0]);
    // 梯形内由两行共同承担横向位移，先走内行，再走外行。
    const distance=(u-i)*d,inner=Math.min(distance,t*b[0]);
    const base=(1-t)*(a[1]+a[2]*low)+t*(b[1]+b[2]*low);
    return y<=base+(high-low)*(inner*b[2]/b[0]+(distance-inner)*a[2]/a[0]);
  }
  return false;
}
// 椽排在望板下面。中部直出，靠近角梁逐根外撇，角梁由相邻两坡共用。
function towerRafters(bar,rows,seat,folds,count){
  const radius=rows[0][0],straight=seat-.91;
  function point(row,u,drop){
    const [x,y,z]=towerPoint(row,u);
    return [x,y-drop,z];
  }
  for(let i=0;i<count;i++){
    const end=(2*(i+.5)/count-1)*(radius-.115);
    const base=Math.sign(end)*Math.min(straight,Math.abs(end));
    const spread=(end-base)/(radius-straight);
    let tip;
    for(let j=0;j<=folds;j++){
      const row=rows[j],r=row[0],u=(base+spread*(r-straight))/r;
      const next=point(row,u,.185);
      if(tip)bar(0x8d422c,.053,tip,next);
      else bar(0xb48752,.054,next,[next[0],next[1]-.006,next[2]+.028]);
      tip=next;
    }
  }
  for(let j=0;j<folds;j++)
    bar(0x602b22,.103,point(rows[j],1,.225),point(rows[j+1],1,.225));
}
// 下檐从墙顶分层出挑，正中和靠近翼角的椽尾按同一瓦坡分别垫高。
function towerLowerFrame(box){
  const row=towerLower[2],r=row[0];
  box(0x703427,0,4.222,3.47,6.06,.084,.19);
  for(let j=-9;j<=9;j++){
    const x=j*.32,top=towerPoint(row,x/r)[1]-.226;
    box(0x814131,x,(top+4.264)/2,3.49,.32,top-4.264,.16);
  }
  for(const k of [-1,1]){
    box(0x276258,3.28*k,4.307,3.48,.52,.254,.246);
    box(0x82452c,3.43*k,4.39,3.43,.218,.135,.218);
    for(const u of [1.16,2.78]){
      box(0x733126,k*u,3.696,3.311,.203,.267,.27);
      box(0x23534e,k*u,3.771,3.421,.386,.118,.406);
      box(0x286058,k*u,3.934,3.568,.239,.208,.672);
      box(0x71372a,k*u,4.061,3.805,.424,.105,.212);
    }
  }
}
function towerUpperFrame(box,bar){
  // 上檐第一折在楼板以外，向内延到顶板上方；翼角处由四根楼柱向两边出挑。
  const [edge,a,b]=towerUpper,t=(a[0]-3.19)/(a[0]-b[0]);
  const seat=a.map((v,i)=>v+(b[i]-v)*t);
  towerRafters(bar,[edge,a,seat],seat[0],2,30);
  for(const dir of [-1,1]){
    const x=dir*2.55;
    box(0x1e4c49,x,7.765,2.96,.29,.184,1.14);
    box(0x793829,x,7.909,3.27,.65,.124,.44);
    box(0x28605b,x,8.003,3.415,.48,.132,.221);
    box(0x753828,dir*3.17,8.301,3.17,.284,.163,.284);
    box(0x245852,dir*2.83,8.272,3.167,.462,.142,.216);
  }
  box(0x632f27,0,8.051,3.326,5.71,.109,.166);
}
// 筒瓦从檐口平行入坡，遇角脊即停，避免全坡瓦垄挤向宝顶。
function towerTiles(box,bar,rows,count){
  const edge=rows[0],r=edge[0],pitch=(r-.22)/count;
  for(let i=-count;i<=count;i++){
    const x=i*pitch,y=towerPoint(edge,x/r)[1];
    let p=[x,y+.016,r];
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j],z=Math.max(b[0],Math.abs(x));
      const t=(a[0]-z)/(a[0]-b[0]);
      const height=z===b[0]?towerPoint(b,x/z)[1]:(1-t)*(a[1]+a[2])+t*(b[1]+b[2]);
      const tip=[x,height+.016,z];
      bar(0x535b60,.048,p,tip);
      if(z===Math.abs(x))break;
      p=tip;
    }
    bar(0x606869,.071,[x,y+.01,r-.044],[x,y-.018,r+.098]);
    if(i<count){
      const u=x+pitch/2;
      box(0x495154,u,towerPoint(edge,u/r)[1]-.061,r+.043,.122,.086,.086,.24);
    }
  }
}
// 平座板面与原地栿、柱脚同高。四边的板头收入边框，角部留给通长边木。
function towerDeck(box){
  const half=3.47,inner=3.08,pitch=2*inner/21;
  box(0x483026,0,5.086,0,6.68,.132,6.68);
  for(let i=-10;i<=10;i++)
    box([0x80583e,0x845e45,0x79543f][(i+10)%3],i*pitch,5.196,0,pitch-.008,.088,2*inner-.008);
  for(const s of [-1,1]){
    const edge=s*(inner+half)/2;
    box(0x7c4631,0,5.196,edge,2*half,.088,half-inner);
    box(0x74402c,edge,5.196,0,half-inner,.088,2*inner-.006);
    box(0x692c22,0,5.064,s*3.405,6.94,.176,.13);
    box(0x692c22,s*3.405,5.064,0,.13,.176,6.68);
    // 挑木从楼身接至边木下，避开四角起翘的斜脊。
    for(let i=-4;i<=4;i++){
      box(0x753a28,i*.66,4.932,s*3.18,.154,.176,.524);
      box(0x753a28,s*3.18,4.932,i*.66,.524,.176,.154);
    }
  }
}
// 四面外栏共享角柱。栏板下留空，纵向小柱落在沿边地栿上。
function towerRails(box){
  const half=3.21,top=5.24,post=.085;
  box(0x763328,half,top+.459,half,2*post,.918,2*post);
  box(0x61291f,half,top+.075,half,.21,.15,.21);
  box(0x9d4030,half,top+.939,half,.203,.054,.203);
  box(0x7e3326,half,top+.982,half,.151,.036,.151);
  const run=2*(half-post);
  box(0x6c3024,0,top+.048,half,run,.096,.14);
  box(0x903528,0,5.53,half,run,.092,.102);
  box(0xa23e2f,0,6.06,half,run,.118,.139);
  for(let i=-4;i<=4;i++){
    const x=half*i/5;
    box(0x743026,x,5.668,half,.098,.668,.091);
    box(0x8c392a,x,5.369,half,.134,.07,.125);
  }
}
function buildTempleTowers(T,scene){
  const b=templeTower,root=new T.Group();
  root.name='正觉寺 · 钟鼓楼';
  root.position.set(zhengTemple.x,0,b.z);scene.add(root);
  const {pivot,box,bar,ball,add,finish}=courtBuilder(T,root);
  const stone=0xc4bcac,red=0x993828,dark=0x6c2d21,jade=0x295c55,grey=0x535b60;
  // 共用一套屋面。檐口四角起翘，下檐内缘止于楼身，上檐收至宝顶。
  const pos=[],lining=[];
  function roofBar(color,r,a,b){
    for(const s of [-1,1]){
      pivot(s*templeTower.offset,0,0);
      bar(color,r,a,b);
    }
  }
  function eaves(rows){
    for(let face=0;face<4;face++){
      const turn=([x,y,z])=>[[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][face];
      const at=(row,u)=>turn(towerPoint(row,u));
      const under=([x,y,z])=>[x,y-.142,z];
      for(let j=1;j<rows.length;j++){
        const a=rows[j-1],b=rows[j];
        for(let i=-12;i<12;i++){
          const u=i/12,v=(i+1)/12;
          pos.push(...at(a,u),...at(a,v),...at(b,v),...at(a,u),...at(b,v),...at(b,u));
          // 瓦底与瓦面共用分段和对角线。外沿封檐，内缘埋入楼身或顶板。
          const p=under(at(a,u)),q=under(at(a,v)),m=under(at(b,u)),n=under(at(b,v));
          lining.push(...p,...n,...q,...p,...m,...n);
          if(j===1){
            lining.push(...p,...q,...at(a,v),...p,...at(a,v),...at(a,u));
            roofBar(grey,.071,at(a,u),at(a,v));
          }
        }
        roofBar(0x687075,.11,at(a,1),at(b,1));
      }
    }
  }
  eaves(towerLower);
  eaves(towerUpper);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshStandardMaterial({color:0x394249,side:T.DoubleSide}));
  roof.castShadow=roof.receiveShadow=true;
  const deck=new T.BufferGeometry();
  deck.setAttribute('position',new T.Float32BufferAttribute(lining,3));deck.computeVertexNormals();
  const boards=new T.Mesh(deck,new T.MeshStandardMaterial({color:0x793e2d,side:T.DoubleSide}));
  boards.castShadow=boards.receiveShadow=true;
  roof.add(boards);
  for(const s of [-1,1]){
    const x=s*b.offset;
    const top=roof.clone();top.position.x=x;root.add(top);
    pivot(x,0,0,-s*Math.PI/2);
    towerPlinth(box,stone);
    towerStair(T,root,box,s);
    box(red,0,2.01875,0,6.4,3.0775,6.4);
    towerWallFoot(box);
    towerLeaves(box,bar,add);
    box(dark,0,3.51,0,6.536,.105,6.536);
    box(0x82412d,0,3.629,0,6.616,.133,6.616);
    box(0x24504c,0,3.741,0,6.718,.091,6.718);
    box(0x743227,0,3.825,0,6.85,.077,6.85);
    box(jade,0,4.02175,0,7.14,.3165,7.14);
    box(dark,0,4.55,0,5.94,1.03,5.94);
    towerDeck(box);
    for(const k of [-1,1])for(const l of [-1,1]){
      // 楼板上试排低木垫与圆箍，外沿距地栿 .34，柱身止于柱头承木。
      const u=k*2.55,v=l*2.55;
      box(0x58392b,u,5.266,v,.5,.052,.5);
      add('oct',0x804433,u,5.314,v,.243,.044,.243,0,Math.PI/8);
      add('rod',dark,u,5.373,v,.202,.074,.202);
      add('rod',0x9b4b34,u,5.416,v,.212,.026,.212);
      bar(red,.175,[u,5.429,v],[u,7.47,v]);
      box(jade,u,7.64,v,.73,.34,.73);
    }
    box(jade,0,7.97,0,6.37,.35,6.37);
    box(dark,0,8.17,0,6.68,.12,6.68);
    add('oct',grey,0,10.51,0,.46,.21,.46);
    ball(0x808383,0,10.88,0,.31,.43,.31);
    if(s===1){
      // 东钟：从内膛绕过钟唇至肩顶，钟纽穿销悬在梁下，不加无据的铭文。
      const bronze=0x796040,rim=0x9b8054,shade=0x483f31,iron=0x46443c;
      towerVessel(T,root,x,0,[
        [0,7.23],[.4,7.19,shade],[.6,7.06,shade],[.665,6.77,shade],[.727,6.09,shade],
        [.81,5.87,shade],[.91,5.72,shade],[.994,5.72,rim],[.994,5.78,rim],
        [.934,5.83,bronze],[.85,6.01,bronze],[.836,6.054,rim],[.81,6.064,rim],
        [.77,6.43,bronze],[.799,6.44,rim],[.798,6.475,rim],[.766,6.484,bronze],
        [.762,6.532,bronze],[.782,6.542,rim],[.78,6.56,rim],[.759,6.57,bronze],
        [.735,6.9,bronze],[.703,7.027,bronze],[.67,7.109,rim],[.57,7.208,bronze],
        [.397,7.285,bronze],[.319,7.298,rim],[.312,7.343,rim],[0,7.343,bronze]
      ],false);
      // 南北柱头之间各架一道横梁，悬钟梁落在两梁中部，梁底让过钟纽。
      for(const side of [-1,1]){
        const u=side*2.55;
        box(0x71332a,u,7.64,0,.34,.31,4.37);
        box(0x844232,u,7.453,0,.28,.064,4.37);
        box(jade,u-side*.116,7.527,0,.47,.172,.56);
        for(const end of [-1,1])
          box(0x256058,u,7.411,end*2.007,.48,.148,.356);
      }
      box(dark,0,7.704,0,4.76,.182,.35);
      box(iron,0,7.683,0,.126,.222,.398);
      for(const f of [-1,1]){
        box(iron,0,7.603,f*.215,.126,.382,.08);
        bar(iron,.076,[0,7.484,f*.257],[0,7.484,f*.275]);
        ball(rim,f*.216,7.345,0,.092,.067,.095);
      }
      bar(iron,.053,[0,7.484,-.284],[0,7.484,.284]);
      const loop=t=>[.216*Math.cos(t),7.342+.204*Math.sin(t),0];
      for(let j=0;j<16;j++)bar(rim,.053,loop(Math.PI*j/16),loop(Math.PI*(j+1)/16));
    }else{
      // 西鼓面向院心。蒙皮压在鼓腔两端，木架从两侧承托鼓腹。
      const skin=0xc79b6b,hide=0xb28254,lip=0x6d3827;
      const profile=[
        [0,-.98],[.81,-.98,skin],[.855,-.956,hide],[.9,-.806,hide],[.909,-.77,lip],
        [.941,-.59,red],[.975,-.31,red],[.99,0,red],[.975,.31,red],[.941,.59,red],
        [.909,.77,red],[.9,.806,lip],[.855,.956,hide],[.81,.98,hide],[0,.98,skin]
      ];
      towerVessel(T,root,x,6.58,profile,true);
      drumStand(T,root,x,box,profile);
      for(const k of [-1,1]){
        for(let j=0;j<36;j++){
          const a=j*Math.PI/18;
          ball(0x614536,.883*Math.cos(a),6.58+.883*Math.sin(a),k*.864,.032);
        }
      }
    }
    for(let j=0;j<4;j++){
      pivot(x,0,0,j*Math.PI/2);
      towerRafters(bar,towerLower,3.55,2,34);
      towerUpperFrame(box,bar);
      towerTiles(box,bar,towerLower,19);
      towerTiles(box,bar,towerUpper,17);
      towerLowerFrame(box);
      towerRails(box);
    }
  }
  finish();
}
// 图上双杆各在楼南。略让出檐口与杆座的间隙，不常挂节日用幡。
const templeMast={offset:templeTower.offset,z:templeTower.z+5.54,halfX:1.51,halfZ:.93,
  capX:.78,capZ:.56,shoeX:.503,shoeZ:.41,shaft:.18,stoneX:.462,pinX:.528};
function mastFoot(dx,dz){
  const m=templeMast;
  if(dx>m.halfX||dz>m.halfZ)return null;
  if((dx<m.stoneX&&dz<.295)||(dx<m.pinX&&dz<.123))return 2.055;
  if(dx>=m.shaft&&dx<m.shoeX&&dz<m.shoeZ)return .634;
  if(dx<m.capX&&dz<m.capZ)return .44;
  return dx<=m.halfX-.08&&dz<=m.halfZ-.08 ? .25 : .13;
}
function mastBase(box,m,stone){
  // 外沿一圈低石，条石顺长边错缝。中央压石仍承两块夹杆石。
  const a=m.halfX-.08,b=m.halfZ-.08;
  box(0x80796e,0,.023,0,2*m.halfX,.138,2*m.halfZ);
  box(0x968e80,0,.111,0,2*m.halfX,.038,2*m.halfZ);
  box(0x8b8479,0,.179,0,2*a,.098,2*b);
  for(let i=0;i<3;i++){
    const cuts=i===1?[-a,0,a]:[-a,-a/3,a/3,a];
    for(let j=1;j<cuts.length;j++){
      const x=cuts[j-1],d=cuts[j]-x;
      box((i+j)%2?0xb5ac9b:stone,x+d/2,.192,(i-1)*2*b/3,d-.011,.116,2*b/3-.01);
    }
  }
  box(0x9a9285,0,.274,0,1.51,.048,1.076);
  box(0x887e71,0,.335,0,1.42,.074,1.002);
  for(const s of [-1,1])
    box(stone,s*(m.capX+.004)/2,.406,0,m.capX-.004,.068,2*m.capZ);
}
// 横路北缘在两掖门的纵路口断开，南缘在山门北阶及垂带前退收。
function towerCrossing(box,s){
  const b=templeTower,k=kingCourt,w=towerPath;
  const cuts=[sanWalk.half,kingStair.outer,k.gate-1,k.gate+1,w.end];
  for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],d=cuts[j]-a,n=Math.ceil(d/1.27);
    const north=j===3?-w.half:-w.half+.16,south=j===1?kingWalk.end-b.z:w.half-.16;
    function stone(x0,x1,z0,z1,c){
      box(c,s*(x0+x1)/2,.063,(z0+z1)/2,x1-x0-.011,.018,z1-z0-.011);
    }
    const end=j===1?south:w.half;
    box(0x938c80,s*(a+d/2),.023,(end-w.half)/2,d,.076,end+w.half);
    for(let i=0;i<n;i++){
      const l=a+i*d/n,r=a+(i+1)*d/n;
      if(j!==3)stone(l,r,-w.half,north,0xa49b8c);
      if(j!==1)stone(l,r,south,w.half,0xa49b8c);
      stone(l,r,north,0,i%2?0xc9bfae:0xd0c7b6);
      stone(l,r,0,south,i%2?0xd0c7b6:0xc5beaf);
    }
  }
}
// 夹杆石从压石上分立，圆头只取上半弧，避免整圆与下方石身同面。
function mastCheeks(T,root,s,box,bar,m,stone,iron){
  const pos=[],r=.295,y=1.76;
  for(const k of [-1,1]){
    const inner=m.shaft,outer=m.stoneX;
    box(0xaba393,k*(inner+m.shoeX)/2,.508,0,m.shoeX-inner,.136,2*m.shoeZ);
    box(0xbab09e,k*(inner+.485)/2,.605,0,.485-inner,.058,.72);
    box(stone,k*(inner+outer)/2,(y+.634)/2,0,outer-inner,y-.634,2*r);
    const point=(x,a,radius=r)=>[s*m.offset+k*x,y+radius*Math.sin(a),m.z-templeTower.z+radius*Math.cos(a)];
    const l=point(inner,0,0),h=point(outer,0,0);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
      const p=point(inner,a),q=point(inner,b),u=point(outer,a),v=point(outer,b);
      pos.push(...p,...u,...v,...p,...v,...q,...l,...p,...q,...h,...v,...u);
    }
    bar(0x645d52,.123,[k*outer,1.46,0],[k*.49,1.46,0]);
    bar(iron,.084,[k*.49,1.46,0],[k*m.pinX,1.46,0],'oct');
  }
  bar(iron,.065,[-m.stoneX,1.46,0],[m.stoneX,1.46,0]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  const caps=new T.Mesh(geo,new T.MeshStandardMaterial({color:stone,side:T.DoubleSide}));
  caps.castShadow=caps.receiveShadow=true;root.add(caps);
}
// 旗杆位置有图，横木、滑轮与下方系绳做法均试拟。绳绕轮折返，不常悬幡。
function mastLine(bar,add,wood,iron){
  const cord=0x987950,x=.32,top=11.378,r=.057;
  bar(wood,.064,[-.42,11.54,0],[.42,11.54,0]);
  for(const s of [-1,1]){
    const z=s*.044;
    bar(iron,.074,[s*.373,11.54,0],[s*.426,11.54,0]);
    bar(iron,.024,[x,11.52,z],[x,top,z]);
    bar(iron,.125,[0,11.54+s*.062,0],[0,11.54+s*.117,0]);
  }
  bar(0x69533b,.049,[x,top,-.026],[x,top,.026]);
  bar(iron,.019,[x,top,-.078],[x,top,.078]);
  const at=t=>[x+r*Math.cos(t),top+r*Math.sin(t),0];
  for(let j=0;j<8;j++)bar(cord,.013,at(j*Math.PI/8),at((j+1)*Math.PI/8));
  bar(iron,.034,[.164,2.2,0],[.361,2.2,0]);
  bar(iron,.023,[.324,2.106,0],[.324,2.341,0]);
  bar(cord,.013,at(0),[.343,2.237,0]);
  bar(cord,.013,at(Math.PI),[.288,2.237,0]);
  for(let j=-1;j<=1;j++)
    add('ring',cord,.29+j*.03,2.2,0,.049,.049,.164,0,Math.PI/2);
}
function buildTempleForecourt(T,scene,pines){
  const b=templeTower,m=templeMast,root=new T.Group();
  root.name='正觉寺 · 楼前旗杆与石路';
  root.position.set(zhengTemple.x,0,b.z);scene.add(root);
  const {pivot,box,bar,ball,add,finish}=courtBuilder(T,root);
  const stone=0xc2b9a7,iron=0x494642,wood=0x87432a;
  for(const s of [-1,1]){
    towerCrossing(box,s);
    pivot(s*m.offset,0,m.z-b.z);
    // 图上杆下为横长矩形。条石横铺，中央夹杆，南北留出绕行处。
    mastBase(box,m,stone);
    mastCheeks(T,root,s,box,bar,m,stone,iron);
    add('tapered',wood,0,6.34,0,m.shaft,11.8,m.shaft);
    for(const y of [2.2,6.2,10.1,11.9]){
      const r=.2-.006*y;
      add('rod',iron,0,y,0,r,.115,r);
    }
    mastLine(bar,add,wood,iron);
    add('rod',0x795838,0,12.116,0,.137,.073,.137);
    add('oct',0xa17d4a,0,12.178,0,.152,.062,.152);
    ball(0xa88955,0,12.34,0,.168,.24,.168);
    pivot();
  }
  finish();
}
// 天王殿按五间插在双楼北侧，暂用单檐歇山。敞开明间供中路通行。
// 北门至天王殿约367格，图宽约65格，依现有南北门距校正台明宽度。
const kingHall={z:668.97,plan:.73,columns:[1.98,5.62,8.93],front:4.21};
// 据 0/30 矩阵换算，横纵尚未乘 plan。首级含出沿，外口与北甬路共线。
const kingStair={head:5.35339,toe:7.02048,half:5.70788,outer:6.01008,run:.33071,steps:5,blocks:6};
function kingTreadHeight(i){return .78023-i*.1455}
// 天王殿、山门同取 0/30。此处只接收扣除各自平面缩放的距离。
function kingStairHeight(x,d,h=kingStair){
  if(x>=h.outer||d<h.head||d>=h.toe)return null;
  if(x>=h.half)return kingCheekHeight(d);
  const i=h.steps-1-Math.floor((h.toe-d)/h.run);
  return kingTreadHeight(Math.max(0,i));
}
function kingCheekHeight(d){
  const h=kingStair;
  return kingTreadHeight(0)+.064-.60*(d-h.head)/(h.toe-h.head);
}
function kingSteps(T,root,box,side,h=kingStair){
  const slab=2*h.half/h.blocks;
  const tones=[0xd2c7b4,0xd8cebd,0xd6cbb9];
  // 垂带随踏石齐头收脚，台身伸入两侧盖石的退收处。
  for(const s of [-1,1])stairCheek(T,root,s*(h.half+h.outer)/2,side*h.head,
    -side*Math.PI/2,h.outer-h.half,h.toe-h.head,kingCheekHeight(h.head),kingCheekHeight(h.toe));
  for(let i=0;i<h.steps;i++){
    const end=h.toe-(h.steps-1-i)*h.run,start=i?end-h.run:h.head;
    const top=kingTreadHeight(i),depth=end-start;
    // 灰底退入踏石，错缝的踏面和踢面在同一块上。
    box(0x988f80,0,(top+.04)/2,side*((start+end)/2-.01),2*h.half+.034,top-.064,depth-.004);
    const shift=i%2*.5;
    for(let j=0;j<h.blocks+shift;j++){
      const l=Math.max(-h.half,(j-shift)*slab-h.half);
      const edge=Math.min(h.half,(j+1-shift)*slab-h.half);
      box(tones[(i+j)%3],(l+edge)/2,top-.079,side*(start+end)/2,edge-l-.012,.158,depth);
    }
  }
}
// 天王殿按原柱网留圆础。础脚、鼓身和上口分层，碰撞按最宽一圈取值。
const kingFoot=.321;
function kingPost(bar,x,z){
  bar(0xb4ab9b,kingFoot,[x,.80,z],[x,.876,z]);
  bar(0xd0c7b6,.295,[x,.876,z],[x,.914,z]);
  bar(0xc4bba9,.254,[x,.914,z],[x,1.035,z]);
  bar(0xd6cdbb,.267,[x,1.035,z],[x,1.07,z]);
  bar(0x923426,.184,[x,1.07,z],[x,4.92,z]);
}
// 窗下压石略出下槛，端部伸入圆础弧面，四扇按柱内净距排布。
const kingSill=.187;
function kingWindow(box,x,z,span){
  const clear=span-.32,step=clear/4,wood=0x783023;
  const base=span-2*Math.sqrt(kingFoot**2-kingSill**2);
  box(0xb1a798,x,.896,z,base,.192,.322);
  box(0xcac1b2,x,1.031,z,base+.07,.078,2*kingSill);
  box(wood,x,1.133,z,clear,.126,.278);
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*step;
    box(0x923426,u,1.65,z,step-.023,.908,.145);
    box(0x762d20,u,1.65,z,step-.182,.682,.165);
    box(0xdbc59c,u,3.215,z,step-.072,2.166,.094);
    for(const s of [-1,1])box(wood,u+s*(step-.086)/2,2.752,z,.076,3.112,.217);
    for(let j=-1;j<=1;j++)box(wood,u+j*(step-.144)/4,3.19,z,.031,2.12,.16);
    for(const y of [1.252,2.15,3.69,4.27])box(wood,u,y,z,step-.01,.095,.23);
  }
}
function atKingFront(x,z){
  const h=kingHall,d=z-h.front;
  if(Math.abs(d)>kingFoot)return false;
  if(x>=h.columns[0]&&x<=h.columns[2]&&Math.abs(d)<=kingSill)return true;
  return h.columns.some(p=>(x-p)**2+d*d<=kingFoot*kingFoot);
}
// 明间双扇向内开，轴心与半扇宽一致，枕石外侧止于圆础前。
const kingLeaf={axis:1.51,inset:.22,half:.12};
function kingOpenDoor(box,bar,s,dir){
  const h=kingHall,l=kingLeaf,z=s*h.front,x=dir*l.axis,pin=z-s*l.inset;
  const gap=h.columns[0]-kingFoot-l.axis,wood=0x742b20;
  box(0xc8beac,x,.87,z-s*.094,.27,.14,.55);
  box(wood,x+dir*gap/2,1.005,z,gap,.13,.218);
  const width=h.columns[0]-.15-l.axis;
  box(wood,x+dir*width/2,2.695,z,width,3.25,.218);
  box(0xa14330,x+dir*.06,2.63,z+s*.125,.095,3.38,.032);
  box(wood,x,4.31,pin,.32,.155,.53);
  bar(0x59261c,.078,[x,.94,pin],[x,4.24,pin]);
  const mid=pin-s*l.axis/2;
  box(0x923426,x,2.60,mid,.13,3.25,l.axis);
  for(const end of [.072,l.axis-.072])box(wood,x,2.60,pin-s*end,.18,3.25,.144);
  for(const y of [1.05,2.07,3.66,4.15])box(wood,x,y,mid,2*l.half,.15,l.axis-.288);
  box(0xa18147,x-dir*.092,2.5,pin-s*(l.axis-.24),.073,.16,.124);
}
function atKingDoor(x,z){
  const l=kingLeaf,d=kingHall.front-z;
  return (d>=-.181&&d<=.369&&x>=l.axis-.135&&x<=kingHall.columns[0]-.15)||
    (d>=l.inset&&d<=l.inset+l.axis&&Math.abs(x-l.axis)<=.13);
}
// 山墙下碱两端随圆础收短，横墙相接处给两侧的石面分别收头。
const kingSide={cap:.244,join:.27/kingHall.plan};
function kingSideWall(box,s){
  const h=kingHall,w=kingSide,x=s*h.columns[2];
  box(0x923426,x,3.24,0,.34,3.90,2*(h.front-.075));
  box(0x9b9386,x,1.042,0,.348,.484,2*(h.front-.23));
  for(const [n,y,dy,r,c,foot] of [[2,.854,.108,.236,0xb8af9f,kingFoot],
    [3,.985,.154,.211,0xc1b7a7,.295],[2,1.132,.14,.208,0xb5ab9b,.184],
    [3,1.246,.088,w.cap,0xd3caba,.184]]){
    const end=h.front-Math.sqrt(Math.max(0,foot*foot-r*r))-.014;
    const step=(end-w.join)/n;
    for(const dir of [-1,1])for(let j=0;j<n;j++)
      box(c,x,y,dir*(w.join+(j+.5)*step),2*r,dy,step-.013);
    box(c,x-s*r/2,y,0,r,dy,w.join*2-.01);
  }
}
function buildKingHall(T,scene,units){
  const h=kingHall,root=new T.Group();
  templeShell(T,scene,units,h.z,1,'正觉寺 · 天王殿台基与单檐',h.plan);
  root.name='正觉寺 · 五间天王殿';
  root.scale.set(h.plan,1,h.plan);
  root.position.set(zhengTemple.x,0,h.z);scene.add(root);
  const {box,bar,finish}=courtBuilder(T,root);
  const stile=0x783023,green=0x225451;
  for(const s of [-1,1]){
    kingSteps(T,root,box,s);
    kingSideWall(box,s);
    box(green,s*h.columns[2],5.03,0,.55,.43,8.82);
    const z=s*h.front;
    box(green,0,4.99,z,18.46,.48,.52);
    box(0x967546,0,4.78,z,18.47,.052,.55);
    box(stile,0,4.53,z,17.86,.42,.27);
    for(const dir of [-1,1]){
      for(const x of h.columns){
        kingPost(bar,dir*x,z);
        box(green,dir*x,4.72,z,.65,.23,.62);
      }
      // 两次间和梢间分四扇，槛窗下设红色裙板。
      for(let k=0;k<2;k++){
        const a=h.columns[k],w=h.columns[k+1]-a,x=dir*(a+w/2);
        kingWindow(box,x,z,w);
      }
      kingOpenDoor(box,bar,s,dir);
    }
  }
  box(0x624432,0,5.19,0,17.96,.12,8.51);
  finish();
}
// 正觉寺：按图录中轴顺序分开各殿。以下尺寸以院宽拟合，非实测米数。
// 盛时平面图南北门间约447格。三圣殿距北门约238格，台明宽约110格。
const sanHall={z:639.5,scaleX:.86,half:14.75,depth:7.48,top:1.12,posts:[2.14,6.08,9.82,13.25]};
// 盛时图纸上月台约宽87、前出23格，图未分出阶级。取近似比例，阶脚止于横路北沿。
const sanTerrace={half:9.9,depth:4.33,step:.34,count:7,rise:.15,clear:3.59,railX:3.26};
function sanStepTop(i){return sanHall.top-sanTerrace.rise*i}
// 正殿横向缩放，栏杆按世界坐标布置。帮石中线取望柱心，内缘贴踏面。
const sanStrip=2*(sanTerrace.railX/sanHall.scaleX-sanTerrace.clear);
const sanLip=sanHall.depth+sanTerrace.depth;
const sanToe=sanLip+sanTerrace.count*sanTerrace.step;
const templeYellow=[0xc1842d,0xd99e40,0xb0792e];
const sanRoof={w:15.65,d:8.31,y:7.05,rise:4.95,ridge:7.42};
const annexRoof={w:6.47,d:3.18,y:5.99,rise:1.91,ridge:3.55};
function hipLift(rise,t,u){
  return rise*(.39*t+.61*t*t)+.135*rise*Math.pow(Math.abs(u),5)*(1-t)**2;
}
// 从檐口向正脊反求所在瓦坡。角部取两坡先到的一面，同垂脊共用起翘量。
function underSanHip(r,x,y,z){
  if(x>r.w||z>r.d||y>r.y+r.rise)return false;
  if(y<=r.y)return true;
  const end=(r.w-x)/(r.w-r.ridge),side=1-z/r.d,t=Math.min(end,side);
  const u=end<side ? z/(r.d*(1-t)) : x/(r.w-(r.w-r.ridge)*t);
  return y<=r.y+hipLift(r.rise,t,u);
}
// 正殿北檐截过抱厦南坡。由前后进深和横向缩放求交线，不以柱距代替瓦面宽度。
function sanRoofJoint(){
  const r=annexRoof,t=1-(sanHall.z-sanRoof.d-annexCenter)/r.d;
  const half=r.w-(r.w-r.ridge)*t;
  return {t,half,base:x=>r.y+hipLift(r.rise,t,x/half)};
}
// 以檐口、四条垂脊和正脊放样。瓦垄从檐口上收，到相交的垂脊截止。
function templeHip(T,root,parts,{w,d,y,rise,ridge},palette,joinedHalf=0){
  const {bar,ball}=parts,verts=[],colors=[];
  const joint=sanRoofJoint();
  const tile=new T.Color(palette[0]),light=new T.Color(palette[1]),edge=palette[2];
  function quad(a,b,c,e,color){
    verts.push(...a,...b,...c,...a,...c,...e);
    for(let j=0;j<6;j++)colors.push(color.r,color.g,color.b);
  }
  for(let side=0;side<4;side++){
    const sign=side<2?1:-1,across=side%2===0;
    const half=across?w:d,end=across?ridge:0,run=across?d:w-ridge;
    function at(t,u){
      const span=half+(end-half)*t,along=u*span;
      const lift=hipLift(rise,t,u);
      const out=(across?d:w)-run*t;
      return across?[sign*along,y+lift,sign*out]:[sign*out,y+lift,-sign*along];
    }
    const n=Math.ceil(half/.24);
    for(let j=0;j<8;j++){
      const t=j/8,b=(j+1)/8;
      const start=joinedHalf&&(side===0||side===3)?Math.max(t,joint.t):t;
      if(start<b)bar(edge,.115,at(start,1),at(b,1));
      for(let i=-n;i<n;i++){
        const l=i/n,h=(i+1)/n;
        quad(at(t,l),at(t,h),at(b,h),at(b,l),i%2?tile:light);
        if(!j){
          const a=at(0,l),c=at(0,h);
          // 抱厦南面在殿内，外挑部分保留瓦头和檐边。
          if(side===0&&joinedHalf&&Math.abs((a[0]+c[0])/2)<joinedHalf)continue;
          if(side===2&&!joinedHalf){
            // 交界处改用连续封边，贴入下坡一小段，避免筒瓦端头横穿垂脊。
            const x=a[0]*sanHall.scaleX,v=c[0]*sanHall.scaleX;
            if(Math.abs((x+v)/2)<=joint.half+.1){
              quad(c,a,[a[0],joint.base(x)-.035,a[2]],[c[0],joint.base(v)-.035,c[2]],light);
              continue;
            }
          }
          quad(c,a,[a[0],a[1]-.18,a[2]],[c[0],c[1]-.18,c[2]],tile);
          if(side!==2||joinedHalf||Math.abs(a[0]*sanHall.scaleX)>joint.half+.19)ball(edge,...a,.093);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  roof.castShadow=roof.receiveShadow=true;root.add(roof);
  if(ridge>0){
    const peak=y+rise;
    bar(edge,.18,[-ridge,peak,0],[ridge,peak,0]);
    for(const s of [-1,1]){
      const x=ridge*s;
      bar(edge,.245,[x,peak-.08,0],[x+s*.16,peak+.43,0]);
      bar(edge,.14,[x+s*.16,peak+.43,0],[x-s*.26,peak+.61,0]);
    }
  }
}
function templeLattice(parts,x,z,width,bottom,top,door){
  const {box}=parts,wood=0x803526,step=width/4;
  const sill=bottom+(top-bottom)*(door ? .36:.43);
  box(0x9d3a2b,x,(bottom+sill)/2,z,width,sill-bottom,.18);
  box(0xd1bc93,x,(sill+top)/2,z,width,top-sill,.095);
  for(let i=0;i<=16;i++){
    const main=i%4===0,a=main?bottom:sill;
    box(wood,x+step*(i/4-2),(a+top)/2,z,main ? .086:.033,top-a,main ? .235:.145);
  }
  for(const y of [sill,top-.5,top])box(wood,x,y,z,width,.093,.22);
  for(let j=0;j<4;j++)box(wood,x+step*(j-1.5),(bottom+sill)/2,z,step-.21,sill-bottom-.3,.217);
}
// 台上方础依世界坐标取方，补偿正殿根组的横向缩放。
const sanFoot=.36;
function sanPostSeat(p,x,z){
  const h=sanHall,y=h.top;
  p.box(0xbab1a2,x,y+.059,z,2*sanFoot/h.scaleX,.118,2*sanFoot);
  p.bar(0xd7cebe,.337,[x,y+.118,z],[x,y+.172,z]);
  p.bar(0xcac1b1,.299,[x,y+.172,z],[x,y+.30,z]);
  p.bar(0xdad1bf,.31,[x,y+.30,z],[x,y+.34,z]);
}
function atSanFoot(x,z){
  const h=sanHall;
  return Math.abs(Math.abs(z-h.z)-5.74)<=sanFoot&&
    h.posts.some(post=>Math.abs(x-post*h.scaleX)<=sanFoot);
}
function sanBay(p,x,z,span,door){
  const h=sanHall,clear=span-2*sanFoot/h.scaleX;
  // 下槛止于柱脚之间，外两间的石脚、木槛分层，次间保留低槛。
  const rise=door?.13:.36;
  if(!door){
    p.box(0xb8ae9e,x,h.top+.093,z,clear,.186,.30);
    p.box(0xd2c7b5,x,h.top+.217,z,clear,.062,.33);
  }
  const low=door?0:.248;
  p.box(0x742d22,x,h.top+(rise+low)/2,z,clear,rise-low,.254);
  templeLattice(p,x,z,span-.22,h.top+rise,5.73,door);
}
// 明间向殿内开。转轴与方础相让，门扇进深按半个轴距换算到世界坐标。
const sanLeaf={axis:1.565,edge:.12,inset:.17,frame:.09};
function sanOpenLeaf(p,dir,s){
  const h=sanHall,l=sanLeaf,x=dir*l.axis,pin=s*(5.74-l.inset);
  const len=l.axis*h.scaleX,mid=pin-s*len/2,wood=0x762d22;
  // 抱框收进圆柱，下抵门枕。门枕外缘留给方础，内侧避开转轴。
  const z=s*5.74,outer=h.posts[0]-.16,span=outer-l.axis;
  const toe=h.posts[0]-sanFoot/h.scaleX-l.axis;
  p.box(0xd2c8b7,x,h.top+.06,pin+s*.125,.28,.12,.54);
  p.box(wood,x+dir*toe/2,h.top+.23,z,toe,.22,2*l.frame);
  p.box(wood,x+dir*span/2,3.5825,z,span,4.245,2*l.frame);
  p.box(0x9b402e,x+dir*.067,3.4025,z+s*(l.frame+.016),.10,4.325,.032);
  p.box(wood,x,5.64,pin,.36,.15,.56);
  p.bar(0x5d291d,.077,[x,h.top+.12,pin],[x,5.57,pin]);
  p.box(0x9a392b,x,3.41,mid,.125,4.26,len);
  for(const end of [.07,len-.07])p.box(wood,x,3.41,pin-s*end,.20,4.26,.14);
  for(const y of [1.40,2.62,4.63,5.42])
    p.box(wood,x,y,mid,2*l.edge,.16,len-.28);
}
// 山墙下碱夹在南北两座方础之间。墙身在石面以上收至角柱。
const sanWall={half:5.74-sanFoot,cap:.275};
function sanSideWall(p,s){
  const h=sanHall,x=h.posts[3]*s,w=sanWall,base=h.top;
  const top=base+.54;
  p.box(0x9a392b,x,(top+6.70)/2,0,.34,6.70-top,2*(5.74-.18));
  for(const end of [-1,1])
    p.box(0x9a392b,x,(top+base+.12)/2,end*(w.half+.09),.34,.42,.18);
  p.box(0x9e968b,x,base+.225,0,.40,.45,2*w.half);
  for(const [count,y,dy,width,c] of [[7,.074,.148,.50,0xb7ae9f],
    [8,.297,.298,.46,0xc6bcac],[7,.495,.09,2*w.cap,0xd7cebe]]){
    const span=2*w.half/count;
    for(let i=0;i<count;i++)
      p.box(c,x,base+y,span*(i+.5)-w.half,width,dy,span-.009);
  }
}
// 南檐通排。北檐在抱厦两侧分别起排，连檐内收处也要避开向外展开的垂脊。
function sanLongEaves(p,s){
  const r=sanRoof,posts=sanHall.posts,corner=posts[3];
  const end=x=>x+Math.sign(x)*(r.w-.12-corner)*Math.max(0,(Math.abs(x)-posts[2])/(corner-posts[2]));
  const edge=x=>r.y+hipLift(r.rise,0,x/r.w);
  const seat=s*6.79,tip=s*(r.d-.093);
  const slope=(annexRoof.w-annexRoof.ridge)/annexRoof.d;
  const gap=s<0?(sanRoofJoint().half+.223*slope+.15)/sanHall.scaleX:0;
  const supports=gap?posts.slice(1):posts;
  const xs=gap?[gap,...posts.slice(2)]:posts;
  for(const dir of [-1,1])for(const post of supports){
    const x=dir*post;
    p.box(0x85422a,x,6.79,seat,.84,.18,.23);
    p.box(0x26635c,x,6.894,seat,.99,.094,.29);
  }
  const span=corner+.3-gap;
  if(gap){
    for(const dir of [-1,1])p.box(0x633425,dir*(gap+span/2),6.958,seat,span,.103,.165);
  }else p.box(0x633425,0,6.958,seat,2*span,.103,.165);
  const line=xs.map(x=>-x).reverse().concat(xs);
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    if(gap&&a<0&&b>0)continue;
    const count=Math.ceil((end(b)-end(a))*sanHall.scaleX/.269);
    for(let j=0;j<count;j++){
      const x=a+(b-a)*(j+.5)/count,u=end(x),y=edge(u)-.184;
      const foot=x+Math.sign(x)*(14.22-corner)*Math.max(0,(Math.abs(x)-posts[2])/(corner-posts[2]));
      p.bar(0x963c2d,.077,[foot,7.055,seat-s*.06],[u,y,tip]);
      p.bar(0xc79b5c,.066,[u,y,tip-s*.01],[u,y,tip+s*.042]);
      const l=end(a+(b-a)*j/count),v=end(a+(b-a)*(j+1)/count);
      p.bar(0x703225,.074,[l,edge(l)-.096,tip-s*.13],[v,edge(v)-.096,tip-s*.13]);
    }
  }
}
// 两山的承木横出至角梁，南北檐共用梁头。沿进深排椽，靠角处向两端展开。
function sanSideEaves(p,s){
  const r=sanRoof,corner=sanHall.posts[3],seat=14.22,tip=r.w-.108;
  const edge=z=>r.y+hipLift(r.rise,0,z/r.d);
  const end=z=>z+Math.sign(z)*(r.d-.14-6.79)*Math.max(0,(Math.abs(z)-3.4)/(6.79-3.4));
  for(const z of [-5.74,-2.87,0,2.87,5.74]){
    p.box(0x27544f,s*(corner+seat)/2,6.76,z,seat-corner+.36,.37,.53);
    p.box(0x85422a,s*seat,6.79,z,.23,.18,.72);
    p.box(0x26635c,s*seat,6.894,z,.29,.094,.85);
  }
  p.box(0x633425,s*seat,6.958,0,.165,.103,13.58);
  for(const dir of [-1,1]){
    p.box(0x633425,s*(corner+.3+seat)/2,6.958,dir*6.79,seat-corner-.3,.103,.165);
    p.bar(0x265650,.125,[s*corner,6.87,dir*5.74],[s*seat,7.01,dir*6.79]);
    p.bar(0x265650,.125,[s*seat,7.01,dir*6.79],[s*(r.w-.086),edge(r.d-.06)-.198,dir*(r.d-.093)]);
  }
  for(let i=-2;i<2;i++){
    const a=i*3.395,b=a+3.395,n=Math.ceil((end(b)-end(a))/.269);
    for(let j=0;j<n;j++){
      const z=a+(b-a)*(j+.5)/n,u=end(z),y=edge(u)-.184;
      p.bar(0x963c2d,.077,[s*(seat-.06),7.055,z],[s*tip,y,u]);
      p.bar(0xc79b5c,.066,[s*(tip-.01),y,u],[s*(tip+.048),y,u]);
      const l=end(a+(b-a)*j/n),v=end(a+(b-a)*(j+1)/n);
      p.bar(0x703225,.074,[s*(tip-.15),edge(l)-.096,l],[s*(tip-.15),edge(v)-.096,v]);
    }
  }
}
const sanRearPanels=4,sanSidePanels=8,sanFrontPanels=2;
function sanSideBase(box){
  const h=sanHall,cap=.36/h.scaleX,lip=h.top-.18,half=h.depth-.36;
  const pitch=2*half/sanSidePanels;
  box(0xcac1b1,0,lip+.09,0,2*(h.half-cap),.18,2*half);
  for(const s of [-1,1]){
    for(let i=0;i<sanSidePanels;i++)
      box(0xcac1b1,s*(h.half-cap/2),lip+.09,(i+.5)*pitch-half,cap-.008,.18,pitch-.008);
    // 墙脚抵台面外沿，台身略退。补足三种进深的交口，石缝在墙前后各自起排。
    const joint=sanCourt.z-h.z,back=h.half-.075;
    for(const [color,y,height,depth] of [[0x8e8378,.21,.43,.65],[0xb7ad9b,.437,.087,.697],
      [0x9e3a2c,(lip+.465)/2,lip-.465,.49]])
      box(color,s*(back+.0375),y,joint,.075,height,depth);
    for(let row=0;row<3;row++){
      const w=(row?.014:.026)/h.scaleX,step=(lip-.012)/3,margin=[.325,.3485,.245][row];
      for(const [start,end] of [[-h.depth+.04,joint-margin],[joint+margin,h.depth-.04]]){
        const count=Math.ceil((end-start)/pitch)+row%2,len=(end-start)/count;
        for(let i=0;i<count;i++)
          box([0xaba395,0x9c9488,0xa49b8e][row],s*(back+w/2),.012+step*(row+.5),
            start+len*(i+.5),w,step-.008,len-.008);
      }
    }
  }
}
function sanEndBase(box,dir){
  const h=sanHall,outer=h.half*h.scaleX,lip=h.top-.18,rear=dir<0;
  // 月台跟随正殿横向缩放，抱厦独立。统一换算后再按栏板分石。
  const z=h.depth*dir,inner=rear?sanAnnex.half:sanTerrace.half*h.scaleX;
  const panels=rear?sanRearPanels:sanFrontPanels;
  const foot=inner-.075*(rear?1:h.scaleX);
  // 南面已有月台伸入，北面补齐退进量。
  if(rear)box(0x958d81,0,lip/2,z+.02,2*foot/h.scaleX,lip,.04);
  box(0xcac1b1,0,lip+.09,z-dir*.18,2*inner/h.scaleX,.18,.36);
  for(const s of [-1,1]){
    function row(count,left,right,y,height,depth,at,tint){
      const pitch=(right-left)/count;
      for(let i=0;i<count;i++)
        box(tint,s*(left+(i+.5)*pitch)/h.scaleX,y,z-dir*at,(pitch-.008)/h.scaleX,height,depth);
    }
    row(panels,inner,outer,lip+.09,.18,.36,.18,0xcac1b1);
    for(let i=0;i<3;i++){
      const step=(lip-.012)/3,depth=i===0?.026:.014;
      row(panels+i%2,foot,outer-.075*h.scaleX,.012+(i+.5)*step,step-.008,
          depth,.04-depth/2,[0xaba395,0x9c9488,0xa49b8e][i]);
    }
  }
}
function buildSanHall(T,scene,units){
  const h=sanHall,root=new T.Group();
  root.name='正觉寺 · 三圣殿';root.position.set(zhengTemple.x,0,h.z);scene.add(root);
  root.scale.x=h.scaleX;
  // 只替换寺内通用殿，保留其余六座和两院配殿。
  // openHallGeometry 已把开门的四殿拆到另一组，旧编号 6 不再是当前下标。
  const closed=units[6];
  for(let i=0;i<closed.num;i++){
    if(Math.abs(closed.ms[i*16+12]-zhengTemple.x)<.03&&Math.abs(closed.ms[i*16+14]-613.17)<.03)
      (closed.retired??=new Set()).add(i);
  }
  for(const tree of units[15].plantings){
    if(Math.abs(tree[1]+633.12)<.04&&Math.abs(Math.abs(tree[0]-zhengTemple.x)-17.85)<.04){
      tree[0]=zhengTemple.x+Math.sign(tree[0]-zhengTemple.x)*14.5;tree[1]=-623.4;
    }
  }
  const p=courtBuilder(T,root),{box,bar,finish}=p;
  const red=0x9a392b,stone=0xcac1b1,green=0x27544f;
  const t=sanTerrace;
  box(0x958d81,0,.51,0,2*h.half-.15,.99,2*h.depth-.08);
  sanSideBase(box);
  for(const dir of [-1,1])sanEndBase(box,dir);
  const midZ=h.depth+t.depth/2,lip=h.top-.18;
  // 月台台身向北抵殿座，正阶口向南贴首级。两边石缝随栏板分段。
  box(0x958d81,0,lip/2,midZ-.04,2*t.half-.15,lip,t.depth);
  box(0x958d81,0,lip/2,sanLip-.02,2*(t.clear+sanStrip-.016),lip,.04);
  const cap=.36/h.scaleX;
  box(stone,0,lip+.09,midZ-.18,2*(t.half-cap),.18,t.depth-.36);
  const edge=t.clear+sanStrip,pitch=(t.half-edge)/3;
  box(stone,0,lip+.09,sanLip-.18,2*edge,.18,.36);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=s*(edge+(i+.5)*pitch);
      box(stone,u,lip+.09,sanLip-.18,pitch-.009,.18,.36);
      const trim=i===2?.044:0;
      box(0xa49b8e,u-s*trim/2,.117,sanLip-.031,pitch-trim-.012,.214,.036);
    }
    // 角石沿月台转北至正殿台身，底脚比中层挑出，顶层石缝对准两段栏板。
    const joint=h.depth-.04,len=t.depth-.009;
    for(let j=0;j<2;j++){
      box(0xa49b8e,s*(t.half-.053),.117,joint+len*(j+.5)/2,.044,.214,len/2-.008);
      box(stone,s*(t.half-cap/2),lip+.09,h.depth+(t.depth-.36)*(j+.5)/2,
        cap-.008,.18,(t.depth-.36)/2-.009);
    }
    for(let row=0;row<2;row++){
      const span=t.depth/(3+row);
      for(let j=0;j<3+row;j++)
        box(row?0x9b9388:0x958c80,s*(t.half-.063),.403+row*.358,joint+span*(j+.5),
          .024,.35,span-.009);
    }
    const x=s*t.railX/h.scaleX,rise=sanCheekHeight(0)-h.top;
    box(0xd7cebd,x,h.top+rise/2,sanLip-.15,sanStrip,rise,.30);
    sanCheek(T,root,x,sanLip,-Math.PI/2,sanStrip);
  }
  for(let j=0;j<t.count;j++){
    const top=sanStepTop(j),z=sanLip+t.step*(j+.5);
    box(0xaca394,0,(top-.064)/2,z,2*t.clear,top-.064,t.step);
    // 正阶踏石错开立缝，中央通行处保留整石。
    const mid=t.clear*(j%2?.39:.30);
    box(stone,0,top-.032,z,2*mid-.008,.064,t.step-.006);
    for(const s of [-1,1])box(j%2?0xcac1b1:0xc7beae,s*(mid+t.clear)/2,top-.032,z,t.clear-mid-.008,.064,t.step-.006);
  }
  for(const s of [-1,1]){
    sanSideWall(p,s);
    sanSideEaves(p,s);
    sanLongEaves(p,s);
    box(green,13.25*s,6.65,0,.77,.55,12.84);
    const z=5.74*s;
    box(green,0,6.6,z,27.65,.68,.69);
    box(0x946e3e,0,6.29,z,27.68,.079,.75);
    box(0x753124,0,5.99,z,26.6,.57,.29);
    for(const dir of [-1,1]){
      for(const post of h.posts){
        const x=post*dir;
        sanPostSeat(p,x,z);
        bar(red,.238,[x,1.46,z],[x,6.43,z]);
        box(green,x,6.26,z,.9,.31,1.12);
        box(green,x,6.76,z,.62,.37,2.37);
      }
      for(let j=0;j<3;j++){
        const a=h.posts[j],b=h.posts[j+1];
        sanBay(p,dir*(a+b)/2,z,b-a,j===0);
      }
      sanOpenLeaf(p,dir,s);
    }
  }
  box(0x674431,0,6.96,0,28.8,.22,13.12);
  templeHip(T,root,p,sanRoof,templeYellow);
  finish();
}
function sanHeight(worldOffset,z){
  const h=sanHall,d=z-h.z,offset=worldOffset/h.scaleX;
  if(offset<h.half&&Math.abs(d)<h.depth){
    if(Math.abs(offset-h.posts[3])<sanWall.cap&&Math.abs(d)<sanWall.half)return 6.5;
    if(offset>h.posts[0]&&offset<h.posts[3]&&Math.abs(Math.abs(d)-5.74)<(offset<h.posts[1]?.127:.165))return 6.5;
    const l=sanLeaf,reach=5.74-l.inset-Math.abs(d);
    if(offset>=l.axis&&offset<=h.posts[0]&&Math.abs(reach+l.inset)<l.frame+.032)return 5.73;
    if(Math.abs(offset-l.axis)<l.edge&&reach>=0&&reach<=l.axis*h.scaleX||
       Math.abs(offset-l.axis)<.14&&Math.abs(reach+.125)<.27)return 5.73;
    return h.top;
  }
  if(offset<sanTerrace.half&&d>=h.depth&&d<sanLip)return h.top;
  if(offset<sanTerrace.clear+sanStrip&&d>=sanLip&&d<sanToe)
    return offset<sanTerrace.clear ? sanStepTop(Math.floor((d-sanLip)/sanTerrace.step)) : sanCheekHeight(d-sanLip);
  // 仅清除原6/6台明、月台及三路踏跺的旧碰撞，不侵入两侧配殿。
  if(worldOffset<19.98&&z>603.88&&z<636.13||worldOffset<15.98&&z>=636.13&&z<639.5)
    return worldOffset<3.57 ? .04:.02;
  return null;
}
// 北出三间，承接正殿明间与两次间。两边下阶，中间留设供奉的位置。
const sanAnnex={back:627.96,wall:628.89,half:5.67,post:5.229,door:630.5,clear:1.01,strip:.30};
const annexCenter=(sanHall.z-sanHall.depth+sanAnnex.back)/2;
// 高台的阶侧收在望柱座下。按净宽外缘作梯形帮石，斜面自首级顶落至末级。
function sanCheekHeight(run){
  const t=sanTerrace;
  return sanHall.top+.04-t.rise*(t.count-1)*run/(t.step*t.count);
}
function sanCheek(T,root,x,z,yaw,width){
  const run=sanTerrace.step*sanTerrace.count;
  stairCheek(T,root,x,z,yaw,width,run,sanCheekHeight(0),sanCheekHeight(run));
}
function stairCheek(T,root,x,z,yaw,width,run,start,end){
  const pos=[],colors=[];
  function course(w,low,high,c){
    const tint=new T.Color(c),a=w/2;
    const rim=[[0,low[0]],[run,low[1]],[run,high[1]],[0,high[0]]];
    const v=[...rim.map(pt=>[...pt,-a]),...rim.map(pt=>[...pt,a])];
    function face(i,j,k,l){
      for(const n of [i,j,k,i,k,l]){
        pos.push(...v[n]);colors.push(tint.r,tint.g,tint.b);
      }
    }
    face(3,2,1,0);face(4,5,6,7);
    for(let i=0;i<4;i++){const j=(i+1)%4;face(i,j,j+4,i+4)}
  }
  const seam=[start-.128,end-.128];
  course(width-.032,[.006,.006],seam,0xa49b8e);
  course(width,seam,[start,end],0xd7cebd);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));
  mesh.position.set(x,0,z);mesh.rotation.y=yaw;
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
}
// 抱厦北沿按六段石栏排阶条石，两端转入侧阶。下层错缝，收在阶条石内。
const annexBays=6;
function annexPlatform(box,mid){
  const a=sanAnnex,back=a.back-mid,depth=-2*back,half=a.half-.075;
  const lip=sanHall.top-.18,stone=0xcac1b1;
  box(0x897f73,0,lip/2,.04,2*half,lip,depth-.08);
  function face(n,y,h,x,z,w,d,tint){
    const step=w/n;
    for(let i=0;i<n;i++)box(tint,x-w/2+(i+.5)*step,y,z,step-.008,h,d);
  }
  face(annexBays,lip+.09,.18,0,back+.18,2*a.half,.36,stone);
  box(stone,0,lip+.09,.18,2*a.half,.18,depth-.36);
  for(let i=0;i<3;i++){
    const height=(lip-.012)/3,y=.012+height*(i+.5);
    const tint=[0xaba395,0x9c9488,0xa49b8e][i],length=i===0?.066:.04;
    face(annexBays+i%2,y,height-.008,0,back+.08-length/2,2*half,length,tint);
    const side=a.door-a.clear-a.strip-a.back-.08;
    for(const s of [-1,1])
      box(tint,s*(half+length/4),y,back+.08+side/2,length/2,height-.008,side-.008);
  }
}
// 侧门只据两侧阶口定位置，抱框与三格横披试拟。门下留平，维持横穿抱厦的走线。
const annexJamb={half:.96,post:.07,stone:.095};
function annexFrame(box,x,z){
  const wood=0x753124,red=0x963a28,{half,post,stone}=annexJamb,base=sanHall.top;
  for(const s of [-1,1]){
    const jamb=z+s*(half+post);
    box(0xcac1b1,x,base+.115,jamb,.39,.23,2*stone);
    box(wood,x,3.285,jamb,.33,3.87,2*post);
    for(const face of [-1,1])
      box(red,x+face*.175,3.285,jamb,.026,3.87,.077);
  }
  box(wood,x,5.2875,z,.37,.135,2.27);
  box(wood,x,4.225,z,.36,.15,2*half);
  box(0xd1bc93,x,4.76,z,.084,.92,2*half);
  for(let k=-5;k<=5;k++)
    box(wood,x,4.76,z+k*half/6,k%4?.13:.22,.92,k%4?.032:.076);
  for(const h of [4.46,5.06])box(wood,x,h,z,.148,.043,2*half);
}
// 三间柱距控制檐椽分排。靠角的椽头向外撒开，沿瓦边同一条起翘曲线落位。
function annexNorthEaves(p,rear,xs){
  const a=sanAnnex,r=annexRoof;
  const edge=x=>r.y-.16+hipLift(r.rise,0,x/r.w);
  for(const x of xs){
    p.box(0x22524b,x,5.54,rear,.52,.27,1.36);
    p.box(0x8a492e,x,5.63,rear-.71,.42,.13,.35);
    p.box(0x26635c,x,5.735,rear-.74,.74,.12,.32);
  }
  p.box(0x573124,0,5.705,rear-.83,11.53,.155,.126);
  for(let i=1;i<xs.length;i++){
    const l=xs[i-1],span=xs[i]-l,n=Math.ceil(span/.253);
    const end=x=>x+(r.w-.14-a.post)*Math.sign(x)*Math.max(0,(Math.abs(x)-xs[2])/(a.post-xs[2]));
    for(let j=0;j<n;j++){
      const x=l+span*(j+.5)/n,u=end(x),y=edge(u);
      p.bar(0x9b412e,.067,[x,5.75,rear-.61],[u,y,-r.d+.06]);
      p.bar(0xc19350,.057,[u,y,-r.d+.066],[u,y,-r.d+.026]);
      const v=end(x-span/(2*n)),w=end(x+span/(2*n));
      p.bar(0x703225,.066,[v,edge(v)+.058,-r.d+.14],[w,edge(w)+.058,-r.d+.14]);
    }
  }
}
function annexSideEaves(p,s,rear){
  const r=annexRoof,x=s*sanAnnex.post,run=r.d-.14;
  const edge=z=>r.y-.16+hipLift(r.rise,0,z/r.d);
  // 侧檐在角梁处与北檐交接，南端收在正殿檐下。
  const start=rear-.74,end=2.76;
  p.box(0x573124,s*5.73,5.705,(start+end)/2,.14,.155,end-start);
  for(const z of [rear,sanAnnex.door-annexCenter+1.03,end-.13]){
    p.box(0x22524b,x+s*.30,5.54,z,.72,.26,.42);
    p.box(0x8a492e,x+s*.46,5.63,z,.38,.118,.55);
  }
  p.bar(0x703225,.109,[s*5.27,5.68,start],[s*(r.w-.14),edge(run),-run]);
  const n=Math.ceil(2*run/.29);
  for(let j=0;j<n;j++){
    const a=run*(2*j/n-1),b=a+2*run/n,z=(a+b)/2,y=edge(z);
    const inner=z<0?-start*z/run:end*z/run;
    p.bar(0x9b412e,.066,[s*5.66,5.77,inner],[s*(r.w-.06),y,z]);
    p.bar(0xc19350,.056,[s*(r.w-.066),y,z],[s*(r.w-.026),y,z]);
    p.bar(0x703225,.066,[s*(r.w-.14),edge(a)+.058,a],[s*(r.w-.14),edge(b)+.058,b]);
  }
}
// 后檐四柱与正殿明、次间对位。石脚分段至柱础，两次间槛窗落在横木上。
const annexPostX=sanHall.posts.slice(0,2).map(x=>x*sanHall.scaleX);
const annexFoot=.27;
function annexRear(p,rear){
  const [inner,outer]=annexPostX,xs=[-outer,-inner,inner,outer],base=sanHall.top;
  for(const x of xs){
    p.box(0xbab1a2,x,base+.085,rear,2*annexFoot,.17,2*annexFoot);
    p.bar(0xd7cebe,.254,[x,base+.17,rear],[x,base+.22,rear]);
    p.bar(0xcac1b1,.228,[x,base+.22,rear],[x,base+.29,rear]);
    p.bar(0x943829,.19,[x,base+.29,rear],[x,5.49,rear]);
  }
  for(let i=1;i<xs.length;i++){
    const x=(xs[i]+xs[i-1])/2,span=xs[i]-xs[i-1],clear=span-2*annexFoot;
    p.box(0xb7aca0,x,base+.085,rear,clear,.17,.31);
    p.box(0xd6ccbb,x,base+.21,rear,span-.46,.08,.35);
    if(i===2){
      p.box(0x943829,0,(base+.25+5.38)/2,rear,span-.30,5.38-base-.25,.24);
    }else{
      p.box(0x753124,x,base+.31,rear,span-.32,.12,.262);
      templeLattice(p,x,rear,span-.30,base+.37,5.28,false);
    }
  }
  annexNorthEaves(p,rear,xs);
}
function annexSideWall(box,x,rear,inner,door){
  const {half,post,stone}=annexJamb,base=sanHall.top;
  // 北端接抱厦角柱，南端接正殿次间柱。门枕和抱框宽度不同，逐层让口。
  for(const dir of [-1,1]){
    const from=door+dir*(half+post),to=dir<0?rear:inner;
    function strip(tint,rise,height,width,head,tail){
      const a=from+dir*head,b=to-dir*tail;
      box(tint,x,base+rise+height/2,(a+b)/2,width,height,Math.abs(b-a));
    }
    strip(0xb7aca0,0,.17,.31,stone,dir<0?annexFoot:sanFoot);
    strip(0xd6ccbb,.17,.06,.35,stone,dir<0?.23:.285);
    strip(0xd6ccbb,.23,.02,.35,post,dir<0?.23:.285);
    strip(0x943829,.25,4.01,.24,post,dir<0?.145:.19);
  }
  annexFrame(box,x,door);
}
// 踏石的立面同踏面一体，缝下留灰底。两端伸入垂带下退进的台身。
function annexSteps(box,s,z){
  const a=sanAnnex,t=sanTerrace;
  for(let j=0;j<t.count;j++){
    const top=sanStepTop(j),u=s*(a.half+t.step*(j+.5));
    const base=top-t.rise;
    box(0x9b9284,u,base/2,z,t.step,base,2*a.clear+.032);
    box(0xa89e90,u-s*.008,top-t.rise/2,z,t.step-.016,t.rise-.014,2*a.clear);
    const joint=a.clear*(j%2?-.21:.21);
    for(const dir of [-1,1]){
      const span=a.clear-dir*joint;
      box(dir===1?0xcac1b1:0xc6bdaa,u,top-t.rise/2+.002,z+joint+dir*span/2,
        t.step-.006,t.rise-.004,span-.008);
    }
  }
}
function buildSanAnnex(T,scene){
  const a=sanAnnex,h=sanHall,root=new T.Group();
  const front=h.z-5.74,mid=annexCenter;
  root.name='三圣殿 · 后抱厦';root.position.set(zhengTemple.x,0,mid);scene.add(root);
  const parts=courtBuilder(T,root),{box,finish}=parts;
  const jade=0x27544f;
  annexPlatform(box,mid);
  const rear=a.wall-mid,inner=front-mid;
  box(jade,0,5.6,rear,11.68,.57,.52);
  box(0x936938,0,5.32,rear,11.45,.07,.55);
  annexRear(parts,rear);
  for(const s of [-1,1]){
    const x=s*a.post;
    box(jade,x,5.61,(inner+rear)/2,.51,.51,inner-rear+.52);
    annexSideEaves(parts,s,rear);
    annexSideWall(box,x,rear,inner,a.door-mid);
    // 台身退在挑出的阶条石下，补足首级背后的空隙。两端方石分别承接垂带和望柱。
    const setback=.075,course=h.top-.18;
    box(0x958d81,s*(a.half-setback/2),course/2,a.door-mid,setback,course,2*a.clear);
    for(const dir of [-1,1]){
      const z=a.door-mid+dir*(a.clear+a.strip/2);
      box(0xaca394,s*(a.half-setback/2),course/2,z,setback,course,a.strip-.032);
      const rise=sanCheekHeight(0)-h.top;
      box(0xd7cebd,s*(a.half-a.strip/2),h.top+rise/2,z,a.strip,rise,a.strip);
      sanCheek(T,root,s*a.half,z,s>0?0:Math.PI,a.strip);
    }
    annexSteps(box,s,a.door-mid);
  }
  // 顶板沿两侧檐枋入正殿北额枋，横木在两端落在侧枋上。
  const north=rear-.82,tie=annexRoof.d;
  box(0x69442d,0,5.91,(north+inner)/2,11.73,.2,inner-north);
  box(jade,0,5.675,tie,2*a.post,.27,.32);
  box(0x936938,0,5.53,tie,2*a.post-.42,.046,.27);
  for(const s of [-1,1])box(0x22524b,s*(a.post-.27),5.465,tie,.56,.166,.41);
  templeHip(T,root,parts,annexRoof,templeYellow,a.post);
  finish();
}
function annexHeight(x,z){
  const a=sanAnnex,side=Math.abs(z-a.door);
  // 正殿后檐下槛在抱厦地面内侧，由正殿统一处理其两面。
  if(z<a.back||z>sanHall.z-5.74)return null;
  if(z>=sanHall.z-5.74-.17&&x<sanAnnex.half&&Math.abs(x-a.post)>=.23)return null;
  if(x<a.half){
    if(Math.abs(z-a.wall)<annexFoot&&annexPostX.some(u=>Math.abs(x-u)<annexFoot))return 5.46;
    if(Math.abs(z-a.wall)<.175&&x<a.post)return 5.46;
    const j=annexJamb,frame=j.half+j.post;
    if(Math.abs(x-a.post)<.195&&Math.abs(side-frame)<=j.stone)return 5.46;
    if(Math.abs(x-a.post)<.175&&side>frame+j.stone&&z>a.wall)return 5.46;
    return sanHall.top;
  }
  const run=x-a.half,t=sanTerrace;
  if(run<t.count*t.step&&side<a.clear+a.strip)
    return side<a.clear ? sanStepTop(Math.floor(run/t.step)) : sanCheekHeight(run);
  return null;
}
// 盛时图中抱厦以北、后楼以南为八方重檐亭。量表只取室内高与单边之比。
// 亭身和室内陈设共用局部标高。今貌照片只借低台、单步与斜垂带的关系。
const wenshu={z:615.45,apothem:3.32,base:3.94,floor:.68,drop:.30,
  tread:.395,clear:1.185,cheek:.305,landing:.52};
function wenshuEntry(p){
  const h=wenshu,top=h.floor,mid=top-.154,foot=top-.308;
  const edge=h.clear+h.cheek,run=h.tread;
  for(const s of [-1,1]){
    p.box(0xcac1b1,s*h.clear/2,mid/2,h.base+run/2,h.clear-.008,mid,run);
    // 垂带上端接台明，下端落在阶条石上。
    const length=Math.hypot(run,top-foot),pitch=Math.atan2(top-foot,run);
    const x=s*(h.clear+h.cheek/2);
    p.box(0xaaa293,x,foot/2,h.base+run/2,h.cheek,foot,run);
    p.box(0xd4cbbb,x,mid-.047,h.base+run/2,h.cheek,.12,length,pitch);
    for(let j=0;j<6;j++){
      const y=top-(top-foot)*(j+1)/6;
      p.box(0xb7ae9e,x,y/2-.02,h.base+run*(j+.5)/6,h.cheek-.02,y-.04,run/6);
    }
  }
  for(let j=-1;j<=1;j++)p.box(0xbfb6a7,j*edge*.76,foot-.046,h.base+run+h.landing/2,
    edge*.76-.008,.092,h.landing-.01);
  for(const s of [-1,1]){
    const inner=1.14*edge,outer=pavilionWalk.half-.135,z=h.base+run+h.landing/2;
    p.box(0xb7af9f,s*(outer+inner)/2,foot-.046,z,outer-inner-.01,.092,h.landing-.01);
    p.box(0xa79f92,s*(outer+.0675),foot-.046,z,.126,.092,h.landing-.01);
  }
}
// 《村志》记南北长方白石须弥座。量表座宽与亭单边相同，纵深、退距及线脚试拟。
const wenshuSeat={half:wenshu.apothem*Math.tan(Math.PI/8),depth:1.7,z:-.48,height:1.1};
function buildWenshuSeat(T,root,p){
  const {half,depth,z,height}=wenshuSeat,f=wenshu.floor;
  const pos=[],colors=[],white=0xe6dfcf,shade=0xbeb9ad;
  // 分出圭脚、下枭、束腰和上枭，各层在转角连续收分。
  function band(y,inset){
    const a=half-inset,b=depth-inset,c=.055;
    return [[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]]
      .map(([u,v])=>[u,f+y,z+v]);
  }
  let low=band(0,0);
  for(const [y,inset,col] of [[.11,0,0xc7c2b7],[.13,.065,white],[.18,.065,shade],
    [.195,.028,white],[.24,.028,white],[.26,.105,shade],[.30,.17,white],[.36,.203,white],
    [.39,.203,white],[.405,.177,shade],[.443,.177,white],[.45,.235,shade],[.65,.235,shade],
    [.662,.177,white],[.70,.177,white],[.71,.205,shade],[.755,.205,white],[.81,.163,white],
    [.85,.091,white],[.87,.032,white],[.915,.032,white],[.936,.078,shade],[height-.11,.078,white]]){
    const high=band(y,inset),color=new T.Color(col);
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      pos.push(...low[j],...low[k],...high[k],...low[j],...high[k],...high[j]);
      for(let n=0;n<6;n++)colors.push(color.r,color.g,color.b);
    }
    low=high;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const body=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));
  body.castShadow=body.receiveShadow=true;root.add(body);
  p.box(white,0,f+height-.055,z,half*2,.11,depth*2);
  for(let j=0;j<4;j++){
    const span=(j%2?depth:half)-.31,front=(j%2?half:depth)-.224;
    p.pivot(0,f,z,j*Math.PI/2);
    for(let i=-2;i<=2;i++)p.box(white,i*span/2,.55,front,.078,.21,.066);
  }
  p.pivot();
}
// 《成府村志》稿记亭中彩漆勾金供桌、鼎炉一份。依门扇内缘留横行空处。
const wenshuTable={half:.69,z:1.495,depth:.222,height:.69,ear:.407};
function buildWenshuTable(T,root,p){
  const {half,z,depth,height}=wenshuTable;
  const red=0x992b20,deep=0x5b221b,gold=0xe3ad4e,bronze=0x89643a;
  p.pivot(0,wenshu.floor,z);
  p.box(red,0,height-.032,0,half*2,.064,depth*2);
  p.box(gold,0,height-.044,0,half*2+.006,.009,depth*2+.006);
  for(const s of [-1,1]){
    const x=s*(half-.116),d=s*(depth-.06);
    p.box(deep,0,.552,d,1.15,.135,.043);
    p.box(red,x,.552,0,.052,.135,.31);
    for(const y of [.506,.602])p.box(gold,0,y,d*1.14,1.108,.01,.009);
    // 牙板中央与角牙分层勾边，轮廓试拟，不移用别殿供器图案。
    const face=d+s*.033;
    const edge=[[-.55,.37],[-.464,.456],[-.188,.456],[-.12,.416],[.12,.416],[.188,.456],[.464,.456],[.55,.37]];
    for(let j=1;j<edge.length;j++){
      const [x,y]=edge[j-1],[u,v]=edge[j];
      const pitch=Math.atan2(v-y,u-x),length=Math.hypot(u-x,v-y);
      p.box(red,(x+u)/2,(y+v)/2+.032,d,length+.009,.073,.046,0,0,pitch);
      p.bar(gold,.0065,[x,y+.016,face],[u,v+.016,face]);
    }
    for(const t of [-1,1]){
      p.box(deep,t*.521,.46,d,.068,.097,.039);
      p.bar(gold,.006,[t*.074,.553,face],[0,.58,face]);
      p.bar(gold,.006,[t*.074,.553,face],[0,.526,face]);
    }
    p.box(red,x,.155,0,.044,.066,.31);
    for(const t of [-1,1]){
      const a=t*(half-.116);
      p.box(red,a,.314,d,.064,.628,.064);
      p.box(deep,a,.04,d,.078,.08,.078);
      p.box(gold,a,.084,d,.078,.014,.078);
      p.box(gold,a,.305,d+s*.033,.009,.40,.006);
      p.bar(red,.023,[a,.35,d],[a*.72,.493,d]);
    }
  }
  // 空心炉腹折回内壁，炉耳与三足为推拟。
  const contour=[[0,.099],[.11,.096],[.168,.132],[.19,.188],[.183,.235],[.147,.268],
    [.146,.294],[.17,.301],[.17,.32],[.13,.32],[.127,.26],[.16,.218],[.158,.161],[.112,.128],[0,.128]];
  const bowl=new T.Mesh(new T.LatheGeometry(contour.map(([r,y])=>new T.Vector2(r,y)),32),
    new T.MeshStandardMaterial({color:bronze,metalness:.36,roughness:.52}));
  bowl.position.set(0,wenshu.floor+height,z);
  bowl.castShadow=bowl.receiveShadow=true;root.add(bowl);
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3,u=Math.sin(a),v=Math.cos(a);
    p.bar(bronze,.029,[u*.143,height,v*.143],[u*.116,height+.13,v*.116],'tapered',1);
  }
  for(const s of [-1,1]){
    for(const t of [-1,1])p.bar(bronze,.014,[s*.132,height+.313,t*.066],[s*.149,height+wenshuTable.ear,t*.066],'rod',1);
    p.bar(bronze,.015,[s*.149,height+wenshuTable.ear,-.078],[s*.149,height+wenshuTable.ear,.078],'rod',1);
  }
  p.pivot();
}
// 参照整修前后照片的横披与菱格。两组斜棂按内框求交，避免伸入相邻门扇。
function wenshuLight(p,x,y,z,w,h,pitch=.155){
  const {box}=p,wood=0x803123,gilt=0xc49454;
  box(0x2e2825,x,y,z,w,h,.046);
  for(const sign of [-1,1]){
    box(wood,x+sign*w/2,y,z,.046,h+.04,.109);
    box(wood,x,y+sign*h/2,z,w,.044,.109);
    box(gilt,x+sign*(w/2-.02),y,z+.052,.012,h,.008);
    box(gilt,x,y+sign*(h/2-.02),z+.052,w-.04,.012,.008);
    const count=Math.floor((h+w)/(2*pitch));
    for(let j=-count;j<=count;j++){
      const b=j*pitch,l=Math.max(-w/2,-h/2-b),r=Math.min(w/2,h/2-b);
      if(r-l<.022)continue;
      const u=(r+l)/2;
      box(0xab7950,x+u,y+sign*(b+u),z,Math.SQRT2*(r-l),.016,.072,0,0,sign*Math.PI/4);
    }
  }
}
const wenshuDoor={jamb:.715,leaf:.68};
function wenshuFront(p,r){
  const {pivot,box}=p,{jamb,leaf}=wenshuDoor;
  const wood=0x862c20,red=0xa03826,gold=0xc39755;
  function panel(x,w){
    box(red,x,1.266,0,w,1.04,.093);
    wenshuLight(p,x,2.296,0,w-.059,1.026,.138);
    for(const y of [.86,1.696,2.901]){
      box(wood,x,y,0,w,.15,.119);
      for(const s of [-1,1])for(const k of [-1,1])
        p.bar(gold,.009,[x+k*w*.35,y,.064],[x,y+s*.045,.064]);
    }
    for(const s of [-1,1])box(wood,x+s*(w/2-.019),1.86,0,.04,2.22,.132);
  }
  pivot(0,0,r);
  box(wood,0,.723,0,2.55,.086,.18);
  box(wood,0,3.039,0,2.55,.123,.185);
  wenshuLight(p,0,3.324,0,2*jamb-.062,.46);
  for(const i of [-1,0,1])wenshuLight(p,i*.82,3.704,0,.771,.235);
  for(const s of [-1,1]){
    box(wood,s*jamb,2.16,0,.069,2.836,.158);
    panel(s*(jamb+.282),.50);
    wenshuLight(p,s*(jamb+.282),3.324,0,.446,.46);
  }
  // 中两扇向内贴边。柱间按游园净空略放宽，门后留出桌前横行处。
  for(const s of [-1,1]){
    pivot(s*jamb,0,r-leaf/2,s*Math.PI/2);
    panel(0,leaf);
  }
  pivot();
}
// 整修前照可见上部三格。下窗与槛墙借整修后侧面试排，背面沿用同样分格。
function wenshuSides(T,root,r){
  const p=courtBuilder(T,root),red=0x963a2b,wood=0x792e22;
  for(let i=1;i<8;i++){
    p.pivot(0,0,0,i*Math.PI/4);
    p.box(0x978f82,0,1.12,r,2.52,.88,.178);
    for(let row=0;row<5;row++){
      const shift=row%2*.30;
      for(let k=-2;k<=2;k++){
        const l=Math.max(-1.20,k*.60-shift),u=Math.min(1.20,(k+1)*.60-shift);
        if(u>l)p.box((row+k)%2?0xbdb7aa:0xc6bfb2,(u+l)/2,.837+.153*row,r,u-l-.009,.145,.198);
      }
    }
    p.box(0xaaa291,0,.728,r,2.53,.096,.254);
    p.box(wood,0,1.584,r,2.54,.125,.246);
    for(const s of [-1,1])p.box(red,1.204*s,2.24,r,.114,3.12,.23);
    // 榫接处在两扇边框背后压条，封住棂框间可直望院外的细缝。
    for(let k=-2;k<=2;k++)p.box(wood,k*.572,2.415,r,.039,1.412,.088);
    for(const s of [-1,1]){
      p.box(wood,s*.381,3.55,r,.026,.51,.083);
      p.box(wood,0,2.415+s*.667,r,2.32,.042,.089);
    }
    for(let k=0;k<4;k++){
      const x=(k-1.5)*.572;
      wenshuLight(p,x,2.415,r,.51,1.30,.163);
      for(const y of [1.697,3.134]){
        p.box(red,x,y,r,.576,.114,.132);
        p.box(0xc29a55,x,y,r,.352,.014,.144);
      }
    }
    p.box(wood,0,3.242,r,2.44,.116,.19);
    for(const k of [-1,0,1])wenshuLight(p,k*.762,3.55,r,.709,.463);
    p.box(wood,0,3.80,r,2.44,.067,.189);
  }
  p.finish();
}
// 两檐间无可登楼面。下檐内缘压短灰脊，上接暗格窗与青绿横枋。
function wenshuDrum(p,r,half,ceiling){
  const {box,bar}=p,span=2*half,wood=0x832e21,blue=0x234053,jade=0x225d53;
  box(wood,0,4.78,r,span+.055,1.24,.18);
  bar(wood,.115,[half,4.2,r],[half,ceiling,r]);
  box(0x62696b,0,5.19,r+.16,span-.09,.265,.20);
  box(0x454f54,0,5.323,r+.16,span-.065,.067,.231);
  for(let k=-3;k<=3;k++)box(0x818788,k*.256,5.195,r+.262,.184,.092,.026);
  for(const s of [-1,1]){
    const x=s*(half-.143);
    box(0x4e575d,x,5.288,r+.158,.124,.371,.238);
    box(0x646b70,x,5.47,r+.158,.155,.05,.26);
  }
  const sill=5.404,head=ceiling-.632,bay=(span-.18)/3;
  for(const k of [-1,0,1])wenshuLight(p,k*bay,(head+sill)/2,r,bay-.042,head-sill,.139);
  for(const y of [sill-.026,head+.021])box(wood,0,y,r,span,.069,.192);
  box(blue,0,head+.195,r,span+.06,.29,.248);
  for(const s of [-1,1])box(0xa68c59,0,head+.195+s*.107,r+.125,span,.018,.013);
  for(let i=-2;i<=2;i++)for(const s of [-1,1])for(const t of [-1,1])
    bar(0x599682,.016,[i*.385+s*.163,head+.195,r+.134],[i*.385,head+.195+t*.084,r+.134]);
  box(jade,0,ceiling-.108,r,span+.17,.398,.49);
}
// 亭下檐：按各坡的起翘排椽，角柱上各做一次斜向承托。
function wenshuEaves(p,r,half){
  const {bar,box}=p,jade=0x236055,blue=0x223e55,gold=0xcbab68;
  const tan=half/r;
  box(blue,0,4.02,r,half*2+.12,.36,.426);
  for(const s of [-1,1])box(gold,0,4.02+s*.154,r+.215,half*2,.021,.018);
  for(let i=-2;i<=2;i++){
    const x=i*.46;
    box(jade,x,4.02,r+.214,.406,.219,.016);
    for(const s of [-1,1])for(const t of [-1,1])
      bar(i===0?gold:0x7ea897,.014,[x+.179*s,4.02,r+.232],[x,4.02+t*.091,r+.232]);
  }
  // 角部挑出逐层加长，横拱与斜挑在八角中线上相交。
  for(let i=0;i<3;i++){
    const d=r+.07+i*.207,y=4.096+i*.147;
    box(i===1?blue:jade,d*tan,y,d,.29+i*.064,.154,.411,0,Math.PI/8);
    box(jade,d*tan,y+.069,d,.551+i*.106,.081,.174,0,Math.PI/8);
    for(const s of [-1,1]){
      const u=s*(.213+i*.053);
      box(i===1?0x317469:blue,d*tan+u*Math.cos(Math.PI/8),y+.136,d-u*Math.sin(Math.PI/8),.125,.084,.156,0,Math.PI/8);
    }
  }
  bar(jade,.109,[(r+.38)*tan,4.394,r+.38],[4.29*tan,4.585,4.29]);
  for(let j=-6;j<=6;j++){
    const u=j/7,lift=u**4;
    const tip=[4.38*tan*u,4.171+.46*lift,4.38];
    bar(0x953929,.067,[(r-.1)*tan*u,4.454+.109*lift,r-.1],tip);
    bar(0xd7c49a,.047,tip,[tip[0],tip[1]-.004,tip[2]+.014]);
  }
}
function buildWenshu(T,scene){
  const h=wenshu,tan=Math.tan(Math.PI/8),cos=Math.cos(Math.PI/8);
  const root=new T.Group();root.name='正觉寺 · 文殊亭';
  root.position.set(zhengTemple.x,-h.drop,h.z);scene.add(root);
  const p=courtBuilder(T,root),{pivot,bar,add,finish}=p;
  const red=0x993629,stone=0xc6beac,grey=0x545c60;
  const r=h.apothem,half=r*tan,ceiling=h.floor+2*half*11/4.8;
  function slab(color,y,a,d){
    add('oct',color,0,y,0,a/cos,d,a/cos,0,Math.PI/8);
  }
  slab(0x938d83,.31,h.base-.1,.58);
  slab(stone,.606,h.base,.148);
  buildWenshuSeat(T,root,p);
  buildWenshuTable(T,root,p);
  slab(0x664637,ceiling+.065,2.96,.13);
  wenshuEntry(p);
  wenshuSides(T,root,r);
  for(let i=0;i<8;i++){
    pivot(0,0,0,i*Math.PI/4);
    bar(stone,.229,[half,h.floor,r],[half,.93,r]);
    bar(red,.146,[half,.93,r],[half,4.13,r]);
    wenshuEaves(p,r,half);
    if(i===0)wenshuFront(p,r);
    wenshuDrum(p,2.65,2.65*tan,ceiling);
  }
  pivot();
  // 各坡用同一条角脊收口。下檐为空心八角环，保证室内通高。
  const pos=[],colors=[];
  function tier(rows){
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
      const at=([radius,y,lift],u)=>[radius*(s+c*tan*u),y+lift*u**4,radius*(c-s*tan*u)];
      for(let i=1;i<rows.length;i++){
        const b=rows[i-1],t=rows[i];
        bar(grey,.082,at(b,1),at(t,1));
        const count=18;
        // 每坡瓦垄随八角攒尖收束。贴近宝顶的末段隔垄收头，避免在尖端堆叠。
        for(let n=1;n<count;n++){
          if(t[0]<.3&&n%2)continue;
          const u=2*n/count-1,a=at(b,u),v=at(t,u);
          const radius=Math.min(.063,b[0]*tan/count*.83);
          a[1]+=.014;v[1]+=.014;
          bar(0x50585e,radius,a,v,t[0]/b[0]<.7?'tapered':'rod');
          if(i===1){
            const end=[a[0]+.084*s,a[1]-.014,a[2]+.084*c];
            bar(0x444b51,.074,a,end);
            bar(0x697277,.051,end,[end[0]+.012*s,end[1],end[2]+.012*c]);
          }
        }
        for(let j=0;j<count;j++){
          const l=2*j/count-1,v=2*(j+1)/count-1;
          const x=at(b,l),y=at(b,v),z=at(t,v),w=at(t,l);
          pos.push(...x,...y,...z,...x,...z,...w);
          const color=new T.Color(j%2?0x42494f:0x51595f);
          for(let m=0;m<6;m++)colors.push(color.r,color.g,color.b);
          if(i===1)bar(grey,.078,x,y);
        }
      }
    }
  }
  tier([[4.42,4.28,.46],[3.77,4.42,.27],[3.14,4.68,.1],[2.57,5.12,0]]);
  tier([[3.87,ceiling+.06,.55],[3.12,ceiling+.21,.29],[2.04,ceiling+.61,.09],
    [1.08,ceiling+1.24,.02],[.17,ceiling+2.24,0]]);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  roof.castShadow=roof.receiveShadow=true;root.add(roof);
  // 依整修后照的束颈、凸箍与圆顶试拟回转轮廓，不附现代避雷件。
  slab(grey,ceiling+2.24,.34,.19);
  const cap=[[0,0],[.316,0],[.316,.058],[.258,.081],[.214,.13],[.171,.207],
    [.214,.216],[.214,.262],[.181,.278],[.182,.442],[.21,.464],[.21,.502],
    [.167,.52],[.131,.589],[.162,.63],[.155,.7],[.112,.759],[.063,.79],[0,.8]];
  const finial=new T.Mesh(new T.LatheGeometry(cap.map(([a,y])=>new T.Vector2(a,y)),32),
    new T.MeshStandardMaterial({color:0x77766a,metalness:.3,roughness:.54}));
  finial.position.y=ceiling+2.325;
  finial.castShadow=finial.receiveShadow=true;root.add(finial);
  finish();
}
function wenshuHeight(x,z){
  const h=wenshu,d=z-h.z,l=Math.abs(d),a=Math.max(x,l,(x+l)/Math.SQRT2);
  const level=h.floor-h.drop;
  if(a<h.base){
    const {jamb,leaf}=wenshuDoor;
    if(Math.abs(a-h.apothem)<.27&&!(d>0&&x<jamb-.08))return 4.25;
    if(d>h.apothem-leaf&&d<h.apothem&&Math.abs(x-jamb)<.12)return 3.85;
    if(Math.abs(d-h.apothem)<.09&&x<jamb)return level+.086;
    if(x<wenshuSeat.half&&Math.abs(d-wenshuSeat.z)<wenshuSeat.depth)return level+wenshuSeat.height;
    // 桌面低于角色跨步上限。按桌与炉的整体外包高度阻挡，免得走上供器。
    if(x<wenshuTable.half&&Math.abs(d-wenshuTable.z)<wenshuTable.depth)
      return level+wenshuTable.height+wenshuTable.ear;
    return level;
  }
  if(d>=h.base&&d<h.base+h.tread&&x<h.clear+h.cheek)
    return level-(x<h.clear ? .154 : .308*(d-h.base)/h.tread);
  return null;
}
// 最上楼与顺山殿的两坡顶：由檐至脊分折举升，山面随各段坡度封砌。
const templeSlopes=[[0,0],[.27,.17],[.54,.41],[.79,.71],[1,1]];
function templeGable(T,root,parts,half,depth,y,rise){
  const {box,bar}=parts,rows=templeSlopes;
  const tile=0x444c51,grey=0x596268;
  // 山尖沿瓦底同一组举折放样，外侧和室内都用连续坡线。配殿沿用各自的转向。
  const pos=[],foot=y-.13;
  function quad(a,b,c,d){pos.push(...a,...b,...c,...a,...c,...d)}
  for(const s of [-1,1]){
    for(let j=1;j<rows.length;j++){
      const [u,h]=rows[j-1],[v,k]=rows[j],dy=(k-h)*rise,dz=(v-u)*depth;
      const z=(1-(u+v)/2)*depth*s,mid=y+(k+h)*rise/2;
      const slope=s*Math.atan2(dy,dz),length=Math.hypot(dy,dz);
      box(tile,0,mid,z,half*2+.56,.163,length+.022,slope);
      const n=Math.ceil(half/.31);
      for(let i=-n;i<=n;i++){
        const x=i*half/n;
        bar(grey,.053,[x,y+h*rise+.085,s*(1-u)*depth],[x,y+k*rise+.085,s*(1-v)*depth]);
      }
      for(const dir of [-1,1]){
        box(grey,dir*(half+.23),mid+.04,z,.22,.29,length+.03,slope);
        const a=dir*half-.105,b=dir*half+.105;
        const z0=s*(1-u)*depth,z1=s*(1-v)*depth,y0=y+h*rise,y1=y+k*rise;
        for(const x of [a,b])quad([x,foot,z0],[x,foot,z1],[x,y1,z1],[x,y0,z0]);
        quad([a,y0,z0],[a,y1,z1],[b,y1,z1],[b,y0,z0]);
        if(j===1){
          quad([a,foot,z0],[a,y0,z0],[b,y0,z0],[b,foot,z0]);
          quad([a,foot,z0],[b,foot,z0],[b,foot,0],[a,foot,0]);
        }
      }
    }
    box(grey,0,y-.07,s*depth,half*2+.62,.185,.17);
    ballEnd(s*half);
  }
  function ballEnd(x){
    bar(grey,.18,[x,y+rise,0],[x+Math.sign(x)*.14,y+rise+.47,0]);
  }
  box(grey,0,y+rise+.1,0,half*2+.51,.29,.33);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.applyMatrix4(parts.group.matrix);g.computeVertexNormals();
  const wall=new T.Mesh(g,new T.MeshStandardMaterial({color:0x983d2d,roughness:.8,side:T.DoubleSide}));
  wall.castShadow=wall.receiveShadow=true;root.add(wall);
}
const summitHall={z:599.7,half:13.32,depth:4.59,top:.83,posts:[1.97,5.84,9.55,12.97]};
const summitRoof={half:12.97,depth:4.63,y:8.62,rise:3.12};
const wingRoof={half:5.49,depth:3.8,y:4.56,rise:2.16};
// 用同一组举折拦住瓦下的四季粒子，保留屋顶上方和檐外的飘落。
function underSummitRoof(x,y,z){
  if(y<=4.7755&&Math.abs(z-qichunEntry.z)<1.22){
    const u=Math.abs(x-qichunEntry.x)-qichunEntry.side,d=Math.abs(z-qichunEntry.z);
    if(underEntryTiles(Math.abs(u),d,y)||underEntryWall(u,d,y))return true;
  }
  if(x>680&&y<=3.527&&Math.abs(z-yingCorner.z)<1.04&&
    underYingCorner(Math.abs(Math.abs(x-qichunMoon.x)-yingCorner.offset),Math.abs(z-yingCorner.z),y))return true;
  if(z>688&&z<701&&y<=2.939){
    if(x>419&&x<436&&underDiagonalRoof(diagonalRoofs[0],x,y,z))return true;
    if(x>512&&x<526&&underDiagonalRoof(diagonalRoofs[1],x,y,z))return true;
  }
  if(x>=eastYard.west&&x<=eastYard.east&&y<=2.9425&&
     Math.abs(z-eastYard.south)<=.55&&underYardSouth(x,y,z-eastYard.south))return true;
  if(x>=yardNorthRoof.frame-.011&&x<=eastYard.east&&y<=2.97){
    const d=Math.abs(z-eastYard.north);
    if(d<=.55&&(underEastSeam(x,d,y)||underYardReturn(yardNorthRoof,x,y,d)))return true;
    if(x<=yardDoorRoof.edge){
      for(const at of monkCourt.walls){
        const cross=Math.abs(z-at);
        if(cross<=.55&&(underYardEnd(yardOpeningRoof.edge-x+.022,cross,y)||
           underYardReturn(yardOpeningRoof,x,y,cross)))return true;
      }
      const gate=Math.abs(z-annexDoor.z);
      if(gate<=.55&&underYardReturn(yardDoorRoof,x,y,gate))return true;
    }
  }
  if(x>391&&x<414&&z>699&&z<711.5&&y<=3.124&&underWestReturns(x,y,z))return true;
  const hut=westHut;
  if(Math.abs(x-hut.x)<=hut.w/2+.035&&Math.abs(z-hut.z)<=hut.d/2+.4)
    return underRoomTiles(Math.abs(z-hut.z),y-hut.base,hut.d/2+.31);
  if(z>696&&z<701&&y<3.65){
    for(const g of templeWings){
      const u=Math.abs(x-g.x),d=Math.abs(z-g.z),h=y-g.base;
      if(underCourtGate(u,d,h)||underOuterLink(u,d,h))return true;
    }
    if(x>531&&x<543&&underBankRoof(x,Math.abs(z-eastLine),y))return true;
  }
  // 东南角压顶越过东跨院分界，先查南垣。靠门一端由更高的角门檐接管。
  const wallZ=z-zhengTemple.south-templeWing.wall;
  if(y<=3.747&&Math.abs(wallZ)<=frontJoin.length&&
    underFrontEaves(Math.abs(x-zhengTemple.x),y,wallZ))return true;
  if(x>eastYard.west){
    if(y<=courtRoof.high&&underYardGate(Math.abs(x-annexDoor.x),Math.abs(z-annexDoor.z),y))return true;
    return underMonkRoof(x,y,z);
  }
  const dx=Math.abs(x-zhengTemple.x),wing=dx>summitRoof.half+.28;
  if(y<=4.25&&Math.abs(wallZ)<=cornerGateLip&&
    underCornerGate(Math.abs(dx-templeWing.door),y,Math.abs(wallZ)))return true;
  if(dx<=gateRoof.w&&Math.abs(z-zhengTemple.south)<=gateRoof.d)
    return y<=gateTileHeight(dx,Math.abs(z-zhengTemple.south));
  // 封边在山门大檐及角门檐下，两端沿用上方屋面的遮挡。
  if(y<=wingWallRoof.top&&dx>gateRoof.w&&dx<=wingWallRoofEnd&&
    underWingWall(dx,y,z-zhengTemple.south))return true;
  if(y<=10.46&&Math.abs(z-templeTower.z)<=towerLower[0][0]&&
    underTowerRoof(dx-templeTower.offset,y,z-templeTower.z))return true;
  if(y<=4.418&&Math.abs(z-kingHall.z)<1.9&&
    underSideGate(Math.abs(dx-kingCourt.gate),y,Math.abs(z-kingHall.z)))return true;
  if(z>=annexCenter-annexRoof.d&&z<=sanHall.z+sanRoof.d&&dx<=sanRoof.w*sanHall.scaleX)
    return underSanHip(sanRoof,dx/sanHall.scaleX,y,Math.abs(z-sanHall.z))||
      underSanHip(annexRoof,dx,y,Math.abs(z-annexCenter));
  if(dx<=rearRoof.span&&Math.abs(z-zhengTemple.north)<=rearRoof.lip){
    const d=Math.abs(z-zhengTemple.north);
    if(d<=.125)return y<=rearRoof.ridge+.0805;
    return dx<=rearRoof.half&&y<=rearTileTop(d);
  }
  if(y<=courtRoof.high&&z>634&&z<645){
    if(underCourtGate(Math.abs(dx-sanCourt.door),Math.abs(z-sanCourt.z),y)||
       underCourtGate(Math.abs(z-sanReturn.door),Math.abs(dx-sanReturn.offset),y))return true;
  }
  const south=templePairs[1],dSouth=Math.abs(z-south.z);
  if(dSouth<7.1&&Math.abs(dx-south.offset)<3.7)
    return y<=southTileHeight(dSouth,Math.abs(dx-south.offset));
  if(dx>cornerHouse.axis+cornerHouse.span)return false;
  if(z>=sideRooms.start-.035&&z<=sideRooms.end(x-zhengTemple.x)+.035){
    const d=Math.abs(dx-roomRoof.axis);
    if(d<=roomRoof.run&&y<=roomRoof.eave+.079+(roomRoof.run-d)*roomRoof.pitch)return true;
  }
  if(Math.abs(z-templePairs[0].z)<=northRoof.half+.28)
    return underTempleGable(northRoof,Math.abs(dx-templePairs[0].offset),y);
  if(dx>=cornerHouse.start&&underCornerRoof(dx,y,z))return true;
  const r=wing?wingRoof:summitRoof;
  if(wing&&Math.abs(dx-summitWings.offset)>r.half+.28)return false;
  const d=Math.abs(z-(wing?summitWings.z:summitHall.z));
  return underTempleGable(r,d,y);
}
function underTempleGable(r,d,y){
  if(d>r.depth||y>r.y+r.rise)return false;
  if(y<=r.y)return true;
  const t=1-d/r.depth;
  for(let i=1;i<templeSlopes.length;i++){
    const [b,k]=templeSlopes[i];
    if(t>b)continue;
    const [a,h]=templeSlopes[i-1];
    return y<=r.y+r.rise*(h+(k-h)*(t-a)/(b-a));
  }
  return false;
}
function summitEaves(p,r,posts,wall){
  const xs=[...posts.map(x=>-x).reverse(),...posts],edge=r.depth-.09;
  for(const s of [-1,1]){
    // 檐椽按柱间排布，随各自瓦口退进，不另出重檐。
    p.box(0x713026,0,r.y-.183,s*wall,2*r.half,.17,.44);
    p.box(0x482d24,0,r.y-.245,s*(edge-.50),2*r.half,.21,.19);
    p.box(0x873c2b,0,r.y-.151,s*edge,2*r.half,.113,.095);
    for(let i=1;i<xs.length;i++){
      const span=xs[i]-xs[i-1],n=Math.ceil(span/.265);
      for(let j=0;j<n;j++){
        const x=xs[i-1]+span*(j+.5)/n;
        p.bar(0x943e2b,.066,[x,r.y-.225,s*(edge-.69)],[x,r.y-.167,s*(edge+.04)]);
        p.bar(0xb1834e,.052,[x,r.y-.167,s*(edge+.038)],[x,r.y-.166,s*(edge+.055)]);
      }
    }
  }
}
const summitSteps={half:2.11,tread:.344,count:5,strip:.28};
const summitToe=summitHall.z+summitHall.depth+summitSteps.tread*summitSteps.count;
function summitEdgeHeight(h,t,run){
  return h.top+.035-.15*(t.count-1)*run/(t.tread*t.count);
}
function summitStepHeight(h,t,x,run){
  return x<t.half-t.strip?h.top-.15*Math.floor(run/t.tread):summitEdgeHeight(h,t,run);
}
// 《成府村志》稿转录提到东西楼梯。试占两尽间，南起北落，未据此确定原级数。
const summitFlight={axis:11.26,half:1.09,end:1.84,count:18,floor:4.825};
function buildSummitStairs(p){
  const f=summitFlight,h=summitHall,inside=f.axis-f.half,outside=f.axis+f.half;
  const tread=2*f.end/f.count,rise=(f.floor-h.top)/f.count;
  const dark=0x642e1f,wood=0x804329,rail=0x932f23;
  function deck(l,r,a,b){
    p.box(0x70452e,(l+r)/2,f.floor-.105,(a+b)/2,r-l,.21,b-a);
  }
  deck(-inside,inside,-3.655,3.655);
  for(const s of [-1,1]){
    const x=s*f.axis;
    deck(x-f.half,x+f.half,-3.655,-f.end);
    deck(x-f.half,x+f.half,f.end,3.655);
    deck(s*12.705-.355,s*12.705+.355,-3.655,3.655);
    for(let j=0;j<f.count;j++){
      const y=h.top+(j+1)*rise,d=f.end-(j+.5)*tread;
      p.box(wood,x,y-.032,d,2*f.half,.064,tread+.015);
      p.box(dark,x,y-rise/2,d+tread/2-.025,2*f.half,rise,.041);
    }
    for(const k of [-1,1]){
      const u=x+k*(f.half-.05);
      // 梯帮随踏步上行。梯下封板只到踏步底，斜扶手接入北端楼口望柱。
      for(let j=0;j<f.count;j++){
        const height=(j+1)*rise-.055;
        p.box(j%2?0x723923:wood,u,h.top+height/2,f.end-(j+.5)*tread,.104,height,tread-.002);
      }
      const length=Math.hypot(2*f.end,f.floor-h.top),slope=Math.atan2(rise,tread);
      p.box(dark,u,(f.floor+h.top+rise)/2,0,.148,.215,length,slope);
      p.bar(rail,.06,[u,h.top+.91,f.end],[u,f.floor+.91,-f.end]);
      for(let j=0;j<f.count;j+=2){
        const y=h.top+j*rise,d=f.end-j*tread,w=j?.055:.135;
        p.box(rail,u,y+.486,d,w,.89,w);
        if(!j)p.box(dark,u,y+.968,d,.17,.084,.17);
      }
      for(let j=0;j<=6;j++){
        const d=f.end-j*tread*3,post=j===0||j===6,w=post?.135:.073;
        p.box(rail,u,f.floor+.43,d,w,post?1.05:.87,w);
        if(post)p.box(dark,u,f.floor+.968,d,.17,.084,.17);
      }
      for(const y of [.15,.82])p.box(rail,u,f.floor+y,0,.117,.09,2*f.end+.1);
    }
    p.box(dark,x,f.floor-.122,-f.end-.018,2*f.half,.23,.058);
    p.box(dark,x,h.top+(f.floor-h.top)/2,-f.end+.029,2*f.half,f.floor-h.top-.015,.056);
    for(const y of [.15,.82])p.box(rail,x,f.floor+y,f.end,2*f.half,.09,.117);
    for(let j=-2;j<=2;j++)p.box(rail,x+j*.355,f.floor+.465,f.end,.052,.715,.052);
  }
}
// 《成府村志》稿分明、次、梢间记下层五佛。五色指像身，莲台不按五色分涂。
const summitAltars={z:-.53,half:1.15,depth:.95,height:1.12,
  bays:[0,...summitHall.posts.slice(0,2).map((x,i)=>(x+summitHall.posts[i+1])/2)]};
function buildSummitLotus(p){
  const a=summitAltars,y=summitHall.top,z=a.z;
  const wood=0x6e3123,red=0x95392a,bronze=0xb37a39,rim=0xdba958;
  for(const x of [...a.bays,...a.bays.slice(1).map(v=>-v)]){
    p.box(wood,x,y+.07,z,2*a.half,.14,2*a.depth);
    p.box(red,x,y+.31,z,2.08,.35,1.72);
    for(const s of [-1,1]){
      for(let j=-1;j<=1;j++){
        p.box(wood,x+j*.66,y+.31,z+s*.869,.6,.26,.026);
        p.box(red,x+j*.66,y+.31,z+s*.887,.53,.19,.018);
      }
      p.box(wood,x+s*1.046,y+.31,z,.029,.26,1.56);
      p.box(red,x+s*1.066,y+.31,z,.019,.19,1.48);
    }
    p.box(wood,x,y+.52,z,2.25,.11,1.86);
    for(const dy of [.155,.462])p.box(bronze,x,y+dy,z,2.17,.028,1.79);
    const band=(c,r,lo,hi)=>p.bar(c,r,[x,y+lo,z],[x,y+hi,z]);
    band(bronze,.79,.57,.65);
    band(wood,.66,.65,.99);
    band(rim,.715,.78,.83);
    for(const s of [-1,1])for(let j=0;j<16;j++){
      const t=(j+(s+1)/4)*Math.PI/8;
      p.pivot(x,y+.806,z,t);
      p.ball(s>0?rim:bronze,0,s*.11,.679,.142,.185,.106,s*.91);
    }
    p.pivot();
    band(bronze,.84,.993,1.06);
    band(red,.79,1.06,a.height);
  }
}
// 造办处档案转述中三尺零六分是连像通高。这里只试排木背光和莲座，另设承案。
const summitUpper={z:-.46,half:3.18,depth:.59,top:.96,pitch:1.24};
function buildUpperLotus(p){
  const a=summitUpper,y=summitFlight.floor,z=a.z,top=y+a.top;
  const dark=0x542c21,wood=0x84432a,edge=0xbe8348;
  p.box(dark,0,top-.055,z,a.half*2,.11,2*a.depth);
  for(const s of [-1,1]){
    p.box(edge,0,top-.107,z+s*.54,6.23,.038,.057);
    p.box(wood,0,top-.205,z+s*.48,6.17,.17,.085);
    p.box(dark,0,y+.16,z+s*.48,6.1,.074,.078);
    for(let j=-2.5;j<=2.5;j++){
      const x=j*a.pitch;
      p.box(wood,x,y+.435,z+s*.48,.098,.87,.11);
      p.box(dark,x,y+.058,z+s*.48,.139,.116,.135);
      p.box(wood,x,top-.21,z,.098,.15,.96);
    }
  }
  for(let j=-2;j<=2;j++){
    const x=j*a.pitch;
    // 木质背板分层起边，座后立榫，顶端收尖。轮廓和装饰尚无原样。
    p.box(dark,x,top+.22,z-.35,.19,.44,.09);
    for(const [r,c,d] of [[1,dark,0],[.95,edge,.023],[.88,wood,.044]]){
      p.ball(c,x,top+.615,z-.35+d,.455*r,.55*r,.039);
    }
    for(const s of [-1,1])p.bar(edge,.041,[x+s*.222,top+1.063,z-.34],
      [x,top+1.277,z-.34],'tapered');
    p.bar(dark,.369,[x,top,z],[x,top+.064,z]);
    p.bar(wood,.3,[x,top+.064,z],[x,top+.193,z]);
    for(let k=0;k<14;k++){
      p.pivot(x,top+.122,z,k*Math.PI/7);
      p.ball(edge,0,0,.31,.073,.108,.047,.78);
    }
    p.pivot();
    p.bar(wood,.38,[x,top+.18,z],[x,top+.226,z]);
  }
}
// 经柜转录有记西山、记两山两种。暂只试置西山下层一段，避开南侧梯脚。
const summitCase={x:-12.5,z:-2.50,half:.58,depth:.27,height:2.24};
function buildSutraCase(p){
  const a=summitCase,wood=0x763b22,dark=0x4a251a,band=0xdba434;
  p.pivot(a.x,summitHall.top,a.z,Math.PI/2);
  p.box(dark,0,1.1,-.21,1.06,2.16,.066);
  for(const s of [-1,1]){
    p.box(wood,s*.518,1.1,0,.065,2.16,.484);
    p.box(dark,s*.518,1.1,.24,.079,2.16,.028);
    p.box(wood,s*.236,.332,.19,.456,.424,.05);
    p.box(dark,s*.236,.332,.22,.381,.346,.022);
    p.ball(band,s*.067,.36,.241,.024,.032,.021);
  }
  p.box(dark,0,.056,0,a.half*2,.112,a.depth*2);
  p.box(dark,0,a.height-.047,0,a.half*2,.094,a.depth*2);
  for(let i=0;i<5;i++){
    const y=.58+i*.315;
    p.box(wood,0,y,0,1.01,.043,.484);
    // 夹板间叠放经叶，黄带沿短边绕束。无经文题名和册数依据。
    for(let j=0;j<(i%2?1:2);j++){
      const x=(i%3-1)*.034,y0=y+.086+j*.128;
      p.box(0xd2be96,x,y0,.018,.793,.084,.317);
      for(const s of [-1,1]){
        p.box(wood,x,y0+s*.051,.018,.823,.018,.344);
        p.box(band,x+s*.244,y0,.018,.037,.125,.353);
      }
    }
  }
  p.pivot();
}
// 《成府村志》稿提及西板墙与入梯小门。靠梯侧试排，北端仍留经柜通路。
const westPartition={x:-summitFlight.axis+summitFlight.half+.13,half:summitFlight.end,thick:.078};
function buildWestPartition(p){
  const a=westPartition,y=summitHall.top,top=summitFlight.floor-.21;
  const dark=0x592a20,wood=0x7b3926,w=a.half*2/12;
  p.pivot(a.x,y,0,Math.PI/2);
  for(let j=0;j<12;j++){
    p.box(j%3?wood:0x803f29,(j-5.5)*w,(top-y)/2,0,w-.005,top-y,.082);
  }
  p.box(dark,0,.104,0,2*a.half,.208,.13);
  p.box(dark,0,top-y-.085,0,2*a.half,.17,.14);
  for(const i of [-1,0,1])p.box(dark,i*(a.half-.052),(top-y)/2,0,.104,top-y,2*a.thick);
  for(const h of [.94,2.48])p.box(0x643122,0,h,0,a.half*2,.085,.121);
  // 门楣只跨南侧梯脚，开口内不另设门扇或高槛。
  const end=3.22,span=end-a.half;
  p.box(dark,-end,(top-y)/2,0,.11,top-y,2*a.thick);
  p.box(wood,-end+span/2,(top-y+2.46)/2,0,span,top-y-2.46,.082);
  for(const h of [2.46,top-y-.084])p.box(dark,-end+span/2,h,0,span,.156,.153);
  p.pivot();
}
// 金勋《成府村志》稿记罗汉床一架。比例借清宫同类器，非正觉寺原物尺寸。
const westCouch={x:westPartition.x+.56,z:.704,half:1,depth:.465,height:1.08};
function buildWestCouch(p){
  const a=westCouch,wood=0x602e21,dark=0x41221c,inset=0xb8ac99;
  const {box,pivot}=p;
  pivot(a.x,summitHall.top,a.z,Math.PI/2);
  for(const s of [-1,1]){
    for(const dir of [-1,1]){
      const x=s*.904,z=dir*.374;
      box(dark,x,.224,z,.102,.37,.1);
      box(wood,x,.048,z,.121,.087,.119);
      box(wood,x,.338,z,.113,.144,.114);
    }
    box(wood,0,.345,s*.374,1.814,.11,.068);
    box(wood,s*.904,.345,0,.068,.11,.751);
    for(let j=-5;j<=5;j++){
      box(dark,j*.148,.347,s*.41,.115,.073,.012);
      box(wood,j*.148,.347,s*.417,.081,.042,.009);
    }
  }
  box(dark,0,.417,0,1.89,.057,.823);
  box(wood,0,.488,0,2*a.half,.093,2*a.depth);
  box(inset,0,.528,0,1.815,.024,.771);
  // 后围三段，侧围低于当心一扇。承托线脚与方腿不越出床沿。
  function screen(x,z,width,h,side){
    const y=(.535+h)/2;
    const panel=(color,w,height,d)=>box(color,x,y,z,side?d:w,height,side?w:d);
    panel(wood,width,h-.535,.062);
    panel(dark,width-.083,h-.614,.073);
    panel(inset,width-.136,h-.666,.079);
    box(wood,x,h-.017,z,side?.083:width,.034,side?width:.083);
  }
  screen(0,-.409,.884,a.height,false);
  for(const s of [-1,1]){
    screen(s*.7,-.409,.516,.994,false);
    screen(s*.926,.024,.798,.906,true);
  }
  pivot();
}
// 沿明间原门位收合两侧柱缝。开门、低槛为通行设定，未见原门实测。
const summitDoor={z:3.43,hinge:1.62,leaf:1.64,sill:.071,head:4.45};
const wingDoor={z:2.83,hinge:1.59,leaf:1.54,sill:.065,head:4.06};
function summitPortal(p,g,y){
  const z=g.z,red=0x913628,dark=0x682821,metal=0xa67b41;
  const top=g.head-.57,width=g.hinge*2+.12,span=width+.4;
  p.box(dark,0,y+g.sill/2,z,width,g.sill,.265);
  p.box(dark,0,top,z,span,.15,.32);
  p.box(0xd1bc93,0,top+.31,z,width,.47,.095);
  for(let i=-12;i<=12;i++)p.box(red,i*width/24,top+.31,z,i%6?.034:.078,.49,.155);
  p.box(red,0,top+.54,z,span,.084,.26);
  for(const s of [-1,1]){
    const x=s*g.hinge;
    const bottom=y+g.sill+.009,height=top-.09-bottom,mid=bottom+height/2;
    p.box(red,x+s*.147,(y+g.head-.04)/2,z,.213,g.head-.04-y,.25);
    p.bar(dark,.094,[x,y+.064,z],[x,top-.06,z]);
    for(const h of [y+.17,top-.16])p.box(dark,x,h,z,.25,.128,.356);
    p.box(red,x,mid,z-g.leaf/2,.136,height,g.leaf);
    for(let i=0;i<=5;i++)p.box(dark,x,mid,z-.063-i*(g.leaf-.125)/5,.147,height-.04,.015);
    for(const h of [bottom+.2,mid-.1,top-.29])p.box(dark,x,h,z-g.leaf/2,.183,.124,g.leaf-.05);
    const face=x-s*.087;
    p.box(metal,face,y+1.35,z-g.leaf+.21,.034,.236,.158);
    p.add('ring',metal,face-s*.032,y+1.26,z-g.leaf+.21,.086,.097,.086,0,Math.PI/2);
  }
}
function buildSummitHall(T,scene){
  const root=new T.Group(),h=summitHall;
  root.name='正觉寺 · 最上楼';root.position.set(zhengTemple.x,0,h.z);scene.add(root);
  const p=courtBuilder(T,root),{bar,box,finish}=p;
  const stone=0xbfb7a6,red=0x95372a,jade=0x275950;
  box(0x978f81,0,.37,0,26.47,.71,9.03);
  box(stone,0,.75,0,2*h.half,.16,2*h.depth);
  buildRearSteps(T,root,box,h,summitSteps,stone);
  buildSummitStairs(p);
  buildSummitLotus(p);
  buildUpperLotus(p);
  buildSutraCase(p);
  buildWestPartition(p);
  buildWestCouch(p);
  box(0x744731,0,8.58,0,26.14,.17,8.12);
  for(const s of [-1,1]){
    const z=s*3.43;
    box(red,s*12.97,4.67,0,.25,7.75,7.15);
    box(stone,s*12.97,1.06,0,.34,.46,7.38);
    for(const [bottom,top] of [[h.top,4.45],[4.81,8.08]]){
      box(jade,0,top+.18,z,26.12,.41,.53);
      box(0x986f37,0,top,z,26.08,.05,.57);
      for(const side of [-1,1]){
        for(const x of h.posts){
          bar(red,.158,[side*x,bottom,z],[side*x,top+.12,z]);
          box(jade,side*x,top+.16,z,.58,.25,1.22);
        }
        for(let j=0;j<3;j++){
          const a=h.posts[j],b=h.posts[j+1];
          templeLattice(p,side*(a+b)/2,z,b-a-.15,bottom,top,false);
        }
      }
      if(bottom===h.top&&s===1)summitPortal(p,summitDoor,h.top);
      else templeLattice(p,0,z,3.72,bottom,top,false);
    }
    box(0x6d3027,0,4.73,s*3.68,26.2,.17,.27);
  }
  summitEaves(p,summitRoof,h.posts,summitDoor.z);
  templeGable(T,root,p,summitRoof.half,summitRoof.depth,summitRoof.y,summitRoof.rise);
  finish();
}
function summitHeight(dx,z,walker){
  const h=summitHall,d=z-h.z,x=Math.abs(dx);
  if(x<h.half&&Math.abs(d)<h.depth){
    const f=summitFlight,u=Math.abs(x-f.axis);
    // 只在楼内按脚下标高分层，不写入存档。楼梯投影单独取踏步，不受切层影响。
    const upper=walker&&walker.y>=f.floor-.42&&Math.abs(walker.x-zhengTemple.x)<13&&
      Math.abs(walker.z-h.z)<3.43;
    if(Math.abs(x-12.97)<.26&&Math.abs(d)<3.7)return 8.62;
    if(x<13.04&&(Math.abs(d+3.43)<.27||(upper||x>1.42)&&Math.abs(d-3.43)<.27))return 8.62;
    if(u<=f.half+.05&&Math.abs(d)<=f.end+.045){
      if(u>=f.half-.11)return f.floor+1.15;
      if(upper&&d>f.end-.08)return f.floor+1.15;
      if(d>=-f.end&&d<f.end){
        const step=Math.min(f.count,1+Math.floor((f.end-d)*f.count/(2*f.end)));
        return h.top+step*(f.floor-h.top)/f.count;
      }
    }
    if(upper&&x<12.97&&Math.abs(d)<3.43){
      const t=summitUpper;
      if(x<t.half&&Math.abs(d-t.z)<t.depth)return f.floor+t.top+1.277;
      return f.floor;
    }
    const a=summitAltars;
    if(Math.abs(d-a.z)<a.depth&&a.bays.some(v=>Math.abs(x-v)<a.half))return h.top+a.height;
    const c=summitCase;
    if(Math.abs(dx-c.x)<c.depth&&Math.abs(d-c.z)<c.half)return h.top+c.height;
    const w=westPartition;
    if(Math.abs(dx-w.x)<w.thick&&Math.abs(d)<w.half)return f.floor;
    const bed=westCouch;
    if(Math.abs(dx-bed.x)<bed.depth&&Math.abs(d-bed.z)<bed.half)return h.top+bed.height;
    const g=summitDoor;
    if(d>g.z-g.leaf-.03&&d<g.z+.01&&Math.abs(x-g.hinge)<.18)return 4.43;
    if(x<g.hinge&&Math.abs(d-g.z)<.133)return h.top+g.sill;
    return h.top;
  }
  if(x<summitSteps.half&&d>=h.depth&&z<summitToe)
    return summitStepHeight(h,summitSteps,x,d-h.depth);
  return null;
}
// 顺山殿同最上楼后缘相齐，南檐稍退，东西各三间。
const summitWings={offset:19.18,z:598.68,half:5.86,depth:3.55,top:.68};
const wingSteps={half:1.725,tread:.34,count:4,strip:.29};
const wingToe=summitWings.z+summitWings.depth+wingSteps.tread*wingSteps.count;
// 中楼与两翼按各自的台高和阶宽落脚，垂带外缘正接横路。
function buildRearSteps(T,root,box,h,t,stone){
  const clear=t.half-t.strip,run=t.tread*t.count;
  for(const s of [-1,1])stairCheek(T,root,s*(clear+t.strip/2),h.depth,-Math.PI/2,
    t.strip,run,summitEdgeHeight(h,t,0),summitEdgeHeight(h,t,run));
  for(let j=0;j<t.count;j++){
    const top=h.top-.15*j,z=h.depth+t.tread*(j+.5);
    box(0xa49c8f,0,(top-.075)/2,z,2*clear,top-.075,t.tread);
    const mid=(j%2?.79:.57)*clear/(summitSteps.half-summitSteps.strip);
    box(0xcec5b5,0,top-.0375,z,2*mid-.008,.075,t.tread-.006);
    for(const s of [-1,1])box(stone,s*(mid+clear)/2,top-.0375,z,clear-mid-.008,.075,t.tread-.006);
  }
}
function buildSummitWings(T,scene,trees){
  const h=summitWings;
  for(const s of [-1,1]){
    const tree=trees.find(t=>Math.abs(t[0]-zhengTemple.x-s*17.85)<.04&&Math.abs(t[1]+599.52)<.04);
    if(tree){tree[0]=zhengTemple.x+s*22.14;tree[1]=-589.98}
    const root=new T.Group();
    root.name=s>0?'最上楼 · 东顺山殿':'最上楼 · 西顺山殿';
    root.position.set(zhengTemple.x+s*h.offset,0,h.z);scene.add(root);
    const p=courtBuilder(T,root),{box,bar,finish}=p;
    const stone=0xbfb8aa,red=0x963828,jade=0x23554f;
    box(0x978f81,0,.29,0,h.half*2-.12,.56,h.depth*2-.1);
    box(stone,0,.61,0,h.half*2,.14,h.depth*2);
    buildRearSteps(T,root,box,h,wingSteps,stone);
    for(const dir of [-1,1]){
      const z=dir*wingDoor.z;
      box(red,dir*5.49,2.59,0,.22,3.82,5.83);
      box(jade,0,4.29,z,11.35,.37,.53);
      box(0x936f43,0,4.09,z,11.29,.055,.55);
      for(const x of [-5.49,-1.88,1.88,5.49]){
        bar(stone,.22,[x,h.top,z],[x,.94,z]);
        bar(red,.145,[x,.94,z],[x,4.18,z]);
        box(jade,x,4.22,z,.55,.19,1.04);
      }
      for(const side of [-1,1])templeLattice(p,side*3.685,z,3.42,h.top,4.06,false);
      if(dir<0)templeLattice(p,0,z,3.55,h.top,4.06,false);
      else summitPortal(p,wingDoor,h.top);
    }
    box(0x784a32,0,4.52,0,11.18,.13,6.5);
    summitEaves(p,wingRoof,[1.88,wingRoof.half],wingDoor.z);
    templeGable(T,root,p,wingRoof.half,wingRoof.depth,wingRoof.y,wingRoof.rise);
    finish();
  }
}
function wingHeight(offset,z){
  const h=summitWings,x=Math.abs(offset-h.offset),d=z-h.z;
  if(x<h.half&&Math.abs(d)<h.depth){
    if(Math.abs(x-5.49)<.23&&Math.abs(d)<3.02)return 4.3;
    const g=wingDoor;
    if(x<5.62&&(Math.abs(d+g.z)<.23||x>1.36&&Math.abs(d-g.z)<.23))return 4.3;
    if(d>g.z-g.leaf&&d<g.z+.04&&Math.abs(x-g.hinge)<.17)return g.head;
    if(x<g.hinge&&Math.abs(d-g.z)<.133)return h.top+g.sill;
    return h.top;
  }
  if(x<=wingSteps.half&&d>=h.depth&&z<wingToe)return summitStepHeight(h,wingSteps,x,d-h.depth);
  return null;
}
// 盛时平面图最上楼两端折向南。转角房靠游廊一侧，原北院甬道从檐下穿过。
const cornerHouse={axis:29.22,span:2.8,end:604.92,inner:28.96,outer:31.61,back:596.26,post:25.48,
  start:summitWings.offset+summitWings.half-.12,eave:4.25,rise:1.69,folds:8};
function cornerRoofY(t){
  return cornerHouse.eave+cornerHouse.rise*t*(.58+.42*t);
}
function underCornerRoof(x,y,z){
  const h=cornerHouse,u=x-h.axis,v=z-summitWings.z;
  if(u>h.span||v< -h.span||z>h.end||y>h.eave+h.rise)return false;
  // 沿斜脊切分两段，内折缺口露天。高度在相邻两条瓦面折线之间插值。
  const d=Math.abs(u+v<=0?v:u);
  if(d>h.span)return false;
  if(y<=h.eave)return true;
  const f=(1-d/h.span)*h.folds,i=Math.min(h.folds-1,Math.floor(f));
  const a=cornerRoofY(i/h.folds),b=cornerRoofY((i+1)/h.folds);
  return y<=a+(b-a)*(f-i);
}
// 图中转角以下的分格止于北配殿。沿原甬道外缘补窄段，低檐让出两端山面。
const cornerLink={north:cornerHouse.end-.32,south:609.41,front:28.75,back:31.79};
function buildTempleCorners(T,scene){
  const h=cornerHouse,z=summitWings.z,x=h.axis,edge=summitWings.offset+summitWings.half;
  const eave=h.eave,tile=0x485057,ridge=0x62696c,red=0x953b2b,green=0x27554e;
  for(const side of [-1,1]){
    const root=new T.Group(),p=courtBuilder(T,root),{box,bar}=p;
    root.name=side<0?'正觉寺 · 西转角房':'正觉寺 · 东转角房';
    root.position.x=zhengTemple.x;root.scale.x=side;scene.add(root);
    const mid=(h.inner+h.outer)/2,front=h.end-.42,length=front-h.back,cz=(h.back+front)/2;
    const link=cornerLink;
    p.pivot((link.front+link.back)/2,0,(link.north+link.south)/2,-Math.PI/2);
    buildTempleBays(p,link.south-link.north,link.back-link.front,2,-1);
    p.pivot();
    box(0x978c7a,mid,.23,cz,3,.46,length+.54);
    box(0xc0b8a6,mid,.52,cz,3.11,.13,length+.66);
    box(red,h.outer,2.37,cz,.23,3.6,length);
    for(const a of [h.back,front])box(red,mid,2.37,a,h.outer-h.inner,3.6,.22);
    // 低檐段退入半个檐口，补齐两段墙身之间的折角。只调此处，不改共用房型。
    const rear=link.back-.42,elbow=link.north+.13,stop=link.south-.065;
    box(red,(h.outer+rear)/2,2.19,(front+elbow)/2,h.outer-rear+.18,2.46,elbow-front);
    box(green,rear+.043,3.21,(stop+elbow)/2,.176,.19,stop-elbow);
    // 下碱跟随临廊背墙退进，两段压顶在转弯处相接。
    for(const [tone,y,height,projection] of [[0x6b7170,.763,.36,.156],[0xafa999,.976,.076,.19]]){
      const start=h.back-projection,outer=h.outer+projection;
      const width=outer-h.inner,depth=elbow-h.back;
      box(tone,h.inner+width/2,y,start+projection/2,width,height,projection);
      box(tone,h.outer+projection/2,y,h.back+depth/2,projection,height,depth);
      box(tone,(rear+h.outer)/2,y,elbow-projection/2,h.outer-rear,height,projection);
      box(tone,rear+projection/2,y,(elbow+stop)/2,projection,height,stop-elbow);
    }
    box(green,mid,4.06,cz,3.06,.32,length+.29);
    box(0x73412f,(h.outer+edge)/2,4.16,z,h.outer-edge,.15,5.09);
    const crossEnd=2*z-h.back;
    // 夹道的梁架沿柱列收边，到内转角改由窗上檐枋承短椽。
    const post=h.post,clear=h.inner-post,run=crossEnd-h.back;
    box(0x743729,post,3.97,z,.26,.29,run);
    box(green,h.inner,3.97,cz,.27,.24,length);
    for(let i=0;i<2;i++){
      const center=z+(i-.5)*run/2;
      for(let j=0;j<10;j++){
        const u=post+clear*(j+.5)/10;
        box(j%3?0x81432f:0x763827,u,4.064,center,clear/10-.009,.052,run/2-.01);
      }
    }
    box(0x67362a,(post+h.inner)/2,3.965,z,clear,.19,.18);
    const turn=z+h.span;
    for(let i=0;i<11;i++){
      const a=turn+(front-turn)*(i+.5)/11;
      bar(0x893928,.068,[x-h.span,4.083,a],[h.inner,4.207,a]);
    }
    for(const a of [h.back,crossEnd]){
      box(green,(edge+h.outer)/2,3.95,a,h.outer-edge,.42,.38);
      box(0xb0874d,(edge+x)/2,3.72,a,x-edge,.06,.4);
      box(0xa59b8a,post,.106,a,.64,.092,.64);
      bar(0xb9b3a6,.24,[post,.152,a],[post,.39,a]);
      bar(red,.16,[post,.39,a],[post,3.91,a]);
      box(0x713026,post,3.59,a,.4,.13,.4);
      box(green,post,3.68,a,.61,.095,.43);
    }
    p.pivot(h.inner,0,cz,-Math.PI/2);
    // 横梁落在柱心。出转角后的一格与低檐下两格接向北配殿。
    const posts=[h.back,z,crossEnd,front];
    for(let i=0;i<posts.length;i++){
      const u=posts[i]-cz;
      bar(0xb9b3a6,.178,[u,.585,0],[u,.82,0]);
      bar(red,.136,[u,.82,0],[u,3.92,0]);
      if(i===0||i===2)box(green,u,3.66,0,.38,.16,.38);
      if(i){
        const bay=posts[i]-posts[i-1];
        templeLattice(p,u-bay/2,0,bay-.21,.59,3.88,false);
      }
    }
    p.pivot();
    // 两段瓦坡共用同一条折线，分别从檐口收至正脊，避免两个整屋顶相穿。
    const pos=[],gable=[],soffit=[],start=h.start;
    function panel(a,b,c,d){pos.push(...a,...b,...c,...a,...c,...d)}
    // 南山两面共享瓦口的折点。底面封到檐枋，甬道上方仍可通行。
    function closeEnd(a,b){
      const foot=4.04,near=front+.095,far=front-.095;
      function face(a,b,c,d){gable.push(...a,...b,...c,...a,...c,...d)}
      // 墙头插入瓦下的薄封板，不能与上表面共面，否则俯视会透出一条红墙。
      const [u,top]=a,[v,high]=b,y=top-.055,k=high-.055;
      const back=far-.075,lip=h.end-.025;
      const inner=[u,top-.086,back],outer=[u,top-.086,lip];
      const nextIn=[v,high-.086,back],nextOut=[v,high-.086,lip];
      soffit.push(...inner,...outer,...nextOut,...inner,...nextOut,...nextIn);
      if(top===eave)soffit.push(...inner,...outer,u,top,lip,...inner,u,top,lip,u,top,back);
      for(const f of [near,far])face([u,foot,f],[v,foot,f],[v,k,f],[u,y,f]);
      face([u,foot,near],[v,foot,near],[v,foot,far],[u,foot,far]);
      face([u,y,near],[v,k,near],[v,k,far],[u,y,far]);
      if(top===eave)face([u,foot,near],[u,y,near],[u,y,far],[u,foot,far]);
    }
    // 沿两坡落水方向排瓦。用同一段折脊裁掉跨过斜沟的瓦垄，截点高度随瓦面插值。
    function courses(u,v,alongZ){
      const length=alongZ?x+h.span-start:h.end-z+h.span;
      const n=Math.ceil(length/.31);
      for(let j=1;j<n;j++){
        const line=(alongZ?start:z-h.span)+length*j/n;
        const a=alongZ?u[0]-line:line-u[2],b=alongZ?v[0]-line:line-v[2];
        if(Math.max(a,b)<=0)continue;
        const point=t=>{
          const y=u[1]+(v[1]-u[1])*t+.042;
          return alongZ?[line,y,u[2]+(v[2]-u[2])*t]:[u[0]+(v[0]-u[0])*t,y,line];
        };
        bar(0x5e676c,.048,point(a<0?a/(a-b):0),point(b<0?a/(a-b):1));
      }
    }
    for(const s of [-1,1]){
      let prev;
      for(let i=0;i<=h.folds;i++){
        const t=i/h.folds,d=s*h.span*(1-t),y=cornerRoofY(t);
        const a=[start,y,z+d],b=[x-d,y,z+d],c=[x-d,y,h.end];
        if(prev){
          const [u,v,w]=prev;
          panel(u,v,b,a);panel(v,w,c,b);
          courses(v,b,true);courses(v,b,false);
          bar(ridge,.112,v,b);
          bar(ridge,.126,w,c);
          closeEnd(w,c);
        }else{
          bar(tile,.117,a,b);bar(tile,.117,b,c);
          box(green,(start+b[0])/2,eave-.14,b[2],b[0]-start+.11,.18,.15);
          box(green,b[0],eave-.14,(b[2]+h.end)/2,.15,.18,h.end-b[2]);
        }
        if(i===h.folds&&s>0){
          bar(ridge,.17,a,b);bar(ridge,.17,b,c);
          bar(ridge,.156,c,[x,y+.38,h.end+.12]);
        }
        prev=[a,b,c];
      }
    }
    for(const [vertices,color] of [[pos,tile],[gable,red],[soffit,0x523429]]){
      const geom=new T.BufferGeometry();
      geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      geom.computeVertexNormals();
      const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({color,side:T.DoubleSide}));
      mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
    }
    p.finish();
  }
}
function templeCornerHeight(x,z){
  const h=cornerHouse,r=cornerLink;
  if(z>=r.north&&z<=r.south&&x>=r.front&&x<=r.back){
    return x<r.front+.29||x>r.back-.32?.6:3.32;
  }
  if(z<h.back-.34||z>h.end||x<h.post-.32||x>h.outer+.24)return null;
  const foot=Math.max(Math.abs(x-h.post),Math.abs(Math.abs(z-summitWings.z)-(summitWings.z-h.back)));
  if(foot<.24)return 3.91;
  if(foot<.32)return .152;
  if(x<h.inner-.23)return null;
  return x>=h.inner-.14&&x<h.outer+.14&&z>=h.back-.12&&z<=h.end-.3?4.1:.585;
}
// 北院中门到院坪，再沿后楼两翼绕行。图上未标具体铺装。
const rearPath={start:zhengTemple.north+rearSill.depth,cross:593.1,side:27.46,end:606.12,half:1.07};
// 以两座台明的外沿为界，夹道中央仍沿用北门甬路。
const passageEdges=[
  [summitWings.offset+summitWings.half,rearPath.side-rearPath.half,
    summitWings.z-summitWings.depth,summitWings.z+summitWings.depth],
  [rearPath.side+rearPath.half,cornerLink.front-.02,cornerHouse.back-.33,rearPath.end]
];
// 楼与顺山殿南沿不齐。沿楼座收窄横路，在两翼中阶前补齐阶口。
function rearPavingEdge(x){
  if(x<summitHall.half)return summitHall.z+summitHall.depth;
  if(Math.abs(x-summitWings.offset)<=wingSteps.half)return wingToe;
  return rearPath.end-2*rearPath.half;
}
function buildRearPath(T,scene){
  const h=rearPath,root=new T.Group();
  root.name='正觉寺 · 北院甬道';root.position.x=zhengTemple.x;scene.add(root);
  const {box,finish}=courtBuilder(T,root);
  const rim=.16,core=h.half-rim,lip=core+rim/2;
  function strip(x,z,length,across){
    const n=Math.ceil(length/1.17),step=length/n;
    for(let j=0;j<n;j++){
      const v=(j+.5)*step;
      for(const s of [-1,0,1]){
        const w=s===0?2*core:rim,u=s*lip;
        const tone=s!==0?0xaaa294:j%3===0?0xc6bfaf:0xcfc7b6;
        if(across)box(tone,x+v,.025,z+u,step-.009,.094,w);
        else box(tone,x+u,.025,z+v,w,.094,step-.009);
      }
    }
  }
  // 丁字口留北口。东西两弯留南口和向心一侧，外边石折回，不横切纵路。
  function joint(s){
    const x=s*h.side,dir=s?-1:1;
    function stone(u,v,w,d,tone=0xaaa294){
      box(tone,x+u,.025,h.cross+v,w-.008,.094,d-.008);
    }
    stone(0,dir*lip,2*h.half,rim);
    if(s)stone(s*lip,rim/2,rim,2*core+rim);
    // 两排错缝，向纵路的一排延至口沿。
    for(const j of [-1,1]){
      const cut=j*.17,extra=j===-dir?rim:0;
      for(const f of [-1,1]){
        const width=f===s?core:h.half;
        stone((f*width+cut)/2,j*(core+extra)/2,width-f*cut,core+extra,
          j===f?0xc6bfaf:0xcfc7b6);
      }
    }
  }
  // 由夹道南下，横路向内接楼前。外侧随低檐房台明加宽，南口对准配殿前短路。
  const south=h.end-2*h.half;
  function southJoint(s){
    const a=h.side-h.half,b=passageEdges[1][1],mid=(a+b)/2;
    for(let i=0;i<2;i++){
      const z=south+(i+.5)*h.half;
      const split=i===0?h.side:mid;
      box(i?0xcfc7b6:0xc6bfaf,s*(a+split)/2,.025,z,split-a-.008,.094,h.half-.008);
      box(i?0xc6bfaf:0xcfc7b6,s*(split+b-rim)/2,.025,z,b-rim-split-.008,.094,h.half-.008);
      box(0xaaa294,s*(b-rim/2),.025,z,rim,.094,h.half-.008);
    }
  }
  strip(0,h.start,h.cross-h.half-h.start,false);
  joint(0);
  for(const s of [-1,1]){
    strip(s<0?-h.side+h.half:h.half,h.cross,h.side-2*h.half,true);
    joint(s);
    strip(h.side*s,h.cross+h.half,south-h.cross-h.half,false);
    southJoint(s);
    for(const [a,b,north,limit] of passageEdges){
      const stop=Math.min(limit,south);
      const wide=b-a>1,cuts=wide?[a,2*cornerHouse.post-a,b]:[a,b];
      for(let k=0;k<cuts.length-1;k++){
        const left=cuts[k],right=cuts[k+1];
        const n=Math.ceil((stop-north)/(wide?.83:1.1)),step=(stop-north)/n;
        for(let j=0;j<n;j++){
          box((j+k)%2?0xb2aa9a:0xbcb5a6,s*(left+right)/2,.025,north+step*(j+.5),
            right-left-.006,.094,step-.009);
        }
      }
    }
    // 顺山殿阶心与院内纵路错开 .93。两排石各按本侧开口断缝，避免切出窄碎石。
    const mid=h.end-h.half;
    for(const north of [true,false]){
      const cuts=north
        ?[summitSteps.half,summitHall.half,summitWings.offset-wingSteps.half,
          summitWings.offset+wingSteps.half,h.side-h.half]
        :[summitSteps.half,pavilionWalk.half,sanCourt.door-1,sanCourt.door+1,h.side-h.half];
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i],n=Math.ceil((b-a)/1.17),step=(b-a)/n;
        const x=(a+b)/2,edge=north?rearPavingEdge(x):h.end,dir=north?-1:1;
        const open=north?Math.abs(x-summitWings.offset)<wingSteps.half
          :x<pavilionWalk.half||Math.abs(x-sanCourt.door)<1;
        const depth=Math.abs(edge-mid)-(open?0:rim);
        for(let j=0;j<n;j++){
          const u=s*(a+(j+.5)*step);
          if(!open)box(0xaaa294,u,.025,edge-dir*rim/2,step-.009,.094,rim);
          box((j+dir+1)%3?0xcfc7b6:0xc6bfaf,u,.025,mid+dir*depth/2,step-.009,.094,depth-.008);
        }
      }
    }
  }
  finish();
}
function rearPathHeight(x,z){
  const h=rearPath;
  if(x>=passageEdges[0][0]&&x<=passageEdges[1][1]){
    for(const [a,b,north,south] of passageEdges)
      if(x>=a&&x<=b&&z>=north&&z<=south)return .072;
  }
  if(z<h.start||z>h.end||x>h.side+h.half)return null;
  if(Math.abs(z-h.cross)<=h.half)return .072;
  if(z<h.cross)return x<=h.half ? .072:null;
  return x>=h.side-h.half||z>=rearPavingEdge(x)&&x>=summitSteps.half ? .072:null;
}
// 《成府村志》稿记白石雕栏。沿台明实边分段，下阶处断开，不横穿抱厦。
const sanRails=[];
function layoutSanRails(){
  const h=sanHall,a=sanAnnex,edge=h.half*h.scaleX-.15;
  const back=h.z-h.depth+.15,front=h.z+h.depth-.15;
  const terrace=sanTerrace.half*h.scaleX-.15,lip=h.z+sanLip-.15;
  const end=a.back+.15,wing=a.half-a.strip/2;
  const run=(x,z,u,v,n,stairEnd=-1)=>sanRails.push({x,z,u,v,n,stairEnd});
  for(const s of [-1,1]){
    run(sanTerrace.railX*s,lip,terrace*s,lip,3,0);
    run(terrace*s,lip,terrace*s,front,Math.ceil(sanTerrace.depth/2.2));
    run(terrace*s,front,edge*s,front,sanFrontPanels);
    run(edge*s,front,edge*s,back,sanSidePanels);
    run(edge*s,back,wing*s,back,sanRearPanels);
    const postOffset=a.clear+a.strip/2;
    run(wing*s,back,wing*s,a.door+postOffset,1,1);
    run(wing*s,a.door-postOffset,wing*s,end,1,0);
  }
  run(-wing,end,wing,end,annexBays);
}
function buildSanRails(T,scene){
  if(!sanRails.length)layoutSanRails();
  const root=new T.Group(),used=new Set();
  root.name='三圣殿 · 台明白石栏';root.position.x=zhengTemple.x;scene.add(root);
  const {box,add,ball,pivot,finish}=courtBuilder(T,root);
  const white=0xe3dfd2,tone=0xc7c2b6,lip=0xf1ecdf;
  for(const {x,z,u,v,n,stairEnd} of sanRails){
    const pitch=Math.hypot(u-x,v-z)/n;
    pivot(x,sanHall.top,z,Math.atan2(z-v,u-x));
    for(let j=0;j<=n;j++){
      const pos=j*pitch,key=[x+(u-x)*j/n,z+(v-z)*j/n].map(k=>k.toFixed(3)).join(',');
      if(!used.has(key)){
        used.add(key);
        const base=j===stairEnd ? sanCheekHeight(0)-sanHall.top : 0;
        box(tone,pos,(.22+base)/2,0,.29,.22-base,.29);
        box(white,pos,.54,0,.202,.87,.202);
        box(lip,pos,.955,0,.247,.065,.247);
        add('oct',tone,pos,1.024,0,.109,.094,.109);
        ball(white,pos,1.115,0,.127,.115,.127);
      }
      if(j===n)break;
      const cx=pos+pitch/2;
      box(tone,cx,.065,0,pitch-.2,.13,.21);
      box(white,cx,.374,0,pitch-.2,.39,.116);
      box(lip,cx,.584,0,pitch-.2,.064,.164);
      box(white,cx,.791,0,pitch-.2,.106,.156);
      if(pitch<1)continue;
      for(const s of [-1,1]){
        box(white,cx+s*pitch*.31,.67,0,.103,.17,.106);
        box(tone,cx,.374,.06*s,pitch-.44,.237,.012);
        box(white,cx,.374,.069*s,pitch-.5,.186,.016);
        for(const k of [-1,1])
          ball(lip,cx+.129*k,.374,.079*s,.176,.052,.024,0,0,k*.21);
      }
    }
  }
  finish();
}
function atSanRail(x,z){
  if(Math.abs(x)>13||z<627.7||z>sanHall.z+sanLip+.02)return false;
  return sanRails.some(r=>x>=Math.min(r.x,r.u)-.16&&x<=Math.max(r.x,r.u)+.16&&
    z>=Math.min(r.z,r.v)-.16&&z<=Math.max(r.z,r.v)+.16);
}
// 天王殿两掖门。盛时平面图两门心相距约140格。墙止于现有游廊内柱。
const kingCourt={gate:15.96,half:3.42,clear:1.13,end:32.94,apron:1.53};
// 掖门中段石面穿券，前后各两排接纵路。两侧边石内缘对准路心。
const kingPaving=[[.67,1.106,.107],[1.10,1,.093],[kingCourt.apron,1,.079]];
function kingPassage(box){
  let start=0;
  for(const [i,[end,half,y]] of kingPaving.entries()){
    const span=end-start;
    for(const dir of [-1,1]){
      const z=dir*(start+end)/2;
      box(0x958d80,0,(y-.029)/2,z,2*half,y-.029,span);
      const cuts=i===1?[-.86,-.39,.39,.86]:[-.86,0,.86];
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],b=cuts[j];
        box((i+j)%2?0xccc4b5:0xc1baac,(a+b)/2,y-.019,z,b-a-.012,.038,span-.01);
      }
      for(const s of [-1,1])box(0xb4ab9b,s*(half+.86)/2,y-.019,z,half-.866,.038,span-.01);
    }
    start=end;
  }
}
// 沿用向南敞开，门轴移到券脚以外。扇下留出门枕净高，上轴接门侧承木。
const kingHinge={axis:1.155,z:.78,edge:.096};
function kingGateLeaf(box,bar,f){
  const h=kingHinge,x=f*h.axis,z=h.z,mid=z+h.axis/2,wood=0x73291e;
  box(0xbfb5a5,f*1.226,.083,.817,.34,.166,.304);
  box(0xd1c7b6,x,.185,z,.18,.038,.178);
  box(wood,f*1.254,2.031,.695,.392,.118,.39);
  bar(0x59241b,.061,[x,.204,z],[x,1.975,z]);
  for(let j=0;j<5;j++)box(j%2?0x8c3424:0x953b2b,x,1.086,
    z+(j+.5)*h.axis/5,.105,1.718,h.axis/5-.007);
  for(const end of [.057,h.axis-.057])box(wood,x,1.086,z+end,.136,1.718,.114);
  for(const y of [.327,1.014,1.845]){
    box(wood,x+f*.023,y,mid,.146,.109,h.axis-.034);
    for(const d of [-.364,.364])bar(0xad8451,.026,
      [x+f*.093,y,mid+d],[x+f*.111,y,mid+d]);
  }
}
// 门两肩的墙脚夹在券脚与壁柱之间，柱下单列方座，外侧与院墙相接。
const kingPier={post:kingCourt.half-.23,seat:.23,depth:.698};
function kingGatePier(box,f){
  const h=kingPier,x=f*h.post,a=kingCourt.clear+.268,b=h.post-h.seat;
  box(0xb4a999,x,.071,0,2*h.seat,.142,2*h.depth);
  box(0x998f82,x,.232,0,.408,.18,1.298);
  box(0xcec3b1,x,.365,0,.446,.086,1.36);
  box(0x7b3026,x,1.982,0,.28,3.148,1.25);
  box(0x938b7e,f*(a+b)/2,.176,0,b-a,.352,1.14);
  for(const [n,y,dy,d,c] of [[2,.064,.128,1.236,0xb6ac9b],
    [3,.213,.17,1.188,0xa99f90],[2,.334,.072,1.252,0xccc2b2]]){
    const step=(b-a)/n;
    for(let j=0;j<n;j++)box(c,f*(a+(j+.5)*step),y,0,step-.009,dy,d);
  }
}
const sideGateRoof={angle:.407,half:3.59,rise:3.89,mid:.845,thick:.095,run:.935};
function sideGateSlope(d){
  const r=sideGateRoof;
  return r.rise+(r.mid-d)*Math.tan(r.angle);
}
const sideGateLip=sideGateRoof.mid+sideGateRoof.run*Math.cos(sideGateRoof.angle)
  +sideGateRoof.thick*Math.sin(sideGateRoof.angle);
function sideGateTop(d){
  const r=sideGateRoof;
  return sideGateSlope(d)+r.thick/Math.cos(r.angle);
}
function underSideGate(x,y,d){
  if(d<=.1075&&x<=3.645)return y<=4.418;
  return x<=sideGateRoof.half&&d<=sideGateLip&&y<=sideGateTop(d);
}
// 筒瓦随两坡落到瓦面外沿，瓦当略出，滴水收在相邻瓦垄之间。
function kingGateTiles(box,bar,s){
  const r=sideGateRoof,d=sideGateLip,y=sideGateTop(d);
  for(let j=-15;j<=15;j++){
    const x=j*.23;
    bar(0x55595b,.052,[x,sideGateTop(.08),s*.08],[x,y,s*d]);
    bar(0x626769,.071,[x,y-.009,s*(d-.037)],[x,y-.036,s*(d+.037)]);
    if(j<15)box(0x4a5053,x+.115,y-.065,s*(d-.004),.11,.075,.074,s*r.angle);
  }
  for(const dir of [-1,1])
    box(0x565d61,dir*(r.half-.04),r.rise+.034,s*r.mid,.099,.259,2*r.run+.021,s*r.angle);
}
function kingGateTimber(T,root,box,offset){
  const r=sideGateRoof,under=d=>sideGateSlope(d)-r.thick/Math.cos(r.angle);
  const points=[],g=new T.BufferGeometry();
  for(const s of [-1,1]){
    // 两山沿瓦底收合。封板底端落在门墙上，两檐分别出椽。
    const x=s*kingCourt.half,z=.687;
    const a=[x,3.58,-z],b=[x,3.58,z],c=[x,under(z)+.012,z],
      d=[x,under(0)+.012,0],e=[x,c[1],-z];
    points.push(...a,...b,...c,...a,...c,...d,...a,...d,...e);
    box(0x713127,0,3.625,s*.629,6.99,.204,.224);
    box(0x542a20,0,3.755,s*.715,6.94,.087,.158);
    for(let j=-14;j<=14;j++)
      box(0x853c2e,j*.238,under(1.114)-.048,s*1.114,.091,.107,1.17,s*r.angle);
    box(0x57281f,0,under(1.596)-.094,s*1.596,7.035,.123,.09,s*r.angle);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
  const board=new T.Mesh(g,new T.MeshStandardMaterial({color:0x79342a,side:T.DoubleSide}));
  board.position.x=offset;board.castShadow=board.receiveShadow=true;root.add(board);
}
// 横墙下碱只砌到殿座和廊座。掖门端三层分别平柱座的下枋、束腰和压石。
const kingWallFoot={half:.36,top:.408};
// 13/190 与 196 的内柱偏北 .15，柱心距轴 33.10。方座止于廊台，贴柱处收窄。
const kingWallEnd={start:32.46,edge:32.79,half:.405};
function kingWallReturn(box,s){
  const h=kingWallEnd,k=kingCourt,w=h.edge-h.start;
  const x=-s*(k.end-h.edge+w/2);
  box(0xb3a998,x,.071,0,w,.142,2*h.half);
  box(0x998e80,x,.245,0,w,.206,.735);
  box(0xd0c5b5,x,.394,0,w,.092,.798);
  box(0x8b362b,x,1.465,0,w-.036,2.05,.635);
  box(0x73382d,x,2.53,0,w+.012,.105,.694);
  // 门侧下碱低于廊台，压石在此换高。灰带贴住廊柱内面，不横穿栏杆。
  box(0x963b2d,0,1.534,-.15,.09,2.068,.232);
  box(0x65433a,-s*.048,2.617,0,.088,.176,.803);
}
function kingWallBase(box,s,a,b){
  const k=kingCourt,h=kingWallFoot;
  // 0/30 台身半宽约 10.15，13/190、196 廊座内面离中线约 32.79。
  const start=(a<k.gate ? 10.15*kingHall.plan-.035 : a)-(a+b)/2;
  const end=(b===k.end ? kingWallEnd.start : b)-(a+b)/2;
  const span=end-start,n=Math.ceil(span/1.52);
  box(0x8b8175,s*(start+end)/2,h.top/2,0,span,h.top,.582);
  for(const [count,lo,hi,half,c] of [[n,0,.142,h.half,0xb3a998],
    [n+1,.142,.322,.316,0xa29788],[n,.322,h.top,.345,0xccc1af]]){
    const pitch=span/count;
    for(let j=0;j<count;j++)
      box(c,s*(start+(j+.5)*pitch),(lo+hi)/2,0,pitch-.012,hi-lo,2*half);
  }
}
// 掖门山墙厚于横墙，瓦口留在山墙内。殿端收至朱墙，廊端收在内柱之前。
const kingWallRoof={angle:.39,mid:.25,y:2.73,thick:.07,run:.285};
function kingWallTop(d){
  const r=kingWallRoof;
  return r.y+(r.mid-d)*Math.tan(r.angle)+r.thick/Math.cos(r.angle);
}
function kingWallTiles(box,bar,s,a,b){
  const r=kingWallRoof,edge=r.mid+r.run*Math.cos(r.angle)+r.thick*Math.sin(r.angle);
  const start=a<kingCourt.gate ? (kingHall.columns[2]+.15)*kingHall.plan : a;
  const width=b-start,mid=s*(start-a)/2,n=Math.round((width-.16)/.214);
  const step=(width-.16)/n,lip=kingWallTop(edge);
  box(0x595b5b,mid,2.879,0,width,.144,.18);
  box(0x474b4d,mid,2.954,0,width,.048,.212);
  for(const f of [-1,1]){
    box(0x6d554b,mid,2.575,f*.29,width,.125,.123);
    box(0x41464a,mid,r.y,f*r.mid,width,2*r.thick,2*r.run,f*r.angle);
    for(let i=0;i<=n;i++){
      const x=mid+(i-n/2)*step,z=f*edge;
      bar(0x52585a,.04,[x,kingWallTop(.075),f*.075],[x,lip,z]);
      bar(0x626668,.053,[x,lip-.004,z-f*.029],[x,lip-.026,z+f*.024]);
      if(i<n)box(0x4b5053,x+step/2,lip-.048,z,.103,.058,.034,f*r.angle);
    }
    for(const end of [-1,1])
      box(0x575c5e,mid+end*(width/2-.028),r.y+.009,f*r.mid,.056,.169,.58,f*r.angle);
  }
}
function buildKingCourt(T,scene,pines){
  const k=kingCourt,root=new T.Group();
  root.name='正觉寺 · 天王殿掖门与横墙';
  root.position.set(zhengTemple.x,0,kingHall.z);scene.add(root);
  const {box,bar,pivot,finish}=courtBuilder(T,root);
  const red=0xa03e31,stone=0xcfc7b6,tile=0x41464a,base=0x918b82;
  for(const s of [-1,1]){
    // 留出门前和门后草地，不让松干挡门。
    for(const tree of pines)if(Math.abs(tree[0]-zhengTemple.x-s*17.85)<.03&&
      (Math.abs(tree[1]+660.42)<.03||Math.abs(tree[1]+674.07)<.03))
      {tree[0]=zhengTemple.x+s*10.9;if(tree[1]<-670)tree[1]=-674.25}
    for(const [a,b] of [[6.51,k.gate-k.half],[k.gate+k.half,k.end]]){
      const w=b-a;
      pivot(s*(a+b)/2,0,0);
      kingWallBase(box,s,a,b);
      box(red,0,(kingWallFoot.top+2.65)/2,0,w,2.65-kingWallFoot.top,.54);
      kingWallTiles(box,bar,s,a,b);
      if(b===k.end){
        pivot(s*k.end,0,0);
        kingWallReturn(box,s);
      }
    }
    pivot(s*k.gate,0,0);
    const r=k.clear,outer=r+.208,top=3.67,spring=2.03;
    kingPassage(box);
    for(const f of [-1,1]){
      box(red,f*(k.half+outer)/2,top/2,0,k.half-outer,top,1.09);
      kingGatePier(box,f);
      const jamb=f*(r+.104);
      box(base,jamb,spring/2,0,.19,spring,1.19);
      for(let j=0;j<4;j++)box(j%2?stone:0xd7cfbe,jamb,(j+.5)*spring/4,0,.208,spring/4-.009,1.23);
      box(stone,f*(r+.122),.216,0,.292,.432,1.34);
      kingGateLeaf(box,bar,f);
      const roof=sideGateRoof;
      box(tile,0,roof.rise,f*roof.mid,2*roof.half,2*roof.thick,2*roof.run,f*roof.angle);
      kingGateTiles(box,bar,f);
    }
    kingGateTimber(T,root,box,s*k.gate);
    box(tile,0,4.312,0,7.29,.212,.215);
    // 券脚与直腿共用两条边，按径向分缝，避免矩形券块在洞内交叠。
    const pos=[],colors=[];
    function quad(a,b,c,d,tint){
      pos.push(...a,...b,...c,...a,...c,...d);
      const color=new T.Color(tint);
      for(let j=0;j<6;j++)colors.push(color.r,color.g,color.b);
    }
    const arc=(a,radius,z)=>[radius*Math.cos(a),spring+radius*Math.sin(a),z];
    function wedge(a,b,tint){
      for(const f of [-1,1]){
        const z=f*.615,u=arc(a,outer,f*.545),v=arc(b,outer,f*.545);
        quad(u,v,[v[0],top,v[2]],[u[0],top,u[2]],red);
        quad(arc(a,r,z),arc(b,r,z),arc(b,outer,z),arc(a,outer,z),tint);
      }
      for(const radius of [r,outer])
        quad(arc(a,radius,-.615),arc(b,radius,-.615),arc(b,radius,.615),arc(a,radius,.615),tint);
    }
    for(let i=0;i<17;i++){
      const a=i*Math.PI/17,b=(i+1)*Math.PI/17;
      if(i)wedge(a,a+.009,0x938b7c);
      wedge(i?a+.009:a,b,i%2?stone:0xd7cfbe);
    }
    const arch=new T.BufferGeometry();
    arch.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    arch.setAttribute('color',new T.Float32BufferAttribute(colors,3));arch.computeVertexNormals();
    const ring=new T.Mesh(arch,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.93}));
    ring.position.x=s*k.gate;ring.castShadow=ring.receiveShadow=true;root.add(ring);
  }
  finish();
}
function kingCourtHeight(x,z){
  const k=kingCourt,dx=Math.abs(x-k.gate);
  const h=kingHinge;
  if(x<6.52||x>k.end||Math.abs(z)>h.z+h.axis)return null;
  if(x>=kingWallEnd.start&&x<=kingWallEnd.edge&&Math.abs(z)<=kingWallEnd.half)return 2.65;
  if(z>=h.z&&Math.abs(dx-h.axis)<=h.edge+.015)return 1.945;
  if(z>=.665&&z<=.969&&Math.abs(dx-1.226)<=.17)return 2.03;
  if(dx<k.clear&&Math.abs(z)<=k.apron){
    for(const [end,half,y] of kingPaving)if(Math.abs(z)<=end&&dx<half)return y;
  }
  if(Math.abs(z)<=.67&&Math.abs(dx-k.clear-.122)<=.146)return 2.03;
  if(Math.abs(dx-kingPier.post)<=kingPier.seat&&Math.abs(z)<=kingPier.depth)return 3.556;
  if(dx<k.half&&Math.abs(z)<.626||Math.abs(z)<=kingWallFoot.half)return 2.76;
  return null;
}
// 正觉寺东西配殿共用7号五间原型。只动核过中心的实例，保留三档与其余院落。
const templePairs=[
  // 北组在文殊亭两侧，留出殿北通向后楼的横道，与后楼顺山殿分开。
  {slots:[118,120],oldZ:617.37,z:615.45,offset:27.46,length:.63,depth:.76,height:.84},
  {slots:[117,119],oldZ:647.82,z:654.84,offset:28.34,length:.67,depth:.76,height:.84}
];
// 盛时图见朱墙、浅窗、暗色檐枋。给四殿独立的颜色属性，不染其他院落的五间房。
function pairFinish(source){
  const c=source.attributes.color.clone(),byte=n=>Math.round(Math.sqrt(n)*255);
  for(let k=0;k<c.count;k++){
    const rgb=(byte(c.getX(k))<<16)|(byte(c.getY(k))<<8)|byte(c.getZ(k));
    if(rgb===0xe3dbc8)c.setXYZ(k,(157/255)**2,(58/255)**2,(44/255)**2);
    if(rgb===0xd4b47e)c.setXYZ(k,(223/255)**2,(211/255)**2,(188/255)**2);
  }
  return c;
}
function pairWallFoot(p,m,j){
  const sx=Math.abs(m[j+2]),sy=m[j+5],sz=Math.abs(m[j+8]);
  // 旧山面下碱止于后角。背墙沿五间接通，压顶石转至两面山墙，保留廊下净空。
  const y=m[j+13]+1.22*sy;
  p.box(0x6b7170,0,y-.27*sy,-2.89*sz,17.57*sx,.54*sy,.31*sz);
  p.box(0xaca797,0,y,-2.89*sz,17.66*sx,.09*sy,.42*sz);
  for(const side of [-1,1])p.box(0xaca797,side*8.62*sx,y,.1075*sz,.42*sx,.09*sy,5.575*sz);
}
// 7 号原型的踏面与垂带，均按缩放前局部坐标计。横路也用同一阶脚。
const pairStair={scale:.9135,base:.052527,toe:6.047,run:.34,count:4,rise:.17,inner:1.96,outer:2.28,cap:.009};
// 旋转后的北配殿沿世界 Z 排瓦，X 为进深。可见瓦面和飘落遮挡共用檐高与坡线。
const northRoof=(()=>{
  const row=templePairs[0],t=pairStair,depth=t.scale*row.depth*5.15;
  return {half:t.scale*row.length*10.31,depth,y:t.base+5.32*t.scale*row.height+.065,rise:depth*.55};
})();
function pairTreads(p,m,j){
  const t=pairStair,half=t.inner*Math.abs(m[j+2]),sz=Math.abs(m[j+8]);
  for(let i=0;i<t.count;i++){
    const top=m[j+13]+(i+1)*t.rise*m[j+5]+t.cap;
    const z=(t.toe-(i+.5)*t.run)*sz,mid=half*(i%2?.64:.45);
    p.box(0xd1c7b5,0,top-.024,z,2*mid-.009,.048,t.run*sz-.002);
    for(const s of [-1,1])p.box(0xbdb4a4,s*(half+mid)/2,top-.024,z,half-mid-.009,.048,t.run*sz-.002);
  }
}
function pairStairHeight(row,front,along){
  const t=pairStair,f=front/t.scale,u=Math.abs(along)/t.scale,sy=t.scale*row.height;
  if(u>t.outer||f<t.toe-t.count*t.run)return null;
  if(u>=t.inner&&f<=6.09)return t.base+sy*(.201+.545*Math.min(1,(6.09-f)/1.36));
  if(f>t.toe)return null;
  const step=Math.min(t.count,1+Math.floor((t.toe-f)/t.run));
  return t.base+sy*t.rise*step+t.cap;
}
// 台明外缘在柱础之前，旧地面格在西侧提前落到院坪。
const pairLip={back:4.445,front:4.685,half:10.49};
function pairEdgeStones(p,m,j){
  const e=pairLip,t=pairStair,sx=Math.abs(m[j+2]),sz=Math.abs(m[j+8]);
  const y=m[j+13]+t.count*t.rise*m[j+5]+t.cap,z=(e.back+e.front)*sz/2;
  const cuts=[-e.half,-8.65,-5.47,-t.outer,t.outer,5.47,8.65,e.half];
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],x=(a+b)*sx/2,w=(b-a)*sx-.008;
    p.box(i===4?0xd1c7b5:0xc9bfad,x,y-.033,z+.005,w,.066,(e.front-e.back)*sz+.01);
  }
}
const pairPosts=[-9.93,-8.65,-5.47,-1.98,1.98,5.47,8.65,9.93];
function pairPorchHeight(row,front,along){
  const t=pairStair,e=pairLip,u=along/t.scale,f=front/t.scale;
  if(Math.abs(u)>e.half||f<3.89||f>e.front)return null;
  const sy=t.scale*row.height,base=t.base+sy*t.rise*t.count;
  if(f>=e.back)return base+t.cap;
  // 原型柱身半径约 .162，柱脚包箍略宽。方础外角在廊下可踩，不延伸为整根柱。
  const dz=f-4.16;
  for(const post of pairPosts){
    const dx=u-post;
    if(dx*dx+dz*dz<=.167**2)return t.base+4.33*sy;
    if(Math.abs(dx)<=.259&&Math.abs(dz)<=.259)
      return t.base+sy*(dx*dx+dz*dz<=.215**2?.99:.788);
  }
  return base+.016*sy;
}
function northPairEaves(p,m,j,half,depth,ceiling){
  // 沿用原型的五间柱距和两端回廊。封板退到柱头后，露出原有枋上承木。
  const sx=Math.abs(m[j+2]),inset=4.16*Math.abs(m[j+8]);
  const posts=pairPosts.map(x=>x*sx);
  p.box(0x6c3528,0,ceiling-.25,0,half*2,.35,2*(inset-.13));
  p.box(0x2e534b,0,ceiling-.05,0,half*2+.18,.155,depth*1.81);
  for(const s of [-1,1]){
    // 瓦口沿 templeGable 的垄距放样，末垄收在山面以内。
    const n=Math.ceil(half/.31),pitch=half/n;
    for(let i=-n;i<=n;i++){
      const x=i*pitch;
      p.bar(0x5c666b,.079,[x,ceiling+.14,s*depth],[x,ceiling+.14,s*(depth+.065)]);
      p.bar(0x3d474c,.049,[x,ceiling+.14,s*(depth+.062)],[x,ceiling+.14,s*(depth+.071)]);
      if(i<n)p.box(0x4f595e,x+pitch/2,ceiling+.049,s*(depth+.081),pitch-.056,.099,.048);
    }
    const tail=s*(inset+.095),lip=s*(depth-.035);
    p.box(0x582e23,0,ceiling-.261,tail,2*half,.155,.128);
    p.box(0x773226,0,ceiling-.108,s*(depth-.12),2*half,.109,.105);
    for(let b=1;b<posts.length;b++){
      const span=posts[b]-posts[b-1],n=Math.ceil(span/.204);
      for(let k=0;k<n;k++){
        const x=posts[b-1]+span*(k+.5)/n;
        p.bar(0x963e2b,.052,[x,ceiling-.16,tail],[x,ceiling-.208,lip]);
        p.bar(0xc1965f,.041,[x,ceiling-.208,lip],[x,ceiling-.21,lip+s*.017]);
      }
    }
  }
}
// 明间沿用原型四扇格心和闭合状态。裙板收在两柱础之间，不把槛窗改成可通行的入口。
function pairDoor(p,m,j){
  const sx=Math.abs(m[j+2]),sy=m[j+5],z=3.049*Math.abs(m[j+8]);
  const y=h=>m[j+13]+h*sy,w=.975*sx;
  const red=0x9b3929,dark=0x63241e,bronze=0xb38246;
  p.box(0xaca498,0,y(.768),z,3.46*sx,.12,.19);
  p.box(dark,0,y(.894),z+.023,3.68*sx,.093,.123);
  p.box(dark,0,y(3.985),z+.023,3.8*sx,.092,.107);
  p.box(red,0,y(4.267),z+.023,3.8*sx,.072,.123);
  for(const s of [-1,1]){
    p.box(dark,s*1.83*sx,y(2.59),z+.017,.082,3.36*sy,.105);
    for(const k of [.5,1.5]){
      const x=k*s*w;
      p.box(0x802c21,x,y(1.489),z+.008,w-.069,1.046*sy,.025);
      p.box(red,x,y(1.489),z+.022,w-.123,.921*sy,.021);
      for(const a of [-1,1])p.box(red,x+a*(w/2-.023),y(2.44),z+.025,.034,2.99*sy,.046);
      for(const h of [1,2.033,2.238])p.box(red,x,y(h),z+.023,w-.012,.057,.048);
      p.box(dark,x,y(4.123),z+.012,w-.04,.117,.04);
      for(const i of [-1,0,1])p.box(red,x+i*w*.26,y(4.123),z+.036,.024,.133,.027);
    }
    const x=s*.102,h=y(2.135);
    p.bar(bronze,.065,[x,h,z+.015],[x,h,z+.049]);
    p.bar(dark,.023,[x,h,z+.047],[x,h,z+.084]);
    const point=a=>[x+.055*Math.sin(a),h-.049+.055*Math.cos(a),z+.069];
    for(let n=0;n<12;n++)p.bar(bronze,.01,point(n*Math.PI/6),point((n+1)*Math.PI/6));
  }
}
// 南组歇山的角部起翘。取收檐后瓦面正面三角形，按投影分格，瓦头和四季粒子共用高度。
const southTiles=new Map();
function readSouthTiles(a,index,row){
  southTiles.clear();
  const t=pairStair;
  function vertex(i){
    const k=index.getX(i);
    return [a.getX(k)*row.length*t.scale,t.base+a.getY(k)*row.height*t.scale,a.getZ(k)*row.depth*t.scale];
  }
  // 7 号原型首档的两段瓦面各含一侧撒头，中间的山花和装饰脊不计。
  for(const start of [2598,3532])for(let i=start*3;i<(start+604)*3;i+=3){
    indexTileFace(southTiles,vertex(i),vertex(i+1),vertex(i+2));
  }
}
// 两座歇山各存瓦面。按对称轴折到第一象限后，每格只查投影相交的三角形。
function indexTileFace(tiles,[x,y,z],[b,e,d],[c,g,f]){
  const u=b-x,v=d-z,w=c-x,h=f-z,det=u*h-w*v;
  if(Math.abs(det)<1e-8)return;
  const face={x,z,y,u,v,w,h,det,dy:e-y,dh:g-y};
  for(let j=Math.max(0,Math.floor(Math.min(x,b,c)));j<=Math.max(x,b,c);j++){
    for(let k=Math.max(0,Math.floor(Math.min(z,d,f)));k<=Math.max(z,d,f);k++){
      const key=j*8+k;
      if(!tiles.has(key))tiles.set(key,[]);
      tiles.get(key).push(face);
    }
  }
}
function southTileHeight(x,z){
  // 各坡接缝在量化后未必共边。瓦口矩形内先取最低檐高，再按面片抬升。
  const row=templePairs[1],t=pairStair;
  const top=x<=11.48*row.length*t.scale&&z<=(4.52+1.165*.59)*row.depth*t.scale
    ?t.base+5.43*row.height*t.scale:-Infinity;
  return tileFaceHeight(southTiles,x,z,top);
}
function tileFaceHeight(tiles,x,z,top){
  const bucket=tiles.get(Math.floor(x)*8+Math.floor(z));
  if(bucket)for(const a of bucket){
    const dx=x-a.x,dz=z-a.z,b=(dx*a.h-dz*a.w)/a.det,c=(dz*a.u-dx*a.v)/a.det;
    if(b>=-1e-5&&c>=-1e-5&&b+c<=1.00001)top=Math.max(top,a.y+b*a.dy+c*a.dh);
  }
  return top;
}
function southPairEnds(p,m,j){
  const depth=(4.52+(5.685-4.52)*.59)*Math.abs(m[j+8]);
  for(let i=-36;i<=36;i++){
    const x=i*.3073*Math.abs(m[j+2]),y=southTileHeight(Math.abs(x),depth-.006);
    if(!Number.isFinite(y))continue;
    for(const s of [-1,1]){
      p.bar(0x566065,.058,[x,y+.012,s*depth],[x,y+.012,s*(depth+.067)]);
      p.bar(0x343f44,.038,[x,y+.012,s*(depth+.065)],[x,y+.012,s*(depth+.074)]);
    }
  }
}
function placeTemplePairs(T,scene,units){
  const unit=units[7],m=unit.ms,slots=[];
  if(unit.counts.join(',')!=='13434,19722,132408')return;
  for(const row of templePairs)for(const [i,slot] of row.slots.entries()){
    const j=slot*16,s=i*2-1,x=zhengTemple.x+s*row.offset;
    if(Math.abs(m[j+12]-zhengTemple.x-s*26.25)>.035||Math.abs(m[j+14]-row.oldZ)>.035)continue;
    const sphere=unit.ctr[slot];
    sphere.center.x+=x-m[j+12];sphere.center.z+=row.z-m[j+14];
    for(let k=0;k<3;k++){
      m[j+k]*=row.length;
      m[j+4+k]*=row.height;
      m[j+8+k]*=row.depth;
    }
    m[j+12]=x;m[j+14]=row.z;
    slots.push(slot);
    (unit.retired??=new Set()).add(slot);
  }
  if(!slots.length)return;
  // 园方明确记三圣殿配殿歇山，最上楼配殿没有同样的说明。两组拆开取顶。
  const source=unit.lods[2].geometry,body=[],counts=[];
  for(const [a,b] of [[0,2598],[4466,5970],[6574,21176]]){
    for(let j=a*3;j<b*3;j++)body.push(source.index.getX(j));
    counts.push(body.length);
  }
  const color=pairFinish(source);
  for(const row of templePairs){
    const selected=slots.filter(id=>row.slots.includes(id));
    if(!selected.length)continue;
    const north=row===templePairs[0];
    const attrs={...source.attributes,color};
    if(!north){
      // 只收南组长檐，避开13号两廊。下架与踏跺的顶点不参与。
      const a=attrs.position=source.attributes.position.clone();
      const base=new Set(body);
      for(let k=0;k<a.count;k++){
        const z=a.getZ(k);
        if(base.has(k)||Math.abs(z)<=4.52)continue;
        a.setZ(k,Math.sign(z)*(4.52+(Math.abs(z)-4.52)*.59));
      }
      readSouthTiles(a,source.index,row);
    }
    const index=north?new T.BufferAttribute(new Uint16Array(body),1):source.index;
    addPair(selected,attrs,index,north?counts:unit.counts,north);
  }
  function addPair(slots,attributes,index,counts,north){
    const lods=unit.lods.map((old,i)=>{
      const g=new T.BufferGeometry();
      g.attributes=attributes;g.setIndex(index);g.setDrawRange(0,counts[i]);
      g.boundingSphere=source.boundingSphere;
      const part=new T.InstancedMesh(g,old.material,slots.length);
      part.name=north?'正觉寺 · 北配殿下架':'正觉寺 · 三圣殿东西歇山配殿';
      part.visible=false;part.frustumCulled=false;
      part.castShadow=old.castShadow;part.receiveShadow=true;scene.add(part);
      return part;
    });
    const ms=new Float32Array(16*slots.length),root=new T.Group();
    root.name=north?'正觉寺 · 北配殿灰瓦两坡与墙脚':'正觉寺 · 南配殿墙脚';
    scene.add(root);
    const p=courtBuilder(T,root);
    slots.forEach((id,i)=>{
      const j=id*16;
      ms.set(m.subarray(j,j+16),i*16);
      p.pivot(m[j+12],0,m[j+14],Math.atan2(m[j+8],m[j+10]));
      pairWallFoot(p,m,j);
      pairDoor(p,m,j);
      pairTreads(p,m,j);
      pairEdgeStones(p,m,j);
      if(!north)return southPairEnds(p,m,j);
      const {half,depth,y,rise}=northRoof;
      northPairEaves(p,m,j,half,depth,y-.065);
      templeGable(T,root,p,half,depth,y,rise);
    });
    p.finish();
    units.push({lods,counts,ms,num:slots.length,ctr:slots.map(i=>unit.ctr[i]),tree:false});
  }
}
function templePairHeight(x,z,original){
  if(z<604||z>664||Math.abs(x-zhengTemple.x)>32)return null;
  const dx=x-zhengTemple.x,offset=Math.abs(dx),s=Math.sign(dx);
  for(const row of templePairs){
    const front=(row.offset-offset)/row.depth,along=(z-row.z)/row.length;
    const stair=pairStairHeight(row,front,along);
    if(stair!==null)return stair;
    const porch=pairPorchHeight(row,front,along);
    if(porch!==null)return porch;
    // 其余下架和门槛沿用原碰撞格。范围止于原大殿残留高度之前。
    if(front>=-4.37&&front<=5.64&&Math.abs(along)<=9.68){
      const y=original(zhengTemple.x+s*(26.25-front),row.oldZ+along);
      return y>.05 ? .05+(y-.05)*row.height:.02;
    }
    if(offset>=20.55&&offset<=30.65&&Math.abs(z-row.oldZ)<=9.71)return .02;
  }
  return null;
}
// 盛时平面图上三圣殿两腋横墙比殿心偏南，墙上小矩形试作门口。
const sanCourt={z:643.02,door:18.25,half:1.5,start:sanHall.half*sanHall.scaleX,end:kingCourt.end};
// 横墙通长，折墙按各层厚度抵到横墙北面。横墙压石在交点用整石，两旁错缝。
function sanWallBase(p,start,end,join,j,bend,endPost){
  // 直角处横墙通到外皮，纵墙只抵其内面。丁字口的支墙则都退到主墙表面。
  const trim=bend&&join>0?-1:1;
  function course(y,height,width,colors,pitch,center,cap=false){
    // 东跨院通口东柱在起点，夹道南柱在终点。下碱靠柱脚，压石另退到柱帽下的压石内皮。
    const stop=endPost?(cap?endPost.cap:endPost.base):0;
    const a=start+(endPost?.left?stop:join<0?width/2:0);
    const b=end-(endPost&&!endPost.left?stop:join>0?trim*width/2:0);
    p.box(0x756f66,(a+b)/2,y,0,b-a,height-.012,width-.02);
    function segment(left,right){
      if(right<=left)return;
      const count=Math.ceil((right-left)/pitch),step=(right-left)/count;
      for(let i=0;i<count;i++){
        const first=endPost?.left&&left===a&&i===0,last=endPost&&!endPost.left&&right===b&&i===count-1;
        const rise=cap&&(first||last)?endPost.top-(y+height/2):0;
        const l=left+i*step+(first?0:.004),r=left+(i+1)*step-(last?0:.004);
        p.box(colors[i%colors.length],(l+r)/2,y+rise/2,0,r-l,height+rise,width);
      }
    }
    if(join)segment(a,b);
    else{
      segment(a,j-center);segment(j-center,j+center);segment(j+center,b);
    }
  }
  course(.21,.43,.65,[0x8e8378,0x93887c,0x897f74],1.14,.47);
  course(.437,.087,.697,[0xb7ad9b,0xbdb3a1],1.35,.63,true);
  p.box(0x9e3a2c,(start+end-join*trim*.245)/2,1.53,0,end-start-Math.abs(join)*trim*.245,2.13,.49);
}
// 丁字口两脊等高，斜交线在平面上各取 45°。只切开迎向支墙的一坡。
function sanWallJoint(T,root,p,start,end,join,side,at=sanReturn.offset,bend=false,tiles=null,endPost=null){
  const j=join?(join>0?end:start):at,vertices=[];
  sanWallBase(p,start,end,join,j,bend,endPost);
  const level=d=>2.872-.434*d;
  function quad(a,b,c,d){vertices.push(...a,...b,...c,...a,...c,...d)}
  function slope(s,a,b,left,right){
    const A=[a,level(0),0],B=[b,level(0),0];
    const C=[right,level(.5),s*.5],D=[left,level(.5),s*.5];
    const down=([x,y,z])=>[x,y-.134,z];
    quad(A,B,C,D);quad(down(D),down(C),down(B),down(A));
    quad(D,C,down(C),down(D));
    if(a===left&&a===start)quad(A,D,down(D),down(A));
    if(b===right&&b===end)quad(B,C,down(C),down(B));
  }
  const a=start+(join<0?.3375:0),b=end-(join>0?(bend?-.3375:.3375):0);
  for(const s of [-1,1]){
    const split=!join&&s===side;
    p.box(0x6b433a,(a+b)/2,2.545,s*.271,b-a,.122,.133);
    if(split){
      slope(s,start,j,start,j-.5);slope(s,j,end,j+.5,end);
      for(const f of [-1,1])
        p.bar(0x4d5356,.036,[j,level(0),0],[j+f*.5,level(.5),s*.5]);
    }else if(bend){
      // 东北转角内坡缩短，外坡伸出。两臂共用同一条斜边。
      slope(s,start,end,start+(join<0?s*.5:0),end-(join>0?s*.5:0));
      if(join>0)p.bar(0x4d5356,.04,[j,level(0),0],[j-s*.5,level(.5),s*.5]);
    }else slope(s,start,end,start+(join<0?.5:0),end-(join>0?.5:0));
    if(tiles){
      for(const {u,from,run,lip,drip} of tiles[s]){
        p.bar(0x596066,.046,[u,level(from)+.006,s*from],[u,level(run)+.006,s*run]);
        if(lip)p.bar(0x404849,.056,[u,2.667,s*.484],[u,2.65,s*.525]);
        if(drip!=null)p.box(0x555d60,drip,2.588,s*.498,.115,.048,.055,s*linkAngle);
      }
      continue;
    }
    const n=Math.ceil((end-start)/.225);
    for(let i=0;i<n;i++){
      const u=start+(i+.5)*(end-start)/n;
      const run=(join||split)&&!(bend&&s<0) ? Math.min(.5,Math.abs(u-j)-.046) : .5;
      if(run>.095)p.bar(0x596066,.046,[u,2.878,0],[u,level(run)+.006,s*run]);
    }
    if(bend&&s<0)for(const d of [.114,.339]){
      const u=j+join*d,t=d+.048;
      p.bar(0x596066,.046,[u,level(t)+.006,-t],[u,level(.5)+.006,-.5]);
    }
  }
  const l=start+(join<0?.095:0),r=end-(join>0?(bend?-.095:.095):0);
  p.box(0x424548,(l+r)/2,2.874,0,r-l,.13,.19);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.applyMatrix4(p.group.matrix);g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshStandardMaterial({color:0x42494c,side:T.DoubleSide}));
  roof.castShadow=roof.receiveShadow=true;root.add(roof);
}
function eastEaveBricks(p,north,south){
  // 过两处墙角时以一块整砖跨横墙，端砖伸到灰坡尽头，灰缝衬底不露在端面。
  const lip=eastPlaster.overhang,half=.245;
  const a=north+lip,b=south-lip,n=Math.ceil((b-a)/.49),step=(b-a)/n;
  p.box(0x787776,(north+south)/2,2.65,0,south-north+2*lip-.024,.128,.684);
  function brick(l,r,i){
    p.box([0x656460,0x6b6b68,0x626464][i%3],(l+r)/2,2.65,0,r-l,.14,.72);
  }
  for(const [z,s] of [[north,-1],[south,1]]){
    brick(z-half+.0045,z+half-.0045,1);
    brick(z-lip+(s>0?.0045:0),z-half-.0045,0);
    brick(z+half+.0045,z+lip-(s<0?.0045:0),2);
  }
  for(let i=0;i<n;i++)brick(a+i*step+.0045,a+(i+1)*step-.0045,i);
}
function templeScreenWall(p,start,end,{greyCap=false,meetEast=false,abutWest=false,footStart=start,footEnd=end,valley=false,bodyOnly=false,tiles=null,yardSide=0}={}){
  // 跨院东墙通长，南北墙各层到东墙内皮止。其余院墙仍按原端点绘制。
  function course(color,y,height,depth,left=start,right=end){
    const half=depth/2;
    const a=greyCap?left-half:left,b=greyCap?right+half:meetEast?right-half:right;
    p.box(color,(a+b)/2,y,0,b-a,height,depth);
  }
  if(greyCap)yardEastFoot(p,footStart,footEnd);
  else if(yardSide)yardSouthFoot(p,yardSide);
  else if(abutWest)yardReturnFoot(p,footStart,footEnd,meetEast);
  else{
    course(0x8e8378,.21,.43,.65,footStart,footEnd);
    course(0xb7ad9b,.437,.087,.697,footStart,footEnd);
  }
  course(0x9e3a2c,1.53,2.13,.49);
  if(bodyOnly)return;
  // 东墙残段记一层拨檐砖、青灰抹顶。只试用于跨院最外侧，内隔墙仍用瓦。
  if(greyCap){
    // 单层拨檐砖越过墙角，灰坡盖过两边瓦口。残段未提供转角详图。
    eastEaveBricks(p,start,end);
    start-=eastPlaster.overhang;end+=eastPlaster.overhang;
    const x=(start+end)/2,w=end-start;
    // 两坡共顶线，南北端各用一块三角面贴合坡底，单层拨檐砖上连续抹灰。
    const {T,root}=greyCap,{half,peak,slope}=eastPlaster,base=peak-half*slope;
    const matrix=p.group.matrix.clone().multiply(new T.Matrix4().makeTranslation(x,0,0));
    p.box(0x687173,x,(2.72+base)/2,0,w,base-2.72,half*2);
    doorGableMesh(T,root,matrix,0x687173,w/2,base,peak,slope);
    return;
  }
  if(meetEast)end-=eastCapInset;
  const x=(start+end)/2,w=end-start;
  for(const s of [-1,1]){
    p.box(0x6b433a,x,2.545,s*.271,w,.122,.133);
    if(valley&&s>0)continue;
    p.box(0x42494c,x,2.694,s*.24,w,.125,.54,s*.424);
    // 主院东墙伸出的平檐下，灰带沿两坡贴墙，末垄筒瓦退到灰带之外。
    if(abutWest){
      p.box(0x74746d,start+.052,2.726,s*.247,.125,.175,.568,s*.424);
      p.bar(0x545c5d,.041,[start+.116,2.923,0],[start+.116,2.695,s*.51]);
    }
    if(tiles){
      linkRolls(p,tiles,1,s);
      continue;
    }
    const n=Math.ceil(w/.225);
    for(let j=0;j<n;j++){
      const u=start+(j+.5)*w/n;
      p.bar(0x596066,.046,[u,2.878,0],[u,2.661,s*.5]);
    }
  }
  if(meetEast){
    // 灰坡与瓦坡相交处用窄带收缝，压脊沿灰坡接入，末列筒瓦留在坡外。
    for(const s of [-1,1]){
      p.bar(0x606970,.047,[end+.195,2.889,s*.07],[end-.043,2.806,s*.226]);
      p.bar(0x606970,.04,[end-.043,2.806,s*.226],[end-.043,2.666,s*.503]);
    }
  }
  const extra=meetEast?eastRidgeLap:0;
  p.box(0x424548,x+extra/2,2.874,0,w+extra,.13,.19);
}
// 横墙与折墙的门顶共用局部坐标。瓦面上缘随坡降至檐口，正脊另按实际宽高截取。
const courtRoof={half:1.755,eave:1.018,high:3.5355,slope:Math.tan(.45),
  crest:3.133+.505*Math.tan(.45)+.0735/Math.cos(.45)};
function underCourtGate(u,d,y){
  const r=courtRoof;
  if(d<=.1055&&u<=1.825)return y<=r.high;
  return u<=r.half&&d<=r.eave&&y<=r.crest-d*r.slope;
}
// 东跨院横门封山条在瓦面最外 .084 内。两侧留出瓦当半径，十七垄同距。
const yardGateEdge={width:.084,pitch:.2,angle:.45,mid:.505,run:1.135/2,depth:.105};
// 仅东跨院横门。瓦当比坡面远，正脊比两山宽，不能把挑头下的空处一同挡住。
function underYardGate(u,d,y){
  const e=yardGateEdge,r=courtRoof;
  if(u>r.half)return d<=.1055&&u<=1.825&&y<=r.high;
  if(d>r.eave+.06)return false;
  if(d<=.1055)return y<=r.high;
  const edge=u>=r.half-e.width,thick=edge?e.depth:.0735;
  const end=e.mid+e.run*Math.cos(e.angle)+thick*Math.sin(e.angle);
  if(d<=end&&y<=r.crest-d*r.slope+(thick-.0735)/Math.cos(e.angle))return true;
  if(edge)return false;
  const i=Math.min(8,Math.round(u/e.pitch)),dx=u-i*e.pitch;
  const lip=r.eave,h=r.crest-lip*r.slope;
  if(underOuterRoll(dx,d,y,.045,.082,r.crest-.082*r.slope,lip,h)||
     underOuterRoll(dx,d,y,.062,lip-.047,h+.004,lip+.036,h-.02))return true;
  if(d>=lip+.033&&d<=lip+.043&&Math.abs(dx)<=.041&&
     y<=h-.02+Math.sqrt(.041*.041-dx*dx))return true;
  return u<8*e.pitch&&Math.abs(dx)>=e.pitch/2-.071&&
    Math.abs(d-lip-.009)<=.0285&&y<=h-.082+.0365;
}
function yardGateTiles(p,s){
  const e=yardGateEdge,r=courtRoof,top=d=>r.crest-d*r.slope;
  for(const f of [-1,1]){
    const x=f*(r.half-e.width/2);
    p.box(0x51595b,x,3.133,s*e.mid,e.width,2*e.depth,2*e.run,s*e.angle);
    // 山面挑檐下沿，木边抵封山条下皮。
    p.box(0x70392b,x,3.133-.128*Math.cos(e.angle),s*(e.mid-.128*Math.sin(e.angle)),
      e.width-.009,.047,2*e.run-.02,s*e.angle);
  }
  const d=r.eave,y=top(d);
  for(let i=-8;i<=8;i++){
    const x=i*e.pitch;
    p.bar(0x62676a,.045,[x,top(.082),s*.082],[x,y,s*d]);
    p.bar(0x535b60,.062,[x,y+.004,s*(d-.047)],[x,y-.02,s*(d+.036)]);
    p.bar(0x373f44,.041,[x,y-.02,s*(d+.033)],[x,y-.02,s*(d+.043)]);
    if(i<8)p.box(0x50585e,x+e.pitch/2,y-.082,s*(d+.009),.142,.073,.057);
  }
}
function templeWallDoor(p,{T,root,fitted=false,annex=false}){
  const {box,bar}=p,red=0x953328,stone=0xc5bca9;
  returnDoorFloor(p,fitted,annex);
  for(const s of [-1,1]){
    box(red,s*1.294,1.416,0,.441,2.84,.86);
    box(stone,s*1.29,.241,0,.46,.491,.995);
    if(fitted)fittedGateJamb(p,s);
    else box(0x672c21,s*1.095,1.49,0,.138,2.79,.55);
    returnDoorLeaf(p,s);
    box(0x454c50,0,3.133,s*.505,2*courtRoof.half-(annex?2*yardGateEdge.width:0),.147,1.135,.45*s);
    if(annex){yardGateTiles(p,s);continue;}
    for(let i=-8;i<=8;i++){
      const u=i*.205,d=courtRoof.eave;
      bar(0x62676a,.045,[u,3.448,0],[u,2.967,s*d]);
      bar(0x535b60,.062,[u,2.971,s*(d-.047)],[u,2.947,s*(d+.036)]);
      bar(0x373f44,.041,[u,2.947,s*(d+.033)],[u,2.947,s*(d+.043)]);
      if(i<8)box(0x50585e,u+.1025,2.885,s*(d+.009),.156,.073,.057);
    }
  }
  box(0x742d21,0,2.697,0,2.99,.236,.75);
  box(0x285448,0,2.866,0,3.14,.144,1.66);
  returnDoorGable(T,root,p,red);
  box(0x424749,0,3.449,0,3.65,.173,.211);
}
function buildSanCourt(T,scene){
  const h=sanCourt,root=new T.Group(),p=courtBuilder(T,root);
  root.name='三圣殿 · 两侧横墙与门道';root.position.set(zhengTemple.x,0,h.z);scene.add(root);
  for(const s of [-1,1]){
    p.pivot(0,0,0,s===1?0:Math.PI);
    templeScreenWall(p,h.start,h.door-h.half);
    sanWallJoint(T,root,p,h.door+h.half,h.end,0,-s);
    p.pivot(s*h.door,0,0);
    templeWallDoor(p,{T,root});
  }
  p.finish();
}
// 北配殿五间段南端另见分格。按图中西长东短的关系试排三格，不计入东跨院。
const sanReturn={offset:25.72,door:636.14};
// 横墙门朝北开，折墙门朝廊侧开。outer 始终是有门扇的一侧。
const courtSill={inner:.85,outer:1.12,half:.92};
// 门枕顶 .13，门楣底 2.579。门扇离开上下枋，只有轴头入窝。
const foldLeaf={axis:.985,hinge:.145,end:1.088,inside:.932};
function returnDoorLeaf(p,s){
  const l=foldLeaf,x=s*l.axis,z=-l.hinge,mid=-(l.hinge+l.end)/2;
  p.bar(0x6e2c21,.047,[x,.124,z],[x,2.604,z]);
  for(const y of [.144,2.552])
    p.bar(0x46372c,.052,[x,y-.016,z],[x,y+.016,z]);
  const width=(l.end-l.hinge)/4;
  for(let i=0;i<4;i++){
    p.box(i%2?0x953328:0x923226,x,1.345,z-(i+.5)*width,.062,2.36,width-.004);
  }
  for(const y of [.37,1.348,2.32]){
    p.box(0x712b1f,s*(l.inside+.012),y,mid,.024,.101,4*width-.022);
    for(const d of [l.hinge+.096,l.end-.085])
      p.bar(0x594434,.019,[s*(l.inside-.007),y,-d],[s*(l.inside+.008),y,-d]);
  }
}
// 从门顶两片瓦的下表面求山尖与横枋交线。山面缩进，沿瓦底留出短挑檐。
function doorGableMesh(T,root,matrix,tone,half,base,peak,slope){
  const run=(peak-base)/slope,vertices=[];
  for(const s of [-1,1]){
    const x=s*half,z=s*run;
    vertices.push(x,base,-run,x,peak,0,x,base,run);
    vertices.push(-half,base,z,half,base,z,half,peak,0,
                  -half,base,z,half,peak,0,-half,peak,0);
  }
  // 院墙门的下口已有横枋封满，北门的山面出枋，须另封底。
  if(!matrix)vertices.push(-half,base,-run,half,base,-run,half,base,run,
                           -half,base,-run,half,base,run,-half,base,run);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  if(matrix)g.applyMatrix4(matrix);
  g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:tone,side:T.DoubleSide}));
  m.castShadow=m.receiveShadow=true;root.add(m);
}
function returnDoorGable(T,root,p,red){
  const slope=Math.tan(.45),base=2.938,peak=3.133+.505*slope-.0735/Math.cos(.45)+.012;
  doorGableMesh(T,root,p.group.matrix,red,1.51,base,peak,slope);
  for(const s of [-1,1]){
    p.box(0x71342a,s*1.262,2.735,0,.264,.13,1.39);
    p.box(0x783a2a,0,2.843,s*.841,3.25,.093,.092);
    for(let j=-7;j<=7;j++)
      p.bar(0x7c3b29,.038,[j*.211,2.91,s*.728],[j*.211,2.792,s*.973]);
  }
}
// 折墙门向廊侧开启。铺地越过门扇端头才交还给横路，横石两端坐在门枕之间。
function returnDoorFloor(p,fitted=false,annex=false){
  const h=courtSill;
  p.box(0x928a7b,0,.028,(h.inner-h.outer)/2,2*h.half,.094,h.inner+h.outer);
  p.box(0xcfc6b4,0,.092,0,2*h.half,.036,.312);
  for(const s of [-1,1]){
    if(!fitted)p.box(0xb6ad9d,s*(h.half+.073),.065,0,.146,.13,.978);
    const depth=(s>0?h.inner:h.outer)-.16;
    if(annex){
      // 东跨院横门南短北长，按门枕外沿断边石。横石外两排错开中缝。
      const end=s>0?h.inner:h.outer,w=h.half-.14;
      for(const f of [-1,1]){
        for(const [a,b] of [[.16,.489],[.489,end]])
          p.box(0xa79f92,f*(w+.07),.092,s*(a+b)/2,.136,.036,b-a-.008);
      }
      for(let i=0;i<2;i++){
        const count=i===0?2:3,step=2*w/count,z=s*(.16+(i+.5)*depth/2);
        for(let j=0;j<count;j++)
          p.box((i+j)%2?0xc4bba9:0xbfb6a5,(j+.5)*step-w,.092,z,step-.009,.036,depth/2-.008);
      }
      continue;
    }
    for(const f of [-1,1]){
      const w=h.half-.14;
      p.box(0xc4bba9,f*w/2,.092,s*(.16+depth/2),w-.009,.036,depth-.008);
      p.box(0xa79f92,f*(w+.07),.092,s*(.16+depth/2),.136,.036,depth-.008);
    }
  }
}
const sideRooms={
  start:templePairs[0].z+9.58*templePairs[0].length,
  front:sanReturn.offset-.42,back:31.36,
  end:side=>side<0?629.46:628.55
};
const roomRoof={axis:(sideRooms.front+sideRooms.back)/2,run:(sideRooms.back-sideRooms.front)/2+.31,
  pitch:.427,eave:3.32};
// 两侧三格各以明间定阶心，阶口与短路等宽。上一级为台明边石。
const roomStep={half:.745,tread:.34,rise:.2,count:2,strip:.117};
// 三间附房沿用闭门布置。门框对准阶口，门板坐在槛上，内退于抱框。
const roomFrame={jamb:.106,lip:.124,post:.14,base:.155};
// 次间槛窗试分两扇。下槛比窗框稍出，仍给台明前缘留出通行宽度。
const roomSill={margin:.112,depth:.18};
function roomWindow(p,x,z,bay,bottom=.601){
  const w=bay-2*roomSill.margin,leaf=(w-.15)/2;
  const wood=0x6b2a20,red=0x883324;
  p.box(0x842f23,x,(bottom+1.351)/2,z+.026,w-.054,1.351-bottom,.057);
  p.box(0x724337,x,1.36,z+.052,w-.032,.058,.108);
  p.box(0x97725c,x,1.426,z+roomSill.depth/2,w,.078,roomSill.depth);
  p.box(wood,x,2.83,z+.067,w,.088,.134);
  for(const s of [-1,1]){
    const u=x+s*leaf/2;
    p.box(wood,x+s*(w/2-.0375),2.126,z+.067,.075,1.322,.134);
    p.box(0xe0d3b6,u,2.126,z+.061,leaf,1.32,.026);
    for(const edge of [-1,1]){
      p.box(red,u+edge*(leaf/2-.03),2.126,z+.095,.052,1.32,.056);
      p.box(red,u,2.126+edge*.62,z+.095,leaf-.105,.08,.056);
    }
    // 保持窗心近方格。东跨院窄间的每扇少一道直棂。
    const cols=leaf-.112<.725?2:3;
    for(let j=1;j<cols;j++)
      p.box(red,u+(j/cols-.5)*(leaf-.112),2.126,z+.092,.029,1.16,.038);
    for(const h of [-.29,0,.29])p.box(red,u,2.126+h,z+.094,leaf-.112,.032,.04);
  }
}
function roomDoor(p,x,z,plain=false){
  const h=plain?monkEntry.half:roomStep.half,r=roomFrame,w=h-r.jamb;
  const red=0x8e3224,wood=0x6b2a20,metal=0x503c2a;
  if(plain)p.box(0x48261e,x,(.716+2.7775)/2,z+.021,2*w,2.7775-.716,.042);
  else p.box(0x48261e,x,1.76,z+.021,h*2,2.32,.046);
  const depth=plain?monkEntry.sill:.16;
  p.box(wood,x,.658,z+depth/2,2*(w-(plain?monkEntry.lip:0)),.116,depth);
  p.box(wood,x,2.85,z+r.lip/2,2*h+.09,.145,r.lip);
  for(const s of [-1,1]){
    const u=x+s*(h-r.jamb/2);
    if(plain){
      // 宽脚齐木槛顶，压石退至抱框宽，给板门下角让出内侧挑口。
      const width=r.jamb+2*monkEntry.lip;
      p.box(0x837b70,u,.631,z+monkEntry.foot/2,width,.062,monkEntry.foot);
      p.box(0xb0a492,u,.689,z+monkEntry.foot/2,width,.054,monkEntry.foot);
      p.box(0xbcb2a1,u,.732,z+.073,r.jamb,.032,.146);
      p.box(wood,u,(.748+2.7775)/2,z+r.lip/2,r.jamb,2.7775-.748,r.lip);
    }else{
      p.box(wood,u,1.754,z+r.lip/2,r.jamb,2.06,r.lip);
      p.box(0xb0a492,u,.674,z+.084,r.jamb+.038,.148,.168);
    }
    for(let j=0;j<3;j++)
      p.box(j===1?0x943427:red,x+s*(j+.5)*w/3,1.745,z+.064,w/3-.005,2.049,.044);
    const bolt=x+s*.112;
    if(plain){
      p.box(metal,bolt,1.594,z+.1,.068,.152,.028);
      p.bar(metal,.014,[bolt,1.618,z+.11],[bolt,1.618,z+.145]);
      p.bar(metal,.015,[bolt,1.618,z+.145],[bolt,1.545,z+.129]);
      continue;
    }
    p.add('rod',metal,bolt,1.633,z+.092,.064,.018,.064,Math.PI/2);
    p.bar(metal,.016,[bolt,1.634,z+.1],[bolt,1.634,z+.14]);
    p.add('ring',metal,bolt,1.575,z+.139,.056,.063,.062);
  }
}
// 僧房踏面和踢面用同一条石，留窄挑口。两间房的踏道跟着偏门走。
function monkSteps(p,d,entry){
  const t=roomStep,clear=t.half-t.strip;
  function block(color,x,width,low,high,back,front){
    p.box(color,entry+x,(low+high)/2,d/2+(back+front)/2,width,high-low,front-back);
  }
  for(let i=0;i<t.count;i++){
    const top=t.rise*(i+1),bed=top-.058,front=(t.count-i)*t.tread;
    const back=i===0?t.tread-.014:0,mid=i?.257:.352;
    // 深色衬石止于面石内，低阶伸入上阶挑口下。阶帮按同一踏步线分两段。
    block(0x756e63,0,clear*2,-.035,top-.009,back,front-.026);
    for(const [x,width,face] of [[0,2*mid,0xcabfac],[-(mid+clear)/2,clear-mid,0xb7ae9e],
        [(mid+clear)/2,clear-mid,0xb7ae9e]]){
      block(0x9f9586,x,width-.007,-.035,bed,front-.026,front-.014);
      block(face,x,width-.007,bed,top,back,front);
    }
    for(const s of [-1,1]){
      const x=s*(clear+t.strip/2);
      block(0x998e7f,x,t.strip,-.035,bed,back,front-.014);
      block(0xbbb3a3,x,t.strip,bed,top,back,front);
    }
  }
}
function roomStones(p,w,d,entry=0,lip=.03){
  const t=roomStep,clear=t.half-t.strip;
  for(let i=0;i<t.count;i++){
    const y=t.rise*(i+1),z=d/2+t.tread*(t.count-i-.5);
    p.box(0x918779,entry,(y-.054)/2,z,clear*2,y-.054,t.tread);
    const mid=i?.257:.352;
    p.box(0xcabfac,entry,y-.028,z,2*mid-.006,.056,t.tread-.002);
    for(const s of [-1,1]){
      p.box(0xb7ae9e,entry+s*(mid+clear)/2,y-.028,z,clear-mid-.007,.056,t.tread-.002);
      p.box(0xbbb3a3,entry+s*(t.half-t.strip/2),y/2,z,t.strip,y,t.tread);
    }
  }
  for(const s of [-1,1]){
    const end=w/2+lip,edge=t.half+s*entry;
    p.box(0xbdb4a5,s*(end+edge)/2,.54,d/2+.025,end-edge-.008,.119,.027);
  }
  p.box(0xcabfac,entry,.54,d/2+.025,2*t.half,.12,.027);
}
// 沿瓦底裁出完整山尖。檐口在墙面之外，山墙两肩应高于出檐处。
function roomGables(T,root,p,w,face,run,rise){
  const half=w/2-.065,peak=3.32+rise-.04,shoulder=peak-rise*face/run;
  const pos=[];
  function quad(a,b,c,d){pos.push(...a,...b,...c,...a,...c,...d)}
  for(const s of [-1,1]){
    const x=s*half;
    for(const z of [-face,face]){
      quad([x,3.32,z],[x,3.32,0],[x,peak,0],[x,shoulder,z]);
    }
    const z=s*face;
    quad([-half,3.32,z],[half,3.32,z],[half,shoulder,z],[-half,shoulder,z]);
    quad([-half,peak,0],[half,peak,0],[half,shoulder,z],[-half,shoulder,z]);
    p.box(0x6e3427,0,shoulder-.08,z+s*.049,w-.116,.15,.104);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.applyMatrix4(p.group.matrix);g.computeVertexNormals();
  const wall=new T.Mesh(g,new T.MeshStandardMaterial({color:0x963428,roughness:.8,side:T.DoubleSide}));
  wall.castShadow=wall.receiveShadow=true;root.add(wall);
}
// 背墙内退 .42。附房南山止于折墙，僧房两山都转至角柱，不跨座连砌。
function roomWallFoot(p,w,d,returnSide=0){
  const half=w/2-.065,face=d/2-.42;
  for(const [color,y,height,depth,lip] of [
    [0x6b7170,.764,.328,.147,.06],[0xafa999,.964,.072,.184,.086]
  ]){
    p.box(color,0,y,-face-depth/2,2*half,height,depth);
    const start=-face-depth;
    for(const s of [-1,1]){
      const stop=face-(s===returnSide ? .245 : .035);
      p.box(color,s*(half+lip/2),y,(start+stop)/2,lip,height,stop-start);
    }
  }
}
function roomPlinth(p,w,d,side){
  roomWallFoot(p,w,d,side);
  // 附房与配殿的台面相差约 .02。仅在附房错出后廊的一段包边，不压住柱脚。
  const row=templePairs[0],edge=row.offset+pairLip.front*row.depth*pairStair.scale;
  const length=sideRooms.back-edge;
  p.box(0xbdb4a5,-side*(w/2+.022),.541,-d/2+length/2,.032,.118,length);
  p.box(0x8e877d,-side*(w/2+.009),.243,-d/2+length/2,.018,.466,length);
}
// 附房与东跨院按各自开间排短椽。前檐承在柱上，后檐承在背墙上。
function roomEaves(p,w,face,run,count,monk){
  const bay=w/count,n=Math.ceil(bay/.214),roof=roomRoof;
  const y=z=>roof.eave+(run-z)*roof.pitch-.106;
  p.box(0x455448,0,3.06,face+.17,w,.18,.112);
  for(const s of [-1,1]){
    const z=s*(face+.132);
    for(let i=0;i<=count;i++){
      // 僧房两山间最窄仅 .10，端头承木止于各自瓦边以内。
      const x=i*bay-w/2,end=monk?(i===0?-1:i===count?1:0):0;
      for(const [color,y,width,height,depth] of [
        [0x752e21,3.212,.187,.127,.274],[0x873628,3.279,.292,.071,.313]
      ]){
        const cut=end?width/2-.029:0;
        p.box(color,x-end*cut/2,y,z,width-cut,height,depth);
      }
    }
    p.box(0x612c22,0,3.377,z,w+.044,.14,.174);
    const a=face+.089,b=run-.033;
    for(let j=0;j<count*n;j++){
      const x=(j+.5)*bay/n-w/2;
      p.bar(0x873524,.036,[x,y(a),s*a],[x,y(b),s*b]);
    }
  }
}
function buildSanReturns(T,scene){
  const h=sanReturn,r=sideRooms,root=new T.Group(),p=courtBuilder(T,root);
  root.name='正觉寺 · 北配殿南附房与折墙';scene.add(root);
  for(const s of [-1,1]){
    const end=r.end(s),angle=-s*Math.PI/2;
    p.pivot(zhengTemple.x+s*(r.front+r.back)/2,0,(r.start+end)/2,angle);
    buildTempleBays(p,end-r.start,r.back-r.front,3,1,{T,root,sideRoom:true});
    roomPlinth(p,end-r.start,r.back-r.front,s);
    p.pivot(zhengTemple.x+s*h.offset,0,h.door,-s*Math.PI/2);
    templeWallDoor(p,{T,root});
    const u=s*(end-.065-h.door),v=s*(sanCourt.z-h.door);
    templeScreenWall(p,Math.min(u,-1.5*s),Math.max(u,-1.5*s));
    sanWallJoint(T,root,p,Math.min(v,1.5*s),Math.max(v,1.5*s),s,0);
  }
  p.finish();
}
function sanReturnHeight(dx,z){
  const h=sanReturn,r=sideRooms,x=Math.abs(dx),d=x-h.offset;
  if(z<r.start||z>sanCourt.z)return null;
  const end=r.end(dx);
  if(z<=end){
    const dist=r.front-x;
    if(x>r.back)return null;
    return threeBayHeight(Math.abs(z-(r.start+end)/2),dist,(end-r.start)/3);
  }
  return courtDoorHeight(Math.abs(z-h.door),d);
}
function courtDoorHeight(u,d){
  const h=courtSill;
  if(d< -h.inner||d>h.outer)return null;
  if(u>=foldLeaf.inside-.007&&u<foldLeaf.axis+.052&&d>=foldLeaf.hinge-.052&&d<=foldLeaf.end)return 2.525;
  if(u>=h.half&&u<=1.52&&Math.abs(d)<=.498)return 2.77;
  if(u<h.half)return .11;
  return u>1.5&&Math.abs(d)<.34?2.72:null;
}
// 7/117–120 原矩阵已缩至 .9135，阶底和两侧垂带还要分别乘进深与面阔比例。
function pairApproach(row,from,half){
  const t=pairStair,to=row.offset-t.toe*t.scale*row.depth;
  const edge=t.outer*t.scale*row.length;
  return [
    [from,to-.96,row.z,half,true],
    [to-.96,to,row.z,edge,true]
  ];
}
// 抱厦后墙没有中门。亭前中路在白石栏外分向东西，绕至抱厦侧阶脚。
const annexToe=sanAnnex.half+sanTerrace.step*sanTerrace.count;
const annexApron=sanAnnex.clear+sanAnnex.strip;
const pavilionWalk={start:wenshu.z+wenshu.base+wenshu.tread,end:sanAnnex.back,
  half:3.57,stepHalf:wenshu.clear,turn:annexToe+1.1};
// 北配殿台明北沿实测 Z609.413，低檐段台明随之收口。由夹道折入院内，止于纵路外缘。
const northTurn={z:cornerLink.south-1.1,outer:cornerLink.front-.02,inner:rearPath.side-rearPath.half};
// 铺装与走法为游园推定。每段为起止、轴线、半宽、横向，转角另记纵路方向（南正北负）。
const annexLanding=[annexToe,pavilionWalk.turn+1.1,sanAnnex.door,annexApron,true];
const annexBranch=[annexLanding[1],sanCourt.door-1,sanAnnex.door,1.1,true];
const towerPath={half:towerSteps.outer,end:templeTower.offset-templeTower.base-towerSteps.run};
const commonLanes=[
  // 掖门与三圣殿侧门不在同一直线上，各自止于南配殿中阶横路。
  [kingHall.z+kingCourt.apron,templeTower.z-towerPath.half,kingCourt.gate,1,false],
  [templePairs[1].z+1.15,kingHall.z-kingCourt.apron,kingCourt.gate,1,false],
  ...pairApproach(templePairs[1],3.57,1.15),
  [sanCourt.z+courtSill.inner,templePairs[1].z-1.15,sanCourt.door,1,false],
  [rearPath.end,sanCourt.z-courtSill.outer,sanCourt.door,1,false],
  [rearPath.end,northTurn.z-1.1,(northTurn.inner+northTurn.outer)/2,(northTurn.outer-northTurn.inner)/2,false],
  [sanCourt.door+1,northTurn.inner,northTurn.z,1.1,true],
  [northTurn.inner,northTurn.outer,northTurn.z,1.1,true,-1],
  ...pairApproach(templePairs[0],sanCourt.door+1,1.1),
  annexLanding,annexBranch,
  [pavilionWalk.half,annexToe,sanAnnex.back-1.1,1.1,true],
  [annexToe,pavilionWalk.turn+1.1,sanAnnex.back-1.1,1.1,true,1],
  [sanAnnex.back,sanAnnex.door-annexApron,pavilionWalk.turn,1.1,false],
  [sanCourt.door+1,sanReturn.offset-courtSill.inner,sanReturn.door,courtSill.half,true],
  [sanReturn.offset+courtSill.outer,32.8,sanReturn.door,courtSill.half,true]
];
// 两列附房长短有别，支路各自对准中阶。窄于五间配殿前路，止于第一步。
const courtLanes=[-1,1].map(side=>[
  ...commonLanes,
  [sanCourt.door+1,sideRooms.front-roomStep.count*roomStep.tread,(sideRooms.start+sideRooms.end(side))/2,roomStep.half,true]
]);
// 中路沿用97/0的底面。月台阶外收边，天王殿阶前放宽，横路交口不断石。
const sanWalk={
  north:sanHall.z+sanToe, south:kingHall.z-kingStair.toe*kingHall.plan,
  moon:sanTerrace.clear*sanHall.scaleX, king:kingStair.outer*kingHall.plan, half:3.57, apron:1.9
};
function sanWalkWidth(z){
  const w=sanWalk;
  return z>=w.south-w.apron?w.king:w.half;
}
// 局部纵距从甬路放宽处起算，向阶口递增。外侧边石与垂带等宽。
function paveKingShoulders(p,foot,dir){
  const w=sanWalk,clear=kingStair.half*kingHall.plan;
  const edge=w.half-.18,half=w.apron/2;
  for(const s of [-1,1]){
    function stone(x0,x1,z0,z1,tint){
      const z=foot+dir*((z0+z1)/2-w.apron);
      p.box(tint,s*(x0+x1)/2,.063,z,x1-x0-.012,.018,z1-z0-.012);
    }
    stone(edge,w.king,0,.18,0xa39b8e);
    stone(w.moon,edge,0,half,0xb3aa99);
    stone(edge,clear,.18,half,0xc4bcad);
    stone(w.moon,clear,half,w.apron,0xbeb6a6);
    stone(clear,w.king,.18,half,0xa39b8e);
    stone(clear,w.king,half,w.apron,0xaba08f);
  }
}
// 两院共用错缝铺法，横路口不穿边石。两端台阶的路肩另按垂带收口。
function paveAxialRows(p,a,b,width,inner,row,edged){
  const n=Math.ceil((b-a)/1.16),step=(b-a)/n;
  const stone=[0xc9c1b1,0xc4bcad,0xcec6b6];
  for(let j=0;j<n;j++,row++){
    const z=a+(j+.5)*step;
    p.box(0x918979,0,.023,z,2*width,.076,step);
    // 两行错半块，两侧边条在配殿路口止住。
    const span=inner/3,shift=row%2*.5;
    for(let k=-3;k<3+shift;k++){
      const l=Math.max(-inner,(k-shift)*span),r=Math.min(inner,(k+1-shift)*span);
      p.box(stone[(row+k+3)%3],(l+r)/2,.063,z,r-l-.012,.018,step-.012);
    }
    if(edged)for(const s of [-1,1]){
      const edge=width-.18;
      p.box(0xb3aa99,s*(edge+inner)/2,.063,z,edge-inner-.012,.018,step-.012);
      p.box(0xa39b8e,s*(edge+.09),.063,z,.17,.018,step-.012);
    }
  }
  return row;
}
function paveSanWalk(p){
  const w=sanWalk,cross=templePairs[1].z+1.15,turn=w.south-w.apron;
  let row=paveAxialRows(p,w.north,cross,w.half,w.half,0,false);
  row=paveAxialRows(p,cross,turn,w.half,w.moon,row,true);
  paveAxialRows(p,turn,w.south,w.king,w.moon,row,false);
  paveKingShoulders(p,w.south,1);
}
// 钟鼓楼横路南缘略过山门北阶，路心止在原 0/30 最外一级。
const kingWalk={foot:kingHall.z+kingStair.toe*kingHall.plan,
  cross:templeTower.z-towerPath.half,end:zhengTemple.south-kingStair.toe};
function paveKingWalk(p){
  const w=sanWalk,k=kingWalk,turn=k.foot+w.apron;
  paveKingShoulders(p,k.foot,-1);
  let row=paveAxialRows(p,k.foot,turn,w.king,w.moon,0,false);
  row=paveAxialRows(p,turn,k.cross,w.half,w.moon,row,true);
  paveAxialRows(p,k.cross,k.end,w.half,w.half,row,false);
}
function pavePavilionWalk(p){
  const {end,half,stepHalf}=pavilionWalk,start=pavilionWalk.start+wenshu.landing;
  const rows=Math.ceil((end-start-2.2)/.92),run=(end-start-2.2)/rows;
  for(let i=0;i<rows+2;i++){
    const cross=i>=rows,d=cross?1.1:run;
    const z=cross?end-2.2+(i-rows+.5)*d:start+(i+.5)*d;
    p.box(0x918979,0,.023,z,2*half,.076,d);
    // 中间两列止于踏跺两缘，外侧散水转为抱厦后横路。
    for(const s of [-1,1]){
      p.box(i%2?0xcac3b4:0xc5beaf,s*stepHalf/2,.063,z,stepHalf-.012,.018,d-.012);
      const w=(half-stepHalf-(cross?0:.135))/2;
      for(let j=0;j<2;j++)p.box((j+i)%2?0xb7af9f:0xbcb4a6,s*(stepHalf+w*(j+.5)),.063,z,w-.012,.018,d-.012);
      if(!cross)p.box(0xa79f92,s*(half-.0675),.063,z,.126,.018,d-.012);
    }
  }
}
// 亭北轴线。阶脚至横路南缘只有一窄条，先铺通阶条，再接两侧散水。
function paveSummitApproach(p){
  const a=summitSteps.half,b=pavilionWalk.half,limit=wenshu.z-wenshu.base;
  const strip=rearPath.end-summitToe;
  p.box(0xafa798,0,.025,summitToe+strip/2,2*a,.094,strip);
  const n=Math.ceil((limit-rearPath.end)/.94),d=(limit-rearPath.end)/n;
  for(let j=0;j<n;j++){
    const z=rearPath.end+d*(j+.5);
    p.box(0x918979,0,.023,z,2*b,.076,d);
    for(const s of [-1,1]){
      for(let k=0;k<2;k++)
        p.box((j+k)%2?0xc5beaf:0xcfc7b6,s*(k+.5)*a/2,.063,z,a/2-.012,.018,d-.012);
      const w=b-a-.14;
      p.box(j%2?0xb7af9f:0xbcb4a6,s*(a+w/2),.063,z,w-.012,.018,d-.012);
      p.box(0xa79f92,s*(b-.07),.063,z,.13,.018,d-.012);
    }
  }
}
// 亭后不开门。沿八角台明左右绕行，转折处以斜面裁石，不把八角补成方台。
const pavilionSkirt=5.52,skirtTurn=2.99,skirtCore=wenshu.base+.72;
function skirtEdge(apothem,d){
  const x=Math.min(apothem,Math.SQRT2*apothem-d);
  if(d<=skirtTurn||apothem<=skirtCore)return x;
  // 只收斜角最外两带。边石从斜向投影宽度收至南北甬路的边线，脚高共用这条折线。
  const rim=pavilionSkirt-.145;
  const inner=Math.SQRT2*skirtCore-wenshu.base;
  const end=apothem>=rim
    ?pavilionWalk.half-.14*(pavilionSkirt-apothem)/.145
    :inner+(apothem-skirtCore)/(rim-skirtCore)*(pavilionWalk.half-.14-inner);
  const start=Math.SQRT2*apothem-skirtTurn;
  return start+(end-start)*(d-skirtTurn)/(wenshu.base-skirtTurn);
}
function paveWenshuSides(T,root,p){
  const h=wenshu,b=pavilionSkirt,pos=[],colors=[];
  function slab(s,t,l,r,d,f,color){
    const tint=new T.Color(color);
    const pt=(a,y,z)=>[s*skirtEdge(a,z),y,h.z+t*z];
    const vertices=y=>[pt(l,y,d),pt(r,y,d),pt(r,y,f),pt(l,y,f)];
    const v=[...vertices(.072),...vertices(-.01)];
    function face(a,b,c,e){
      for(const i of [a,b,c,a,c,e]){pos.push(...v[i]);colors.push(tint.r,tint.g,tint.b)}
    }
    face(0,1,2,3);
    for(let k=0;k<4;k++){const j=(k+1)%4;face(k,j,j+4,k+4)}
  }
  const bands=[h.base-.085,skirtCore,b-.145,b];
  for(const s of [-1,1]){
    const edge=h.clear+h.cheek,outer=pavilionWalk.half-.135,z=h.z+h.base+h.tread/2;
    p.box(0xb7af9f,s*(edge+outer)/2,.025,z,outer-edge-.01,.094,h.tread-.01);
    p.box(0xa79f92,s*(outer+.0675),.025,z,.126,.094,h.tread-.01);
    for(const t of [-1,1]){
      for(let i=1;i<bands.length;i++){
        const a=bands[i-1],u=bands[i],k=Math.SQRT2-1;
        // 两侧转角不在同一断面，分别在内外棱转折处断开。
        const cuts=[0,.83,a*k,u*k,skirtTurn,h.base];
        for(let j=1;j<cuts.length;j++){
          slab(s,t,a+.004,u-.004,cuts[j-1]+.004,cuts[j]-.004,
            i===3?0xa49c8f:(i+j)%2?0xbcb4a6:0xc9c1b1);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const stones=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  stones.receiveShadow=true;root.add(stones);
}
// 抱厦外边石向南折，北配殿台明前反向折入夹道。按各自净宽收石。
function paveCourtBend(p,s,from,to,line,half,dir){
  const rim=.14,depth=2*half-rim,span=to-from-rim;
  p.pivot(s*(from+to)/2,0,line);
  p.box(0x938c80,0,.023,0,to-from,.076,2*half);
  p.box(0xa79f92,0,.063,dir*(-half+rim/2),to-from-.01,.018,rim-.004);
  for(let row=0;row<2;row++){
    const z=dir*(half-depth+(row+.5)*depth/2);
    p.box(0xa79f92,s*(to-from-rim)/2,.063,z,rim-.004,.018,depth/2-.01);
    for(let col=0;col<2;col++){
      const x=(col+.5)*span/2-(to-from)/2;
      p.box(row===col?0xc1b9aa:0xcac3b4,s*x,.063,z,span/2-.01,.018,depth/2-.01);
    }
  }
}
// 按相接支路两缘切分主路。先定口沿，再在各段内均分石长，避免整列按石心取舍边石。
function laneStones(from,to,edges){
  const cuts=[from,to];
  for(const [,,axis,half] of edges){
    for(const t of [axis-half,axis+half])
      if(t>from&&t<to)cuts.push(t);
  }
  cuts.sort((a,b)=>a-b);
  const stones=[];
  for(let i=1;i<cuts.length;i++){
    const length=cuts[i]-cuts[i-1];
    if(length<.001)continue;
    const count=Math.ceil(length/1.05),step=length/count;
    for(let j=0;j<count;j++)stones.push([cuts[i-1]+(j+.5)*step,step]);
  }
  return stones;
}
// 阶前北接绕行路，外接较窄的横路。边石在路宽改变处回折，阶心不横置边石。
function paveAnnexLanding(p,s){
  const [from,to,z,half]=annexLanding,rim=.14,w=to-from,outer=annexBranch[3]-rim;
  p.pivot(s*(from+to)/2,0,z);
  p.box(0x938c80,0,.023,0,w,.076,2*half);
  function stone(x0,x1,z0,z1,tint=0xa79f92){
    p.box(tint,s*((x0+x1-w)/2),.063,(z0+z1)/2,x1-x0-.008,.018,z1-z0-.008);
  }
  stone(0,w,half-rim,half);
  stone(w-rim,w,outer,half-rim);
  stone(w-rim,w,-half,-outer);
  stone(0,rim,-half,-sanAnnex.clear);
  stone(rim,w-rim,-half,-sanAnnex.clear,0xc5beaf);
  stone(w-rim,w,-outer,0,0xc1b9aa);
  const cuts=[-sanAnnex.clear,0,outer,half-rim];
  for(let i=0;i<3;i++){
    const end=i===1?w:w-rim,mid=end/2;
    stone(0,mid,cuts[i],cuts[i+1],i===1?0xcac3b4:0xc1b9aa);
    stone(mid,end,cuts[i],cuts[i+1],i===1?0xc1b9aa:0xcac3b4);
  }
}
function buildTempleLanes(T,scene){
  const root=new T.Group(),p=courtBuilder(T,root);
  root.name='正觉寺 · 两侧院路';root.position.x=zhengTemple.x;scene.add(root);
  paveSanWalk(p);
  paveKingWalk(p);
  pavePavilionWalk(p);
  paveSummitApproach(p);
  paveWenshuSides(T,root,p);
  for(const s of [-1,1])for(const lane of courtLanes[s>0?1:0]){
    if(lane===annexLanding){paveAnnexLanding(p,s);continue}
    const [from,to,line,half,cross,bend]=lane;
    if(bend){
      paveCourtBend(p,s,from,to,line,half,bend);
      continue;
    }
    const edges=courtLanes[s>0?1:0].filter(([a,b,axis,w,horizontal])=>
      horizontal!==cross&&axis+w>from&&axis-w<to&&
      (Math.abs(a-line-half)<.001||Math.abs(b-line+half)<.001));
    for(const [j,[t,step]] of laneStones(from,to,edges).entries()){
      p.pivot(s*(cross?t:line),0,cross?line:t,cross?Math.PI/2:0);
      p.box(0x938c80,0,.023,0,2*half,.076,step);
      for(const f of [-1,1]){
        const join=edges.some(a=>Math.abs(t-a[2])<a[3]&&(a[0]>line?1:-1)===(cross?-f:s*f));
        const w=half-(join?0:.14);
        p.box([0xc1b9aa,0xcac3b4,0xc5beaf][(j+f+2)%3],f*w/2,.063,0,w-.012,.018,step-.01);
        if(!join)p.box(0xa79f92,f*(half-.07),.063,0,.136,.018,step-.01);
      }
    }
  }
  p.finish();
}
function templeLaneHeight(dx,z){
  const x=Math.abs(dx);
  const d=Math.abs(z-wenshu.z);
  if(d<=wenshu.base&&x>=skirtEdge(wenshu.base,d)&&x<=skirtEdge(pavilionSkirt,d))return .072;
  if(z>=wenshu.z+wenshu.base&&z<pavilionWalk.start&&x>=wenshu.clear+wenshu.cheek&&x<=pavilionWalk.half)return .072;
  if(z>=summitToe&&z<=wenshu.z-wenshu.base&&x<=(z<rearPath.end?summitSteps.half:pavilionWalk.half))return .072;
  if(z>=sanWalk.north&&z<=sanWalk.south&&x<=sanWalkWidth(z))return .072;
  if(z>=kingWalk.foot&&z<=kingWalk.end&&x<=(z<=kingWalk.foot+sanWalk.apron?sanWalk.king:sanWalk.half))return .072;
  if(z>=pavilionWalk.start&&z<pavilionWalk.end&&x<=pavilionWalk.half)return .072;
  if(x<3.57||x>33||z<605||z>678)return null;
  for(const [from,to,line,half,cross] of courtLanes[dx>0?1:0]){
    const t=cross?x:z;
    if(t>=from&&t<=to&&Math.abs((cross?z:x)-line)<=half)return .072;
  }
  return null;
}
// 山门两侧看面墙。西段调查记筒瓦冰盘檐，东段参照。仅替换97/0南墙顶，不动角门。
// 南垣的垄距、转角短垄和坡面取同一组尺寸。仅按瓦身拦截，不扩大到瓦当外端。
// 97/0 侧墙平脊及下一层的实物半宽和顶高。内坡两旁各两垄收入脊肩。
const frontJoin={head:.237,foot:.488,high:3.465,low:3.292,length:.925};
function frontShoulder(u){
  const j=frontJoin;
  return j.high-Math.max(0,u-j.head)*(j.high-j.low)/(j.foot-j.head);
}
function frontRollReach(face,offset){
  const r=frontRoof;
  if(face>0||offset>frontJoin.foot)return r.reach;
  // 取筒瓦外缘最不利的交点，连斜截面一起藏进灰肩。
  const top=r.top+r.radius*Math.hypot(1,r.slope);
  return (top-frontShoulder(offset+r.radius))/r.slope+.024;
}
function underFrontEaves(x,y,z){
  const r=frontRoof,d=Math.abs(z);
  const offset=Math.abs(x-outerJoint.offset);
  if(z<0&&d<=frontJoin.length&&offset<=frontJoin.foot&&y<=frontShoulder(offset))return true;
  if(x<r.start||x>r.edge||d>r.reach)return false;
  if(d<=.1225&&y<=3.563+.0785)return true;
  if(d<=.093&&(y-3.654)**2+d*d<=.093**2)return true;
  if(d<=r.lip&&y<=r.high-r.rise*d/r.run)return true;
  const center=r.start+(Math.min(r.count-1,Math.floor((x-r.start)/r.pitch))+.5)*r.pitch;
  const u=x-center;
  if(Math.abs(u)>r.radius||d>frontRollReach(z,Math.abs(center-outerJoint.offset)))return false;
  const above=Math.max(0,y-r.top+d*r.slope);
  return u*u+above*above/(1+r.slope*r.slope)<=r.radius*r.radius;
}
function templeFrontEaves(p,a,m,first){
  const {box,bar}=p;
  const start=a.getX(first)*m[0],end=a.getX(first+1)*m[0];
  const x=(start+end)/2,z=zhengTemple.south+templeWing.wall-m[14],len=Math.abs(end-start);
  if(Math.abs(len-24.4)>.08)return;
  // 原型四层平压顶和七个壁柱帽收进墙心，防止柱帽从枭砖间穿出。
  for(let j=first+24;j<first+56;j++){
    a.setY(j,(2.74+.22*(a.getY(j)*m[5]-2.86))/m[5]);
    a.setZ(j,(z+.52*(a.getZ(j)*m[10]-z))/m[10]);
  }
  for(let i=first+64;i<first+168;i+=16){
    for(let j=i;j<i+8;j++){
      a.setZ(j,(z+.45*(a.getZ(j)*m[10]-z))/m[10]);
      a.setY(j,a.getY(j)-.37/m[5]);
      a.setX(j,(x+.965*(a.getX(j)*m[0]-x))/m[0]);
    }
  }
  a.needsUpdate=true;
  // 角门端分层退接。下两层到门柱，枭砖止于下枋，瓦坡接上枋，筒瓦让出高檐。
  const side=Math.sign(x),corner=templeWings[side<0?0:1].endX-m[12];
  const post=side*(templeWing.door+wingPost.x+wingPost.timber/2);
  const lintel=side*(templeWing.door+cornerFrame.lower);
  const inner=side*(templeWing.door+cornerFrame.upper),roll=side*frontRoof.start;
  const edge=corner+side*(outerJoint.cap-.012);
  const w=Math.abs(edge-inner),mid=(inner+edge)/2,slate=0x454b50,lead=0x606765;
  function course(start,tint,y,h,d,extra=0){
    box(tint,(start+edge+side*extra)/2,y,z,Math.abs(edge-start)+extra,h,d);
  }
  course(post,0x736d64,2.867,.092,1.056);
  course(post,0x9c9382,2.93,.042,1.14);
  for(let j=0;j<6;j++){
    const t=(j+.5)/6;
    course(lintel,0x807d72,2.951+.159*t,.0265,1.126+.23*t*t);
  }
  course(lintel,0x9a9384,3.147,.088,1.428,.0125);
  box(0x736d64,(lintel+inner)/2,3.239,z,Math.abs(inner-lintel),.096,1.046);
  const r=frontRoof,{run,rise,angle}=r,n=r.count;
  const jnt=frontJoin,dx=jnt.foot-jnt.head,dy=jnt.high-jnt.low;
  const slope=Math.atan2(dy,dx),thick=dy/Math.cos(slope)+.004;
  // 两片斜灰肩上缘与平脊齐，下缘落在第二层。上端埋入南墙瓦面。
  for(const f of [-1,1]){
    const u=(jnt.head+jnt.foot-thick*Math.sin(slope))/2;
    const h=(jnt.high+jnt.low-thick*Math.cos(slope))/2;
    box(0x474f53,corner+f*u,h,z-(jnt.length+.17)/2,
      Math.hypot(dx,dy),thick,jnt.length-.17,0,0,-f*slope);
  }
  for(let j=0;j<10;j++)box(slate,mid,3.185+rise*(j+.5)/10,z,w,rise/10+.003,1.39*(1-j/10));
  for(const s of [-1,1]){
    box(slate,mid+side*.00875,r.low+rise/2,z+s*run/2,w+.0175,2*r.half,Math.hypot(run,rise),s*angle);
    bar(slate,.066,[edge,3.56,z],[edge,3.25,z+s*.813]);
    for(let j=0;j<n;j++){
      const u=roll+side*r.pitch*(j+.5),offset=Math.abs(u-corner);
      const reach=frontRollReach(s,offset);
      bar(j%3?0x565e60:lead,r.radius,[u,r.top,z],[u,r.top-r.slope*reach,z+s*reach]);
      if(reach===r.reach)bar(slate,.079,[u,3.267,z+s*.772],[u,3.245,z+s*.816]);
    }
  }
  course(inner,slate,3.563,.157,.245,.0425);
  bar(lead,.093,[inner,3.654,z],[edge,3.654,z]);
}
// 盛时图的外围朱墙。97/0 还包含院坪与甬道，只改五段墙身和壁柱。
// 北门东半墙共用颜色属性，南角门收墙后再依实际柱位落脚。
function dressTempleWalls(T,scene,unit){
  const {position:a,color}=unit.lods[0].geometry.attributes,m=unit.ms;
  if(a.count!==1448)return;
  const root=new T.Group();
  root.name='正觉寺 · 寺墙柱脚';
  root.position.set(m[12],0,m[14]);scene.add(root);
  const p=courtBuilder(T,root),{box,finish}=p;
  for(const first of [704,1264])templeFrontEaves(p,a,m,first);
  const byte=c=>Math.round(Math.sqrt(c)*255);
  for(let i=0;i<a.count;i+=8){
    const rgb=(byte(color.getX(i))<<16)|(byte(color.getY(i))<<8)|byte(color.getZ(i));
    if(rgb!==0xe3dbc8&&rgb!==0xc2bba9)continue;
    const pier=rgb===0xc2bba9;
    const [r,g,b]=pier?[137,49,39]:[157,59,45];
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(let j=i;j<i+8;j++){
      color.setXYZ(j,(r/255)**2,(g/255)**2,(b/255)**2);
      const x=a.getX(j)*m[0],z=a.getZ(j)*m[10];
      x0=Math.min(x0,x);x1=Math.max(x1,x);
      z0=Math.min(z0,z);z1=Math.max(z1,z);
    }
    if(!pier)continue;
    const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;
    if(i===840||i===1400){
      // 南垣末两柱间只余 .12，压石间仅余 .002。两柱共脚，接到角门石座外沿。
      const side=Math.sign(cx),end=Math.abs(cx)+w/2;
      function band(extra,lo,hi,color){
        const width=end+extra/2-wingSeatEnd;
        box(color,side*(wingSeatEnd+width/2),(lo+hi)/2,cz,width,hi-lo,d+extra);
      }
      band(.072,-.015,.587,0x666b69);
      band(.118,.587,.7095,0x96988d);
    }else if(i===856||i===1416){
      // 端柱外缘比门座深，旧柱身穿过石座窄边。柱底落在共脚上，前后齐门木。
      for(let j=i;j<i+8;j++){
        const face=Math.sign(a.getZ(j)*m[10]-cz);
        a.setZ(j,(cz+face*wingPost.timberDepth/2)/m[10]);
        if(a.getY(j)*m[5]<.01)a.setY(j,.7095/m[5]);
      }
      a.needsUpdate=true;
    }else{
      box(0x666b69,cx,.286,cz,w+.072,.602,d+.072);
      box(0x96988d,cx,.646,cz,w+.118,.127,d+.118);
    }
  }
  color.needsUpdate=true;
  finish();
}
// 盛时平面图：门心至石路中线约112格，寺内南北两门约447格。
// 两侧路缘与铺石共用地形采样。只随坡铺筑，不把图上平面当成水平高程。
const templeStreet={start:zhengTemple.south+kingStair.toe,z:712.72,half:2.05,stem:1.84,west:414.36,east:540.36};
// 南阶净宽跟石路，两侧保留原垂带厚度。步数与北阶一致。
const gateStair={...kingStair,half:templeStreet.stem,outer:templeStreet.stem+(kingStair.outer-kingStair.half),blocks:2};
function clearTempleStreet(trees,ground){
  const r=templeStreet;
  for(const group of Object.values(trees))for(const tree of group){
    if(tree[0]>=r.west-westRun-1&&tree[0]<r.west-1){
      const line=r.z+westBend(tree[0]),gap=-tree[1]-line;
      if(Math.abs(gap)<r.half+1.34){
        const z=line+(gap<1.5?-5.6:5.6);
        tree[1]=-z;tree[2]=ground(tree[0],z);
      }
    }
    // 桥口及门前留草地，避免横路两侧避让时又把树移到桥轴上。
    if(-tree[1]>=r.z&&-tree[1]<723){
      if(Math.abs(tree[0]-bendBridge.x)<3.4){
        tree[0]=bendBridge.x+5.48;tree[1]=-719.5;tree[2]=ground(tree[0],719.5);
        continue;
      }
      if(Math.abs(tree[0]-zhengTemple.x)<4.4){
        tree[0]=zhengTemple.x+(-tree[1]>719?8.04:-7.52);
        tree[1]=-719.66;tree[2]=ground(tree[0],719.66);
        continue;
      }
    }
    const x=tree[0],dz=-tree[1]-r.z;
    if(x<r.west-1||x>r.east+1||Math.abs(dz)>r.half+1.34)continue;
    const s=dz<0&&Math.abs(x-zhengTemple.x)>5 ? -1 : 1;
    const z=r.z+s*(r.half+3.8+Math.abs(dz));
    tree[1]=-z;tree[2]=ground(x,z);
  }
}
function buildTempleStreet(T,scene,ground){
  const road=templeStreet,axis=zhengTemple.x;
  const positions=[],colors=[];
  function face(a,b,c,d,tint){
    positions.push(...a,...b,...c,...a,...c,...d);
    const col=new T.Color(tint);
    for(let i=0;i<6;i++)colors.push(col.r,col.g,col.b);
  }
  function slab(x0,x1,z0,z1,tint,shift=null){
    const top=(x,z)=>{
      if(shift)z+=shift(x);
      return [x,streetLevel(x,z,ground),z];
    };
    const a=top(x0,z0),b=top(x0,z1),c=top(x1,z1),d=top(x1,z0);
    face(a,b,c,d,tint);
    const low=p=>[p[0],p[1]-.24,p[2]];
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])face(q,p,low(p),low(q),0x706c64);
  }
  const stones=[0xa7a198,0xada89d,0xa49f97,0xb0a89b,0xaaa59c];
  const end=road.z-road.half,dz=(end-road.start)/30;
  for(let i=0;i<30;i++){
    const z=road.start+dz*i,r=road.stem-.19;
    const joint=i%2 ? [-r,-.82,.82,r] : [-r,0,r];
    for(let j=1;j<joint.length;j++)
      slab(axis+joint[j-1]+.007,axis+joint[j]-.007,z+.008,z+dz-.008,stones[(i*3+j)%5]);
    for(const s of [-1,1]){
      const x=axis+s*(r+.095);
      slab(x-.09,x+.09,z+.007,z+dz-.007,0x8f8a81);
    }
  }
  // 横路直段止于西折处和东水口前。丁字口北侧撤去连续边石。
  for(let j=0;j<8;j++){
    const edge=j===0||j===7,step=edge ? 1.8 : 1.4;
    const z0=end+(j===0?0:.19+(j-1)*.62),z1=z0+(edge?.19:.62);
    let x=road.west;
    for(let i=0;x<road.east-.001;i++){
      const next=Math.min(road.east,x+(i===0&&j%2?step/2:step));
      const tone=stones[(3*i+j*2)%5];
      if(j===0&&next>axis-road.stem&&x<axis+road.stem){
        const split=[x,axis-road.stem,axis+road.stem,next].filter(v=>v>=x&&v<=next);
        for(let k=1;k<split.length;k++){
          const a=split[k-1],b=split[k];
          if(b-a>.02)slab(a+.007,b-.007,z0+.007,z1-.007,Math.abs((a+b)/2-axis)<road.stem?tone:0x8f8a81);
        }
      }else slab(x+.007,next-.007,z0+.007,z1-.007,edge?0x8f8a81:tone);
      x=next;
    }
    // 西端沿原坡折出，边石与铺面共用一条曲线。
    for(let k=0;k<12;k++){
      const a=road.west-westRun+k*westRun/12;
      slab(a+.007,a+westRun/12-.007,z0+.007,z1-.007,edge?0x8f8a81:stones[(k+j*3)%5],westBend);
    }
    // 东桥以东，按图上仍可辨认的一小段向东南缓折。
    const landing=streetBridge.x+streetBridge.run;
    for(let k=0;k<8;k++){
      const a=landing+k*1.4;
      slab(a+.007,a+1.393,z0+.007,z1-.007,edge?0x8f8a81:stones[(k+j*2)%5],eastBend);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const path=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}));
  path.name='正觉寺 · 山门外石路';path.receiveShadow=true;scene.add(path);
}
// 盛时平面图仅采信横路延长线上有一座收腰、两端放宽的桥。
// 未见立面，暂以素面低梁承托桥面；不套用二宫门月河券桥的结构。
const streetBridge={x:templeStreet.east+10.5,z:templeStreet.z,run:10.5,half:1.23,apron:2.05};
function streetLevel(x,z,ground){
  // 桥头第一排接平，再过渡至两岸原坡。不动水线。
  const d=Math.abs(x-streetBridge.x)-streetBridge.run;
  const t=Math.min(1,Math.max(0,d/1.4));
  return .103+ground(x,z)*t*t*(3-2*t);
}
// 南河西弯处另见南北向窄桥。北岸高于南岸，南端止于墙内。
const bendBridge={x:432.96,z:728.78,run:7.16,half:1.04,apron:2.14,fall:.19};
// 西端转向西南，取平面图边框内可辨的约77格。
const westRun=17.6;
function westBend(x){
  const d=templeStreet.west-x;
  return .37*(d-2.5*(1-Math.exp(-d/2.5)));
}
function eastBend(x){
  const d=x-streetBridge.x-streetBridge.run;
  return .016*d*d;
}
function crossingWidth(b,u){
  const start=b===streetBridge ? 7/9 : 2/3;
  return b.half+(b.apron-b.half)*Math.max(0,(Math.abs(u)/b.run-start)/(1-start));
}
function crossingTop(b,u){
  return .103+.37*(1-(u/b.run)**2)+(b.fall||0)*.5*(1-u/b.run);
}
function crossingHeight(b,u,v){
  if(b===bendBridge&&Math.abs(u)>b.run&&Math.abs(u)<=b.run+.83&&Math.abs(v)<=b.apron+.08)
    return crossingTop(b,Math.sign(u)*b.run)-.033;
  if(Math.abs(u)>b.run)return null;
  const w=crossingWidth(b,u);
  if(Math.abs(v)>w+.05)return null;
  return crossingTop(b,u)+(Math.abs(v)>w-.195 ? .17 : 0);
}
// 东桥短折，西弯桥外撇较长。按每块铺石的四角取宽度和拱度。
function streetDeck(T,root,b,n){
  const pos=[],colors=[];
  function slab(a,c,left,right,top,bottom,tint){
    const point=(u,f,h)=>[u,crossingTop(b,u)+h,f(crossingWidth(b,u))];
    const p=[point(a,left,top),point(a,right,top),point(c,right,top),point(c,left,top)];
    const q=p.map(([x,y,z])=>[x,y+bottom-top,z]);
    const face=(v,w,x,y,t)=>{
      pos.push(...v,...w,...x,...v,...x,...y);
      const color=new T.Color(t);
      for(let j=0;j<6;j++)colors.push(color.r,color.g,color.b);
    };
    face(...p,tint);
    for(let i=0;i<4;i++){
      const k=(i+1)%4;
      face(p[k],p[i],q[i],q[k],tint);
    }
    face(...q,0x797368);
  }
  const dx=2*b.run/n;
  for(let i=0;i<n;i++){
    const a=i*dx-b.run,c=a+dx;
    slab(a,c,w=>-w,w=>w,-.104,-.31,0x837e73);
    for(const s of [-1,1])slab(a+.004,c-.004,w=>s*(w-.1)-.1,w=>s*(w-.1)+.1,.17,-.122,0x999588);
    // 两岸桥台同样沿桥边斜收，外壁略退，不从挑边下穿出。
    if(i<7||i>=n-7)slab(a,c,w=>.065-w,w=>w-.065,-.3,-2.65,0x8e897e);
    const cuts=b===bendBridge
      ? (i%2 ? [-1,-2/3,0,2/3,1] : [-1,-1/3,1/3,1])
      : (i%2 ? [-1,-.75,-.25,.25,.75,1] : [-1,-.5,0,.5,1]);
    for(let j=1;j<cuts.length;j++)
      slab(a+.006,c-.006,w=>cuts[j-1]*(w-.2)+.006,w=>cuts[j]*(w-.2)-.006,0,-.106,
        [0xb4ad9e,0xaba799,0xbab4a9][(i+j)%3]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
}
function buildStreetBridge(T,scene,b){
  const root=new T.Group(),south=b===bendBridge;
  root.position.set(b.x,0,b.z);
  if(south)root.rotation.y=-Math.PI/2;
  root.name=south?'正觉寺 · 南河西弯桥':'正觉寺 · 石路东端过水';scene.add(root);
  const {box,finish}=courtBuilder(T,root);
  streetDeck(T,root,b,36);
  for(const s of [-1,1]){
    const pier=s*b.run*.192;
    // 两道桥口压岸石只落在桥头，不把平面图中留白处补作贯通石路。
    if(south){
      const y=crossingTop(b,s*b.run)-.033;
      for(let i=0;i<2;i++){
        const x=s*(b.run+.2075+i*.415),w=(b.apron+.08)*2/(4+i);
        for(let j=0;j<4+i;j++)
          box((i+j)%2?0xaea89d:0xb6afa2,x,y-.09,(j-(3+i)/2)*w,.407,.18,w-.01);
      }
    }
    box(0x817e75,pier,-.876,0,.59,1.986,2*b.half-.19);
    box(0xa19c8f,pier,.041,0,.82,.194,2*b.half-.02);
  }
  for(const v of [-1,0,1])box(0x71695e,0,-.031,v*(b.half-.42),1.26*b.run,.354+(b.fall||0),.33);
  finish();
}
// 正觉寺盛时平面图，东跨院北端止于后楼一带。南墙缺口仅供游园。
const eastYard={west:512.61,east:527.08,north:594.32,south:689.295,entry:517.08,clear:1.4};
// 只在跨院外缘试拟调查所记青灰两坡顶，沿用旧坡比和出梢。
const eastPlaster={overhang:.525,half:.386,peak:2.949,slope:.145/.383};
// 图中南段横墙的小矩形，按门道试排。保留东侧夹道。
const yardSpine=524.64,spineEnd=675.84,annexDoor={x:517.08,z:660.18};
// 北配殿对面两道横隔，靠主院一侧留出游园通道，图中未明示门式。
const monkCourt={walls:[608.42,620.18],walk:515.92,half:1.07};
// 北组两道横墙仍留敞口，端柱脚的压石是最窄处。两坡封边随相邻墙瓦落到檐口。
const monkEnd={inset:.17,width:.44,depth:.82,baseWidth:.41,top:.612};
// edge 为墙端，s 指向墙内。纵墙旋转后沿局部 X 量取，压石比墙端多出 .05。
function monkWallEnd(p,edge,s){
  const x=edge+s*monkEnd.inset,end=edge-s*.022;
  p.box(0x746b61,x,.274,0,monkEnd.baseWidth,.548,.78);
  p.box(0xb6ab99,x,monkEnd.top-.044,0,monkEnd.width,.088,monkEnd.depth);
  p.box(0x8b3425,x,1.584,0,.352,1.96,.69);
  p.box(0x6b433a,x,2.515,0,.39,.118,.745);
  // 瓦底至封檐之间用两坡斜板合缝，中央留出压脊的位置。
  p.box(0x813529,x,2.62,0,.367,.163,.24);
  for(const f of [-1,1]){
    p.box(0x813529,x,2.623,f*.16,.364,.106,.35,f*Math.atan(.434));
    p.box(0x393f42,end,2.691,f*.25,.074,.145,.547,f*Math.atan(.434));
    p.bar(0x535b60,.048,[end,2.876,0],[end,2.65,f*.52]);
  }
  p.box(0x41484c,end,2.872,0,.102,.141,.195);
}
function hitsMonkEnd(inward,cross){
  return Math.abs(inward-monkEnd.inset)<=monkEnd.width/2&&Math.abs(cross)<=monkEnd.depth/2;
}
// 贴东夹道西墙，面西。每项为北沿、南沿、台明前沿、试拟间数、门所在间。
const monkRows=[
  [608.86,614.39,520.26,3,1],
  [614.49,619.74,519.29,3,1],
  [628.53,634.02,520.18,3,1],
  [634.14,641.11,519.97,3,1],
  // 横门北侧南座收窄，按短面试分两间，门靠院门。
  [648.92,655.92,520.08,3,1],
  [656.04,659.73,521.32,2,1],
  // 横门以南，房列南止于夹道尽头前，留出绕行处。
  [662.90,669.98,520.32,3,1],
  [670.10,674.48,521.55,2,0],
];
// 后檐沿夹道对齐，前檐逐座错进。各座只挡两坡与脊下，不连盖山缝及横门。
const monkBack=yardSpine-.32;
function monkTileGrid(w){
  const span=w-.04,n=Math.ceil(span/.23);
  return {span,n,step:span/n};
}
const monkRoofs=monkRows.map(([a,b,front])=>({
  z:(a+b)/2,half:(b-a)/2,x:(front+monkBack)/2,run:(monkBack-front)/2+.31,
  ...monkTileGrid(b-a)
}));
const monkWestEave=Math.min(...monkRoofs.map(r=>r.x-r.run))-.094;
// 两山的脊头比坡面多挑 .01，前后瓦口按圆瓦当和滴水分开。两座之间仍可飘落。
function underMonkTiles(r,u,d,y){
  const {pitch,eave}=roomRoof,h=eave+r.run*pitch,t=d-r.run;
  if(t>.094)return false;
  if(d<=.096)return y<=h+.228;
  if(u<=r.half+.035&&t<=.0715*pitch/Math.hypot(1,pitch)&&
     y<=h-d*pitch+.0715*Math.hypot(1,pitch))return true;
  if(u<=r.half+.04&&Math.abs(t)<=.055&&y<=3.367)return true;
  const at=u+r.span/2,dx=at-Math.min(r.n,Math.round(at/r.step))*r.step;
  if(underOuterRoll(dx,d,y,.047,0,h+.09,r.run,eave+.09)||
     underOuterRoll(dx,t,y,.063,-.013,eave+.077,.081,eave+.059))return true;
  if(t>=.078&&t<=.089&&Math.abs(dx)<=.039&&
     y<=eave+.059+Math.sqrt(.039*.039-dx*dx))return true;
  return u<=r.span/2&&Math.abs(dx)>=.0205&&Math.abs(t-.061)<=.0205&&y<=eave+.043;
}
function underRoomTiles(d,y,run){
  if(d>run+.081)return false;
  if(d<=.096)return y<=roomRoof.eave+.228+run*roomRoof.pitch;
  return y<=roomRoof.eave+.079+Math.max(0,run-d)*roomRoof.pitch;
}
function underMonkRoof(x,y,z){
  const cap=eastPlaster,d=Math.abs(x-eastYard.east);
  if(d<=cap.half&&z>=eastYard.north-cap.overhang&&z<=eastYard.south+cap.overhang&&
     y<=cap.peak-d*cap.slope)return true;
  if(y<=2.9425&&x>monkCourt.walk&&x<yardSpine+.55&&z>monkCourt.walls[0]-.55&&z<spineEnd+.08){
    for(const t of yardJoints){
      if(t.z==null?underYardJoint(t,z,y,yardSpine-x):underYardJoint(t,x,y,z-t.z))return true;
    }
  }
  if(x<monkWestEave||x>monkBack+.404||y>5)return false;
  for(const roof of monkRoofs){
    const u=z-roof.z;
    if(u< -roof.half-.045)return false;
    if(u>roof.half+.045)continue;
    return underMonkTiles(roof,Math.abs(u),Math.abs(x-roof.x),y);
  }
  return false;
}
// 僧房保留较窄的板门，石脚收在相邻檐柱以内。两间房的进门位置取门所在间。
const monkEntry={half:.67,sill:.16,foot:.168,lip:.019};
function buildMonkRoom(T,root,p,[a,b,front,count,door]){
  const back=monkBack;
  p.pivot((front+back)/2,0,(a+b)/2,-Math.PI/2);
  buildTempleBays(p,b-a,back-front,count,door,{T,root,monk:true});
  roomWallFoot(p,b-a,back-front);
}
// 僧房台身不越过踏石背面。下层通排至两山，上层让山面整石包角，阶后单留一块。
function monkBase(p,w,d,entry){
  const half=w/2,front=d/2,skin=.036;
  p.box(0x615c55,0,.215,0,w-.024,.53,d-.024);
  for(const upper of [false,true]){
    const bottom=upper?.205:-.05,top=upper?.48:.198;
    const y=(bottom+top)/2,h=top-bottom;
    const edge=upper?half-skin:half,run=upper?front:front-skin;
    function facing(l,r,n){
      const step=(r-l)/n;
      for(let i=0;i<n;i++){
        const a=l+i*step+(i?.004:0),b=l+(i+1)*step-(i===n-1?0:.004);
        p.box(i%2?0x867e73:0x81786a,(a+b)/2,y,front-skin/2,b-a,h,skin);
      }
    }
    if(upper){
      const a=entry-roomStep.half,b=entry+roomStep.half;
      facing(-edge,a-.004,Math.ceil((edge+a)/1.12));
      facing(a+.004,b-.004,1);
      facing(b+.004,edge,Math.ceil((edge-b)/1.12));
    }else facing(-edge,edge,Math.ceil(w/1.16));
    const n=Math.ceil(d/1.14),step=d/n;
    for(const s of [-1,1]){
      for(let i=0;i<n+(upper?1:0);i++){
        const start=-front+(i-(upper?.5:0))*step;
        const a=i?start+.004:-front,b=Math.min(run,start+step-.004);
        p.box(i%2?0x81786a:0x867e73,s*(half-skin/2),y,(a+b)/2,skin,h,b-a);
      }
    }
    p.box(0x766f65,0,y,-front+skin/2,w-2*skin,h,skin);
  }
}
// 僧房以实际踏石而非房心分前沿。两山各留 .043 出挑，相邻最近两座仍留 .014。
function monkPlatform(p,w,d,entry){
  const half=w/2+.043,front=d/2+.0385,back=-d/2-.02,band=.22;
  const shoulder=front-band,side=half-band;
  function slab(color,l,r,a,b){
    p.box(color,(l+r)/2,.54,(a+b)/2,r-l,.12,b-a);
  }
  p.box(0x81786a,0,.536,(front+back)/2,2*half-.018,.112,front-back-.018);
  slab(0xafa38e,-side+.004,side-.004,back,shoulder-.004);
  slab(0xcabfac,entry-roomStep.half,entry+roomStep.half,shoulder+.004,front);
  for(const s of [-1,1]){
    const edge=roomStep.half+s*entry,n=Math.ceil((half-edge)/1.12),step=(half-edge)/n;
    for(let i=0;i<n;i++){
      const a=edge+i*step+(i?.004:.008),b=edge+(i+1)*step-(i===n-1?0:.004);
      slab(i%2?0xb2aa9b:0xbdb4a5,s===1?a:-b,s===1?b:-a,shoulder+.004,front);
    }
    const count=Math.ceil((shoulder-back)/1.24),run=(shoulder-back)/count;
    for(let i=0;i<count;i++)
      slab(i%2?0xb2aa9b:0xbdb4a5,s===1?side+.004:-half,s===1?half:-side-.004,
        back+i*run+(i?.004:0),back+(i+1)*run-.004);
  }
}
// 僧房端柱的方础比台明出挑宽 .042。柱心各退 .046，外边留 .004，窗槛位置不动。
function monkPostShift(i,count){
  return i===0?.046:i===count?-.046:0;
}
// 方础各层的下沿、上沿、半宽、进深和石色。窗墙和方础共用同一组接缝。
const monkPostBase=[
  [.60,.662,.085,.19,0x867e73],[.662,.792,.079,.177,0xa79e8f],[.792,.825,.083,.185,0xb4aa99]
];
// 窗下沿山墙下碱和压石的标高转入正面，分层止于相邻方础或木柱。
function monkBayFoot(p,z,left,right,doorX){
  function band(bottom,top,inset,depth=.096,color=0x6b7170){
    const a=left+inset,b=right-inset;
    function stone(l,r,low,high){
      p.box(color,(l+r)/2,(low+high)/2,z+depth/2,r-l,high-low,depth);
    }
    if(doorX===undefined)return stone(a,b,bottom,top);
    // 门脚宽座在槛顶收窄，分层咬合。偏门两侧按各自柱心量净距。
    const h=monkEntry.half,foot=h+monkEntry.lip;
    if(bottom<.716){
      stone(a,doorX-foot,bottom,Math.min(top,.716));
      stone(doorX+foot,b,bottom,Math.min(top,.716));
    }
    if(top>.716){
      stone(a,doorX-h,Math.max(bottom,.716),top);
      stone(doorX+h,b,Math.max(bottom,.716),top);
    }
  }
  for(const [bottom,top,inset] of monkPostBase)band(bottom,top,inset);
  band(.825,.928,.065);
  band(.928,1,.065,.123,0xafa999);
}
// 两山各自收边。上沿贴斜瓦下皮，下沿临檐截平，止于檐板背面。
function monkBarge(T,root,p,w,run){
  const pos=[],colors=[],pitch=roomRoof.pitch,stop=run-.055;
  const underside=d=>roomRoof.eave+(run-d)*pitch-.0715*Math.hypot(1,pitch);
  const bottom=3.29-.077,depth=.122,knee=stop-(depth+bottom-underside(stop))/pitch;
  const wood=new T.Color(0x573931),trim=new T.Color(0x824834);
  function quad(a,b,c,d,color){
    for(const v of [a,b,c,a,c,d]){
      pos.push(...v);colors.push(color.r,color.g,color.b);
    }
  }
  for(const end of [-1,1])for(const s of [-1,1]){
    const inner=end*(w/2-.065),outer=end*(w/2+.019);
    function edge(d,x){
      const top=underside(d),low=Math.max(top-depth,bottom);
      return [[x,top,s*d],[x,low+.023,s*d],[x,low,s*d]];
    }
    for(const [a,b] of [[0,knee],[knee,stop]]){
      const l=edge(a,inner),r=edge(b,inner),u=edge(a,outer),v=edge(b,outer);
      quad(l[0],r[0],v[0],u[0],wood);
      quad(u[0],v[0],v[1],u[1],wood);
      quad(u[1],v[1],v[2],u[2],trim);
      quad(u[2],v[2],r[2],l[2],trim);
      quad(l[2],r[2],r[0],l[0],wood);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.applyMatrix4(p.group.matrix);g.computeVertexNormals();
  const boards=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));
  boards.castShadow=boards.receiveShadow=true;root.add(boards);
}
function buildTempleBays(p,w,d,count,door,options){
  const {box,bar}=p;
  const detail=options?.sideRoom;
  const bay=w/count,face=d/2-.42,red=0x963428,timber=0x742c21;
  // 独立小屋的台身托到角柱外皮，边石再挑出少许。
  const body=options?.hut?w+2*(hutLip.side-.032):w;
  if(options?.monk)monkBase(p,w,d,(door+.5)*bay-w/2);
  else box(0x766f65,0,.24,0,body,.58,d);
  if(options?.hut)westHutCap(p,w,d);
  else if(options?.monk)monkPlatform(p,w,d,(door+.5)*bay-w/2);
  else box(0xafa38e,0,.54,0,w+.06,.12,d+.04);
  if(door>=0){
    const entry=(door+.5)*bay-w/2;
    if(options?.monk)monkSteps(p,d,entry);
    else if(options)roomStones(p,w,d,entry,options.hut?hutLip.side:.03);
    else for(let i=0;i<2;i++)box(0xb6ac99,entry,.1+.1*i,d/2+.51-i*.34,1.49,.2+.2*i,.35);
  }
  box(red,0,1.96,0,w-.13,2.72,2*face);
  for(let i=0;i<=count;i++){
    const x=i*bay-w/2;
    if(options?.monk){
      const axis=x+monkPostShift(i,count);
      box(timber,axis,(3.31+.825)/2,face+.06,.13,3.31-.825,.16);
      for(const [bottom,top,half,depth,color] of monkPostBase)
        box(color,axis,(bottom+top)/2,face+.06,2*half,top-bottom,depth);
    }else box(timber,x,1.95,face+.06,.13,2.72,.16);
    if(options?.hut){
      for(const [color,top,bottom,width,depth] of hutFoot)
        box(color,x,(top+bottom)/2,face+.06,width,top-bottom,depth);
    }else if(!options?.monk)box(0x958d80,x,.71,face+.06,.17,.23,.19);
    if(i===count)break;
    const center=x+bay/2;
    if(options?.monk)monkBayFoot(p,face,x+monkPostShift(i,count),
      x+bay+monkPostShift(i+1,count),i===door?center:undefined);
    if(i===door){
      if(options){roomDoor(p,center,face,options.monk);continue}
      box(0x542a20,center,1.73,face+.036,1.34,2.26,.08);
      for(const s of [-1,1]){
        box(0x893527,center+s*.292,1.67,face+.086,.56,2.08,.045);
        box(0x40362a,center+s*.087,1.53,face+.13,.074,.12,.052);
      }
    }else{
      if(options){
        roomWindow(p,center,face,bay,options.monk?1:undefined);
        continue;
      }
      box(timber,center,2.15,face+.06,bay-.29,1.42,.11);
      box(0xddd1af,center,2.15,face+.122,bay-.42,1.25,.025);
      for(let j=-2;j<=2;j++)box(red,center+j*(bay-.41)/6,2.15,face+.146,.04,1.28,.038);
      for(const h of [1.84,2.16,2.48])box(timber,center,h,face+.148,bay-.39,.04,.04);
      box(0x876455,center,1.418,face+.105,bay-.19,.098,.23);
    }
  }
  // 两坡灰瓦，房间错进处露出山面。
  const run=detail?roomRoof.run:d/2+.31,rise=run*roomRoof.pitch;
  if(options)roomEaves(p,w,face,run,count,options.monk);
  else box(0x455448,0,3.059,face+.095,w,.18,.21);
  if(options)roomGables(options.T,options.root,p,w,face,run,rise);
  else for(let i=0;i<14;i++)box(red,0,3.32+rise*(i+.5)/14,0,w-.14,rise/14+.005,2*face*(1-i/14));
  // 独立小屋与错进僧房各按自己的进深收山，封檐止于瓦边内。
  if(options?.monk)monkBarge(options.T,options.root,p,w,run);
  else if(options?.hut)for(const end of [-1,1])for(const s of [-1,1]){
    box(0x573931,end*(w/2-.042),roomRoof.eave+rise/2-.119,s*run/2,
      .078,.128,Math.hypot(run,rise),s*Math.atan2(rise,run));
  }
  for(const s of [-1,1]){
    box(0x454748,0,3.32+rise/2,s*run/2,w+.07,.143,Math.hypot(run,rise),s*Math.atan2(rise,run));
    // 相邻僧房端垄内收，留出两座之间的瓦头净距。
    const {span,n}=options?.monk?monkTileGrid(w):{span:w,n:Math.ceil(w/.23)};
    for(let i=0;i<=n;i++){
      const x=span*(i/n-.5);
      bar(0x606366,.047,[x,3.41+rise,0],[x,3.41,s*run]);
      if(options){
        const y=roomRoof.eave+.077;
        bar(0x586064,.063,[x,y,s*(run-.013)],[x,y-.018,s*(run+.081)]);
        bar(0x3d454b,.039,[x,y-.018,s*(run+.078)],[x,y-.018,s*(run+.089)]);
        if(i<n)box(0x4f5759,x+span/(2*n),y-.076,s*(run+.061),span/n-.041,.084,.041);
      }
    }
    box(0x343c40,0,3.29,s*run,w+.08,.154,.11);
  }
  box(0x393f42,0,3.45+rise,0,w+.09,.196,.192);
}
// 盛时平面图西南角外的三格独立小屋，未定用途，不计入东跨院僧房。
const westHut={x:419.4,z:684.05,w:8.22,d:3.64,base:.08};
// 两山石条夹在前后通长边石之间。北沿按三开间各分两块，缝下留灰口。
const hutLip={side:.15,back:.02,band:.51};
// 自上而下取柱础各层的顶面和出沿，同步用于台上落脚。
const hutFoot=[
  [0xbab19f,.83,.796,.16,.178],
  [0x847c71,.796,.694,.176,.19],
  [0xaaa190,.694,.6,.224,.216]
];
function westHutCap(p,w,d){
  const width=w+2*hutLip.side,depth=d+2*hutLip.back,b=hutLip.band;
  const run=depth-2*b;
  p.box(0x847b6f,0,.537,0,width-.014,.114,depth-.014);
  p.box(0xafa38e,0,.54,b/2,width-2*b,.12,run+b);
  for(let i=0;i<6;i++)
    p.box(i%2?0xbcb3a4:0xb3ab9d,width*((i+.5)/6-.5),.54,-(depth-b)/2,width/6-.008,.12,b);
  for(const s of [-1,1]){
    const x=s*(width-b)/2;
    p.box(0xbdb4a5,x,.54,(depth-b)/2,b,.12,b);
    for(let i=0;i<3;i++)
      p.box(i===1?0xb3ab9d:0xbcb3a4,x,.54,run*((i+.5)/3-.5),b,.12,run/3-.009);
  }
}
// 台明边给草簇留半径，阶前只让出中间一段，保留两侧花草。
function westHutStone(x,z){
  const h=westHut,dx=Math.abs(x-h.x),dz=z-h.z;
  if(dx>h.w/2+hutLip.side+.24||dz< -h.d/2-.24)return false;
  return dz<=h.d/2+.24||
    dx<=roomStep.half+.24&&dz<=h.d/2+roomStep.tread*roomStep.count+.24;
}
function buildWestHut(T,scene,trees,land){
  const root=new T.Group(),p=courtBuilder(T,root),h=westHut;
  root.name='正觉寺 · 西南角外三间房';scene.add(root);
  p.pivot(h.x,h.base,h.z);
  buildTempleBays(p,h.w,h.d,3,1,{T,root,hut:true});
  roomWallFoot(p,h.w,h.d);
  p.finish();
  // 屋后松退向北坡。两榆沿屋东山外、斜墙内错开，保留阶前空地和绕往西墙的横向空隙。
  for(const [group,x,z,u,v,sink] of [
    [trees.pine,422.06,677.74,422.06,673.2,.16],
    [trees.elm,420.18,689.02,423.22,691.86,.17],
    [trees.elm,424.88,688.08,428.96,681.75,.17],
    [trees.autumn,419.24,691.84,413.4,688.3,.16]
  ]){
    const tree=group.find(t=>Math.abs(t[0]-x)<.08&&Math.abs(t[1]+z)<.08);
    if(tree){tree[0]=u;tree[1]=-v;tree[2]=land(u,v)-sink}
  }
}
// 山门外斜墙与横置小矩形。门式拟设，区别于山门本身的左右角门。
const templeWings=[
  {x:416.62,z:699.78,base:.105,side:1,endX:434.91,endZ:689.295},
  // 取主院东南角。平面图双格贴在线南，暂借门式保留通往东跨院的折行路线。
  {x:528.33,z:697.04,base:.04,side:-1,endX:eastYard.west,endZ:eastYard.south},
];
// 盛时平面图西南横门外先急折，再顺石路向西南；图框以外不延伸。
const westReturns=[[413.04,699.78],[410.4,703.05],[405.3,706.17],[392.2,710.6]];
// 图中双格北缘向东达水边。岸路是游戏原路，断墙让行，不推定水上白带的构造。
const eastReturns=[[531.91,534.32,false],[539.56,542.03,true]],eastLine=697.04,bankHalf=.41;
// 门旁斜墙比短墙低，柱帽下分两层承接瓦端，石座向坡下延伸。
const wingPier={axis:3.58,half:.44,stone:.506,joint:1.045,lower:.521,upper:.568};
// 97/0 四角各有两根 1.10 × .61 的壁柱十字叠放。上下端按原墙的压顶分别处理。
const outerJoint={offset:38.85,shaft:.566,base:.598,lip:.624,cap:.724};
const frontRoof=(()=>{
  const start=templeWing.door+cornerGateRoof.half,edge=outerJoint.offset+outerJoint.cap-.012;
  const pitch=(outerJoint.offset-start)/Math.ceil((outerJoint.offset-start)/.229);
  const count=Math.round((edge-start)/pitch),run=.76,rise=.292,half=.0525,angle=Math.atan2(rise,run);
  const reach=.795,low=3.228,high=low+rise+half/Math.cos(angle);
  return {start,edge,count,pitch,run,rise,half,angle,low,high,
    lip:run+half*Math.sin(angle),reach,slope:.306/reach,top:3.563,radius:.063};
})();
function outerJointPost(p,north=false){
  const h=outerJoint;
  function band(tone,half,from,to){
    p.box(tone,0,(from+to)/2,0,2*half,to-from,2*half);
  }
  band(0x666b69,h.base,-.121,.587);
  band(0x96988d,h.lip,.583,.711);
  if(north){
    // 北垣与两侧均为平顶。压顶沿柱帽退两层，补齐原转脊外缘的缺角。
    band(0x893127,h.shaft,.71,2.864);
    band(0x5c5d59,.613,2.864,2.976);
    band(0x485052,h.cap,2.976,3.19);
    band(0x596264,.505,3.19,3.30);
    band(0x394143,.248,3.30,3.481);
    return;
  }
  band(0x893127,h.shaft,.71,2.54);
  // 低墙瓦底、瓦脊分别落在柱头下枋和上枋间。上层包过原来十字相叠的两块柱帽。
  band(0x734036,.591,2.53,2.614);
  band(0x93382b,.603,2.614,2.861);
  band(0x706b60,.626,2.861,2.919);
  band(0x948b7b,.665,2.919,2.975);
  band(0x626361,.698,2.975,3.106);
  band(0x938e80,h.cap,3.106,3.19);
}
// 南角低墙的压石由 .48 分两级升至角柱。东侧两墙夹角较小，共用角平分线作接缝。
const outerStepEnd=1.645,eastStepJoint=1.31;
function outerStepStone(p,a,b){
  const x=(a+b)/2;
  p.box(0x80796f,x,.239,0,b-a,.51,.668);
  p.box(0xb5ad9d,x,.543,0,b-a,.098,.708);
}
function outerCornerStones(T,root,g,ux,uz,length){
  const v=new T.BoxGeometry().toNonIndexed().attributes.position,pos=[],colors=[];
  const east=g.side<0,split=uz/(1+ux),step=east?eastStepJoint:1.065;
  function course(tone,half,post,lo,hi,wall){
    const gate=wall==="gate",straight=wall==="yard";
    const c=new T.Color(tone);
    const fork=east&&!gate,stop=gate?wingPier.joint:step;
    // b 朝夹角内为正。两柱面转折与分角线各占一个切点，避免直切露出三角缺口。
    const cuts=[-half,post*(uz-ux)];
    if(fork)cuts.push(post*split);
    cuts.push(half);
    for(let j=1;j<cuts.length;j++)for(let i=0;i<v.count;i++){
      const b=v.getZ(i)>0?cuts[j]:cuts[j-1];
      const atPost=Math.min((post-uz*b)/ux,(post+ux*b)/uz);
      const start=fork?Math.max(atPost,b/split):atPost;
      const y=v.getY(i)>0?hi:lo;
      if(straight){
        // 直墙与斜墙镜像，换向以保持朝外法线。
        pos.push(g.endX+(v.getX(i)>0?step:start),y,g.endZ+b);
      }else{
        // 横门端从另一头起算。纵横轴一同翻转，压石顶与各自横门柱脚齐平。
        const t=v.getX(i)*g.side>0?stop:start,r=gate?length-t:t,d=gate?-b:b;
        pos.push(g.endX-g.side*(r*ux+d*uz),y,g.endZ+r*uz-d*ux);
      }
      colors.push(c.r,c.g,c.b);
    }
  }
  for(const wall of east?["diagonal","yard"]:["diagonal"]){
    course(0x79746c,.342,outerJoint.base,-.018,.587,wall);
    course(0xaea799,.363,outerJoint.lip,.587,.711,wall);
  }
  const cap=g.base+wingPier.stone;
  course(0x837b70,.33,wingPier.half-.02,-.014,cap-.104,"gate");
  course(0xb5ab99,.352,wingPier.half,cap-.104,cap,"gate");
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return step;
}
// 两坡同用一条分角线。瓦当出到 .525，连半径在谷线法向的投影也不能越谷。
function valleyRows(length,stop){
  const g=templeWings[1],dx=g.x-wingPier.axis-g.endX,dz=g.z-g.endZ;
  const split=dz/(Math.hypot(dx,dz)+dx),rows=[],joint=2.19;
  const clearance=.525+.056*Math.hypot(split,.017/Math.hypot(.041,.017));
  function rolls(from,to,count){
    const pitch=(to-from)/count;
    for(let i=0;i<count;i++){
      const r=from+(i+.5)*pitch,lip=r*split>clearance;
      const run=lip?.5:Math.min(.5,r*split-.043),seam=r-pitch/2;
      rows.push({r,run,lip,seam,drip:lip&&(seam-.0575)*split>.534});
    }
  }
  rolls(.65,joint,7);
  rolls(joint,stop,Math.ceil((stop-joint)/.225));
  return {length,split,rows};
}
// 东跨院南墙和外斜墙的相向瓦坡。局部 +Z 均朝沟内，r 沿各自平脊自角柱起算。
function outerValley(T,root,p,corner,far){
  const sign=Math.sign(far-corner),{split,rows}=sign>0?yardValley:gateValley;
  const x=r=>corner+sign*r,top=2.694+.24*Math.tan(.424)+.0625/Math.cos(.424);
  const level=b=>top-b*Math.tan(.424),thick=.125/Math.cos(.424);
  const a=[corner,top,0],b=[far,top,0],c=[far,level(.5),.5],d=[x(.5/split),level(.5),.5];
  const down=([u,y,v])=>[u,y-thick,v],pos=[];
  function quad(A,B,C,D){pos.push(...A,...B,...C,...A,...C,...D)}
  // 两片共用谷线，不在脊下再叠一对竖面。
  quad(a,b,c,d);quad(down(d),down(c),down(b),down(a));
  quad(d,c,down(c),down(d));quad(c,b,down(b),down(c));
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.applyMatrix4(p.group.matrix);geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({color:0x42494c,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  for(const {r,run,lip,seam,drip} of rows){
    p.bar(0x596066,.046,[x(r),2.878,0],[x(r),2.878-.434*run,run]);
    if(lip)p.bar(0x404849,.056,[x(r),2.667,.484],[x(r),2.65,.525]);
    if(drip)p.box(0x555d60,x(seam),2.588,.498,.115,.048,.055,linkAngle);
  }
}
// 两横门共四段短墙。墙顶承托接门柱，瓦坡碰柱帽下层，平脊收在上层。
const outerLink={
  post:1.5145,frame:1.57,edge:wingPier.axis-wingPier.lower,stop:wingPier.axis-wingPier.upper,
  timberStart:1.5145,timberEnd:wingPier.axis-.412,first:courtRoof.half,rolls:6,
  get pitch(){return (this.stop-this.first)/this.rolls}
};
// 水湾两小段均夹在方柱之间。柱帽上层限脊和筒瓦，下层限瓦坡，枋木贴下口。
const bankRoofs=eastReturns.map(([a,b])=>{
  const first=a+wingPier.upper,stop=b-wingPier.upper,rolls=Math.ceil((stop-first)/.225);
  return {post:a+wingPier.lower,edge:b-wingPier.lower,timberStart:a+.412,timberEnd:b-.412,
    frame:first,first,stop,rolls,pitch:(stop-first)/rolls};
});
const linkAngle=.424,linkRun=.5;
// 两道外斜墙从横门端柱算起。沿墙轴投影两端方帽，正垄仅排在净长内。
const diagonalRoofs=templeWings.map(g=>{
  const x=g.x+g.side*wingPier.axis,z=g.z;
  const length=Math.hypot(g.endX-x,g.endZ-z),dx=(g.endX-x)/length,dz=(g.endZ-z)/length;
  const c=Math.abs(dx),s=Math.abs(dz),inset=Math.min((outerJoint.shaft-.51*s)/c,(outerJoint.shaft-.51*c)/s);
  const post=.14,edge=length-inset+.02,first=wingPier.upper*(c+s),stop=length-.665*(c+s);
  const rolls=Math.ceil((stop-first)/.225);
  return {x,z,dx,dz,length,post,edge,first,stop,rolls,pitch:(stop-first)/rolls,
    frame:post,ridgeEnd:edge,valley:g.side<0};
});
const yardOpening=eastYard.clear+monkEnd.width/2-monkEnd.inset;
// 南口西半墙南坡另算共谷。三面整坡的边垄退过口边封瓦，东尽头留出灰顶接缝的圆棱。
const eastCapInset=.346,eastRidgeLap=.243,yardEndSpace=.07;
function yardTileLayout(frame,edge,a,b){
  const first=frame+a,stop=edge-b,rolls=Math.ceil((stop-first)/.225);
  return {frame,edge,first,stop,rolls,pitch:(stop-first)/rolls,ridgeEnd:edge};
}
const yardEastEdge=eastYard.east-eastCapInset;
const yardSouthRoofs=[
  yardTileLayout(eastYard.west,eastYard.entry-yardOpening,.665,yardEndSpace),
  yardTileLayout(eastYard.entry+yardOpening,yardEastEdge,yardEndSpace,.091)
];
// 北墙西端先让开主墙贴坡灰带与圆棱，东端两面都按抹顶接缝留边。
const yardNorthRoof=yardTileLayout(eastYard.west+.4,yardEastEdge,.175,.091);
// 两道北隔墙的西端相同，另一端为方柱封瓦。横门西墙则让出门顶挑檐。
const yardOpeningRoof=yardTileLayout(eastYard.west+.4,monkCourt.walk-monkCourt.half,.175,yardEndSpace);
const yardDoorRoof=yardTileLayout(eastYard.west+.4,annexDoor.x-1.5,.175,courtRoof.half-1.5);
const valleyLength=yardSouthRoofs[0].edge-eastYard.west;
const yardValley=valleyRows(valleyLength,valleyLength-yardEndSpace);
const gateValley=valleyRows(diagonalRoofs[1].length-diagonalRoofs[1].post,
  diagonalRoofs[1].length-diagonalRoofs[1].first);
function linkRolls(p,t,s,f){
  for(let i=0;i<t.rolls;i++){
    const u=s*(t.first+(i+.5)*t.pitch);
    p.bar(0x596066,.046,[u,2.878,0],[u,2.661,f*linkRun]);
    p.bar(0x404849,.056,[u,2.667,f*.484],[u,2.65,f*.525]);
    if(i)p.box(0x555d60,u-s*t.pitch/2,2.588,f*.498,.115,.048,.055,f*linkAngle);
  }
}
// 瓦垄的圆截面按轴线投影，端面处只取实际覆盖的部分。
function underOuterRoll(u,d,y,r,a,hi,b,lo){
  if(Math.abs(u)>r)return false;
  const slope=(hi-lo)/(b-a),rise=Math.sqrt((r*r-u*u)*(1+slope*slope));
  const center=hi-(d-a)*slope;
  if(d<a-slope*rise/(1+slope*slope)||d>b+slope*rise/(1+slope*slope))return false;
  return y<=Math.min(center+rise,hi+(d-a)/slope);
}
function underWingPier(u,d,y){
  const edge=Math.max(Math.abs(u),d);
  return (edge<=.465&&y<=3.019)||(edge<=wingPier.upper&&y<=2.942);
}
function underBankRoof(x,d,y){
  if(d>wingPier.upper||y>3.019)return false;
  for(let i=0;i<eastReturns.length;i++){
    const [a,b,startPier]=eastReturns[i],t=bankRoofs[i];
    // 最西柱落在东横门台上，高 .04，由门旁短墙接管。断墙之间留空。
    if((startPier&&underWingPier(x-a,d,y))||underWingPier(x-b,d,y))return true;
    if(x>=t.first&&x<=t.stop)return underLinkTiles(t,x,d,y);
  }
  return false;
}
function underOuterLink(x,d,y){
  if(x>wingPier.axis+wingPier.upper||x<outerLink.post||d>wingPier.upper||y>3.019)return false;
  return underWingPier(x-wingPier.axis,d,y)||underLinkTiles(outerLink,x,d,y);
}
function underDiagonalRoof(t,x,y,z){
  const a=x-t.x,b=z-t.z,u=a*t.dx+b*t.dz,v=b*t.dx-a*t.dz;
  if(u<t.post||u>t.length||Math.abs(v)>.55)return false;
  if(t.valley&&v>0){
    if(u<=t.edge&&v<=.095)return true;
    return underValley(gateValley,t.length-u,v,y);
  }
  return underLinkTiles(t,u,Math.abs(v),y);
}
// 同一条谷线两侧分别投影。越过短垄端面时由另一坡判断，沟口外不作整片遮挡。
function underValley(t,r,d,y){
  if(r<0||r>t.length||d<0||d>.55)return false;
  if(t===yardValley&&d<=.095)return true;
  if(d>r*t.split)return false;
  if(d<=.5&&y<=2.694+(.24-d)*Math.tan(linkAngle)+.0625/Math.cos(linkAngle))return true;
  for(const row of t.rows){
    const u=r-row.r;
    if(r<row.seam-.0575)break;
    if(u>.046)continue;
    if(underOuterRoll(u,d,y,.046,0,2.878,row.run,2.878-.434*row.run)||
      (row.lip&&underOuterRoll(u,d,y,.056,.484,2.667,.525,2.65))||
      (row.drip&&Math.abs(r-row.seam)<=.0575&&underLinkBoard(d,y,.498,2.588,.0275,.024)))return true;
  }
  return false;
}
function underYardEnd(u,d,y){
  // 封瓦中心在墙端之外，封脊比通长平脊稍高。只延到封瓦外皮，口内仍能飘落。
  return (Math.abs(u)<=.051&&d<=.0975&&y<=2.9425)||
    underOuterRoll(u,d,y,.048,0,2.876,.52,2.65)||
    (Math.abs(u)<=.037&&underLinkBoard(d,y,.25,2.691,.2735,.0725,Math.atan(.434)));
}
function underYardSouth(x,y,z){
  const west=x<eastYard.entry,t=yardSouthRoofs[west?0:1],d=Math.abs(z);
  const u=(west?t.edge-x:x-t.frame)+.022;
  if(underYardEnd(u,d,y))return true;
  if(u<.022||y>2.939)return false;
  if(west&&z>0)return underValley(yardValley,x-t.frame,d,y);
  if(!west&&underEastSeam(x,d,y))return true;
  return underLinkTiles(t,x,d,y);
}
// 东端两段收缝棱。第一段沿灰顶和瓦坡的交线斜行，第二段与筒瓦同向。
function underEastSeam(x,d,y){
  if(x<=yardEastEdge-.091||y>2.939)return false;
  const a=x-yardEastEdge-.195,b=d-.07,len=Math.hypot(.238,.156);
  return (x<=yardEastEdge+eastRidgeLap&&d<=.095)||
    underOuterRoll((.156*a+.238*b)/len,(.156*b-.238*a)/len,y,.047,0,2.889,len,2.806)||
    underOuterRoll(x-yardEastEdge+.043,d,y,.04,.226,2.806,.503,2.666);
}
function underYardReturn(t,x,y,d){
  const u=x-t.frame;
  // 贴坡灰带与圆棱高过正脊，单独取面，避免把檐外和主墙一并遮住。
  if(u<.16&&((Math.abs(u-.052)<=.0625&&underLinkBoard(d,y,.247,2.726,.284,.0875))||
     underOuterRoll(u-.116,d,y,.041,0,2.923,.51,2.695)))return true;
  return u>=0&&underLinkTiles(t,x,d,y);
}
function underLinkBoard(d,y,z,h,run,half,angle=linkAngle){
  const c=Math.cos(angle),s=Math.sin(angle);
  const v=d-z;
  return Math.abs(v)<=run*c+half*s&&y<=h+Math.min((half-v*s)/c,(run-v*c)/s);
}
function underLinkTiles(t,x,d,y,face=0){
  if(x>t.edge||y>2.939)return false;
  if(x>=t.frame&&x<=(t.ridgeEnd??t.stop)&&d<=.095)return true;
  if(underLinkBoard(d,y,.24,2.694,.27,.0625))return true;
  if(t.ends&&x<t.first+.058){
    for(const end of t.ends){
      if(end.face!==face)continue;
      const u=x-end.x,a=end.from;
      if(underOuterRoll(u,d,y,.046,a,2.878-.434*a,linkRun,2.661)||
         underOuterRoll(u,d,y,.056,.484,2.667,.525,2.65)||
         (Math.abs(u-t.pitch/2)<=.0575&&underLinkBoard(d,y,.498,2.588,.0275,.024)))return true;
    }
  }
  const i=Math.floor((x-t.first)/t.pitch);
  if(i<0||i>=t.rolls)return false;
  const u=x-t.first-(i+.5)*t.pitch;
  if(underOuterRoll(u,d,y,.046,0,2.878,linkRun,2.661)||
     underOuterRoll(u,d,y,.056,.484,2.667,.525,2.65))return true;
  const seam=Math.round((x-t.first)/t.pitch);
  return seam>0&&seam<t.rolls&&Math.abs(x-t.first-seam*t.pitch)<=.0575&&
    underLinkBoard(d,y,.498,2.588,.0275,.024);
}
function outerGateLink(T,root,p,s,t=outerLink){
  const {box}=p;
  const a=t.post,b=t.edge,x=s*(a+b)/2;
  const slope=Math.tan(linkAngle),peak=2.694+.24*slope-.0625/Math.cos(linkAngle);
  const matrix=p.group.matrix.clone().multiply(new T.Matrix4().makeTranslation(x,0,0));
  doorGableMesh(T,root,matrix,0x6b433a,(b-a)/2,2.594,peak,slope);
  for(const f of [-1,1]){
    box(0x6b433a,s*(t.timberStart+t.timberEnd)/2,2.545,f*.271,t.timberEnd-t.timberStart,.122,.133);
    box(0x42494c,x,2.694,f*.24,b-a,.125,.54,f*linkAngle);
    linkRolls(p,t,s,f);
  }
  box(0x424548,s*(t.frame+t.stop)/2,2.874,0,t.stop-t.frame,.13,.19);
}
function wingCorner(p,x,half=wingPier.half){
  const foot=2*half-.04;
  p.box(0x746e66,x,.012,0,foot,.79,foot);
  p.box(0xb5ab99,x,wingPier.stone-.052,0,2*half,.104,2*half);
  p.box(0x90382b,x,1.518,0,.742,2.056,.742);
  p.box(0x754236,x,2.515,0,.824,.13,.824);
  p.box(0x474e50,x,2.675,0,2*wingPier.lower,.25,2*wingPier.lower);
  p.box(0x596064,x,2.846,0,2*wingPier.upper,.192,2*wingPier.upper);
  p.box(0x41484b,x,2.977,0,.93,.084,.93);
}
// 西折墙的柱脚随来向放置。共用各段的方向和长度，转过柱脚时按方石轮廓限行。
const westSegments=westReturns.slice(1).map(([u,v],i)=>{
  const [x,z]=westReturns[i],length=Math.hypot(u-x,v-z);
  return {x,z,u,v,length,dx:(u-x)/length,dz:(v-z)/length};
});
// 折墙起柱沿上一段，首柱沿横门。平脊两边插入方帽，整垄留在方帽投影以外。
function westTurn({dx,dz},i){
  const prev=i?westSegments[i-1]:{dx:-1,dz:0};
  return {c:dx*prev.dx+dz*prev.dz,turn:dz*prev.dx-dx*prev.dz};
}
const westRoofs=westSegments.map((seg,i)=>{
  const {length}=seg,{c,turn}=westTurn(seg,i),s=Math.abs(turn);
  const inset=(half,d)=>Math.min((half-d*s)/c,(half-d*c)/s);
  const first=wingPier.upper*(c+s),stop=length-wingPier.upper;
  const rolls=Math.ceil((stop-first)/.225);
  // 从瓦口逆推到最先碰到的柱帽侧面。低处接下层，高处收进上层挑檐。
  const pitch=(stop-first)/rolls,ends=[];
  for(const face of [-1,1]){
    const across=face*turn>0,k=across?c:s,r=across?s:c;
    for(let j=0;j<rolls;j++){
      const x=first-(j+.5)*pitch;
      const low=(wingPier.lower-r*x)/k,high=(wingPier.upper-r*x)/k;
      if(x<.06||low>linkRun-.08)break;
      const from=Math.max(0,Math.max(low,Math.min((2.878-2.75)/.434,high))-.012);
      ends.push({face,x,from});
    }
  }
  return {post:inset(wingPier.lower,.51)-.015,edge:length-wingPier.lower,
    timberStart:inset(.412,.338)-.015,timberEnd:length-.412,
    frame:inset(wingPier.upper,.095)-.01,first,stop,rolls,pitch,ends};
});
// 西折墙的各段在西横门台上。起柱归前段，末柱和瓦坡沿本段轴线取投影。
function underWestReturns(x,y,z){
  const h=y-templeWings[0].base;
  for(let i=0;i<westSegments.length;i++){
    const seg=westSegments[i],t=westRoofs[i],a=x-seg.x,b=z-seg.z;
    const u=a*seg.dx+b*seg.dz,v=b*seg.dx-a*seg.dz,d=Math.abs(v);
    if(d>wingPier.upper)continue;
    if(underWingPier(u-seg.length,d,h))return true;
    if(u>=t.post&&underLinkTiles(t,u,d,h,Math.sign(v)))return true;
  }
  return false;
}
function nearTempleWall(x,z,a,b,u,v){
  const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-t*dx,z-b-t*dz)<.39;
}
// 寺外两横门及东跨院横门。门枕夹在横石与柱座之间，背口沿敞扇轴套退让。
function fittedGateJamb(p,s){
  const edge=courtSill.half,seat=1.29-.46/2;
  const post=1.294-.441/2,shoulder=foldLeaf.axis+.052+.01;
  const split=-foldLeaf.hinge+.062;
  function block(tone,a,b,y,h,from,to){
    p.box(tone,s*(a+b)/2,y,(from+to)/2,b-a,h,to-from);
  }
  block(0x928a7b,edge,seat,.039,.142,-.489,.489);
  block(0xb6ad9d,edge,seat,.12,.02,-.48,.48);
  // 柱座比上部木柱宽。分段贴住石、木内皮，抱框上端抵门楣下皮。
  for(const [lo,hi,end] of [[.13,.4865,seat],[.4865,2.579,post]]){
    const y=(lo+hi)/2;
    block(0x672c21,1.026,end,y,hi-lo,split,.275);
    block(0x672c21,shoulder,end,y,hi-lo,-.275,split);
  }
}
// 两段岸墙坡脚。原垫块在低处露出一道通长台阶，改按柱座侧面和压石外缘分层收头。
function bankWallFoot(p,a,b,raised){
  const start=a+bankHalf,end=b-bankHalf,bed=wingPier.stone-.104;
  const split=(a+b)/2;
  function piece(color,l,r,lo,hi,depth){
    p.box(color,(l+r)/2,(lo+hi)/2,0,r-l,hi-lo,depth);
  }
  // 墙心连到坡下，接缝内退；下层两块与上层三块错缝。
  const l=start-.02,r=end+.02;
  piece(0x716a62,l,r,-.38,bed,.642);
  piece(0x877f73,l,split-.004,-.38,bed,.666);
  piece(0x8e8378,split+.004,r,-.38,bed,.666);
  const third=(end-start)/3;
  piece(0x898176,start,end,bed,wingPier.stone-.006,.68);
  for(let i=0;i<3;i++){
    const top=wingPier.stone+(raised&&i===0?templeWings[1].base:0);
    piece(i===1?0xb7ad9b:0xb5ab99,start+i*third+(i?.004:0),
      start+(i+1)*third-(i<2?.004:0),bed,top,.708);
  }
}
// 西折墙下碱与压石分层贴柱。按来向方石的两个侧面切首块，末块正接本段柱座。
function westWallFoot(T,root,p,i){
  const seg=westSegments[i],{c,turn}=westTurn(seg,i),s=Math.abs(turn);
  const pos=[],colors=[],v=new T.BoxGeometry().toNonIndexed().attributes.position;
  function course(half,post,lo,hi,shift,dark,light){
    const stop=seg.length-post;
    p.box(0x776f65,(stop+.1)/2,(lo+hi-.006)/2,0,stop-.1,hi-lo-.006,half*2-.026);
    gateStoneRow(post,stop,shift,(x,w,alt)=>{
      const tone=alt?light:dark;
      if(x-w/2>post+.01){
        p.box(tone,x,(lo+hi)/2,0,w,hi-lo,2*half);
        return;
      }
      const color=new T.Color(tone),corner=Math.sign(turn)*post*(c-s);
      const cuts=Math.abs(corner)<half?[-half,corner,half]:[-half,half];
      for(let j=1;j<cuts.length;j++)for(let k=0;k<v.count;k++){
        const z=v.getZ(k)>0?cuts[j]:cuts[j-1];
        const edge=Math.min((post+turn*z)/c,(post-Math.sign(turn)*c*z)/s);
        pos.push(v.getX(k)>0?x+w/2:edge,v.getY(k)>0?hi:lo,z);
        colors.push(color.r,color.g,color.b);
      }
    });
  }
  const bed=wingPier.stone-.104;
  course(.325,wingPier.half-.02,-.21,bed,0,0x8e8378,0x887f73);
  course(.3485,wingPier.half,bed,wingPier.stone,.5,0xb7ad9b,0xb3aa99);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.applyMatrix4(p.group.matrix);geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
}
function buildTempleOuterGates(T,scene,trees,land){
  // 留出门扇、墙帽和石路；沿用原树的种类、大小和朝向。
  for(const [group,x,z,toX,toZ] of [
    [trees.pine,413.6,699.36,407.4,698.5],[trees.pine,419.24,703.12,426.8,704.2],
    [trees.elm,421.12,702.18,432.1,699.7],
    [trees.elm,406.08,707.82,402,701],[trees.pine,411.72,707.82,395,703],
    // 石路西弯原会把此榆移到墙前狭带，改植在路南干地。
    [trees.elm,402.32,716.28,398,723.8],
    [trees.pine,528.28,694.66,535.7,689.3],[trees.pine,532.98,698.42,531.3,705.3],
    [trees.elm,528.28,704.06,519.1,704.5]
  ]){
    const tree=group.find(t=>Math.abs(t[0]-x)<.1&&Math.abs(-t[1]-z)<.1);
    if(tree){tree[0]=toX;tree[1]=-toZ;tree[2]=land(toX,toZ)-.16}
  }
  const root=new T.Group(),p=courtBuilder(T,root);
  root.name='正觉寺 · 门外斜墙';scene.add(root);
  for(const [i,g] of templeWings.entries()){
    const {x,z,base,side,endX,endZ}=g;
    p.pivot(x,base,z);
    for(const s of [-1,1]){
      const edge=wingPier.axis-.31;
      templeScreenWall(p,s<0?-edge:1.5,s<0?-1.5:edge,{bodyOnly:true});
      outerGateLink(T,root,p,s);
      wingCorner(p,s*wingPier.axis,side<0&&s>0?bankHalf:wingPier.half);
    }
    templeWallDoor(p,{T,root,fitted:true});
    const diagonal=diagonalRoofs[i],{dx,dz,length:len}=diagonal;
    p.pivot(diagonal.x,0,z,Math.atan2(-dz,dx));
    const step=outerCornerStones(T,root,g,Math.abs(dx),Math.abs(dz),len);
    templeScreenWall(p,diagonal.post,diagonal.edge,
      {footStart:wingPier.joint,footEnd:len-outerStepEnd,valley:side<0,tiles:diagonal});
    if(side<0)outerValley(T,root,p,len,diagonal.post);
    outerStepStone(p,len-outerStepEnd,len-step);
    p.pivot(endX,0,endZ);
    outerJointPost(p);
    p.pivot(zhengTemple.x-side*outerJoint.offset,0,zhengTemple.north);
    outerJointPost(p,true);
  }
  for(const [i,{x,z,length,dx,dz}] of westSegments.entries()){
    p.pivot(x,templeWings[0].base,z,Math.atan2(-dz,dx));
    westWallFoot(T,root,p,i);
    p.box(0x9e3a2c,(length-.17)/2,1.53,0,length-.45,2.13,.49);
    outerGateLink(T,root,p,1,westRoofs[i]);
    for(const {face,x:u,from} of westRoofs[i].ends){
      p.bar(0x596066,.046,[u,2.878-.434*from,face*from],[u,2.661,face*linkRun]);
      p.bar(0x404849,.056,[u,2.667,face*.484],[u,2.65,face*.525]);
      p.box(0x555d60,u+westRoofs[i].pitch/2,2.588,face*.498,.115,.048,.055,face*linkAngle);
    }
    wingCorner(p,length);
  }
  p.pivot(0,0,eastLine);
  for(const [i,[a,b,startPier]] of eastReturns.entries()){
    // 门旁第一柱已在横门处画出。两段石脚下接坡地，路口仍以原压石外缘为界。
    bankWallFoot(p,a,b,!startPier);
    p.box(0x9e3a2c,(a+b)/2,1.53,0,b-a-.742,2.13,.49);
    outerGateLink(T,root,p,1,bankRoofs[i]);
    if(startPier)wingCorner(p,a,bankHalf);
    wingCorner(p,b,bankHalf);
  }
  p.finish();
}
function templeWingHeight(x,z){
  if(z<688||z>711.2)return null;
  if(x<414&&z>699){
    const [start,line]=westReturns[0],half=wingPier.half;
    if(Math.abs(x-start)<=half&&Math.abs(z-line)<=half)return 3.124;
    for(const {u,v,length,dx,dz} of westSegments){
      const along=(x-u)*dx+(z-v)*dz,across=Math.abs((x-u)*dz-(z-v)*dx);
      if(Math.abs(along)<=half&&across<=half)return 3.124;
      if(along>=-length&&along<=0&&across<.35)return 2.975;
    }
  }
  if(z>701)return null;
  if(x>531&&Math.abs(z-eastLine)<=bankHalf){
    for(const [a,b] of eastReturns)if(x>=a-bankHalf&&x<=b+bankHalf)return 3.019;
  }
  for(const g of templeWings){
    if(Math.max(Math.abs(x-g.endX),Math.abs(z-g.endZ))<=outerJoint.lip)return 2.94;
    const u=x-g.x,v=z-g.z;
    if(Math.abs(u)<=4&&Math.abs(v)<=courtSill.outer){
      const door=courtDoorHeight(Math.abs(u),-v);
      if(door!==null)return g.base+door;
      if(Math.abs(u)>=1.5&&Math.abs(v)<.41)return g.base+2.87;
    }
    const corner=g.x+g.side*wingPier.axis;
    if(Math.abs(x-corner)<=wingPier.half&&Math.abs(v)<=wingPier.half)return g.base+3.019;
    if(nearTempleWall(x,z,corner,g.z,g.endX,g.endZ))return 2.87;
  }
  return null;
}
// 三间居中设门的房屋，按距明间轴线和台明前沿的距离取脚高。
function threeBayHeight(u,dist,bay){
  const post=Math.min(Math.abs(u-bay/2),Math.abs(u-1.5*bay));
  if(dist<=-.42)return 3.32;
  if(post<=.065&&dist<=roomFrame.post-.42)return 3.31;
  if(post<=.085&&dist<=roomFrame.base-.42)return .825;
  const inWindow=Math.abs(u-bay)<=bay/2-roomSill.margin;
  const projection=u<=roomStep.half ? .16 : inWindow ? roomSill.depth : 0;
  if(dist<=projection-.42)return 3.32;
  if(dist<=0)return .6;
  const t=roomStep;
  if(dist<t.count*t.tread&&u<=t.half)
    return (t.count-Math.floor(dist/t.tread))*t.rise;
  return null;
}
function westHutHeight(x,z){
  const h=westHut,dx=Math.abs(x-h.x),front=z-h.z-h.d/2;
  const rear=front+h.d;
  if(dx>h.w/2+hutLip.side||rear< -hutLip.back)return null;
  // 背墙内退 .42，下碱出墙 .184。外沿可落脚，不延伸进墙身。
  if(rear<.42-.184)return h.base+.6;
  const post=Math.min(Math.abs(dx-h.w/6),Math.abs(dx-h.w/2));
  if(front>-.42&&post<=.112){
    if(front<=roomFrame.post-.42&&post<=.065)return h.base+3.31;
    for(const [,top,,width,depth] of hutFoot)
      if(post<=width/2&&front<=-.36+depth/2)return h.base+top;
  }
  if(dx>h.w/2+.021&&front<=0)return h.base+.6;
  const y=threeBayHeight(dx,front,h.w/3);
  return y===null?null:h.base+y;
}
function monkFloor(x,z){
  for(const [a,b,front,count,door] of monkRows){
    if(z<a-.043||z>b+.043||x>yardSpine)continue;
    const dist=front-x;
    const bay=(b-a)/count,center=a+(door+.5)*bay,u=Math.abs(z-center);
    const i=Math.round((z-a)/bay),grid=Math.abs(z-a-bay*i);
    const post=Math.abs(z-a-bay*i-monkPostShift(i,count));
    if((z<a||z>b)&&dist<=-.42)return .60;
    if(dist<=-.42)return 3.32;
    if(post<=.065&&dist<=roomFrame.post-.42)return 3.31;
    if(post<=.083&&dist<=.1525-.42)return .825;
    if(post<=.085&&dist<=roomFrame.base-.42)return .662;
    if(u<=monkEntry.half+monkEntry.lip){
      const lip=u>=monkEntry.half-roomFrame.jamb-monkEntry.lip?monkEntry.foot:monkEntry.sill;
      if(dist<=lip-.42)return 3.32;
    }else if(u>bay/2&&grid>=roomSill.margin&&dist<=roomSill.depth-.42)return 3.32;
    if(dist<=0)return .6;
    const t=roomStep;
    if(dist<t.count*t.tread&&u<=t.half)
      return (t.count-Math.floor(dist/t.tread))*t.rise;
  }
  return null;
}
// 97/0 东墙石脚比墙面东出 .08，压石顶高 .70。横墙按层靠接，
// 两块错台石将压石降至 .48，不沿主墙增设一排等距壁柱。
function eastYardReturn(p,tiles){
  const x=eastYard.west;
  let start=x+.46;
  for(const [width,depth,top] of [[.31,.734,.70],[.288,.71,.593]]){
    const mid=start+width/2;
    p.box(0x736f67,mid,(top-.09)/2,0,width,top-.09,depth-.016);
    p.box(0xb1aa9b,mid,top-.047,0,width,.094,depth);
    start+=width;
  }
  const meetEast=tiles===yardNorthRoof;
  templeScreenWall(p,tiles.frame,meetEast?eastYard.east:tiles.edge,{meetEast,abutWest:true,tiles,footStart:start});
}
// 错台石止处起排。压石、下碱分层抵东墙，缝内留衬底，避免上下两层通缝。
function yardStoneCourse(p,a,b,count,depth,lo,top,tones){
  const step=(b-a)/count,side=Math.sign(step),low=top(count-1)-.006;
  p.box(0x756e66,(a+b)/2,(lo+low)/2,0,Math.abs(b-a),low-lo,depth-.025);
  for(let i=0;i<count;i++){
    const l=a+i*step+(i?side*.004:0),r=a+(i+1)*step-(i<count-1?side*.004:0);
    const y=top(i);
    p.box(tones[i%2],(l+r)/2,(lo+y)/2,0,Math.abs(r-l),y-lo,depth);
  }
}
// 东墙下碱以两端整角石跨过横墙。压石的首末缝各内退半块，长段保持同一缝距。
function yardEastFoot(p,north,south){
  const count=Math.ceil((south-north)/1.18),step=(south-north)/count;
  const bed=.3935,base=.325,cap=.3485;
  function layer(half,lo,hi,offset,tones){
    const a=north-half,b=south+half;
    p.box(0x756e66,(a+b)/2,(lo+hi)/2,0,b-a-.024,hi-lo-.012,2*half-.025);
    let left=a;
    for(let i=1;i<=count-offset*2;i++){
      const last=i===count-offset*2;
      const right=last?b:north+(i+offset)*step-.004;
      p.box(tones[i%2],(left+right)/2,(lo+hi)/2,0,right-left,hi-lo,2*half);
      left=right+.008;
    }
  }
  layer(base,-.025,bed,0,[0x8e8378,0x887e73]);
  layer(cap,bed,.4805,.5,[0xb7ad9b,0xb5ab99]);
}
function yardReturnFoot(p,start,end,north){
  // 通口短墙在两级错台与方柱之间仅余约 .8，整块下碱托两块压石。
  // 横门西口的门柱座比墙端多出 .02，分层都抵柱座，保留原门宽。
  const opening=!north&&end===monkCourt.walk-monkCourt.half;
  const foot=north?.325:opening?monkEnd.inset+monkEnd.baseWidth/2:.02;
  const cap=north?.3485:opening?monkEnd.inset+monkEnd.width/2:.02;
  const bed=opening?.451:.3935;
  yardStoneCourse(p,start,end-foot,north?12:opening?1:2,.65,-.025,()=>bed,[0x8e8378,0x887e73]);
  yardStoneCourse(p,start,end-cap,north?11:opening?2:3,.697,bed,
    i=>opening?.546:!north&&i===0?.534:.4805,[0xb7ad9b,0xb5ab99]);
}
// 南口柱脚与压石各有出头。西短段对接角柱第二级，东长段分级落至东墙下碱。
function yardSouthFoot(p,side){
  const edge=eastYard.entry+side*yardOpening;
  const west=side<0,turn=eastYard.west+outerStepEnd;
  function course(depth,half,count,lo,top,tones){
    const a=edge+side*(monkEnd.inset+half),b=west?turn:eastYard.east-depth/2;
    yardStoneCourse(p,a,b,count,depth,lo,top,tones);
  }
  const bed=west?.494:.3935;
  course(.65,monkEnd.baseWidth/2,west?2:9,-.025,()=>bed,[0x8e8378,0x887e73]);
  course(.697,monkEnd.width/2,west?3:10,bed,
    i=>i===0?monkEnd.top:west?.592:i===1?.546:.4805,[0xb7ad9b,0xb5ab99]);
}
// 东夹道内墙。沟口两侧从同一交点起排短垄，瓦当、滴水按各自挑出量让沟。
function yardJoint(start,end,join,j,bend,trimLeft=0,trimRight=0){
  const side=join?0:1,tiles={1:[],[-1]:[]};
  for(const s of [-1,1]){
    const rows=tiles[s],cut=(join||s===side)&&!(bend&&s<0);
    function span(a,b){
      const n=Math.ceil(Math.abs(b-a)/.225),step=(b-a)/n;
      for(let i=0;i<n;i++){
        const u=a+(i+.5)*step,r=Math.abs(u-j),seam=u-step/2;
        const run=cut?Math.min(.5,r-.089):.5;
        if(run<=.095)continue;
        rows.push({u,from:0,run,lip:!cut||r>.60,
          drip:(cut?Math.abs(seam-j)>.61:i>0)?seam:null});
      }
    }
    const a=start+trimLeft,b=end-trimRight;
    if(cut){
      for(const edge of [a,b])if(Math.abs(edge-j)>.84){
        const f=Math.sign(edge-j);
        span(j+f*.106,j+f*.766);
        span(j+f*.766,edge);
      }
    }else span(a,b);
    // 外角两条短垄由斜棱起，不能从正脊穿过邻坡。
    if(bend&&s<0)for(const d of [.114,.339]){
      rows.push({u:j+join*d,from:d+.089,run:.5,lip:true,drip:d>.2?j+join*.2265:null});
    }
    rows.sort((a,b)=>a.u-b.u);
  }
  return {start,end,join,side,j,bend,tiles};
}
const yardJoints=(()=>{
  const [a,b]=monkCourt.walls,mid=(b+annexDoor.z)/2;
  return [
    yardJoint(a,a+1.56,-1,a,true),
    yardJoint(a+1.56,mid,0,b,false),
    yardJoint(mid,spineEnd,0,annexDoor.z,false,0,yardEndSpace),
    ...[a,b,annexDoor.z].map(z=>{
      const gate=z===annexDoor.z;
      const left=gate?annexDoor.x+1.5:monkCourt.walk+monkCourt.half;
      return {...yardJoint(left,yardSpine,1,yardSpine,z===a,gate?.255:yardEndSpace),z};
    })
  ];
})();
function underYardJoint(t,u,y,v){
  const d=Math.abs(v);
  if(d>.55||u<t.start-.55||u>t.end+.55)return false;
  if(t.z!=null&&t.z!==annexDoor.z&&underYardEnd(u-t.start+.022,d,y))return true;
  if(t.end===spineEnd&&underYardEnd(t.end-u+.022,d,y))return true;
  if(y>2.939)return false;
  const s=v<0?-1:1,r=Math.abs(u-t.j);
  const a=t.start+(t.join<0?.095:0),b=t.end-(t.join>0?(t.bend?-.095:.095):0);
  if(d<=.095&&u>=a&&u<=b)return true;
  // 交线两侧各取本坡的平面投影，外角延到对角线，内角反向裁去。
  const cut=t.bend?v:d;
  if(d<=.5&&y<=2.872-.434*d&&u>=t.start+(t.join<0?cut:0)&&
     u<=t.end-(t.join>0?cut:0)&&(s!==t.side||r>=d))return true;
  if((s===t.side||(t.bend&&t.join>0&&s*(t.j-u)>=0))&&
     underOuterRoll((r-d)/Math.SQRT2,(r+d)/Math.SQRT2,y,t.bend?.04:.036,
       0,2.872,Math.SQRT1_2,2.655))return true;
  // 长墙按垄心有序，滴水可偏半个垄距，只查投影附近的几垄。
  const rows=t.tiles[s];
  let lo=0,hi=rows.length;
  while(lo<hi){
    const m=(lo+hi)>>1;
    if(rows[m].u<u-.18)lo=m+1;else hi=m;
  }
  for(let i=lo;i<rows.length&&rows[i].u<=u+.18;i++){
    const {u:x,from,run,lip,drip}=rows[i];
    if(underOuterRoll(u-x,d,y,.046,from,2.878-.434*from,run,2.878-.434*run)||
       (lip&&underOuterRoll(u-x,d,y,.056,.484,2.667,.525,2.65))||
       (drip!=null&&Math.abs(u-drip)<=.0575&&underLinkBoard(d,y,.498,2.588,.0275,.024)))return true;
  }
  return false;
}
function buildEastYard(T,scene,trees,land){
  const root=new T.Group(),p=courtBuilder(T,root);
  root.name='正觉寺 · 东跨院';scene.add(root);
  const {west,east,north,south,entry}=eastYard;
  p.pivot(0,0,north);
  eastYardReturn(p,yardNorthRoof);
  p.pivot(0,0,south);
  // 南口只为游园通行，两侧墙身各退至压石边，保留原有净宽和斜墙外通路。
  const opening=yardOpening;
  templeScreenWall(p,west,entry-opening,{yardSide:-1,valley:true,tiles:yardSouthRoofs[0]});
  outerValley(T,root,p,west,entry-opening);
  outerStepStone(p,west+eastStepJoint,west+outerStepEnd);
  templeScreenWall(p,entry+opening,east,{yardSide:1,meetEast:true,tiles:yardSouthRoofs[1]});
  for(const s of [-1,1])monkWallEnd(p,entry+s*opening,s);
  p.pivot(east,0,0,-Math.PI/2);
  templeScreenWall(p,north,south,{greyCap:{T,root}});
  p.pivot(yardSpine,0,0,-Math.PI/2);
  // 夹道内墙沿南北通长。局部正面向西，北院南界与横门墙从西侧接入。
  for(const {start,end,join,side,j,bend,tiles,z} of yardJoints){
    if(z!=null)p.pivot(0,0,z);
    // 横门东侧以石座外皮为起点，端石与西短墙同高。东头仍逐层抵夹道内墙。
    let endPost=null;
    if(z===annexDoor.z){
      const inset=annexDoor.x+1.29+.46/2-start;
      endPost={left:true,base:inset,cap:inset,top:.534};
    }else if(z!=null||end===spineEnd){
      endPost={left:z!=null,base:monkEnd.inset+monkEnd.baseWidth/2,
        cap:monkEnd.inset+monkEnd.width/2,top:.546};
    }
    sanWallJoint(T,root,p,start,end,join,side,j,bend,tiles,endPost);
  }
  p.pivot(yardSpine,0,0,-Math.PI/2);
  monkWallEnd(p,spineEnd,-1);
  for(const z of monkCourt.walls){
    const h=monkCourt.half;
    p.pivot(0,0,z);
    eastYardReturn(p,yardOpeningRoof);
    p.pivot(monkCourt.walk,0,z);
    for(const s of [-1,1])monkWallEnd(p,s*h,s);
  }
  p.pivot(0,0,annexDoor.z);
  eastYardReturn(p,yardDoorRoof);
  p.pivot(annexDoor.x,0,annexDoor.z);
  templeWallDoor(p,{T,root,fitted:true,annex:true});
  for(const row of monkRows)buildMonkRoom(T,root,p,row);
  p.finish();
  // 移开压墙与第二组房基的树，保持北侧水口和门道通畅。
  for(const group of [trees.elm,trees.pine])for(const tree of group){
    const x=tree[0],z=-tree[1];
    if(x>519&&x<525.3&&z>627&&z<642){
      tree[0]=522.45;tree[1]=-(z<634?624.28:645.02);
      tree[2]=land(tree[0],-tree[1])-.13;
      continue;
    }
    if(x<west||x>east+1.6||z<north-1.6||z>south)continue;
    if(Math.abs(z-north)<1.6)tree[1]=-(north-4.5);
    else if(Math.abs(x-east)<1.6)tree[0]=east-4.1;
    else continue;
    tree[2]=land(tree[0],-tree[1])-.13;
  }
}
function eastYardHeight(x,z){
  const {west,east,north,south,entry}=eastYard;
  if(x<west||x>east+.36||z<north-.36||z>south+monkEnd.depth/2)return null;
  const room=monkFloor(x,z);if(room!==null)return room;
  const jamb=Math.abs(x-entry)-eastYard.clear;
  if(jamb>=0&&jamb<=monkEnd.width&&Math.abs(z-south)<=monkEnd.depth/2)return 2.87;
  if(z>south+.36)return null;
  if(x>=east-.36||z<north+.36||z>south-.36&&jamb>=0)return 2.87;
  if(hitsMonkEnd(spineEnd-z,x-yardSpine))return 2.87;
  if(Math.abs(x-yardSpine)<.36&&z>=monkCourt.walls[0]-.36&&z<=spineEnd)return 2.87;
  if(x<=yardSpine){
    const u=Math.abs(x-monkCourt.walk);
    for(const at of monkCourt.walls){
      const d=Math.abs(z-at);
      if(hitsMonkEnd(u-monkCourt.half,d))return 2.87;
      if(u>=monkCourt.half&&d<.37)return 2.87;
    }
    const dx=x-annexDoor.x,dz=z-annexDoor.z;
    if(Math.abs(dz)<.36&&Math.abs(dx)>=1.5)return 2.87;
    const door=courtDoorHeight(Math.abs(dx),-dz);if(door!==null)return door;
  }
  return null;
}
function qichunEntryHeight(x,z,ground,walker){
  const outer=templeWingHeight(x,z);if(outer!==null)return outer;
  const hut=westHutHeight(x,z);if(hut!==null)return hut;
  const yard=eastYardHeight(x,z);if(yard!==null)return yard;
  if(x<templeStreet.west&&x>=templeStreet.west-westRun&&Math.abs(z-templeStreet.z-westBend(x))<=templeStreet.half)
    return ground(x,z)+.103;
  const bend=crossingHeight(bendBridge,z-bendBridge.z,x-bendBridge.x);
  if(bend!==null)return bend;
  const crossing=crossingHeight(streetBridge,x-streetBridge.x,z-streetBridge.z);
  if(crossing!==null)return crossing;
  const landing=streetBridge.x+streetBridge.run;
  if(x>=landing&&x<=landing+11.2&&Math.abs(z-templeStreet.z-eastBend(x))<=templeStreet.half)
    return streetLevel(x,z,ground);
  const rear=Math.abs(z-zhengTemple.north),offset=Math.abs(x-zhengTemple.x);
  if(rear<=outerJoint.lip&&Math.abs(offset-outerJoint.offset)<=outerJoint.lip)return 3.47;
  if(x>=templeStreet.west&&x<=templeStreet.east&&Math.abs(z-templeStreet.z)<=templeStreet.half)
    return streetLevel(x,z,ground);
  if(offset<=templeStreet.stem&&z>=templeStreet.start&&z<=templeStreet.z-templeStreet.half)
    return ground(x,z)+.103;
  const lane=templeLaneHeight(x-zhengTemple.x,z);if(lane!==null)return lane;
  const returns=sanReturnHeight(x-zhengTemple.x,z);if(returns!==null)return returns;
  if(offset>=sanCourt.start&&offset<=sanCourt.end&&Math.abs(z-sanCourt.z)<1.14){
    const door=courtDoorHeight(Math.abs(offset-sanCourt.door),sanCourt.z-z);
    if(door!==null)return door;
  }
  const corner=templeCornerHeight(offset,z);if(corner!==null)return corner;
  const rearWalk=rearPathHeight(offset,z);if(rearWalk!==null)return rearWalk;
  const wing=wingHeight(offset,z);if(wing!==null)return wing;
  const summit=summitHeight(x-zhengTemple.x,z,walker);if(summit!==null)return summit;
  const pavilion=wenshuHeight(offset,z);if(pavilion!==null)return pavilion;
  if(atSanRail(x-zhengTemple.x,z))return sanHall.top+1;
  if(atSanFoot(offset,z))return 6.5;
  const annex=annexHeight(offset,z);if(annex!==null)return annex;
  const san=sanHeight(offset,z);if(san!==null)return san;
  const ky=Math.abs(z-kingHall.z)/kingHall.plan,kx=offset/kingHall.plan;
  const divider=kingCourtHeight(offset,z-kingHall.z);if(divider!==null)return divider;
  if(kx<10.19&&ky<kingStair.head){
    if(Math.abs(kx-kingHall.columns[2])<=kingSide.cap&&ky<kingHall.front)return 5.19;
    if(atKingFront(kx,ky))return 5.19;
    if(atKingDoor(kx,ky))return 4.32;
    return .80;
  }
  const step=kingStairHeight(kx,ky);if(step!==null)return step;
  const fromGate=z-zhengTemple.south;
  const northStep=kingStairHeight(offset,-fromGate);if(northStep!==null)return northStep;
  const bx=templeTower.offset-offset,bz=Math.abs(z-templeTower.z);
  const foot=mastFoot(Math.abs(offset-templeMast.offset),Math.abs(z-templeMast.z));
  if(foot!==null)return foot;
  if(bz<=towerPath.half&&offset>sanWalk.half&&offset<towerPath.end&&
     (offset>kingStair.outer||z<=kingWalk.end))return .072;
  if(bz<towerSkirt&&Math.abs(bx)<towerSkirt)return 4.16;
  if(bx>=templeTower.wall&&bz<towerDoor.outer+.022){
    const stop=bz<.31?towerDoor.ring:bz>.95?towerDoor.foot:towerDoor.sill;
    if(bx<=stop)return 3.46;
  }
  if(bz<templeTower.base&&Math.abs(bx)<templeTower.base)return .48;
  if(bz<=towerSteps.outer&&bx>=templeTower.base&&bx<templeTower.base+towerSteps.run){
    const d=bx-templeTower.base,levels=towerSteps.levels;
    return bz>=towerSteps.half?towerCheek(d):levels[Math.min(levels.length-1,Math.floor(d/towerSteps.run*levels.length))];
  }
  if(offset>=templeWing.inner&&offset<wingSeatEnd&&Math.abs(fromGate-templeWing.wall)<cornerPath.end){
    const w=templeWing,dist=Math.abs(offset-w.door),d=fromGate-w.wall;
    if(offset<=w.door-wingPost.x+wingPost.width/2){
      if(offset>=w.door-wingPost.x-wingPost.width/2&&Math.abs(d)<wingPost.depth/2)return 3.14;
      const gap=offset<w.outer-d*wingTurn?(fromGate-w.z-(offset-w.inner)*wingSlope)/wingSpan:d;
      if(Math.abs(gap)<wingCap)return 3.14;
    }
    if(dist<wingPost.x+wingPost.width/2&&Math.abs(d)<=wingSill.half+2*wingSill.tread){
      if(dist>wingDoorClear(d))return 3.04;
      if(Math.abs(d)>wingSill.half){
        if(dist>wingSill.outer)return ground(x,z);
        if(dist>=wingSill.clear)return wingSillHeight(d)+wingSill.curb;
      }
      return wingSillHeight(d);
    }
    if(dist<=wingSill.clear&&d< -cornerPath.start){
      const row=Math.floor((-d-cornerPath.start)/cornerRow);
      return cornerPath.levels[Math.min(row,cornerPath.levels.length-1)];
    }
    if(Math.abs(d)<.61&&offset>w.outer)return 0;
  }
  if(fromGate>=gateStair.head&&fromGate<=7.12&&offset<6.2){
    return kingStairHeight(offset,fromGate,gateStair)??ground(x,z);
  }
  if(offset<10.47&&Math.abs(fromGate)<kingStair.head){
    if(offset>gateGable.inner&&offset<gateGable.outer&&Math.abs(fromGate)<4.448)return 5.16;
    const p=gatePier,byPost=Math.abs(offset-p.inner)<p.half||Math.abs(offset-p.corner)<p.half;
    const depth=offset<gateSeat.outer?gateSeat.depth:byPost?p.depth:.34;
    if(offset>gateSeat.clear&&offset<7.32&&Math.abs(Math.abs(fromGate)-4.12)<depth)return 5.16;
    if(offset<gateBase.edge)return .80;
  }
  if(rear<rearSill.depth&&offset<rearSill.half){
    if(offset<rearLeaf.clear)return rearSillHeight(z-zhengTemple.north);
    if(rear<.62||z>zhengTemple.north&&rear<=rearLeaf.end&&offset<1.34)return 2.85;
    return rearSill.top;
  }
  const b=qichunMoon;
  const hallStep=yingStairHeight(Math.abs(x-b.x),z);
  if(hallStep!==null)return hallStep;
  const gateStep=yingGateStepHeight(Math.abs(x-b.x),z);
  if(gateStep!==null)return gateStep;
  if(z>=yingWalk.start&&z<yingWalk.end){
    const d=Math.abs(x-b.x),step=(yingWalk.end-yingWalk.start)/yingWalk.rows;
    const n=yingWalk.start+Math.floor((z-yingWalk.start)/step)*step;
    const at=f=>f(n)+(f(n+step)-f(n))*(z-n)/step;
    if(d<=at(yingWalkHalf))return d<=at(yingWalkPaving) ? .068 : .08;
  }
  if(z>moonSouth.start&&z<=moonSouth.end){
    const offset=Math.abs(x-moonRoadX(z)),half=moonSouthHalf(z);
    if(offset<half){
      const t=(z-moonSouth.start)/southStep;
      if(offset<=half-.21-.037*Math.max(0,1-t))return .065;
      return t<1 ? .159 : .073;
    }
  }
  const gap=Math.abs(Math.abs(x-b.x)-yingCorner.offset),dzGate=z-yingCorner.z;
  if(gap<1.531&&dzGate> -1.277&&dzGate<1.185){
    if(dzGate<-.24&&gap>=1.01&&gap<1.17)return 2.565;
    if(gap>=yingCorner.clear&&dzGate<.59&&dzGate> -.59)return 2.65;
    if(dzGate< -1.185)return gap<yingLaneHalf(z) ? .066 : null;
    if(gap<yingCorner.clear||Math.abs(dzGate)<=.635||gap<1.38)return .134;
  }
  if(z>=yingLaneStart&&dzGate<=-1.185&&gap<yingLaneHalf(z))return yingLaneHeight(z);
  if(gap<1.45&&dzGate>=1.185&&dzGate<1.51)return .146;
  if(dzGate>=1.51&&dzGate<3.97&&Math.abs(x-b.x)>=apronHalf(z)&&Math.abs(x-b.x)<=yingCorner.offset+1.52)return .08;
  if(z>=moonApron.start&&z<moonApron.end&&Math.abs(x-b.x)<=apronHalf(z))return .065;
  if(Math.abs(z-b.z)<=b.span&&Math.abs(x-b.x)<b.width+.12){
    return moonBridgeLevel(z-b.z)+(Math.abs(x-b.x)>b.width-.13 ? .21 : 0);
  }
  const gate=qichunEntry;
  if(Math.abs(z-gate.z-gate.screen)<=screenDepth/2&&Math.abs(x-gate.x)<=screenLength/2)return screenHeight;
  const dx=Math.abs(x-gate.x),dz=z-gate.z;
  if(dx>17&&dx<25&&dz>2&&dz<18){
    const height=waitingHallHeight(dx,z);
    if(height!==null)return height;
  }
  if(dx>8.3&&dx<24.5&&Math.abs(dz)<.47&&Math.abs(dx-gate.side)>=gate.clear)return 3.42;
  if(dz>-.74&&dz<.34&&Math.abs(Math.abs(dx-gate.side)-1.53)<.21)return 3.86;
  if(Math.abs(dz)<=1.255&&Math.abs(dx-gate.side)<=entryStoneHalf(dz))return .082;
  if(z>=moonSouth.end&&dz< -1.255){
    if(z<entryWalk.turn&&dx<=gate.side+entryWalk.half)return .061;
    if(Math.abs(dx-gate.side)<=entryWalk.half)return .061;
    if(dx<gate.side&&Math.abs(z-entryWalk.cross)<=entryWalk.depth)return .061;
    if(dx<=moonSouth.half&&z>=entryWalk.hall&&z<entryWalk.steps)return .061;
  }
  if(dz>=6.92&&dz<=12.08&&dx<=16.2)return .061;
  if(dx>=gate.side+1.8&&dx<=officePorch&&Math.abs(z-waitingHalls.z)<=officeHalf)return .061;
  if(dz>12.08&&dz<=17.32&&Math.abs(dx-gate.side)<=1.8)return .061;
  if(dz>1.255&&dz<6.92&&Math.abs(dx-gate.side)<=1.8)return .061;
  return null;
}
function entryStoneHalf(dz){
  return dz<-.72 ? entryWalk.half : dz>.72 ? 1.8 : qichunEntry.clear;
}
// 门座进深 1.44。内外肩石分别与夹道、影壁来路同宽。
function entryDoorStones(p){
  const cuts=[-1.255,-.72,-.24,.24,.72,1.255];
  for(let j=0;j<5;j++){
    const n=cuts[j],s=cuts[j+1],z=(n+s)/2,w=entryStoneHalf(z);
    const edges=j%2 ? [-w,-1.1,-.55,0,.55,1.1,w] : [-w,-1.1,-.825,-.275,.275,.825,1.1,w];
    p.box(0x817b74,0,.044,z,2*w,.044,s-n);
    for(let k=1;k<edges.length;k++){
      const a=edges[k-1],b=edges[k];
      const color=k===1||k===edges.length-1 ? 0xaaa191 : (j+k)%2 ? 0xbfb5a3 : 0xc9c0b0;
      p.box(color,(a+b)/2,.074,z,b-a-.012,.016,s-n-.011);
    }
  }
}
// 左右门共四座壁柱。门板贴北，南面抱框向洞口回折，门脚石承轴。
function entryJamb(p,f,clear){
  function layer(color,a,b,low,high,n,s){
    p.box(color,f*(a+b)/2,(low+high)/2,(n+s)/2,b-a,high-low,s-n);
  }
  layer(0x827e77,1.48,1.84,.023,.18,-.72,.72);
  layer(0xaaa196,1.51,1.84,.18,.527,-.64,.64);
  layer(0xc2b7a5,1.48,1.84,.527,.615,-.68,.68);
  layer(0xb36146,1.49,1.84,.615,3.248,-.445,.445);
  layer(0x998e80,clear,1.48,.026,.18,-.44,.72);
  layer(0xb6aca0,clear,1.51,.18,.527,.34,.64);
  layer(0xc2b7a5,clear,1.48,.527,.615,.34,.68);
  layer(0x8d3a28,clear,1.49,.615,3.248,.34,.48);
  // 柱头分两层承枋，北侧留出门板到 .307，轴头单独入枋。
  layer(0x803723,1.484,1.84,3.248,3.321,-.472,.496);
  layer(0x8d3a28,clear,1.484,3.248,3.321,.34,.496);
  layer(0x713123,1.484,1.84,3.321,3.397,-.49,.512);
  layer(0x713123,clear,1.484,3.321,3.397,.324,.512);
  p.box(0x822e22,f*1.408,1.766,-.339,.116,3.14,1.291);
  p.box(0x68291d,f*1.406,3.373,.24,.156,.048,.157);
  for(let j=0;j<4;j++)p.box(0xb36146,f*1.34,.52+j*.859,-.34,.028,.096,1.244);
  p.bar(0x693426,.049,[f*1.409,.18,.244],[f*1.409,3.40,.244]);
}
// 0/27 两山的下枋、台身、上枋和台面各有出入，短墙脚从侧门柱边分层收至台身。
function entryInnerWall(p,f){
  function course(c,lo,hi,depth,edge,blocks=1){
    const start=1.84,span=qichunEntry.side-edge-start;
    const w=span/blocks;
    for(let i=0;i<blocks;i++){
      const center=start+(i+.5)*w;
      p.box(c,f*center,(lo+hi)/2,0,w-(blocks>1 ? .009 : 0),hi-lo,depth);
    }
  }
  course(0x827e77,.023,.13886,.93,9.4907);
  course(0xaaa196,.13886,.527,.83,9.4027,4);
  course(0xc2b7a5,.527,.615,.93,9.4556,3);
  p.box(0xc2b7a5,f*(qichunEntry.side-9.42915),.53622,0,.0529,.01844,.93);
  course(0x923e31,.615,.62682,.64,9.4556);
  course(0x923e31,.62682,.72168,.64,9.4907);
  course(0x923e31,.72168,.73573,.64,9.2797);
  course(0x923e31,.73573,3.085,.64,8.3);
}
// 94/0 两端留原空地。柱座外按九块排下碱，压石错半块，两层各自包住墙端。
function entryOuterFoot(p,f,width){
  function stone(c,a,b,y,h,d){
    p.box(c,f*(1.84+(a+b)/2),y,0,b-a,h,d);
  }
  stone(0x827e77,0,width,.1015,.157,.93);
  const step=width/9;
  for(const cap of [false,true]){
    const y=cap ? .571 : .3535,h=cap ? .088 : .347,d=cap ? .93 : .83;
    stone(0x81796e,.01,width-.01,y, h-.012,d-.018);
    for(let i=0;i<(cap ? 10 : 9);i++){
      const a=(cap ? i-.5 : i)*step,b=a+step;
      const c=cap ? 0xc2b7a5 : i%2 ? 0xaaa196 : 0xa79d91;
      stone(c,Math.max(0,a+.005),Math.min(width,b-.005),y,h,d);
    }
  }
}
// 同治门墙记载只作晚期参照。墙线保留，壁柱至枋端的短段用平帽承枋。
const entryCoping={
  start:2.21,angle:.48,
  get lip(){return .24+.295*Math.cos(this.angle)+.0625*Math.sin(this.angle)},
  top(d){return 3.28+(.24-d)*Math.tan(this.angle)+.0625/Math.cos(this.angle)}
};
function entryWallRows(length){
  const r=entryCoping,span=length-r.start;
  const count=Math.round((span-.235)/.169);
  return {start:r.start+.104,pitch:(span-.235)/count,count};
}
function underEntryWall(offset,d,y){
  const r=entryCoping,u=Math.abs(offset);
  if(y>3.522||u<r.start||d>.61)return false;
  const length=offset>0 ? 24.5-qichunEntry.side : qichunEntry.side-8.3;
  if(u>length)return false;
  if(d<=.0725)return true;
  const lip=r.lip,h=r.top(d);
  if(u>=length-.094&&d<=.24+.2965*Math.cos(r.angle)+.0945*Math.sin(r.angle)&&
     y<=h+.032/Math.cos(r.angle))return true;
  if(d<=lip&&y<=h)return true;
  if(d>lip+.051)return false;
  const {start,pitch,count}=entryWallRows(length);
  const dx=u-start-pitch*Math.max(0,Math.min(count,Math.round((u-start)/pitch)));
  const end=r.top(lip)+.007;
  if(underOuterRoll(dx,d,y,.039,.059,r.top(.059)+.007,lip,end))return true;
  if(d<lip-.062)return false;
  if(underOuterRoll(dx,d,y,.053,lip-.032,end+.009,lip+.029,end-.018))return true;
  if(d>=lip+.027&&d<=lip+.038&&dx*dx+Math.max(0,y-end+.018)**2<=.034**2)return true;
  return u>start&&u<start+count*pitch&&Math.abs(dx)>=.0225&&d>=lip-.0295&&d<=lip+.0235&&y<=end-.04;
}
function entryWallTiles(p,f,length){
  const r=entryCoping,{start,pitch,count}=entryWallRows(length);
  const lip=r.lip,y=r.top(lip)+.007;
  for(const t of [-1,1]){
    for(let j=0;j<=count;j++){
      const x=f*(start+j*pitch);
      p.bar(0x626868,.039,[x,r.top(.059)+.007,t*.059],[x,y,t*lip]);
      p.bar(0x4c5659,.053,[x,y+.009,t*(lip-.032)],[x,y-.018,t*(lip+.029)]);
      p.bar(0x343b41,.034,[x,y-.018,t*(lip+.027)],[x,y-.018,t*(lip+.038)]);
      if(j<count)p.box(0x535c60,x+f*pitch/2,y-.072,t*(lip-.003),pitch-.045,.064,.053);
    }
    const a=.049;
    p.box(0x575e61,f*(length-.047),3.28+a*Math.cos(r.angle),
      t*(.24+a*Math.sin(r.angle)),.094,.091,.593,t*r.angle);
  }
}
function entryWallCap(p,gables,axis,f,length){
  const r=entryCoping,span=length-r.start,center=f*(length+r.start)/2;
  const a=axis+center-span/2,b=a+span;
  p.box(0x7e7770,f*(length+1.84)/2,3.088,0,length-1.84,.052,.698);
  p.box(0xaca294,f*(length+1.84)/2,3.118,0,length-1.84,.023,.778);
  p.box(0x696766,f*(length+1.84)/2,3.132,0,length-1.84,.024,.807);
  p.box(0x86503c,f*(1.84+r.start)/2,3.2705,0,r.start-1.84,.253,.864);
  const peak=r.top(0)-.125/Math.cos(r.angle),base=3.144;
  const depth=(peak-base)/Math.tan(r.angle);
  gables.stone(0x827c73,base,base,-depth,0,a,b,a,b,peak);
  gables.stone(0x827c73,base,peak,0,depth,a,b,a,b,base);
  for(const t of [-1,1])p.box(0x444949,center,3.28,t*.24,span,.125,.59,t*r.angle);
  p.box(0x616461,center,3.46,0,span,.124,.145);
  entryWallTiles(p,f,length);
}
const entryRoof={
  angle:.54,mid:.544,c:Math.cos(.54),s:Math.sin(.54),pitch:.202,
  get eave(){return this.mid+.645*this.c+.0695*this.s},
  top(d){return 4.236+(this.mid-d)*Math.tan(this.angle)+.0695/this.c}
};
function underEntryTiles(u,d,y){
  if(u<=2.715&&d<=.135)return y<=4.7755;
  if(u>2.614)return false;
  const {eave,pitch,c,s}=entryRoof;
  // 封山条的顶面与瓦坡平行，东、西脊头各多出坡面 .105。
  if(u>=2.494&&d<=entryRoof.mid+.651*c+.122*s&&y<=entryRoof.top(d)+.0525/c)return true;
  if(u>2.61||d>eave+.073)return false;
  if(d<=eave&&y<=entryRoof.top(d))return true;
  const dx=u-Math.min(12,Math.round(u/pitch))*pitch,lip=entryRoof.top(eave)+.011;
  if(underOuterRoll(dx,d,y,.055,.098,entryRoof.top(.098)+.011,eave,lip))return true;
  if(d<eave-.085)return false;
  if(underOuterRoll(dx,d,y,.069,eave-.05,lip+.015,eave+.043,lip-.026))return true;
  if(d>=eave+.041&&d<=eave+.053&&dx*dx+Math.max(0,y-lip+.026)**2<=.048**2)return true;
  return u<=11.5*pitch+.075&&Math.abs(dx)>=pitch/2-.075&&d>=eave-.041&&d<=eave+.035&&y<=lip-.052;
}
function entryTiles(p,f){
  const {angle,mid,c,s,eave,pitch}=entryRoof;
  const lip=entryRoof.top(eave)+.011;
  p.box(0x444949,0,4.236,f*mid,5.22,.139,1.29,f*angle);
  for(const side of [-1,1]){
    p.box(0x555d60,side*2.554,4.236+.062*c,f*(mid+.062*s),.12,.12,1.302,f*angle);
  }
  // 每坡仍为二十五垄。脊下埋头，边垄退到封山以内，滴水居瓦沟中。
  for(let j=-12;j<=12;j++){
    const x=j*pitch;
    p.bar(0x616461,.055,[x,entryRoof.top(.098)+.011,f*.098],[x,lip,f*eave]);
    p.bar(0x525a5b,.069,[x,lip+.015,f*(eave-.05)],[x,lip-.026,f*(eave+.043)]);
    p.bar(0x333c40,.048,[x,lip-.026,f*(eave+.041)],[x,lip-.026,f*(eave+.053)]);
    if(j<12)p.box(0x555b5f,x+pitch/2,lip-.097,f*(eave-.003),.15,.09,.076);
  }
}
function entryGable(p,gables,x){
  const {angle,c,s}=entryRoof,base=4.044;
  const peak=entryRoof.top(0)-.139/c,depth=(peak-base)/Math.tan(angle);
  const l=x-2.175,r=x+2.175;
  gables.stone(0x8c3829,base,base,-depth,0,l,r,l,r,peak);
  gables.stone(0x8c3829,base,peak,0,depth,l,r,l,r,base);
  for(const f of [-1,1]){
    const h=d=>peak-d*Math.tan(angle);
    p.box(0x6c3023,0,h(.998)-.086,f*.998,5.145,.116,.093);
    for(let j=-10;j<=10;j++){
      const x=j*.238;
      p.box(0x8e4530,x,h(.847)-.039/c,f*.847,.093,.079,.368/c,f*angle);
    }
    for(const side of [-1,1]){
      p.box(0x753426,side*2.55,4.236-.105*c,f*(.544-.105*s),.103,.075,1.28,f*angle);
    }
  }
}
function buildQichunEntry(T,scene){
  const root=new T.Group(),gate=qichunEntry;
  root.name='绮春园 · 新宫门前影壁';
  root.position.set(gate.x,0,gate.z);scene.add(root);
  const {box,bar,pivot,finish}=courtBuilder(T,root);
  const w=gate.halfWidth*2,stone=0xb6aca0,grey=0x686463,red=0x923e31,
    ochre=0xb36146,tile=0x444949,ridge=0x616461;
  pivot(0,0,gate.screen);
  for(const [y,h,over,d,c] of [
    [.093,.23,.50,screenDepth,stone],[.232,.048,.44,screenDepth-.04,grey],
    [.29,.068,.36,screenDepth-.10,stone],[.412,.176,.12,screenDepth-.24,0xa39989],
    [.54,.08,.30,screenDepth-.13,stone],[.602,.044,.39,screenDepth-.06,grey],
    [.661,.074,.46,screenDepth-.02,stone],[1.61,1.824,0,.99,red],
    [2.558,.072,.09,1.06,ochre],[2.626,.064,.21,1.14,grey],
    [2.704,.092,.37,1.30,stone],[2.774,.048,.46,1.48,grey]]){
    box(c,0,y,0,w+over,h,d);
  }
  for(const s of [-1,1]){
    box(ochre,s*(w/2-.158),1.61,0,.316,1.824,1.06);
    for(const y of [.864,2.356])box(ochre,0,y,s*.506,w-.8,.052,.052);
    for(const f of [-1,1])box(ochre,f*(w/2-.43),1.61,s*.506,.052,1.49,.052);
  }
  // 样100-2-2图注为歇山。长坡在山花下折向两端，四角以戗脊相接。
  const peak=screenHeight-.072,knee=peak-.316,eave=peak-.559;
  const gable=w/2-.13,lip=gable+.57;
  const roof=new T.Group();roof.position.z=gate.screen;root.add(roof);
  const faces=[],ends=[];
  function panel(a,b,c,d){
    faces.push(...a,...b,...c,...a,...c,...d);
  }
  for(const s of [-1,1]){
    const z=.39*s,t=.96*s;
    panel([-gable,peak,0],[gable,peak,0],[gable,knee,z],[-gable,knee,z]);
    panel([-gable,knee,z],[gable,knee,z],[lip,eave,t],[-lip,eave,t]);
    panel([s*gable,knee,-.39],[s*gable,knee,.39],[s*lip,eave,.96],[s*lip,eave,-.96]);
    ends.push(s*gable,peak,0,s*gable,knee,-.39,s*gable,knee,.39);
    for(let i=-51;i<=51;i++){
      const x=i*gable/51;
      bar(ridge,.039,[x,peak,0],[x,knee,z]);
      bar(ridge,.039,[x,knee,z],[x,eave,t]);
    }
    for(let i=-4;i<=4;i++){
      const u=i*.206,v=Math.max(-.39,Math.min(.39,u));
      bar(ridge,.039,[s*(gable+Math.abs(u-v)),knee-Math.abs(u-v)*(knee-eave)/.57,u],[s*lip,eave,u]);
    }
    for(const f of [-1,1]){
      bar(grey,.06,[s*gable,peak,0],[s*gable,knee,.39*f]);
      bar(grey,.06,[s*gable,knee,.39*f],[s*lip,eave,.96*f]);
    }
    box(tile,0,eave-.037,t,2*lip,.084,.074);
    box(tile,s*lip,eave-.037,0,.074,.084,1.92);
    box(ochre,s*gable,knee-.036,0,.072,.08,.77);
  }
  for(const [points,color] of [[faces,tile],[ends,red]]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.84,side:T.DoubleSide}));
    mesh.castShadow=mesh.receiveShadow=true;roof.add(mesh);
  }
  bar(ridge,.072,[-gable-.074,peak,0],[gable+.074,peak,0]);
  finish();
  // 园方记大宫门东西各设一门。两门敞开，门扇内收，避开影壁两端的来路。
  const portals=new T.Group();
  portals.name='绮春园 · 左右门';root.add(portals);
  const p=courtBuilder(T,portals);
  const gables=moonStones(T,portals);
  for(const s of [-1,1]){
    p.pivot(gate.side*s,0,0);
    const a=gate.clear;
    for(const f of [-1,1]){
      const width=(s===f?24.5-gate.side:gate.side-8.3)-1.84;
      const mid=f*(1.84+width*.5);
      if(s===f){
        entryOuterFoot(p,f,width);
        p.box(red,mid,1.85,0,width,2.47,.64);
      }else entryInnerWall(p,f);
      entryWallCap(p,gables,gate.side*s,f,width+1.84);
      entryJamb(p,f,a);
      p.box(0x254f48,0,3.7665,f*.452,4.69,.135,.16);
      p.box(0x804032,0,3.435,f*.496,4.42,.076,.072);
      p.box(0x763326,f*1.668,3.7665,0,.41,.135,.744);
      entryTiles(p,f);
    }
    p.box(red,0,3.548,0,4.42,.302,.92);
    p.box(0x693125,0,3.7665,0,2.926,.135,.744);
    p.box(0x295750,0,3.939,0,4.56,.21,1.12);
    entryGable(p,gables,gate.side*s);
    p.box(ridge,0,4.678,0,5.43,.195,.27);
    entryDoorStones(p);
  }
  p.finish();
  gables.finish();
  // 94/0 的旧院坪止于门前 7.04。接至影壁两端，通往两侧门下的踏石。
  const paving=new T.Group();root.add(paving);
  paving.name='绮春园 · 门前横路';
  const path=courtBuilder(T,paving);
  function flagstones(x,z,w,d,cols,rows){
    const dx=w/cols,dz=d/rows;
    path.box(grey,x,.01,z,w,.078,d);
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const tint=[0xb8b1a2,0xbcb6a8,0xb0ac9f,0xb4afa4][(i*7+j*3+i*j)%4];
      path.box(tint,x-w/2+dx*(j+.5),.052,z-d/2+dz*(i+.5),dx-.016,.018,dz-.015);
    }
  }
  flagstones(0,8.92,32.4,4,36,6);
  // 影壁外侧散水接两端转道，南缘与整平后的坡脚交接。
  flagstones(0,11.50,32.4,1.16,36,2);
  for(const s of [-1,1]){
    // 从朝房台明向内铺到门道，踏跺处收窄。中间留整块上阶石。
    const start=waitingHalls.z-gate.z-officeHalf,end=start+2*officeHalf;
    const stair=2.28*waitingHalls.scale;
    const center=waitingHalls.z-gate.z;
    officeTreads(path,s,center);
    officeFront(path,s,center);
    officeEnds(path,s,center);
    officeRear(path,s,center);
    officePorchFloor(path,s,center);
    officeCheeks(T,paving,s,center);
    const lane=gate.side+1.8;
    officePaving(path,s,lane,[start,...Array.from({length:6},(_,i)=>6.92-(5-i)*5.665/9)]);
    officePaving(path,s,16.2,[6.92,6.92+4/6,center-stair]);
    officePaving(path,s,16.2,[center+stair,12.08]);
    officePaving(path,s,lane,[...Array.from({length:8},(_,i)=>12.08+i*5.24/8),end]);
    officeLanding(path,s,center,stair);
    flagstones(s*gate.side,14.70,3.6,5.24,4,8);
    for(const f of [-1,1])for(let j=0;j<4;j++){
      path.box(0x968f84,s*gate.side+f*1.72,.058,12.08+1.31*(j+.5),.16,.02,1.294);
    }
  }
  for(const s of [-1,1])flagstones(s*gate.side,4.0875,3.6,5.665,4,9);
  // 院内夹道在北墙外横向收合，中央留口接月河南路。
  const half=entryWalk.half,outer=gate.side+half;
  const top=moonSouth.end-gate.z,turn=entryWalk.turn-gate.z;
  const {cross,depth,hall,steps}=entryWalk;
  const north=cross-depth-gate.z,south=cross+depth-gate.z;
  const axis=moonSouth.half,inside=gate.side-half,edge=.156;
  // 以桥南口、两夹道和殿阶为分界，横缝穿过路口。边石只占路面外缘。
  function paveEntryPanel(l,r,a,b,cols,rows,left=false,right=false){
    const w=r-l,dx=(w-(Number(left)+Number(right))*edge)/cols,dz=(b-a)/rows;
    path.box(grey,(l+r)/2,.01,(a+b)/2,w,.078,b-a);
    for(let j=0;j<rows;j++){
      const z=a+(j+.5)*dz;
      for(let i=0;i<cols;i++){
        const x=l+(left?edge:0)+(i+.5)*dx;
        const tint=[0xb8b1a2,0xbcb6a8,0xb0ac9f,0xb4afa4][(j*3+i*5)%4];
        path.box(tint,x,.052,z,dx-.014,.018,dz-.014);
      }
      if(left)path.box(0x968f84,l+edge/2,.058,z,edge-.006,.02,dz-.011);
      if(right)path.box(0x968f84,r-edge/2,.058,z,edge-.006,.02,dz-.011);
    }
  }
  function border(l,r,z,n){
    const dx=(r-l)/n;
    path.box(grey,(l+r)/2,.01,z,r-l,.078,edge);
    for(let j=0;j<n;j++)path.box(0x968f84,l+(j+.5)*dx,.058,z,dx-.012,.02,edge-.006);
  }
  // 北横路中四列延续甬道，两端四列向南接夹道。
  paveEntryPanel(-axis,axis,top,turn-edge,4,6);
  border(-axis,axis,turn-edge/2,4);
  paveEntryPanel(-axis,axis,hall-gate.z,north+edge,6,3,true,true);
  paveEntryPanel(-axis,axis,north+edge,south-edge,6,5);
  paveEntryPanel(-axis,axis,south-edge,steps-gate.z,6,5,true,true);
  for(const side of [-1,1]){
    const [l,r]=side<0?[-outer,-inside]:[inside,outer];
    const [a,b]=side<0?[-inside,-axis]:[axis,inside];
    border(a,b,top+edge/2,10);
    border(a,b,turn-edge/2,10);
    border(l,r,top+edge/2,4);
    paveEntryPanel(a,b,top+edge,turn-edge,12,6);
    paveEntryPanel(l,r,top+edge,turn-edge,4,6,side<0,side>0);
    paveEntryPanel(l,r,turn-edge,north+edge,4,18,true,true);
    paveEntryPanel(l,r,north+edge,south-edge,4,5,side<0,side>0);
    paveEntryPanel(l,r,south-edge,-1.255,4,12,true,true);
    border(a,b,north+edge/2,10);
    border(a,b,south-edge/2,10);
    paveEntryPanel(a,b,north+edge,south-edge,14,5);
  }
  path.finish();
}

var D8={units:[[24986,[9780,14412,130992],31,[-11.655641555786133,-.022803418338298798,-7.455931663513184],[.0003557073650881648,.00015806620649527758,.00022754045494366437],18325780,18475696,18575640,18837624,"大宫门 · 五间 · 台基与踏跺"],[13704,[61668,61668,61668],1,[-1292.18505859375,-.004999999888241291,-962.406005859375],[.03956405073404312,5775539830210619e-20,.029282230883836746],18839608,18921832,18976648,19099984,"园垣 · 外垣与花墙"],[10920,[5400,18732,50772],23,[-12.182499885559082,-1.2619999647140503,-2.0859999656677246],[.0003717860672622919,8986037573777139e-20,636606418993324e-19],19100048,19165568,19209248,19310792,"石拱 · 券洞与桥台"],[8304,[4416,13128,39168],10,[-15.229999542236328,-1.5099999904632568,-4.253600597381592],[.0004647898022085428,4533455285127275e-20,.00012981156760361046],19312264,19362088,19395304,19473640,"曲桥 · 立墩与地栿"],[17312,[7218,13866,93732],51,[-4.456047534942627,-.020408637821674347,-4.757009983062744],[.00013598985970020294,.00016327777120750397,.00014517463569063693],19474280,19578152,19647400,19834864,"双檐八角水亭 · 八角石座"],[60272,[67356,118872,190212],1,[-139.47500610351562,-.03799999877810478,-38.900001525878906],[.004256504122167826,.00013919445336796343,.005650837440043688],19838128,20199760,20440848,20821272,"正大光明 · 前朝 · 前朝 · 院落与甬道"],[52632,[30276,45540,271092],7,[-20.31664276123047,-.023142702877521515,-10.360641479492188],[.0006200242205522954,.0002090111083816737,.0005505550652742386],20821336,21137128,21347656,21889840,"正大光明殿 · 台基与踏跺"],[25216,[13434,19722,132408],122,[-11.72064208984375,-.0213889479637146,-5.925642490386963],[.0003576910821720958,.0001384985080221668,.00018334141350351274],21890288,22041584,22142448,22407264,"五间配殿 · 台基与踏跺"],[18778,[9762,14676,98568],164,[-7.770642280578613,-.024970129132270813,-4.980642318725586],[.00023714480630587786,.00011775163147831336,.00015199945482891053],22415072,22527740,22602852,22799988,"江南小筑 · 台基与踏跺"],[2910,[9,4575,8604],215,[-1.991316318511963,-.3242095708847046,-1.0984078645706177],[7190617179730907e-20,5350660649128258e-20,37930662074359134e-21],22810484,22827944,22839584,22856792,"湖石 · 峰洞与配石"],[14564,[14580,16386,30696],75,[-5.026902198791504,-.29530900716781616,-5.35382080078125],[.0001651500933803618,.00015358102973550558,.0001444069348508492],22870552,22957936,23016192,23077584,"古松 · 主干与枝桠.001"],[19380,[19620,21414,40536],17,[-3.337531566619873,-.24871748685836792,-3.6837644577026367],[.00011703173368005082,.00018470104259904474,.00010682591528166085],23082384,23198664,23276184,23357256,"银杏 · 主干与枝桠.001"],[16196,[16380,18057,34008],21,[-4.508675575256348,-.24871748685836792,-4.235947608947754],[.0001451773860026151,.000184822449227795,.00013645339640788734],23358344,23455520,23520304,23588320,"榆树 · 主干与枝桠.001"],[7060,[1128,4176,36480],207,[-6.402599811553955,0,-2.2214999198913574],[.00018925152835436165,7064308738335967e-20,6779583054594696e-20],23589664,23632024,23660264,23733224,"游廊 · 四间十二米 · 游廊台明"],[1172,[2658,3552,3882],128,[-4.210622310638428,-.2482972890138626,-4.324943542480469],[.00013097681221552193,.00018607755191624165,.00012941614841111004],23746472,23753504,23758192,23765956,"榆树 · 主干与枝桠"],[1032,[2268,3225,3480],195,[-4.376521110534668,-.2884884476661682,-4.567972660064697],[.00014845115947537124,.00015389414329547435,.0001502416271250695],23774148,23780340,23784468,23791428,"古松 · 主干与枝桠"],[1388,[3150,4134,4578],86,[-3.207082986831665,-.2482972890138626,-3.394430637359619],[.00011147356417495757,.00018479517893865705,.00010324604954803362],23803908,23812236,23817788,23826944,"银杏 · 主干与枝桠"],[30052,[13143,14631,56280],20,[-3.6651647090911865,-.2536204755306244,-4.43475866317749],[.00013118016067892313,.0001387036609230563,.00012442030129022896],23832448,24012760,24132968,24245528,"垂柳 · 主干与枝桠.001"],[16,[72,72,72],1,[-18,-.1509999930858612,-16.5],[.0003051804378628731,3006027327501215e-21,.00047302967868745327],24246808,24246904,24246968,24247112,"杏花春馆 · 院墙与铺地"],[1724,[2169,3576,5106],38,[-4.196496963500977,-.2531285285949707,-3.629368543624878],[.0001373319246340543,.00013582667452283204,.00011904467828571796],24247176,24257520,24264416,24274628,"垂柳 · 主干与枝桠"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],24277060,24277108,24277140,24277212,"坦坦荡荡 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],24277276,24284332,24289036,24299620,"茹古涵今 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],24299684,24306740,24311444,24322028,"长春仙馆 · 院墙与铺地"],[1232,[5544,5544,5544],1,[-79.66000366210938,-.17000000178813934,-32.625],[.00243106740526855,5294880611472763e-20,.0009961853502318263],24322092,24329484,24334412,24345500,"九洲清晏 · 院墙与铺地"],[16,[72,72,72],1,[-18,-.1509999930858612,-16.5],[.0003051804378628731,3006027327501215e-21,.00047302967868745327],24345564,24345660,24345724,24345868,"镂月开云 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],24345932,24345980,24346012,24346084,"天然图画 · 院墙与铺地"],[8,[36,36,36],1,[-2,-.1340000033378601,-27],[6103608757257462e-20,27466239771456458e-22,.0008239871822297573],24346148,24346196,24346228,24346300,"碧桐书院 · 院墙与铺地"],[49712,[33690,69738,259644],6,[-8.017409324645996,-.016694851219654083,-9.46992015838623],[.00024467564071528614,.0003896649868693203,.0002890034520532936],24346364,24644636,24843484,25362772,"楼阁 · 三层八角 · 台基与平座"],[120,[708,708,708],1,[-18,-2,-18],[.0005493247881531715,3204394306521863e-20,.0005493247881531715],25363156,25363876,25364356,25365772,"慈云普护 · 院墙与铺地"],[120,[708,708,708],1,[-18,-2,-18],[.0005493247881531715,3204394306521863e-20,.0005493247881531715],25365836,25366556,25367036,25368452,"上下天光 · 院墙与铺地"],[1512,[6804,6804,6804],1,[-37.65999984741211,-.15800000727176666,-53.65999984741211],[.001149309566244483,52765695727430284e-21,.0016733043594285846],25368516,25377588,25383636,25397244,"勤政亲贤 · 院墙与铺地"],[107684,[78120,162828,537420],1,[-21.540000915527344,-1.7999999523162842,-21.540000915527344],[.0008191958768293262,.00013083903468213975,.0006573586724698544],25397308,26043412,26474148,28623828,"万方安和 · 驳岸 · 须弥石台"],[1448,[6516,6516,6516],1,[-37.65999984741211,-.15800000727176666,-50.15999984741211],[.001149309566244483,52765695727430284e-21,.001566491206176579],28623892,28632580,28638372,28651404,"安佑宫 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],28651468,28658524,28663228,28673812,"紫碧山房 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],28673876,28673924,28673956,28674028,"西北水村 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],28674092,28681148,28685852,28696436,"武陵春色 · 院墙与铺地"],[8,[36,36,36],1,[-2,-.1340000033378601,-27],[6103608757257462e-20,27466239771456458e-22,.0008239871822297573],28696500,28696548,28696580,28696652,"水木明瑟 · 院墙与铺地"],[16,[72,72,72],1,[-18,-.1509999930858612,-16.5],[.0003051804378628731,3006027327501215e-21,.00047302967868745327],28696716,28696812,28696876,28697020,"澹泊宁静 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],28697084,28697132,28697164,28697236,"映水兰香 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],28697300,28697348,28697380,28697452,"西峰秀色 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],28697516,28697564,28697596,28697668,"濂溪乐处 · 院墙与铺地"],[8,[36,36,36],1,[-2,-.1340000033378601,-27],[6103608757257462e-20,27466239771456458e-22,.0008239871822297573],28697732,28697780,28697812,28697884,"山高水长 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],28697948,28705004,28709708,28720292,"西南值房 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],28720356,28720404,28720436,28720508,"田字房 · 院墙与铺地"],[1512,[6804,6804,6804],1,[-37.65999984741211,-.15800000727176666,-53.65999984741211],[.001149309566244483,52765695727430284e-21,.0016733043594285846],28720572,28729644,28735692,28749300,"舍卫城 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],28749364,28756420,28761124,28771708,"梵香楼 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],28771772,28771820,28771852,28771924,"花港 · 院墙与铺地"],[1216,[5472,5472,5472],1,[-83.66000366210938,-.1340000033378601,-26.625],[.002553139580413699,52399482228793204e-21,.0008130769710987806],28771988,28779284,28784148,28795092,"同乐园 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],28795156,28795204,28795236,28795308,"买卖街 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],28795372,28795420,28795452,28795524,"园中小市 · 院墙与铺地"],[1512,[6804,6804,6804],1,[-37.65999984741211,-.15800000727176666,-53.65999984741211],[.001149309566244483,52765695727430284e-21,.0016733043594285846],28795588,28804660,28810708,28824316,"洞天深处 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],28824380,28824428,28824460,28824532,"多稼如云 · 院墙与铺地"],[21738,[11088,14466,113520],1,[-8.840641975402832,-.02155406028032303,-5.544223308563232],[.00026979908579960465,.00014470797032117844,.00016919884365051985],28824596,28955024,29041976,29269016,"镜中阁 · 三楹水门 · 台基与踏跺"],[34876,[23448,37728,176232],1,[-11.355642318725586,-.020527273416519165,-6.740642547607422],[.00034655199851840734,.00019388053624425083,.00020748261886183172],29269080,29478336,29617840,29970304,"畅襟楼 · 两层回廊 · 台基与踏跺"],[10122,[2439,9024,53910],3,[-8.649903297424316,-.6399999856948853,-3.06392765045166],[.00025268789613619447,62907362007536e-18,9350507752969861e-20],29970368,30031100,30071588,30179408,"福海 · 画舫 · 起翘船身和雁翅舷板"],[29539,[22680,30258,136008],1,[-85.42119598388672,-1.649999976158142,-93.41901397705078],[.002910231938585639,4547188655124046e-20,.002189137041568756],30179600,30356836,30474992,30747008,"蓬岛瑶台 · 主岛 · 岸体"],[194856,[15660,76224,668619],1,[-48.554141998291016,-1.4500000476837158,-23.257572174072266],[.0014817774062976241,.00015963987971190363,.0007044560043141246],30747072,31916208,32695632,35370108,"金鳌玉蝀桥｜九孔青石券体"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],35370172,35370220,35370252,35370324,"鱼跃鸢飞 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],35370388,35370436,35370468,35370540,"北岸村舍 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],35370604,35370652,35370684,35370756,"北山书屋 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],35370820,35370868,35370900,35370972,"北岸水榭 · 院墙与铺地"],[8,[36,36,36],1,[-50.5,-.1340000033378601,-25],[.001541161211207509,27466239771456458e-22,.0006713969632983208],35371036,35371084,35371116,35371188,"方壶胜境 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],35371252,35371300,35371332,35371404,"平湖秋月 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],35371468,35371516,35371548,35371620,"福海西岸 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],35371684,35371732,35371764,35371836,"夹镜鸣琴 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],35371900,35371948,35371980,35372052,"别有洞天 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],35372116,35372164,35372196,35372268,"涵虚朗鉴 · 院墙与铺地"],[120,[708,708,708],1,[-18,-2,-18],[.0005493247881531715,3204394306521863e-20,.0005493247881531715],35372332,35373052,35373532,35374948,"雷峰夕照 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],35375012,35375060,35375092,35375164,"曲岸文亭 · 院墙与铺地"],[8,[36,36,36],1,[-29,-.14499999582767487,-21],[.0008850232698023319,27466237497719703e-22,.0006408789195120335],35375228,35375276,35375308,35375380,"长春园宫门 · 院墙与铺地"],[1448,[6516,6516,6516],1,[-37.65999984741211,-.15800000727176666,-50.15999984741211],[.001149309566244483,52765695727430284e-21,.001566491206176579],35375444,35384132,35389924,35402956,"含经堂 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],35403020,35410076,35414780,35425364,"玉玲珑馆 · 院墙与铺地"],[79e3,[54876,92058,404280],1,[-10.514399528503418,0,-10.514399528503418],[.00032087889849208295,.0003773556090891361,.00032087889849208295],35425428,35899428,36215428,37832548,"海岳开襟 · 三覆檐四出轩 · 台基与踏跺"],[26398,[14184,20214,139800],4,[-7.540642261505127,-.022448107600212097,-5.100642204284668],[.00023012564633972943,.00016989900905173272,.0001556616189191118],37832612,37991e3,38096592,38376192,"青瑶屿 · 四面抱厦 · 台基与踏跺"],[12628,[792,2700,68784],4,[-6.717209339141846,-.004999999888241291,-1.1255428791046143],[.000204996089451015,.00012223239173181355,3434936661506072e-20],38376448,38452216,38502728,38640296,"海岳 · 三间七楼牌坊 · 额枋与夹杆石"],[26478,[14268,20526,140160],2,[-7.540642261505127,-.022448107600212097,-5.100642204284668],[.00023012564633972943,.00016989900905173272,.0001556616189191118],38640552,38799420,38905332,39185652,"青瑶屿 · 重檐穿堂 · 台基与踏跺"],[12416,[4386,15174,67428],4,[-3.7283999919891357,0,-3.7283999919891357],[.00011378347699064761,.00016174564370885491,.00011378347699064761],39185780,39260276,39309940,39444796,"海岳 · 重檐方亭 · 台基与踏跺"],[92408,[38808,99720,502944],1,[-44.6879997253418,-1.8600000143051147,-44.6879997253418],[.0013637903612107038,.0001353063271380961,.0013637903612107038],39445052,39999500,40369132,42380908,"长春园 · 海岳开襟 · 上下圆坛 · 石砌驳岸"],[16,[72,72,72],1,[-18,-.1509999930858612,-16.5],[.0003051804378628731,3006027327501215e-21,.00047302967868745327],42380972,42381068,42381132,42381276,"思永斋 · 院墙与铺地"],[16,[72,72,72],1,[-18,-.1509999930858612,-16.5],[.0003051804378628731,3006027327501215e-21,.00047302967868745327],42381340,42381436,42381500,42381644,"狮子林 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],42381708,42381756,42381788,42381860,"如园 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],42381924,42381972,42382004,42382076,"长春园西南院 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],42382140,42382188,42382220,42382292,"映清斋 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],42382356,42382404,42382436,42382508,"东岸观澜 · 院墙与铺地"],[86672,[155766,273933,456216],1,[-55,-.11406470835208893,-38],[.001678492408245802,.0002571613003965467,.0011596856638789177],42382572,42902604,43249292,45074156,"海晏堂 · 庭园与花坛"],[51196,[99606,161916,274164],1,[-36,-.07999999821186066,-45.5],[.001098649576306343,.0003268744912929833,.0013885709922760725],45074220,45381396,45586180,46134508,"远瀛观与大水法 · 御道与花坛"],[48769,[102318,160080,257790],1,[-42,-.07999999821186066,-33],[.001281757839024067,.0002739147166721523,.0010070954449474812],46134572,46427188,46622264,47137844,"谐奇趣 · 水法殿花园"],[7680,[14802,28170,39612],1,[-29.527559280395508,-.05999999865889549,-44.56755828857422],[.0009011233341880143,.0001582543773110956,.0013601146638393402],47137908,47183988,47214708,47293932,"黄花阵 · 青砖迷阵 · 路径推演"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],47293996,47294044,47294076,47294148,"西爽村 · 院墙与铺地"],[8,[36,36,36],1,[-2,-.1340000033378601,-27],[6103608757257462e-20,27466239771456458e-22,.0008239871822297573],47294212,47294260,47294292,47294364,"春泽斋 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],47294428,47301484,47306188,47316772,"庄严法界 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],47316836,47316884,47316916,47316988,"三园交界水院 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],47317052,47317100,47317132,47317204,"绮春水阁 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],47317268,47317316,47317348,47317420,"清夏斋 · 院墙与铺地"],[8,[36,36,36],1,[-29,-.14499999582767487,-21],[.0008850232698023319,27466237497719703e-22,.0006408789195120335],47317484,47317532,47317564,47317636,"绮春园宫门 · 院墙与铺地"],[1448,[6516,6516,6516],1,[-37.65999984741211,-.15800000727176666,-50.15999984741211],[.001149309566244483,52765695727430284e-21,.001566491206176579],47317700,47326388,47332180,47345212,"敷春堂 · 院墙与铺地"],[1176,[5292,5292,5292],1,[-35.65999984741211,-.16200000047683716,-28.65999984741211],[.0010882734786719084,5282673373585567e-20,.0008874647319316864],47345276,47352332,47357036,47367620,"迎晖殿 · 院墙与铺地"],[1448,[6516,6516,6516],1,[-37.65999984741211,-.15800000727176666,-50.15999984741211],[.001149309566244483,52765695727430284e-21,.001566491206176579],47367684,47376372,47382164,47395196,"正觉寺 · 院墙与铺地"],[120,[708,708,708],1,[-18,-2,-18],[.0005493247881531715,3204394306521863e-20,.0005493247881531715],47395260,47395980,47396460,47397876,"问月楼 · 院墙与铺地"],[16,[72,72,72],1,[-18,-.1509999930858612,-16.5],[.0003051804378628731,3006027327501215e-21,.00047302967868745327],47397940,47398036,47398100,47398244,"展诗应律 · 院墙与铺地"],[8,[36,36,36],1,[-20,-.16599999368190765,2],[.0006103608757257462,27466237497719703e-22,.00012207217514514923],47398308,47398356,47398388,47398460,"南湖别业 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],47398524,47398572,47398604,47398676,"清凉山馆 · 院墙与铺地"],[8,[36,36,36],1,[-6.5,-.14800000190734863,5],[.0001983672846108675,27466239771456458e-22,6103608757257462e-20],47398740,47398788,47398820,47398892,"凤麟洲 · 院墙与铺地"]],terrain:[[177,864,[-1291.56005859375,0,-920.4273071289062],[.001915413304232061,6747151201125234e-20,.0007276925607584417],1232e4,12321064,12321596],[2025,11673,[-1291.4588623046875,-1.850000023841858,-880.2037963867188],[.0019202637486159801,.00012192013673484325,.0023435032926499844],12323324,12335476,12341552],[1399,7950,[-1291.133056640625,-1.850000023841858,-732.1890869140625],[.0019160726806148887,.00017497764201834798,.002309038070961833],12364900,12373296,12377496],[1394,7941,[-1290.8072509765625,-1.850000023841858,-589.2774047851562],[.0019022795604541898,9339448297396302e-20,.002364887623116374],12393396,12401760,12405944],[1461,8316,[-1290.47021484375,-1.850000023841858,-441.1639709472656],[.0018989081727340817,.00014300961629487574,.0023217243142426014],12421828,12430596,12434980],[1406,8025,[-1290.1444091796875,-1.850000023841858,-294.79327392578125],[.001893780194222927,.0001291747612413019,.002330146497115493],12451612,12460048,12464268],[1349,7704,[-1289.818603515625,-1.850000023841858,-150.0927276611328],[.0018804825376719236,.00012479523138608783,.0023344478104263544],12480320,12488416,12492464],[1401,7968,[-1289.4927978515625,-1.850000023841858,-2.0253453254699707],[.0018848226172849536,.00013174120977055281,.0023077938240021467],12507872,12516280,12520484],[715,3834,[-1289.1669921875,-1.850000023841858,142.85569763183594],[.001889367587864399,.00015015115786809474,.0023165324237197638],12536420,12540712,12542860],[158,768,[-1288.829833984375,0,288.1753234863281],[.0018531366949900985,9884303290164098e-20,.0006803186843171716],12550528,12551476,12551952],[207,1017,[-1169.04345703125,0,-921.7118530273438],[.0023187119513750076,5947942554485053e-20,.0007476762402802706],12553488,12554732,12555356],[2129,12210,[-1169.73193359375,-1.850000023841858,-881.3699340820312],[.0023177070543169975,9562810009811074e-20,.0023714990820735693],12557392,12570168,12576556],[1929,10911,[-1170.68017578125,-1.850000023841858,-733.6648559570312],[.002330733695998788,9122561459662393e-20,.0023178094998002052],12600976,12612552,12618340],[1803,10188,[-1170.55224609375,-1.850000023841858,-585.97412109375],[.0023420893121510744,7841293700039387e-20,.0022925068624317646],12640164,12650984,12656396],[1957,10884,[-1170.2261962890625,-1.850000023841858,-440.8137512207031],[.002295910846441984,5838110882905312e-20,.0023135878145694733],12676772,12688516,12694388],[2351,13389,[-1170.3729248046875,-1.850000023841858,-294.2513732910156],[.0023102143313735723,.00018785220163408667,.0023404709063470364],12716156,12730264,12737320],[1268,6951,[-1170.443603515625,-1.850000023841858,-149.9547576904297],[.0022871685214340687,.0002183288015658036,.002321191132068634],12764100,12771708,12775512],[1612,8910,[-1169.8917236328125,-1.850000023841858,-1.0116612911224365],[.0022776240948587656,.00017636553093325347,.0023197808768600225],12789416,12799088,12803924],[2488,14328,[-1170.956298828125,-1.850000023841858,141.95855712890625],[.0023411542642861605,.00014086432929616421,.0023252880200743675],12821744,12836672,12844136],[259,1329,[-1169.5128173828125,-1.850000023841858,288.1679382324219],[.002306948183104396,.00010380652383901179,.0006804313743487],12872792,12874348,12875128],[219,1095,[-1025.785888671875,0,-923.0406494140625],[.0023220637813210487,6020214277668856e-20,.0007646144367754459],12877788,12879104,12879764],[2087,12015,[-1025.96630859375,-1.850000023841858,-879.5669555664062],[.002316191792488098,8614062244305387e-20,.002351937349885702],12881956,12894480,12900744],[2971,17079,[-1024.7791748046875,-1.850000023841858,-733.8617553710938],[.002306477865204215,695240159984678e-19,.002349257003515959],12924776,12942604,12951520],[2048,11583,[-1026.2174072265625,-1.850000023841858,-586.9423217773438],[.002336846897378564,.00014823858509771526,.002334774238988757],12985680,12997968,13004112],[2511,14265,[-1023.9359741210938,-1.850000023841858,-440.71624755859375],[.0022990142460912466,.00020633163512684405,.002313921693712473],13027280,13042348,13049884],[2322,13218,[-1024.356689453125,-1.850000023841858,-294.4746398925781],[.002298279432579875,6120075704529881e-20,.0024131210520863533],13078416,13092348,13099316],[2618,14958,[-1023.3392944335938,-1.850000023841858,-150.20654296875],[.002282025758177042,6159613985801116e-20,.0023360559716820717],13125752,13141460,13149316],[2050,11526,[-1023.3489990234375,-1.850000023841858,-1.4802101850509644],[.002276819432154298,.0001437299360986799,.002337848301976919],13179232,13191532,13197684],[625,3324,[-1027.230224609375,-1.3913437128067017,141.62716674804688],[.0023355225566774607,.0001531928137410432,.0023350289557129145],13220736,13224488,13226364],[187,918,[-1024.9923095703125,-.023944474756717682,290.9051513671875],[.0023032815661281347,759426984586753e-19,.0006386641762219369],13233012,13234136,13234700],[220,1086,[-877.9575805664062,0,-924.3251342773438],[.0023269664961844683,9854589006863534e-20,.0007850955007597804],13236536,13237856,13238516],[2202,12765,[-877.94287109375,-1.850000023841858,-880.64013671875],[.0023104248102754354,.00013036507880315185,.002417909447103739],13240688,13253900,13260508],[2003,11460,[-877.4348754882812,-1.850000023841858,-736.9700317382812],[.0023210272192955017,6003539601806551e-20,.00237857922911644],13286040,13298060,13304072],[2802,16122,[-877.81201171875,-1.850000023841858,-587.689208984375],[.002311113988980651,9582392522133887e-20,.0023400939535349607],13326992,13343804,13352212],[3357,19383,[-877.9215698242188,-1.850000023841858,-443.15374755859375],[.0022921464405953884,6166374078020453e-20,.0023549962788820267],13384456,13404600,13414672],[2716,15660,[-878.1796875,-1.850000023841858,-294.4761047363281],[.0023195603862404823,6506224599434063e-20,.0023366734385490417],13453440,13469736,13477884],[1362,7680,[-877.968017578125,-1.850000023841858,-149.57725524902344],[.002446400001645088,.00010032395948655903,.002403967548161745],13509204,13517376,13521464],[2606,15021,[-877.892578125,-1.850000023841858,-8.722566604614258],[.002323964610695839,.00011237904254812747,.0024412795901298523],13536824,13552460,13560280],[1676,9609,[-877.9996337890625,-1.850000023841858,141.87220764160156],[.0023193946108222008,.00012028606579406187,.002332889474928379],13590324,13600380,13605408],[450,2379,[-877.735595703125,0,291.15887451171875],[.002329212846234441,4690568312071264e-20,.0023111726623028517],13624628,13627328,13628680],[204,873,[-829.0800170898438,0,433.87872314453125],[.0015816091326996684,14160168575472198e-22,.002324739471077919],13633440,13634664,13635276],[173,849,[-783.9600219726562,0,582.17333984375],[.0008801197982393205,3033533903362695e-20,.0015730017330497503],13637024,13638064,13638584],[221,1101,[-735.3145141601562,0,-925.609619140625],[.002323371358215809,7590439781779423e-20,.0008034409838728607],13640284,13641612,13642276],[2991,17328,[-735.1331176757812,-1.850000023841858,-879.7670288085938],[.0023287825752049685,7190694304881617e-20,.0023364017251878977],13644480,13662428,13671404],[2254,12894,[-735.0830688476562,-1.850000023841858,-735.208984375],[.002332451054826379,.0001276444090763107,.002347684931010008],13706060,13719584,13726348],[2882,16677,[-735.8046264648438,-1.850000023841858,-585.9102783203125],[.0023421470541507006,6596784805878997e-20,.002343269530683756],13752136,13769428,13778076],[2976,17124,[-732.4952392578125,-1.850000023841858,-441.76251220703125],[.002342767547816038,493073312100023e-19,.0023279457818716764],13811432,13829288,13838216],[3048,17694,[-734.8978881835938,-1.850000023841858,-294.5121765136719],[.0023268116638064384,6219794158823788e-20,.0024259109050035477],13872464,13890752,13899896],[122,537,[-738.8201293945312,-1.850000023841858,-155.47219848632812],[.0025376654230058193,7662255484319758e-21,.0025870611425489187],13935284,13936016,13936384],[1629,9390,[-734.8734130859375,-1.850000023841858,-8.539670944213867],[.002372901886701584,.00010278569970978424,.002439869334921241],13937460,13947236,13952124],[1094,6183,[-734.8855590820312,-1.850000023841858,141.08848571777344],[.0023288095835596323,680539887980558e-19,.0023448483552783728],13970904,13977468,13980752],[556,3024,[-734.556396484375,0,288.1557922363281],[.0023236162960529327,840229131426895e-20,.002366728847846389],13993120,13996456,13998124],[562,3048,[-735.245849609375,0,433.7132263183594],[.0023548617027699947,67160635808249936e-22,.00233089248649776],14004172,14007544,14009232],[408,2175,[-733.8214111328125,0,583.3272705078125],[.0023133661597967148,411005130445119e-19,.0015553939156234264],14015328,14017776,14019e3],[228,1143,[-585.7503662109375,-.1137341633439064,-926.8941650390625],[.0023185554891824722,5652124309563078e-20,.000827562587801367],14023352,14024720,14025404],[2475,14253,[-586.7327270507812,-1.850000023841858,-881.4356689453125],[.002336889738216996,.00014684080088045448,.0023568891920149326],14027692,14042544,14049972],[2057,11814,[-586.089111328125,-1.850000023841858,-731.9031372070312],[.0023254514671862125,.0001280246942769736,.0023030766751617193],14078480,14090824,14096996],[1094,6105,[-585.8543701171875,-1.850000023841858,-587.6380615234375],[.00232768920250237,8783570228843018e-20,.002348343376070261],14120624,14127188,14130472],[2675,15357,[-587.0237426757812,-1.850000023841858,-441.1831359863281],[.002343660220503807,778520479798317e-19,.0023233345709741116],14142684,14158736,14166764],[2641,15051,[-587.3648681640625,-1.850000023841858,-297.2878112792969],[.002352973911911249,.00011503636051202193,.0023526172153651714],14197480,14213328,14221252],[2429,13797,[-598.17919921875,-1.850000023841858,-148.46282958984375],[.0024686423130333424,6114382267696783e-20,.0023020501248538494],14251356,14265932,14273220],[2362,13566,[-587.2333984375,-1.850000023841858,-2.464348077774048],[.0023561748676002026,.00012194858572911471,.002354879630729556],14300816,14314988,14322076],[840,4557,[-585.507080078125,-1.850000023841858,142.07127380371094],[.002325612585991621,9067330393008888e-20,.0023284833878278732],14349208,14354248,14356768],[443,2340,[-586.029541015625,0,290.8460998535156],[.0022931923158466816,.00013245207082945853,.0023251743987202644],14365884,14368544,14369876],[144,540,[-586.19287109375,0,433.7870178222656],[.0014197814743965864,38048249280109303e-22,.00233192159794271],14374556,14375420,14375852],[124,591,[-586.196044921875,0,582.17333984375],[.0005538417608477175,26368030376033857e-21,.0015730017330497503],14376932,14377676,14378048],[258,1293,[-443.11590576171875,-.032802190631628036,-961.6199951171875],[.002322395332157612,5004955528420396e-20,.0013627795269712806],14379232,14380780,14381556],[2929,16944,[-442.51025390625,-1.850000023841858,-880.1712036132812],[.0023218104615807533,.000145093203173019,.002314310520887375],14384144,14401720,14410508],[2210,12687,[-442.9624328613281,-1.850000023841858,-731.2449951171875],[.0023229774087667465,71810616645962e-18,.002292365301400423],14444396,14457656,14464288],[1328,7515,[-443.1418762207031,-1.850000023841858,-588.440673828125],[.002330562798306346,9394661174155772e-20,.0023792684078216553],14489664,14497632,14501616],[1900,10803,[-442.0669250488281,-1.850000023841858,-441.4541015625],[.002315548714250326,6102448969613761e-20,.0023275131825357676],14516648,14528048,14533748],[2432,13980,[-442.99456787109375,-1.850000023841858,-296.8186950683594],[.0023319704923778772,.00018392725905869156,.002464168705046177],14555356,14569948,14577244],[2111,11955,[-440.59527587890625,-1.850000023841858,-161.25314331054688],[.0022950908169150352,3260164157836698e-20,.0025572539307177067],14605204,14617872,14624208],[3085,17832,[-442.45208740234375,-1.850000023841858,-8.893004417419434],[.002320829313248396,46315930376295e-18,.0024061081930994987],14648120,14666632,14675888],[2221,12741,[-443.1025390625,-1.850000023841858,143.01788330078125],[.0023287951480597258,.0001076090702554211,.0023140828125178814],14711552,14724880,14731544],[233,1155,[-441.2063293457031,-1.1408451795578003,287.0089416503906],[.0022934740409255028,7297701813513413e-20,.0007411466212943196],14757028,14758428,14759128],[255,1269,[-294.16571044921875,0,-958.2360229492188],[.0023255229461938143,.00018008080951403826,.0013111433945596218],14761440,14762972,14763740],[2940,16986,[-294.0548095703125,-1.850000023841858,-880.7752685546875],[.0023324894718825817,.00016575318295508623,.0023225396871566772],14766280,14783920,14792740],[2838,16404,[-294.2120666503906,-1.850000023841858,-731.2486572265625],[.002386543434113264,.00010205190483247861,.002290437463670969],14826712,14843740,14852256],[3122,17925,[-295.1079406738281,-1.850000023841858,-588.919189453125],[.00230967509560287,.00010866625962080434,.0023374699521809816],14885064,14903796,14913164],[3201,18453,[-294.001953125,-1.850000023841858,-441.146240234375],[.0023242556490004063,8640270971227437e-20,.002372787334024906],14949016,14968224,14977828],[1821,10500,[-296.0962829589844,-1.850000023841858,-297.5733642578125],[.0023868337739259005,.00012320911628194153,.0024140123277902603],15014736,15025664,15031128],[2344,13485,[-295.9784240722656,-1.850000023841858,-150.132568359375],[.002382651437073946,.00011487161100376397,.002334543038159609],15052128,15066192,15073224],[1379,7704,[-294.4461975097656,-1.850000023841858,-1.5670406818389893],[.0023069086018949747,7693083171034232e-20,.002319804858416319],15100196,15108472,15112612],[342,1794,[-294.27020263671875,-.0006837387918494642,141.8199920654297],[.001306022866629064,3997411477030255e-20,.002334476448595524],15128020,15130072,15131100],[119,570,[-293.3642272949219,0,290.6449279785156],[.0012921985471621156,23790258637745865e-21,.0006856650579720736],15134688,15135404,15135764],[242,1218,[-150.03427124023438,0,-930.8350219726562],[.0023038091603666544,.00016530386346857995,.0008992587681859732],15136904,15138356,15139084],[2832,16443,[-150.68678283691406,-1.850000023841858,-880.1062622070312],[.002362796338275075,.0001768937218002975,.0023579818662256002],15141520,15158512,15167008],[2234,12732,[-155.60174560546875,-1.850000023841858,-733.07275390625],[.0024126977659761906,.00013588076399173588,.002321097068488598],15199896,15213300,15220004],[868,4689,[-148.0706787109375,-1.850000023841858,-586.7833862304688],[.0024625915102660656,5856231655343436e-20,.00250427657738328],15245468,15250676,15253280],[299,1506,[-147.45449829101562,-1.850000023841858,-447.4070739746094],[.0024558850564062595,2826752097462304e-20,.0024431836791336536],15262660,15264456,15265356],[97,453,[-147.94851684570312,-1.850000023841858,-297.187744140625],[.002468667458742857,999999993922529e-23,.0024321319069713354],15268368,15268952,15269244],[2424,13947,[-150.53558349609375,-1.850000023841858,-158.7593231201172],[.0023261269088834524,9450720244785771e-20,.002444473560899496],15270152,15284696,15291968],[389,1917,[-149.08590698242188,-.8144689202308655,-.9044649004936218],[.0022872821427881718,19638910089270212e-21,.0004871361015830189],15319864,15322200,15323368],[13,33,[-25.514286041259766,0,287.2689514160156],[.00041876494651660323,13241004808151047e-22,.00010258581460220739],15327204,15327284,15327324],[1245,7098,[-121.59571075439453,-1.850000023841858,288.3275146484375],[.00189200381282717,8252248517237604e-20,.002370667876675725],15327392,15334864,15338600],[2264,13158,[-123.61000061035156,-1.850000023841858,433.64532470703125],[.0019147770944982767,8579019049648196e-20,.0023261569440364838],15352796,15366380,15373172],[198,858,[-124.08000183105469,-.7020155191421509,580.9030151367188],[.0019578556530177593,16526088074897416e-21,.0013129827566444874],15399488,15400676,15401272],[249,1260,[-2.4690208435058594,0,-932.5387573242188],[.0023072934709489346,.00010633821511873975,.0009254777687601745],15402988,15404484,15405232],[2468,14277,[-5.512088775634766,-1.850000023841858,-882.1251220703125],[.0023664457257837057,.0002077317622024566,.0023810481652617455],15407752,15422560,15429964],[2172,12339,[-2.887544870376587,-1.850000023841858,-733.6517944335938],[.0023323921486735344,.00013651690096594393,.0024236689787358046],15458520,15471552,15478068],[188,879,[-11.52048110961914,-1.850000023841858,-591.0216674804688],[.0024297013878822327,2478410351614002e-20,.0024859823752194643],15502748,15503876,15504440],[91,435,[-11.47464370727539,-1.850000023841858,-447.3962707519531],[.002410459564998746,999999993922529e-23,.002432215726003051],15506200,15506748,15507024],[97,459,[-12.518636703491211,-1.850000023841858,-296.74932861328125],[.0024769240990281105,999999993922529e-23,.0024505227338522673],15507896,15508480,15508772],[2164,12417,[-2.4493143558502197,-1.850000023841858,-151.7989959716797],[.0023078424856066704,8151887595886365e-20,.0023389384150505066],15509692,15522676,15529168],[378,1860,[-2.413112163543701,-.8083111643791199,-.89264976978302],[.0023127803578972816,41475512261968106e-21,.0004869558324571699],15554004,15556272,15557408],[62,201,[-.13983264565467834,0,285.1168518066406],[.002282268600538373,13140614100848325e-21,.00014599495625589043],15561128,15561500,15561688],[1896,10923,[-2.8095502853393555,-1.850000023841858,287.939208984375],[.002334143267944455,.00010879537876462564,.00236753118224442],15562092,15573468,15579156],[2610,15165,[-2.3241682052612305,-1.850000023841858,434.45263671875],[.002324712462723255,8861702372087166e-20,.0023125214502215385],15601004,15616664,15624496],[2161,12423,[-2.5109589099884033,-1.850000023841858,581.7646484375],[.00232927524484694,50017439207294956e-21,.002351363655179739],15654828,15667796,15674280],[1983,11448,[1.3520548343658447,-1.850000023841858,725.4891967773438],[.002274095080792904,.000114326729089953,.0023320179898291826],15699128,15711028,15716980],[699,3906,[5.987671375274658,-1.850000023841858,873.5753784179688],[.002199439099058509,8070223702816293e-20,.0012574136490002275],15739876,15744072,15746172],[253,1284,[141.5316925048828,0,-934.30126953125],[.0023571273777633905,.0001230872148880735,.0009353480418212712],15753984,15755504,15756264],[2506,14616,[140.7157745361328,-1.850000023841858,-880.7198486328125],[.002339066006243229,8100944251054898e-20,.0023619949351996183],15758832,15773868,15781388],[2904,16905,[140.99339294433594,-1.850000023841858,-733.4315795898438],[.0024084525648504496,.0001228079927386716,.0024056066758930683],15810620,15828044,15836756],[204,972,[140.51478576660156,-1.850000023841858,-589.6268310546875],[.0024522803723812103,28239812309038825e-21,.0024767802096903324],15870568,15871792,15872404],[101,477,[141.47630310058594,-1.850000023841858,-444.50103759765625],[.0024015079252421856,999999993922529e-23,.0023852353915572166],15874348,15874956,15875260],[233,1182,[141.8675537109375,-1.850000023841858,-295.90435791015625],[.002428631065413356,33498279663035646e-21,.002433425048366189],15876216,15877616,15878316],[1780,10245,[143.3279266357422,-1.850000023841858,-158.66159057617188],[.0023306328803300858,.00011354224261594936,.002459137002006173],15880680,15891360,15896700],[1682,9492,[143.50396728515625,-1.850000023841858,-4.039028167724609],[.0023170597851276398,.0001114777842303738,.002329448703676462],15917192,15927284,15932332],[2748,15855,[142.82498168945312,-1.850000023841858,143.2261199951172],[.0023107246961444616,632282390142791e-19,.0023026522248983383],15951316,15967804,15976048],[2992,17337,[140.77163696289062,-1.850000023841858,288.6709899902344],[.0023774621076881886,8331663411809132e-20,.002328930189833045],16007760,16025712,16034688],[2713,15660,[140.2952117919922,-1.850000023841858,434.68939208984375],[.002404033439233899,.00014372555597219616,.002304191468283534],16069364,16085644,16093784],[2719,15630,[141.1911163330078,-1.850000023841858,580.5650634765625],[.0023415694013237953,8807567064650357e-20,.0023588554468005896],16125104,16141420,16149580],[1789,10287,[140.37940979003906,-1.850000023841858,725.7589111328125],[.0024288035929203033,.00015857574180699885,.0023285069037228823],16180840,16191576,16196944],[332,1746,[141.71417236328125,0,874.7050170898438],[.002308873226866126,.00013669922191184014,.0012401764979586005],16217520,16219512,16220508],[262,1341,[289.5319519042969,-.018616709858179092,-936.0050048828125],[.002308008959516883,5157353371032514e-20,.0009631633292883635],16224e3,16225572,16226360],[1983,11508,[289.95989990234375,-1.850000023841858,-880.1669311523438],[.0023254514671862125,7767327770125121e-20,.0023697165306657553],16229044,16240944,16246896],[1968,11253,[288.0240173339844,-1.850000023841858,-733.3889770507812],[.002355726435780525,8355668978765607e-20,.002349731046706438],16269912,16281720,16287624],[2411,13920,[277.53765869140625,-1.850000023841858,-587.5972290039062],[.0025026220828294754,.00014875300985295326,.002325742971152067],16310132,16324600,16331836],[2494,14514,[278.1338806152344,-1.850000023841858,-443.6219177246094],[.0025034332647919655,.00011150822683703154,.0023823296651244164],16359676,16374640,16382124],[1838,10602,[282.90087890625,-1.850000023841858,-297.262939453125],[.0024351757019758224,9274450712837279e-20,.0023760818876326084],16411152,16422180,16427696],[1532,8790,[287.9963684082031,-1.850000023841858,-155.1007843017578],[.0023588540498167276,7869772525737062e-20,.002411500783637166],16448900,16458092,16462688],[1797,10311,[289.9188232421875,-1.850000023841858,-3.717794895172119],[.0023606179747730494,.00010702537110773847,.002341651124879718],16480268,16491052,16496444],[2402,13788,[290.2005310058594,-1.850000023841858,141.66659545898438],[.002356319222599268,5776368925580755e-20,.0023134006187319756],16517068,16531480,16538688],[2182,12438,[289.63299560546875,-1.850000023841858,290.9775085449219],[.002307981951162219,.00010377547732787207,.002311331918463111],16566264,16579356,16585904],[2667,15408,[284.0506591796875,-1.850000023841858,434.60638427734375],[.0023564714938402176,.0001445164525648579,.002408237662166357],16610780,16626784,16634788],[1991,11484,[289.7644958496094,-1.850000023841858,572.1251831054688],[.0023308105301111937,.00010477183241164312,.0024906217586249113],16665604,16677552,16683528],[876,4938,[280.7891540527344,-1.850000023841858,725.6168212890625],[.002440274693071842,.0001673347142059356,.002320670522749424],16706496,16711752,16714380],[102,477,[289.533447265625,0,874.4819946289062],[.0007671709754504263,.00013910552661400288,.0012435795506462455],16724256,16724868,16725176],[209,1029,[433.5209655761719,-.06412967294454575,-936.239990234375],[.0023101067636162043,24600218239356764e-21,.0009669622522778809],16726132,16727388,16728016],[922,5145,[433.1034240722656,-1.850000023841858,-880.3005981445312],[.002339107682928443,8995901589514688e-20,.0023752423003315926],16730076,16735608,16738376],[869,4761,[432.3250427246094,-1.850000023841858,-733.6725463867188],[.0023297106381505728,.0001039847411448136,.002361823571845889],16748668,16753884,16756492],[1762,10137,[434.3948669433594,-1.850000023841858,-591.152099609375],[.0023639362771064043,.00014799897326156497,.002470471430569887],16766016,16776588,16781876],[1980,11511,[432.67926025390625,-1.850000023841858,-444.7037048339844],[.0023945944849401712,.00010901722271228209,.0023770276457071304],16802152,16814032,16819972],[2225,12882,[432.8692321777344,-1.850000023841858,-297.0826416015625],[.002383618149906397,9121640323428437e-20,.0023665567860007286],16842996,16856348,16863024],[1208,6798,[432.52471923828125,-1.850000023841858,-148.8208465576172],[.002374676987528801,.00011245796486036852,.0023081053514033556],16888788,16896036,16899660],[1569,9108,[432.55145263671875,-1.850000023841858,-.966887891292572],[.002404014114290476,.00011050820467062294,.0023334503639489412],16913256,16922672,16927380],[2345,13590,[431.2832336425781,-1.850000023841858,142.23146057128906],[.0024136723950505257,6248419231269509e-20,.0023457540664821863],16945596,16959668,16966704],[3276,18972,[435.62506103515625,-1.850000023841858,287.6806640625],[.0022875345312058926,54469433962367475e-21,.0023501962423324585],16993884,17013540,17023368],[2652,15303,[436.49810791015625,-1.850000023841858,435.818603515625],[.002321755513548851,793796862126328e-19,.002299848711118102],17061312,17077224,17085180],[1283,7281,[433.10595703125,-1.850000023841858,581.311279296875],[.002347970847040415,6310830940492451e-20,.0023327528033405542],17115788,17123488,17127340],[85,288,[434.3854064941406,0,725.4053344726562],[.0022903699427843094,27577043510973454e-21,.00020399907953105867],17141904,17142416,17142672],[24,84,[582.0144653320312,0,-916.5],[.00015542148321401328,3097708940913435e-21,.0006414693780243397],17143248,17143392,17143464],[450,2310,[581.2686157226562,-1.850000023841858,-880.3005981445312],[.0023358094040304422,898886937648058e-19,.0023643875028938055],17143632,17146332,17147684],[608,3276,[581.487060546875,-1.8499857187271118,-733.4033203125],[.0023264484480023384,.0001749470247887075,.0023240558803081512],17152304,17155952,17157776],[1854,10725,[580.25439453125,-1.850000023841858,-588.2462158203125],[.002399940276518464,.00012008729390799999,.002445594873279333],17164328,17175452,17181016],[680,3732,[580.9471435546875,-1.850000023841858,-448.1084289550781],[.002355703618377447,385017046937719e-19,.002450602827593684],17202468,17206548,17208588],[1329,7578,[581.0181274414062,-1.850000023841858,-297.5335693359375],[.0023614761885255575,8050613541854545e-20,.002400814788416028],17216052,17224028,17228016],[1513,8658,[580.0112915039062,-1.850000023841858,-149.8299560546875],[.002338113496080041,.000109418026113417,.0023275515995919704],17243172,17252252,17256792],[1297,7443,[580.2496948242188,-1.850000023841858,-.9916699528694153],[.002349813934415579,.00011659483425319195,.002339814091101289],17274108,17281892,17285784],[1897,11010,[581.0421752929688,-1.850000023841858,135.61505126953125],[.0023392264265567064,6957246660022065e-20,.002531752921640873],17300672,17312056,17317748],[1360,7761,[582.83251953125,-1.850000023841858,285.1302185058594],[.0023954894859343767,.0001042626317939721,.002416016533970833],17339768,17347928,17352008],[1840,10647,[580.8936767578125,-1.850000023841858,434.5168762207031],[.002335761906579137,7215027289930731e-20,.0023304668720811605],17367532,17378572,17384092],[1393,8046,[581.6115112304688,-1.850000023841858,580.24755859375],[.0023248139768838882,.00010127841960638762,.002358529483899474],17405388,17413748,17417928],[102,405,[583.1240844726562,0,725.4025268554688],[.0022866460494697094,52099177992204204e-21,.0004201949341222644],17434020,17434632,17434940],[437,2307,[724.246826171875,0,-857.280029296875],[.002378152683377266,5334744491847232e-20,.0020218624267727137],17435752,17438376,17439688],[641,3465,[724.1635131835938,-1.850000023841858,-733.95361328125],[.0023756492882966995,.00017018192738760263,.0023366615641862154],17444304,17448152,17450076],[1283,7119,[724.2047119140625,-1.850000023841858,-589.734130859375],[.0023853201419115067,.00010612075857352465,.0023702059406787157],17457008,17464708,17468560],[1935,11055,[726.1511840820312,-1.850000023841858,-440.80279541015625],[.0023578607942909002,5972293729428202e-20,.0023356813471764326],17482800,17494412,17500220],[1495,8529,[726.8819580078125,-1.850000023841858,-296.7222595214844],[.0022919955663383007,.00010020306217484176,.0023741761688143015],17522332,17531304,17535792],[1648,9468,[724.6294555664062,-1.850000023841858,-150.02015686035156],[.0023358615580946207,.00010576892964309081,.0023307264782488346],17552852,17562740,17567684],[676,3678,[719.25634765625,-1.850000023841858,-3.8424105644226074],[.0024245313834398985,.00012676208280026913,.002372019924223423],17586620,17590676,17592704],[1749,10137,[719.25634765625,-1.850000023841858,141.5061492919922],[.0020862456876784563,729330931790173e-19,.002366138156503439],17600060,17610556,17615804],[2061,11982,[718.4400634765625,-1.850000023841858,288.1337890625],[.0024170824326574802,7037832983769476e-20,.002376382239162922],17636080,17648448,17654632],[2488,14439,[724.825439453125,-1.850000023841858,434.2835998535156],[.0023379747290164232,813420774647966e-19,.0023234044201672077],17678596,17693524,17700988],[1921,11031,[725.768310546875,-1.850000023841858,581.1036987304688],[.002318776212632656,.0001418037136318162,.002347759436815977],17729868,17741396,17747160],[65,150,[728.5,0,725.3834838867188],[.0022490581031888723,8661888568894938e-20,.0004204855067655444],17769224,17769616,17769812],[375,1938,[873.4356689453125,-.004017028957605362,-857.280029296875],[.0023274647537618876,.00012685880938079208,.0020098360255360603],17770112,17772364,17773492],[768,4200,[873.2279663085938,-1.850000023841858,-733.9661865234375],[.00233614188618958,.00015238930063787848,.0023370611015707254],17777368,17781976,17784280],[1293,7302,[868.9552612304688,-1.850000023841858,-589.6864013671875],[.002371059497818351,8227664511650801e-20,.002381199039518833],17792680,17800440,17804320],[1564,9039,[873.1376953125,-1.850000023841858,-442.0039978027344],[.0023317376617342234,.00012577915913425386,.0023340655025094748],17818924,17828308,17833e3],[1987,11451,[873.3199462890625,-1.850000023841858,-297.4745178222656],[.002353465650230646,.00016010466788429767,.0023660287261009216],17851080,17863004,17868968],[1534,8805,[872.753173828125,-1.850000023841858,-149.0156707763672],[.002363039879128337,.0001420479384250939,.0023149463813751936],17891872,17901076,17905680],[237,1197,[873.6290283203125,-.0016293745720759034,-3.9706814289093018],[.00232808873988688,7106942939572036e-20,.0008919368265196681],17923292,17924716,17925428],[24,75,[873.1614990234375,0,396.5565490722656],[.0002574792306404561,4462009201233741e-21,.0007011587731540203],17927824,17927968,17928040],[590,3237,[873.2821655273438,-1.850000023841858,434.15606689453125],[.0007885535596869886,59272530052112415e-21,.0023267604410648346],17928192,17931732,17933504],[423,2196,[873.2841796875,-1.850000023841858,581.365234375],[.0007330356165766716,707180515746586e-19,.0023168502375483513],17939980,17942520,17943792],[12,21,[875.8920288085938,0,725.6173095703125],[.0004554432525765151,14753381947230082e-22,.00011570462811505422],17948184,17948256,17948292],[575,3201,[1018.529296875,-1.850000023841858,-800.8800048828125],[.0023956962395459414,34606378903845325e-21,.0011499504325911403],17948336,17951788,17953516],[870,4884,[1016.0209350585938,-1.850000023841858,-735.9625854492188],[.002462745876982808,.0001225864834850654,.0023617546539753675],17959920,17965140,17967752],[1406,8007,[1017.1373291015625,-1.850000023841858,-584.6746826171875],[.0024601744953542948,.00017829399439506233,.0023058976512402296],17977520,17985956,17990176],[2253,13068,[1017.6702880859375,-1.850000023841858,-444.0927734375],[.0023541958071291447,.0001226463500643149,.002366977045312524],18006192,18019712,18026472],[2150,12267,[1018.7752685546875,-1.850000023841858,-294.05670166015625],[.002315664663910866,.00012313936895225197,.002307184273377061],18052608,18065508,18071960],[2206,12726,[1018.3030395507812,-1.850000023841858,-148.35279846191406],[.002339367987588048,.00011733103019651026,.00230807694606483],18096496,18109732,18116352],[245,1239,[1017.5948486328125,0,-5.286868572235107],[.002310421084985137,.00010709543857956305,.0009494570549577475],18141804,18143276,18144012],[452,2457,[1165.3170166015625,-1.850000023841858,-800.8800048828125],[.0020554361399263144,483824078401085e-19,.0012322210241109133],18146492,18149204,18150560],[842,4671,[1156.4830322265625,-1.850000023841858,-736.2609252929688],[.002190234139561653,8364830136997625e-20,.002367948880419135],18155476,18160528,18163056],[1527,8724,[1162.3641357421875,-1.850000023841858,-589.0615234375],[.002100494224578142,9317976946476847e-20,.0023576251696795225],18172400,18181564,18186148],[1719,9873,[1165.49072265625,-1.850000023841858,-441.7246398925781],[.0020527855958789587,9158912871498615e-20,.0024072141386568546],18203596,18213912,18219072],[1950,11223,[1165.621826171875,-1.850000023841858,-297.54931640625],[.002050784882158041,.00010608664888422936,.002387056592851877],18238820,18250520,18256372],[1707,9780,[1165.0150146484375,-1.850000023841858,-149.9439239501953],[.0020600443240255117,.00014201898011378944,.0023407815024256706],18278820,18289064,18294188],[595,3336,[1165.287353515625,-1.850000023841858,-5.384931564331055],[.0020558887626975775,7587394793517888e-20,.0009858080884441733],18313748,18317320,18319108]],ground:0,tiles:[[895,1033,1034,1035,1036,1127,1128,1129,1130,1131,1132,1133,1134,1135,1136,1137,1138,1139,1140,1141,1142,1143,1144,1145,1146,1147,1148,1149,1150,1151,1152,1153,1154,1155,1156,1157,1158,1159,1160,1161,1162,1163,1164,1165,1166,1167,1168,1169,1170,1171,1172,1173,1176,1177,1178,1179,1180,1181,1182,1183,1184,1185,1186,1187,1188,1189,1190,1191,1192,1193,1194,1195,1196,1197,1198,1199,1200,1201,1202,1203,1204,1205,1206,1207,1208,1209,1210,1211,1212,1213,1265,1266,1267,1268,1269,1270,1271,1272,1288,1289,1352,1353,1354,1355,1356,1357,1358,1359,1405,1464,1465,1466,1477,1478,1492,1493,1499,1545,1604,1605,1606,1607,1617,1618,1628,1629,1632,1633,1639,1685,1689,1690,1691,1692,1768,1772,1773,1774,1775,1776,1777,1779,1789,1790,1791,1792,1793,1794,1795,1825,1829,1830,1831,1865,1866,1875,1876,1877,1878,1902,1903,1912,1913,1914,1915,1916,1917,1919,1929,1935,1965,1968,1969,1970,1971,1983,2005,2006,2017,2018,2042,2043,2052,2053,2054,2055,2056,2057,2059,2060,2061,2062,2063,2064,2065,2066,2067,2068,2069,2075,2076,2077,2078,2079,2080,2081,2082,2083,2084,2085,2086,2087,2088,2089,2090,2091,2092,2093,2094,2095,2105,2123,2144,2151,2172,2192,2193,2194,2195,2196,2197,2210,2211,2212,2213,2214,2234,2235,2245,2284,2285,2291,2332,2333,2334,2335,2336,2337,2344,2345,2346,2347,2348,2349,2350,2351,2352,2353,2354,2374,2375,2385,2445,2446,2447,2463,2464,2465,2466,2467,2468,2472,2473,2484,2485,2486,2487,2488,2489,2490,2491,2492,2493,2494,2514,2515,2525,2530,2531,2532,2533,2534,2535,2539,2540,2541,2585,2586,2587,2603,2604,2605,2606,2607,2608,2612,2613,2624,2625,2626,2627,2628,2629,2630,2631,2632,2633,2634,2654,2655,2665,2670,2671,2672,2673,2674,2675,2679,2680,2681,2743,2744,2745,2746,2747,2748,2752,2753,2764,2765,2766,2767,2768,2769,2770,2771,2772,2773,2774,2794,2795,2805,2810,2811,2812,2813,2814,2815,2848,2849,2850,2851,2879,2880,2884,2885,2886,2888,2892,2893,2894,2895,2896,2897,2904,2905,2906,2907,2908,2909,2910,2911,2912,2913,2914,2934,2935,2945,2950,2951,2952,2953,2954,2955,2988,2989,2990,2991,3032,3033,3034,3035,3036,3037,3074,3075,3085,3090,3091,3092,3093,3094,3095,3121,3122,3128,3129,3130,3131,3133,3134,3172,3173,3174,3175,3176,3177,3214,3215,3225,3230,3231,3232,3233,3234,3235,3258,3259,3260,3261,3262,3272,3273,3277,3278,3279,3280,3312,3313,3314,3315,3316,3317,3354,3355,3365,3370,3371,3372,3373,3374,3375,3380,3381,3398,3399,3400,3407,3408,3409,3410,3411,3412,3417,3418,3419,3420,3452,3453,3487,3488,3494,3495,3505,3527,3528,3529,3547,3548,3549,3550,3551,3598,3599,3626,3627,3628,3634,3635,3645,3667,3668,3669,3687,3688,3689,3690,3691,3738,3739,3766,3767,3768,3774,3775,3785,3798,3799,3800,3801,3802,3807,3808,3809,3827,3828,3829,3830,3831,3872,3873,3914,3915,3925,3931,3938,3939,3940,3941,3942,3957,3958,3967,3968,3969,3970,3971,4012,4013,4054,4055,4065,4071,4078,4079,4080,4081,4082,4097,4098,4107,4108,4109,4110,4111,4152,4153,4194,4195,4205,4218,4219,4220,4221,4222,4227,4228,4233,4234,4240,4241,4247,4248,4249,4250,4251,4287,4288,4292,4293,4334,4335,4345,4366,4367,4398,4427,4428,4432,4433,4474,4475,4485,4507,4525,4527,4528,4529,4538,4572,4573,4581,4582,4614,4615,4625,4643,4644,4665,4667,4668,4669,4679,4680,4692,4693,4712,4713,4720,4721,4722,4723,4754,4755,4765,4783,4784,4793,4794,4800,4801,4802,4805,4819,4820,4831,4832,4833,4834,4852,4853,4859,4860,4861,4862,4863,4864,4894,4895,4905,4923,4924,4933,4934,4939,4940,4941,4942,4971,4972,4973,4974,4992,4993,4999,5e3,5001,5002,5003,5004,5020,5021,5034,5035,5045,5053,5054,5055,5056,5082,5083,5113,5114,5115,5116,5117,5118,5132,5133,5140,5141,5142,5143,5167,5174,5175,5185,5194,5195,5196,5197,5205,5206,5223,5225,5226,5227,5228,5229,5230,5231,5232,5233,5234,5251,5253,5254,5255,5256,5257,5258,5260,5272,5273,5281,5282,5291,5292,5293,5294,5295,5296,5314,5315,5325,5345,5346,5365,5366,5367,5368,5369,5370,5371,5372,5373,5374,5391,5393,5394,5395,5396,5397,5398,5399,5400,5401,5412,5413,5431,5432,5433,5434,5435,5436,5454,5455,5465,5473,5492,5493,5505,5506,5507,5508,5509,5510,5511,5512,5513,5514,5533,5534,5535,5536,5537,5538,5539,5540,5541,5547,5552,5553,5571,5572,5573,5574,5575,5576,5594,5595,5605,5613,5620,5627,5645,5646,5647,5648,5649,5650,5651,5652,5653,5654,5657,5658,5673,5674,5675,5676,5677,5678,5679,5680,5681,5692,5693,5711,5712,5713,5714,5715,5716,5723,5724,5734,5735,5745,5759,5760,5767,5769,5770,5797,5798,5799,5814,5815,5819,5820,5828,5829,5830,5832,5833,5851,5852,5853,5854,5855,5856,5861,5862,5863,5864,5871,5872,5874,5875,5885,5899,5900,5909,5930,5931,5932,5933,5959,5968,5969,5970,5972,5973,5991,5992,5993,5994,5995,5996,6001,6002,6003,6004,6011,6012,6014,6015,6025,6041,6042,6043,6053,6054,6070,6071,6072,6073,6112,6113,6131,6132,6133,6134,6135,6136,6141,6142,6143,6144,6154,6155,6165,6181,6182,6183,6193,6194,6197,6198,6201,6202,6203,6246,6247,6252,6253,6294,6295,6305,6320,6321,6322,6323,6333,6334,6337,6338,6339,6340,6341,6342,6343,6386,6387,6392,6393,6395,6396,6401,6402,6403,6408,6409,6434,6435,6445,6467,6468,6469,6532,6533,6535,6536,6541,6542,6543,6549,6556,6557,6558,6574,6575,6585,6590,6607,6608,6609,6637,6672,6673,6696,6697,6711,6712,6714,6715,6725,6729,6730,6731,6747,6748,6749,6802,6803,6812,6813,6843,6852,6854,6855,6865,6902,6904,6942,6943,6952,6953,6994,6995,7005,7042,7043,7044,7045,7092,7093,7134,7135,7145,7183,7184,7189,7193,7194,7195,7202,7208,7218,7232,7233,7274,7275,7285,7301,7302,7305,7306,7307,7308,7329,7330,7331,7332,7333,7334,7335,7342,7349,7350,7357,7358,7372,7373,7414,7415,7425,7441,7442,7445,7446,7447,7448,7465,7466,7482,7504,7505,7506,7512,7513,7554,7555,7565,7581,7587,7622,7623,7644,7645,7646,7652,7653,7662,7663,7664,7665,7677,7678,7679,7680,7685,7686,7687,7694,7695,7705,7720,7721,7727,7763,7792,7793,7802,7803,7804,7805,7817,7818,7819,7820,7825,7826,7834,7835,7845,7860,7861,7870,7871,7872,7873,7874,7875,7876,7877,7878,7879,7880,7882,7883,7884,7895,7899,7900,7901,7902,7903,7904,7905,7906,7907,7908,7909,7910,7911,7912,7913,7914,7915,7916,7917,7918,7919,7920,7921,7922,7923,7924,7925,7926,7927,7928,7929,7930,7931,7932,7933,7934,7935,7936,7937,7938,7939,7940,7941,7942,7945,7946,7947,7948,7949,7950,7957,7958,7959,7960,7974,7975,7985,8e3,8001,8005,8006,8007,8008,8009,8010,8011,8012,8013,8014,8015,8016,8017,8018,8019,8020,8022,8023,8024,8035,8039,8058,8090,8091,8092,8093,8094,8095,8096,8097,8098,8099,8100,8101,8102,8103,8104,8105,8106,8107,8108,8109,8110,8111,8112,8113,8114,8115,8125,8140,8141,8145,8146,8147,8148,8149,8152,8153,8154,8155,8156,8157,8158,8159,8160,8174,8175,8179,8198,8230,8265,8285,8286,8287,8288,8289,8292,8293,8294,8295,8296,8297,8298,8299,8300,8319,8338,8370,8405,8425,8432,8433,8434,8435,8436,8437,8438,8439,8440,8459,8478,8494,8510,8545,8554,8565,8599,8618,8634,8650,8685,8694,8705,8739,8758,8790,8791,8825,8846,8847,8848,8849,8862,8863,8864,8865,8866,8879,8898,8900,8901,8930,8931,8965,8968,8969,8970,8985,8986,8987,8988,8989,9002,9003,9004,9005,9006,9013,9014,9015,9016,9017,9019,9038,9071,9105,9108,9109,9110,9125,9126,9127,9128,9129,9142,9143,9144,9145,9146,9153,9154,9155,9156,9157,9159,9178,9205,9211,9212,9245,9248,9249,9250,9265,9266,9267,9268,9269,9274,9275,9276,9277,9278,9279,9282,9283,9284,9285,9286,9293,9294,9295,9296,9297,9299,9318,9329,9330,9331,9334,9335,9345,9352,9385,9405,9406,9407,9413,9414,9415,9416,9417,9418,9419,9420,9422,9423,9424,9425,9426,9433,9434,9435,9436,9437,9439,9458,9469,9470,9471,9474,9475,9492,9525,9553,9554,9555,9556,9557,9558,9559,9560,9562,9563,9564,9565,9566,9573,9574,9575,9576,9577,9579,9598,9609,9610,9611,9632,9665,9693,9694,9695,9696,9697,9698,9699,9700,9702,9703,9704,9705,9706,9713,9714,9715,9716,9717,9719,9728,9729,9730,9731,9732,9733,9734,9735,9736,9737,9738,9772,9805,9833,9834,9835,9836,9837,9838,9839,9840,9859,9867,9868,9874,9875,9876,9912,9913,9945,9946,9947,9948,9949,9950,9951,9952,9953,9954,9955,9956,9957,9958,9959,9960,9961,9962,9963,9964,9965,9966,9967,9968,9973,9974,9975,9976,9977,9978,9979,9980,9985,9986,9987,9988,9989,9990,9991,9992,9993,9994,9995,9996,9997,9998,9999,10006,10007,10014,10015,10016,10017,10023,10024,10025,10052,10053,10108,10109,10110,10111,10112,10113,10114,10115,10116,10117,10118,10119,10120,10121,10122,10123,10125,10146,10156,10157,10163,10164,10165,10175,10176,10177,10178,10180,10193,10248,10249,10250,10251,10252,10253,10254,10255,10256,10257,10258,10259,10260,10261,10262,10263,10265,10285,10286,10303,10304,10305,10320,10333,10388,10389,10390,10391,10392,10393,10394,10395,10396,10397,10398,10399,10400,10401,10402,10403,10405,10424,10425,10432,10433,10434,10435,10439,10440,10462,10463,10464,10465,10466,10473,10528,10529,10530,10531,10532,10533,10534,10535,10536,10537,10538,10539,10540,10541,10542,10543,10545,10563,10564,10572,10574,10575,10602,10603,10604,10605,10606,10613,10614,10668,10669,10670,10671,10672,10673,10674,10675,10676,10677,10678,10679,10680,10681,10682,10683,10684,10685,10703,10742,10743,10744,10745,10746,10754,10808,10809,10810,10811,10812,10813,10814,10815,10816,10817,10818,10819,10820,10821,10822,10823,10824,10825,10843,10860,10882,10883,10884,10885,10886,10894,10952,10953,10954,10955,10956,10957,10958,10959,10960,10962,10963,10983,11e3,11022,11023,11024,11025,11026,11034,11035,11092,11094,11095,11096,11097,11098,11099,11100,11123,11162,11163,11164,11165,11166,11168,11175,11232,11234,11235,11236,11237,11238,11239,11240,11263,11308,11315,11372,11373,11374,11375,11376,11377,11378,11379,11380,11403,11426,11427,11455,11456,11510,11511,11512,11513,11514,11515,11516,11517,11518,11519,11520,11521,11522,11543,11596,11650,11651,11652,11653,11654,11655,11656,11657,11658,11659,11660,11661,11662,11683,11718,11736,11790,11792,11793,11794,11795,11796,11797,11798,11799,11800,11801,11802,11823,11828,11829,11851,11852,11853,11854,11855,11863,11864,11865,11866,11875,11876,11930,11942,11963,11964,11965,11966,11967,11968,11969,11974,11975,11991,11992,11993,11994,11995,12003,12004,12005,12006,12015,12070,12082,12103,12104,12109,12131,12132,12133,12134,12135,12143,12144,12145,12146,12155,12210,12222,12249,12258,12259,12260,12271,12272,12273,12274,12275,12295,12350,12362,12389,12390,12402,12403,12404,12411,12412,12413,12414,12415,12435,12490,12491,12492,12493,12494,12495,12496,12497,12498,12499,12500,12501,12502,12529,12530,12542,12543,12544,12551,12552,12553,12554,12555,12563,12564,12565,12566,12575,12670,12703,12704,12705,12706,12715,12810,12815,12816,12817,12831,12832,12833,12834,12835,12836,12837,12838,12839,12840,12841,12842,12843,12844,12845,12846,12847,12848,12849,12850,12851,12852,12853,12854,12855,12950,12955,12956,12957,12971,12982,12983,12984,12985,12986,12987,13090,13110,13111,13230,13250,13251,13370,13389,13390,13510,13528,13529,13650,13667,13668,13790,13794,13795,13806,13807,13930,13936,13937,13938,13939,13941,13946,14070,14076,14077,14078,14079,14086,14210,14226,14350,14351,14352,14353,14354,14355,14356,14357,14358,14359,14360,14361,14362,14363,14364,14365,14366],47398956],forest:{willow:[2439,67968956],elm:[6879,68027492],pine:[6442,68192588],autumn:[1203,68347196],rock:[4048,68376068]}},U8=[[["正大光明","圆明园",260,460,0,43,0,14,"沿御路拾级拓印，穿过宫灯下的正门入殿寻画。","金匾"],["九洲清晏","圆明园",257,393,0,28,0,10,"穿过前殿，在庭院取印。再往北，穿三殿可到后湖。","九洲"],["万方安和","圆明园",155,295,37,-3,22,-3,"走过东岸木桥，到水殿廊下。","安和"],["曲院风荷","圆明园",365,348,51,0,0,0,"从牌坊下登桥，走到九孔桥最高处。","风荷"],["蓬岛瑶台","圆明园",539,251,0,43,0,9,"穿过水门，循中路进画阁套印。","瑶台"],["方壶胜境","圆明园",610,113,0,25,0,8,"踏上月台，进乐堂敲编钟。","方壶"],["海岳开襟","长春园",722,226,0,38,17,17,"从南码头登上圆坛，向东北寻找金印。","海岳"],["谐奇趣","长春园",678,136,0,32,14,10,"绕到花形水池东侧，听弧廊下的水声。","谐趣"],["黄花阵","长春园",678,79,0,48,0,0,"从南门进阵，向右绕行，前往中央石亭。","花阵"],["海晏堂","长春园",757,108,-51,0,-36,12,"沿水池向右，去看白石双弧阶。","海晏"],["大水法","长春园",798,107,0,31,0,15,"走近双塔喷泉前的中央水池。","水法"],["敷春堂","绮春园",742,525,0,40,0,9,"穿过庭院拓印，再入正门寻四季花信。","敷春"]],[[0,64],[55,90],[114,46],[128,-8],[108,-62],[52,-89],[-8,-107],[-77,-103],[-112,-60],[-116,4],[-91,62],[-36,90],[0,64]]];function jd(s=0,e=0){let t=Mr,n=Math.PI*2,{sin:i,cos:r,abs:o,acos:a,atan2:l,sqrt:c}=Math,h=(N,I,M)=>N+(I-N)*M,u=N=>Math.max(0,Math.min(1,N)),d=Math.max(0,Math.floor(Number(s)||0))%8,f=!d,m=(N,I,M)=>new t.Vector3(N,I,M),[x,g,p,S,y,v]=[[1401195,1060160,3313297,12004902,16171637,14918511],[8995640,4662580,12479813,2446935,16239504,13469784],[13470005, 7947038, 16764533, 9649453, 16309939, 16772814],[6117503,2827589,9470634,13002050,15585455,14917994],[12112849, 4220532, 14938349, 3760234, 16438421, 16772577],[2970220,1715002,7445667,10633010,13227722,14062695],[11745328, 3809322, 16352323, 1655880, 16765568, 16767427],[2645138, 1520466, 6405311, 7227254, 16504982, 16511442]][d||e],T=1841956,A=2365472,P=15126186,D=6762789,E=10311472,w=15246407,C=8111787,O=16771011,H=16772552,$=f?16:10,pe=new t.Group;pe.name=f?"绘苑行者":"游人 "+d;let re=[];function j(N,I,M=0,_=0,L=0){let F=new t.Group;return F.name=I,N.add(F),F.position.set(M,_,L),re.push({o:F,p:[],n:[],c:[],i:[]}),F}let W=j(pe,"腰胯"),me=j(W,"衣襟"),le=j(me,"斗笠与面容",0,.528,0);function xe(N,I,M,_=0,L=0,F=0,k=0,B=0,ae=0){let ee=re.find(q=>q.o===N),de=new t.Color(M),Ne=ee.p.length/3;(k||B||ae)&&I.applyMatrix4(new t.Matrix4().makeRotationFromEuler(new t.Euler(k,B,ae))),(_||L||F)&&I.translate(_,L,F),I.attributes.normal||I.computeVertexNormals();let z=I.attributes.position.array,X=I.attributes.normal.array;for(let q=0;q<z.length;q+=3)ee.p.push(z[q],z[q+1],z[q+2]),ee.n.push(X[q],X[q+1],X[q+2]),ee.c.push(de.r,de.g,de.b);if(I.index)for(let q of I.index.array)ee.i.push(Ne+q);else for(let q=0;q<z.length/3;q++)ee.i.push(Ne+q);I.dispose()}function Me(N,I,M,_,L,F,k,B,ae=0,ee=0,de=0,Ne=f?10:7){let z=new t.SphereGeometry(1,Ne,Math.max(4,Math.floor(Ne*.58))).scale(F,k,B);xe(N,z,I,M,_,L,ae,ee,de)}function Se(N,I,M,_,L,F,k,B,ae=0,ee=0,de=0){xe(N,new t.BoxGeometry(F,k,B),I,M,_,L,ae,ee,de)}function G(N,I,M,_=$){let L=[],F=[];M.forEach(([ae,ee,de=ee,Ne=0,z=0,X=0],q)=>{for(let he=0;he<_;he++){let ne=he*n/_,Re=1+(he%2?X:-X);if(L.push(Ne+ee*Re*i(ne),ae,z+de*Re*r(ne)),q){let De=q*_+he,ze=q*_+(he+1)%_;F.push(De-_,ze-_,De,ze-_,ze,De)}}});let k=(M.length-1)*_;for(let ae=2;ae<_;ae++)F.push(0,ae,ae-1,k,k+ae-1,k+ae);let B=new t.BufferGeometry;B.setAttribute("position",new t.Float32BufferAttribute(L,3)),B.setIndex(F),xe(N,B,I)}function oe(N,I,M,_,L,F=5){if(_.length===2){let k=m(..._[0]),B=m(..._[1]),ae=new t.CylinderGeometry(M,M,k.distanceTo(B),F);ae.applyQuaternion(new t.Quaternion().setFromUnitVectors(m(0,1,0),B.clone().sub(k).normalize())),xe(N,ae,I,...k.lerp(B,.5).toArray())}else{let k=new t.CatmullRomCurve3(_.map(B=>m(...B)));xe(N,new t.TubeGeometry(k,L||_.length*2,M,F,!1),I)}}function Ce(N,I,M,_,L,F,k,B=!1){xe(N,new t.TorusGeometry(F,k,5,f?22:12),I,M,_,L,B?0:Math.PI*.5)}G(me,x,[[-.088,.202,.147,0,0,.03],[-.012,.18,.128],[.1,.158,.119],[.253,.191,.136],[.367,.217,.142],[.427,.2,.118],[.469,.125,.093],[.49,.086,.073]]),G(me,x,[[-.088,.204,.148,0,0,.03],[-.066,.199,.146,0,0,.023]]),G(me,v,[[.427,.067,.068],[.551,.068,.064],[.589,.08,.072]]),G(me,H,[[.455,.101,.096],[.503,.086,.082],[.516,.077,.075]]),G(me,S,[[.431,.127,.112],[.479,.101,.098],[.506,.099,.091]]);for(let N of[-1,1])oe(me,g,.022,[[N*.08,.49,-.06],[N*.053,.429,-.119],[-N*.007,.376,-.142],[-N*.15,.24,-.086]],7,6),oe(me,y,.004,[[N*.071,.49,-.072],[N*.052,.421,-.135],[-N*.006,.364,-.159],[-N*.151,.226,-.097]],7),oe(me,p,.014,[[N*.06,.47,.078],[N*.124,.441,.086],[N*.172,.39,.099],[N*.196,.338,.063]],6);G(me,S,[[.006,.19,.139],[.034,.184,.137],[.091,.17,.13]]),G(me,D,[[.025,.19,.14],[.064,.182,.138]]),Se(me,w,0,.044,-.139,.094,.055,.016),Se(me,g,0,.044,-.149,.064,.035,.008),Me(me,C,0,.044,-.157,.019,.015,.011),G(le,v,[[-.022,.038,.04,0,-.05],[-.004,.067,.071,0,-.026],[.043,.094,.098,0,-.014],[.093,.103,.106,0,-.007],[.16,.108,.105],[.219,.088,.083],[.243,.042,.044]]),Me(le,A,0,.127,.042,.116,.133,.106);for(let N of[-1,1])Me(le,v,N*.101,.07,.002,.021,.035,.022),Me(le,A,N*.096,.107,-.018,.012,.049,.022),Me(le,4334112,N*.046,.092,-.102,.019,.0065,.007,0,-N*.32,-N*.02),Me(le,A,N*.045,.111,-.104,.024,.0048,.006,0,-N*.32,N*.13),f&&Me(le,H,N*.042,.095,-.112,.002,.002,.002);if(Me(le,v,0,.069,-.11,.014,.023,.016),Me(le,8863280,0,.026,-.112,.025,.0038,.004),G(le,A,[[.15,.112,.117],[.183,.117,.122],[.21,.105,.11],[.24,.081,.09],[.262,.022,.024]]),G(le,g,[[.143,.116,.125],[.164,.118,.126]]),Me(le,w,0,.155,-.126,.014,.015,.006),f||d===1||d===5){let N=j(le,"竹编斗笠",0,.174,.014);N.rotation.x=.08;let I=f?13536326:12028503;if(G(N,9129001,[[-.011,.311],[.001,.316],[.031,.223],[.102,.071],[.108,.031]],28),G(N,I,[[0,.316],[.017,.268],[.051,.186],[.115,.068],[.126,.03]],32),Ce(N,g,0,.002,0,.313,.0085),Ce(N,y,0,.013,0,.294,.0036),f){for(let M=0;M<20;M++){let _=M*n/20;oe(N,16106616,.0024,[[i(_)*.047,.122,r(_)*.047],[i(_)*.186,.053,r(_)*.186],[i(_)*.309,.005,r(_)*.309]],4,4)}for(let[M,_]of[[.258,.022],[.145,.073],[.193,.051]])Ce(N,12415802,0,_,0,M,.0026)}G(N,S,[[.086,.13,.13,0,0,.06],[.112,.076],[.128,.034],[.134,.02]],24),G(N,w,[[.125,.036],[.137,.036],[.148,.019]],12),Me(N,C,0,.154,0,.02,.019,.02);for(let M of[-1,1])oe(le,D,.004,[[M*.131,.151,-.034],[M*.101,.064,-.039],[M*.051,-.01,-.085],[0,-.032,-.089]],7)}else Me(le,A,0,.254,.065,.067,.062,.065),G(le,S,[[.231,.07,.069,0,.065],[.247,.07,.069,0,.065]]),oe(le,w,.006,[[-.117,.235,.061],[.11,.268,.061]]),Me(le,C,.106,.267,.061,.018,.018,.018);let Ee=j(le,"发辫",0,.054,.111);for(let N=0;N<(f?6:4);N++)Me(Ee,A,.006*(N%2?1:-1),-.03*N,.008*N,.027-N*.0024,.03,.024-N*.002);if(Me(Ee,S,0,f?-.166:-.108,.006*(f?7:4),.022,.013,.024),f||d%2===1){for(let I of[1,-1]){let M=[[-.159,.432,.067*I],[-.072,.345,.137*I],[.025,.232,.137*I],[.126,.115,.088*I],[.168,.055,.056*I]];oe(me,D,.023,M,10,7),oe(me,E,.003,M.map(_=>[_[0]+.007,_[1]+.01,_[2]+I*.02]),10,4)}Se(me,w,-.082,.353,-.157,.057,.046,.012,0,0,.7),Se(me,E,-.082,.353,-.165,.035,.025,.013,0,0,.7);let N=j(me,"画匣",.036,.208,.157);N.rotation.z=.16,Se(N,D,0,0,0,.274,.241,.078),Se(N,E,0,-.022,.039,.252,.171,.023),Se(N,7418403,0,.041,.054,.277,.144,.018),Se(N,w,0,-.027,.066,.265,.006,.005);for(let I of[-1,1])Se(N,D,.093*I,0,.067,.021,.229,.011),Se(N,w,.093*I,-.036,.075,.033,.032,.009),Se(N,D,.093*I,-.036,.082,.02,.017,.007);if(f){Ce(N,y,0,.038,.065,.045,.003,!0),oe(N,y,.0025,[[-.036,.025,.066],[-.015,.046,.066],[-.003,.033,.066],[.014,.055,.066],[.037,.025,.066]],12),Me(N,w,-.008,.062,.066,.008,.008,.004);for(let I of[-1,1])for(let M of[-1,1])Me(N,w,.121*I,M*.096,.063,.005,.005,.005);oe(N,O,.037,[[-.233,.137,.023],[.232,.137,.023]],2,16);for(let I of[-1,1])oe(N,13736527,.038,[[I*.211,.137,.023],[I*.23,.137,.023]],2,12),oe(N,D,.015,[[I*.231,.137,.023],[I*.25,.137,.023]],2,9),oe(N,S,.039,[[I*.073,.137,.023],[I*.093,.137,.023]],2,12)}}let K=j(W,"佩玉流苏",.181,.028,.06);oe(K,S,.011,[[0,0,0],[.02,-.106,.062],[.018,-.213,.076]]),Me(K,w,.018,-.208,.076,.023,.025,.019),Me(K,C,.018,-.237,.076,.022,.03,.019),G(K,S,[[-.368,.03,.021,.018,.081,.18],[-.272,.015,.014,.018,.076],[-.256,.01,.008,.018,.076]],10);let Y;if(f){Y=j(W,"腰带结",-.077,.038,.141),Me(Y,S,0,0,.013,.037,.026,.029);for(let N of[-1,1]){Me(Y,S,N*.04,.001,.007,.041,.019,.019,0,0,N*.09);let I=N<0?.34:.25;G(Y,S,[[-I-.03,.027,.008,N*.051,.069],[-I,.031,.007,N*.049,.073],[-.14,.025,.009,N*.029,.049],[0,.017,.007,0,.018]],8),G(Y,y,[[-I-.003,.031,.008,N*.049,.073],[-I+.004,.031,.009,N*.049,.073]],8)}}let ve=[];for(let N of[-1,1]){let I=j(me,"广袖",N*.21,.389,0),M=j(I,"护腕",0,-.283,0);G(I,x,[[-.322,.116,.127,0,.009,.044],[-.212,.096,.105],[-.094,.087,.093],[.013,.083,.086],[.052,.054,.058],[.069,.027,.03]]),G(I,g,[[-.324,.119,.129,0,.009],[-.268,.111,.118,0,.006]]),G(I,y,[[-.31,.119,.13,0,.009],[-.302,.118,.129,0,.009]]),G(I,p,[[-.263,.11,.12,0,.006],[-.248,.108,.116,0,.003]]),G(M,x,[[-.251,.071,.073],[-.124,.08,.092],[.011,.075,.086]]),G(M,g,[[-.274,.059,.057],[-.235,.063,.061],[-.148,.083,.095]]),G(M,y,[[-.245,.067,.063],[-.235,.069,.067]]),G(M,H,[[-.277,.055,.053],[-.262,.057,.055]]),Me(M,v,0,-.323,-.002,.043,.072,.054),Me(M,v,-N*.025,-.306,-.046,.023,.035,.022);let _=j(W,"腿",N*.095,0,0),L=j(_,"膝",0,-.403,0),F=j(L,"布履",0,-.4,0);if(G(_,g,[[-.445,.08,.09],[-.397,.089,.086],[-.272,.105,.114],[-.065,.098,.11],[.029,.086,.083]]),G(L,g,[[-.355,.058,.061],[-.219,.079,.085],[-.145,.088,.094],[-.033,.082,.09],[.026,.076,.075]]),G(L,T,[[-.4,.06,.07],[-.34,.064,.076],[-.211,.074,.085],[-.181,.092,.097]]),G(L,E,[[-.211,.083,.09],[-.199,.086,.094]]),G(F,T,[[-.087,.069,.142,0,-.054],[-.059,.07,.145,0,-.056],[-.022,.064,.133,0,-.05],[.02,.06,.085,0,-.014],[.061,.06,.069]]),G(F,P,[[-.105,.066,.142,0,-.054],[-.085,.071,.146,0,-.055]]),G(_,x,[[-.404,.145,.196,.006*N,.012,.036],[-.344,.135,.18,.005*N,.01,.028],[-.2,.122,.158,0,0,.018],[-.06,.111,.144],[.012,.088,.115]]),G(_,g,[[-.419,.15,.201,.006*N,.012,.03],[-.357,.143,.19,.006*N,.012,.028]]),G(_,y,[[-.399,.151,.2,.006*N,.012,.03],[-.391,.15,.2,.006*N,.012,.03]]),G(_,p,[[-.358,.145,.195,.006*N,.012,.03],[-.348,.144,.194,.006*N,.012,.03]]),f)for(let k of[-1,1])oe(_,14200163,.0035,[[-.078,-.309],[-.054,-.297],[-.036,-.265],[-.006,-.278],[.017,-.251],[.039,-.27],[.028,-.282],[.006,-.291],[.066,-.296],[.092,-.318]].map(([ae,ee])=>[ae*N+.006*N,ee,.009+k*(.172+(.26+ee)*-.113)*c(1-(ae/.139)**2)]),17,4);ve.push({side:N,a:I,f:M,hip:_,knee:L,ankle:F})}let Z=new t.MeshStandardMaterial({vertexColors:!0,roughness:.83,metalness:.024});for(let N of re){if(!N.i.length)continue;let I=new t.BufferGeometry;for(let[_,L]of[["position",N.p],["normal",N.n],["color",N.c]])I.setAttribute(_,new t.Float32BufferAttribute(L,3));I.setIndex(N.i);let M=new t.Mesh(I,Z);M.name=N.o.name+" · 服饰",M.castShadow=!0,M.receiveShadow=!0,N.o.add(M)}let ue=0,b=0,te=0,Q=0,fe=0;function J(N,I,M,_="walk"){let L=Number.isFinite(M)?M:0;N=Math.max(0,Math.min(.12,N||0)),I=Math.max(0,Math.abs(I||0));let F=1-Math.exp(-N*14),k=(q,he)=>h(q,he,F);b=k(b,u(I/1.6)),te=k(te,+(_==="jump")),Q=k(Q,+(_==="swim")),fe=k(fe,+(_==="boat"));let B=_==="ride",ae=u(I/15),ee=u((I-2.5)/3),de=b*(1-te)*(1-fe)*(1-Q)*(B?0:1);ue=(ue+N*(Q>.5?4.7:Math.min(12.7,4.4+I*1.4))*b)%n;let Ne=i(ue)*i(ue),z=i(2.25*L+d)*.0035,X=.897+z+de*(.013+.066*ee-(.066+.125*ee)*Ne);W.position.set(de*.023*r(ue),h(h(X,.485,fe),-.072,Q),0),W.rotation.set(Q*-1.27,0,de*.042*r(ue)),me.rotation.set(-.038-.19*ee*de-.13*te+.35*Q-.09*fe+z*2,-.18*i(ue)*de+.08*Q*i(ue),-.025*de*r(ue)),B&&(W.position.set(0,.111+z,.036),W.rotation.set(0,0,0),me.rotation.set(-.119-.23*ae+z*2,.012*i(L*2),0)),le.rotation.set(-.49*me.rotation.x+.22*Q+.02*i(L*2.1),-.57*me.rotation.y+.062*i(L*1.13+d)*(1-b),0),Ee.rotation.x=-.21-.32*de*(1-Ne)-.21*te,Ee.rotation.z=.14*de*i(ue-.8),K.rotation.x=-.32-.55*de-.23*i(ue*2)*de-.14*i(L*2.1),K.rotation.z=.21+.12*de*r(ue),Y&&(Y.rotation.x=-.04-.78*de-.24*te-.15*de*i(ue*2)-.06*fe,Y.rotation.z=.018*i(L*3)+.17*de*r(ue+.6),B&&(Y.rotation.x=-1.23-.32*ae)),B&&(K.rotation.z=.87,K.rotation.x=-1.04-.54*ae,Ee.rotation.x=-.32-.7*ae);for(let{side:q,a:he,f:ne,hip:Re,knee:De,ankle:ze}of ve){let je=function(Mt,rt,cn,_n){return h(h(h(Mt,rt,te),cn,fe),_n,Q)};if(B){Re.rotation.set(.9,0,q*.837),De.rotation.set(-1.31,0,-q*.22),ze.rotation.set(.45,0,-q*.44),he.rotation.set(.48-.108*ae,0,.19*q),ne.rotation.set(.95+.506*ae,0,-q*.5);continue}De.rotation.z=ze.rotation.z=0;let V=ue+(q===1?0:Math.PI),Ae=i(V),ce=Math.max(0,-r(V)),be=de*Ae*(.291+ee*.136),Ie=X-.105-de*ce*(.137+.182*ee),Ue=-2*a(u(c(be*be+Ie*Ie)/.803)),Ge=l(-be,Ie)-Ue*.5;Re.rotation.x=je(Ge,q===1?1.11:.39,1.62,.16*i(V*2)),Re.rotation.z=q*je(.026,.11,.22,.05),De.rotation.x=je(Ue,q===1?-1.39:-1.27,-1.58,-.26+.18*r(V*2)),ze.rotation.x=je(-Ge-Ue-ce*.35*de,-.34,-.04,-.86),he.rotation.x=je(.04+Ae*de*(.56+ee*.47),q===1?-.66:1.13,.85+.1*i(L*2),1.08+1.79*i(V)),he.rotation.z=q*je(.19+.05*b+.018*i(L*1.56),.59,.22,.73+.54*r(V)),ne.rotation.x=je(.13+de*(.15+ee*.76-.14*Ae),.75,.75,-.46-.2*i(V)),ne.rotation.z=-q*je(.1,.2,.41,.24)}}return J(0,0,0,"walk"),{root:pe,update:J}}function N8(s){let e=Mr,t=e.Vector3,n=Math.PI*2,{sin:i,cos:r,abs:o,min:a,max:l,pow:c}=Math;function h(z,X,q=0,he=0,ne=0){let Re=new e.Group;return Re.name=X,Re.position.set(q,he,ne),z.add(Re),Re}let u=h(s,"兰舟"),d=h(u,"舟身"),f=h(d,"桨座",0,.19,.16),m=3153435,x=10564130,g=13915698,p=6894365,S=4337706,y=12350268,v=9062437,T=14064213,A=15051855,P=16768124,D=1997168,E=1260608,w=16770996,C=[],O=[],H=new e.Color,$=new e.MeshStandardMaterial({vertexColors:!0,roughness:.66,metalness:.06,side:e.DoubleSide}),pe=new e.MeshBasicMaterial({vertexColors:!0,side:e.DoubleSide});function re(z,X,q=$){let he=new e.BufferGeometry;he.setAttribute("position",new e.Float32BufferAttribute(C,3)),he.setAttribute("color",new e.Float32BufferAttribute(O,3)),he.computeVertexNormals(),he.computeBoundingSphere(),C=[],O=[];let ne=new e.Mesh(he,q);return ne.name=X,ne.castShadow=ne.receiveShadow=q===$,z.add(ne),ne}function j(z,X,q,he){C.push(...z,...X,...q),H.setHex(he);for(let ne=0;ne<3;ne++)O.push(H.r,H.g,H.b)}function W(z,X,q,he,ne){j(z,X,q,ne),j(z,q,he,ne)}function me(z,X,q,he=!1){for(let ne=0;ne<z.length-(he?0:1);++ne){let Re=(ne+1)%z.length;W(z[ne],z[Re],X[Re],X[ne],q)}}function le(z,X,q,he,ne,Re,De){let ze=[-1,1].map(V=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([Ae,ce])=>[z+Ae*he/2,X+V*ne/2,q+ce*Re/2]));W(...ze[0],De),W(...ze[1],De),me(...ze,De,!0)}function xe(z,X,q,he,ne=7,Re=q){let De=new t(...X).sub(new t(...z)).normalize(),ze=new t().crossVectors(De,o(De.y)>.95?new t(1,0,0):new t(0,1,0)).normalize(),V=new t().crossVectors(De,ze),Ae=(Ie,Ue)=>Array.from({length:ne},(Ge,je)=>new t(...Ie).addScaledVector(ze,r(je*n/ne)*Ue).addScaledVector(V,i(je*n/ne)*Ue).toArray()),ce=Ae(z,q),be=Ae(X,Re);me(ce,be,he,!0);for(let Ie=1;Ie<ne-1;Ie++)j(ce[0],ce[Ie],ce[Ie+1],he),j(be[0],be[Ie],be[Ie+1],he)}function Me(z,X,q,he=5){for(let ne=1;ne<z.length;++ne)xe(z[ne-1],z[ne],X,q,he)}function Se(z,X,q,he,ne,Re,De=8,ze=ne){xe([z,X,q],[z,X+he,q],ne,Re,De,ze)}function G(z,X,q,he,ne,Re){let De=[];for(let ze=0;ze<=18;++ze)De.push([z+he*r(ze*n/18),X,q+he*i(ze*n/18)]);Me(De,ne,Re)}let oe=Array.from({length:33},(z,X)=>X/16-1),Ce=z=>.87-(z<0?.811:.637)*c(o(z),2.35),Ee=z=>(z<0?.49:.36)*c(o(z),3.75),ge=z=>2.61*z,K=z=>.433+Ee(z),Y=z=>.19+.56*Ee(z);function ve(z,X,q){let he;for(let ne of oe){let Re=X.map(([De,ze,V,Ae=0])=>[z*(Ce(ne)*De+Ae),ze+V*Ee(ne),ge(ne)]);if(he&&me(he,Re,q,!0),!he||ne===1)for(let De=2;De<Re.length;De++)j(Re[0],Re[De-1],Re[De],q);he=Re}}for(let z of[-1,1]){ve(z,[[0,-.31,.53],[.57,-.29,.57],[.85,-.096,.72],[.96,.12,.88],[.97,.2,1],[.92,.22,.72],[0,.176,.56]],S),ve(z,[[.91,.08,1],[.966,.08,1],[1,.39,1],[.92,.39,1]],x);for(let[X,q,he,ne,Re]of[[.977,.1,.04,.028,m],[.979,.145,.018,.028,T],[.98,.181,.066,.031,g],[.99,.247,.018,.031,A],[.99,.266,.081,.027,E],[1,.338,.019,.045,P],[1,.363,.064,.075,D],[1,.42,.026,.048,A]])ve(z,[[X,q,1,-.05],[X,q,1,ne],[X,q+he,1,ne],[X,q+he,1,-.05]],Re);for(let X=-7;X<=7;X++){let q=X/8;if(Se(z*(Ce(q)-.043),Y(q),ge(q),K(q)-Y(q)-.005,.05,p,5),Se(z*Ce(q),K(q)+.009,ge(q),.019,.026,P,6,.018),X>-7&&X<7){let he=(ne,Re)=>[z*(Ce(q+ne)+.024),.304+Ee(q+ne)+Re,ge(q+ne)];W(he(-.023,0),he(0,.028),he(.023,0),he(0,-.028),A)}}}let Z=[11824700,12745800,11297842,13205834,12154178];for(let z=0;z<40;z++){let X=-1+z/20+75e-5,q=-1+(z+1)/20-75e-5,he=(ne,Re)=>[Re*Ce(ne)*.924,Y(ne),ge(ne)];W(he(X,-1),he(X,1),he(q,1),he(q,-1),Z[(z*7+3)%Z.length]);for(let ne of[-1,1])Se(Ce(X)*ne*.75,Y(X),ge(X)+.032,.006,.011,m,5)}for(let z of[-1,1]){let X=K(z),q=ge(z),he=Ce(z);le(0,X-.31,q,he*2,.61,.054,x),le(0,X-.09,q,he*2+.065,.105,.061,D),le(0,X-.027,q,he*2+.075,.03,.065,A),le(0,X+.002,q,he*2+.075,.025,.09,E),xe([0,X-.76,q-z*.076],[0,X+.1,q+z*.061],.072,p,8,.049),Se(0,X+.07,q+z*.061,.084,.062,A,8,.034);for(let ne of[-1,1]){let Re=[.53,.63,.73,.85,.94,1].map(Ae=>[ne*(Ce(Ae*z)-.028),K(Ae*z)+.016+.142*c((Ae-.53)/.47,.74),ge(Ae*z)]);Me(Re,.037,x,7),Me(Re.map(([Ae,ce,be])=>[Ae,ce+.029,be]),.012,P);for(let Ae=2;Ae<Re.length;Ae++){let[ce,be,Ie]=Re[Ae];Se(ce,K(Ie/2.61),Ie,be-K(Ie/2.61),.021,Ae===5?A:E)}let[De,ze,V]=Re[5];Se(De,ze,V,.08,.045,A,8,.003)}}for(let z of[-1,1])le(.48*z,.39,.2,.093,.42,.39,x),le(.48*z,.29,.2,.118,.056,.409,A),Se(z*.87,.418,-.38,.103,.045,p),Se(z*.87,.51,-.38,.047,.062,A);le(0,.568,.2,1.53,.078,.45,E),le(0,.607,.2,1.52,.021,.45,T),le(0,.636,.2,.73,.05,.436,x);for(let z of[-1,1])le(.32*z,.662,.2,.016,.006,.432,P);for(let z of[-1,1]){let X=Y(.73*z),q=1.91*z;Se(0,X,q,.19,.058,E),Se(0,X+.17,q,.042,.073,A),le(0,X+.164,q,.34,.054,.056,p);for(let he=0;he<4;he++)G(0,X+.028+he*.011,q,.112+.033*he,.017,T);for(let he=0;he<2;he++)G(0,X+.08+he*.037,q,.068,.019,w)}let ue=[],b=[];for(let z of[-1,1]){let X=.755*z,q=-1.12;Se(X,.33,q,.92,.028,E,7,.019);for(let he of[.46,1.01,1.19])Se(X,he,q,.044,.035,A);xe([X,1.21,q],[X+z*.33,1.27,q],.025,x),xe([X,.99,q],[X+z*.2,1.245,q],.014,A),Se(X+z*.315,1.245,q,.053,.033,A,6,.009),ue.push(h(d,"宫灯",X+.25*z,1.253,q)),b.push(h(d,"木桨",.87*z,.533,-.38))}re(d,"描金舟身"),Se(0,-.108,0,.11,.009,w,5),Se(0,-.144,0,.042,.104,A,10,.055),Se(0,-.431,0,.036,.069,P,10,.104),Se(0,-.447,0,.022,.049,x,8),Se(0,-.586,0,.147,.037,g,7,.009),Se(0,-.477,0,.016,.018,P);let te;for(let[z,X]of[[-.395,.085],[-.368,.128],[-.314,.149],[-.223,.149],[-.168,.128],[-.144,.085]]){let q=Array.from({length:12},(he,ne)=>[X*r(ne*n/12),z,X*i(ne*n/12)]);if(te)for(let he=0;he<12;he++)W(te[he],te[(he+1)%12],q[(he+1)%12],q[he],he%2?15548451:16742188),xe(te[he],q[he],.004,11412246,4);te=q}for(let z of[-.24,-.307])G(0,z,0,.149,.004,P);let Q=re(ue[0],"朱纱",pe);ue[1].add(Q.clone());let fe=new e.ShaderMaterial({transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,vertexShader:`varying vec2 st;void main(){
      st=uv-.5;
      vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
      center.xy+=position.xy;
      gl_Position=projectionMatrix*center;
    }`,fragmentShader:`varying vec2 st;void main(){
      float l=max(0.,1.-length(st)*2.);
      gl_FragColor=vec4(1.,.36,.07,l*l*l*.83);
    }`}),J=new e.PlaneGeometry(1.42,1.42);for(let z of ue){let X=new e.Mesh(J,fe);X.position.y=-.267,X.name="灯晕",X.renderOrder=4,z.add(X)}xe([-.785,0,0],[1.1,0,0],.031,T,8,.039),xe([-.801,0,0],[-.453,0,0],.036,v,8);for(let z of[-.455,-.077,.077,.98])xe([z,0,0],[z+.035,0,0],.043,A,7);for(let z of[-.04,0,.04])xe([z,0,0],[z+.038,0,0],.041,m,7);let N;for(let[z,X]of[[.96,.016],[1.19,.067],[1.54,.121],[1.7,.113],[1.78,.075],[1.795,.004]]){let q=[[z,-X,-.015],[z,X,-.015],[z,X,.015],[z,-X,.015]];N&&me(N,q,z===1.7?A:z>1.7?x:y,!0),N=q}xe([1.015,0,0],[1.55,0,0],.033,v,6,.012);let I=re(b[0],"漆桨");b[1].add(I.clone());let M=41,_=new Float32Array((M-1)*6*4*3),L=new Float32Array((M-1)*6*4*2),F=0;for(let z=0;z<4;z++)for(let X=0;X<M-1;X++){let q=X/(M-1),he=(X+1)/(M-1);L.set([q,0,q,1,he,0,he,0,q,1,he,1],F),F+=12}let k=new e.BufferGeometry;k.setAttribute("position",new e.BufferAttribute(_,3).setUsage(e.DynamicDrawUsage)),k.setAttribute("uv",new e.BufferAttribute(L,2));let B=new e.ShaderMaterial({transparent:!0,depthWrite:!1,side:e.DoubleSide,uniforms:{fade:{value:0},phase:{value:0}},vertexShader:"varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 v;uniform float fade,phase;
      void main(){
      float wave=.68+.21*sin(v.x*84.-phase*6.+v.y*4.)+.16*sin(v.x*252.+v.y*7.);
      float ripple=.12*sin(v.x*174.+phase*4.)+.055*sin(v.x*610.+phase*3.);
      float streak=.74+.22*sin(v.x*741.+v.y*21.+phase*11.)+.14*cos(phase*2.+v.x*1408.-v.y*14.);
      float a=streak*wave*fade*(1.-v.x)*smoothstep(.0,.09,v.x)*(1.-smoothstep(.08,.49,abs(v.y-.5+ripple)));
      gl_FragColor=vec4(.64,.92,.85,a);
      #include <colorspace_fragment>
      }`}),ae=new e.Mesh(k,B);s.add(ae),ae.name="舟迹",ae.frustumCulled=!1,ae.visible=!1,ae.renderOrder=3;let ee=[],de=0;function Ne(z,X,q=0,he=0,ne=!1){let Re=ne?a(1,o(q)/9):0;de+=(Re-de)*(1-Math.exp(-z*7)),d.position.y=.019*i(X*1.64)+de*.023,d.rotation.x=.011*r(X*1.8)+de*.032,d.rotation.z=.016*i(X*1.33)-he*de*.097;for(let ce=0;ce<2;ce++){let be=2*ce-1,Ie=X*2+be*he*.12;ue[ce].rotation.z=.1*i(X*2+ce)-d.rotation.z,ue[ce].rotation.x=-de*.35+.04*i(X*2.4+ce);let Ue=-be*(.036*i(Ie)+.078*de*r(Ie)*(q<0?-1:1));b[ce].rotation.set(0,Ue+(be===-1?Math.PI:0),-.383-(.074+de*.031)*i(Ie),"YXZ")}if(ae.visible=!!ne&&de>.025&&q>=0&&u.visible,!ae.visible){ee.length=0;return}let De=u.rotation.y,ze={x:u.position.x,y:u.position.y+.048,z:u.position.z,c:r(De),s:i(De)},V=ee.length?Math.hypot(ze.x-ee[0].x,ze.z-ee[0].z):99;V>5&&(ee.length=0),V>.34&&ee.unshift(ze),ee.length>M&&(ee.length=M);let Ae=0;for(let ce=0;ce<4;ce++){let be=ce%2?1:-1,Ie=ce>1,Ue;for(let Ge=0;Ge<M;Ge++){let je=Ge?ee[a(Ge-1,ee.length-1)]:ze,Mt=Ge/(M-1),rt=l(0,Ge-ee.length)*.35,cn=(Ie?.26+.92*Mt:.79+3.64*Mt)+.06*i(Mt*28-X*4),_n=(Ie?2.05:-.49)+rt,Zo=Jo=>{let $o=be*(cn+Jo*((Ie?.25:.142)+.34*Mt));return[je.x+je.c*$o+je.s*_n,je.y+(Ie?.008:0),je.z-je.s*$o+je.c*_n]},Rr=Zo(-1),gi=Zo(1);Ue&&(_.set([...Ue[0],...Ue[1],...Rr,...Rr,...Ue[1],...gi],Ae),Ae+=18),Ue=[Rr,gi]}}B.uniforms.fade.value=a(.76,de*1.3),B.uniforms.phase.value=X,k.attributes.position.needsUpdate=!0}return Ne(0,0,0,0,!1),{root:u,seat:f,update:Ne}}function F8(s){let e=Mr,{sin:t,cos:n,PI:i,sqrt:r,acos:o,atan2:a}=Math,l=2*i,c=b=>Math.max(0,Math.min(1,b)),h=(...b)=>new e.Vector3(...b),u=new e.Group,d=[];u.name="枣骝",s.add(u);function f(b,te,Q=0,fe=0,J=0){let N=new e.Group;return N.name=te,b.add(N),N.position.set(Q,fe,J),N.userData.bin=d.length,d.push({b:N,p:[],c:[],n:[],i:[]}),N}let m=f(u,"躯干"),x=f(m,"鞍座",0,1.55,0),g=f(m,"马尾",0,1.38,.815),p=f(m,"头颈",0,1.32,-.535),S=8730656,y=9913382,v=7351068,T=5711394,A=4268321,P=2431262,D=2169121,E=3547174,w=5580573,C=12089144,O=16102478,H=16768938,$=14994859,pe=2826276,re=1201256,j=1193031,W=4232592,me=12858402,le=1249045;function xe(b,te,Q,fe=0,J=0,N=0,I=0,M=0,_=0){let L=d[b.userData.bin],F=L.p.length/3,k=new e.Color(Q);(I||M||_)&&te.applyMatrix4(new e.Matrix4().makeRotationFromEuler(new e.Euler(I,M,_))),te.translate(fe,J,N),te.attributes.normal||te.computeVertexNormals();let B=te.attributes.position.array,ae=te.attributes.normal.array;L.p.push(...B),L.n.push(...ae);for(let ee=0;ee<B.length;ee+=3)L.c.push(k.r,k.g,k.b);for(let ee of te.index.array)L.i.push(F+ee);te.dispose()}function Me(b,te,Q,fe,J,N,I,M,_=0,L=0,F=0,k=10){xe(b,new e.SphereGeometry(1,k,Math.round(k*.66)).scale(N,I,M),te,Q,fe,J,_,L,F)}function Se(b,te,Q,fe,J,N=5){let I=new e.CatmullRomCurve3(fe.map(M=>h(...M)));xe(b,new e.TubeGeometry(I,J||fe.length*2,Q,N,!1),te)}function G(b,te,Q,fe,J,N,I,M=0,_=0){xe(b,new e.TorusGeometry(N,I,5,14),te,Q,fe,J,M,_)}function oe(b,te,Q,fe=12,J=!1){let N=[],I=[];Q.forEach(([L,F,k,B=0,ae=0],ee)=>{for(let de=0;de<fe;de++){let Ne=l*de/fe;if(J?N.push(ae+F*t(Ne),B-k*n(Ne),L):N.push(ae+F*t(Ne),L,B+k*n(Ne)),ee){let z=ee*fe+de,X=ee*fe+(de+1)%fe;I.push(z-fe,X-fe,z,X-fe,X,z)}}});let M=(Q.length-1)*fe;for(let L=2;L<fe;L++)I.push(0,L,L-1,M,M+L-1,M+L);let _=new e.BufferGeometry;_.setAttribute("position",new e.Float32BufferAttribute(N,3)),_.setIndex(I),xe(b,_,te)}oe(m,S,[[-.856,.09,.125,1.22],[-.79,.215,.23,1.235],[-.59,.302,.339,1.222],[-.4,.3,.351,1.19],[-.14,.326,.34,1.145],[.095,.319,.325,1.144],[.307,.275,.296,1.164],[.481,.31,.331,1.195],[.657,.327,.335,1.209],[.79,.277,.26,1.22],[.886,.168,.147,1.23],[.91,.068,.063,1.22]],18,!0),oe(p,S,[[-.27,.175,.152,-.05],[-.05,.258,.31,-.042],[.151,.226,.302,-.101],[.3,.163,.258,-.16],[.457,.13,.218,-.24],[.6,.117,.16,-.346],[.694,.088,.093,-.427],[.71,.05,.059,-.45]],14),oe(p,y,[[.125,.057,.063,-.813],[.186,.074,.096,-.786],[.256,.084,.112,-.737],[.362,.102,.139,-.655],[.477,.135,.196,-.543],[.583,.141,.162,-.504],[.661,.12,.125,-.47],[.7,.067,.079,-.435]],14),oe(p,T,[[.084,.056,.054,-.795],[.111,.086,.088,-.809],[.179,.09,.1,-.808],[.22,.078,.075,-.791]]),Se(p,A,.008,[[-.084,.125,-.84],[-.064,.112,-.875],[0,.109,-.901],[.064,.112,-.875],[.084,.125,-.84]],8),Se(p,H,.015,[[0,.617,-.654],[0,.554,-.682],[0,.453,-.751],[0,.313,-.833],[0,.221,-.876]],10),Me(p,$,0,.553,-.68,.028,.047,.014,-.5);for(let b of[-1,1])Me(p,S,b*.084,.454,-.458,.072,.145,.135,.2),Me(p,v,b*.11,.522,-.616,.027,.048,.041,.3),Me(p,le,b*.13,.523,-.624,.014,.023,.027,-.35),Me(p,$,b*.143,.532,-.627,.004,.005,.006),Me(p,P,b*.063,.17,-.875,.018,.018,.029,.49),oe(p,v,[[.638,.048,.061,-.444,b*.073],[.708,.041,.052,-.468,b*.09],[.799,.018,.032,-.474,b*.116],[.843,.004,.009,-.482,b*.131]],9),Me(p,A,b*.105,.754,-.509,.019,.058,.011,-.15,0,-b*.32),Se(p,w,.016,[[b*.077,.701,-.414],[b*.141,.588,-.478],[b*.159,.477,-.5],[b*.124,.357,-.622],[b*.087,.225,-.745]],9),Se(p,j,.014,[[b*.078,.67,-.415],[b*.139,.593,-.5],[b*.101,.59,-.617],[0,.604,-.66]],7),Se(p,O,.004,[[b*.085,.68,-.415],[b*.149,.602,-.5],[b*.108,.599,-.62],[0,.615,-.664]],7),Se(p,w,.018,[[b*.045,.297,-.655],[b*.093,.277,-.737],[b*.078,.262,-.814],[0,.267,-.856]],7),G(p,O,b*.114,.245,-.754,.046,.008,0,i/2),Me(p,O,b*.157,.461,-.519,.014,.025,.025);oe(p,D,[[.124,.041,.055,.125],[.25,.062,.08,.096],[.4,.067,.087,.021],[.56,.059,.103,-.092],[.684,.062,.103,-.26],[.719,.061,.079,-.364],[.722,.036,.042,-.406]],11);for(let b=0;b<7;b++){let te=b/6,Q=.252+.42*te,fe=.12-.417*Math.pow(te,1.52);Se(p,b%2?E:D,.021,[[.007,Q+.013,fe],[.052,Q-.018,fe-.037],[.093,Q-.138,fe-.04],[.077,Q-.193,fe-.014]],6)}Me(p,D,0,.661,-.533,.063,.045,.119,.319),Me(p,E,-.022,.638,-.603,.033,.038,.091,.72);let Ce=[];for(let b of[-1,1]){let te=f(m,"缰绳",b*.143,1.693,-.394);Ce.push({s:b,pivot:te}),Se(te,w,.011,[[0,0,0],[.067*b,-.101,-.191],[.089*b,-.223,-.475],[.063*b,-.213,-.703],[-.03*b,-.128,-.895]],11),Se(te,C,.004,[[0,.012,0],[.067*b,-.089,-.191],[.089*b,-.211,-.475],[.063*b,-.201,-.703],[-.03*b,-.116,-.895]],11)}oe(g,D,[[-1.068,.033,.029,.255,.047],[-.968,.082,.075,.269,.02],[-.785,.095,.078,.261,-.021],[-.504,.071,.067,.234,-.024],[-.208,.065,.068,.17],[-.067,.073,.086,.12],[.037,.08,.11,.05],[.072,.042,.062,0]],12);for(let b=0;b<4;b++){let te=b*.037-.056;Se(g,b%2?E:P,.011,[[te,0,.18],[te*1.05,-.233,.227],[te-.02,-.6,.304],[te+.014,-.967,.327],[te+.062,-1.084+b*.035,.276]],9)}Me(m,j,0,1.422,.036,.309,.087,.464),Me(m,w,0,1.488,.021,.198,.087,.318),Me(m,A,0,1.535,.26,.213,.134,.081,-.22),Me(m,w,0,1.524,-.24,.175,.089,.069,.24),Se(m,O,.011,[[-.21,1.56,.28],[-.137,1.65,.27],[0,1.666,.258],[.137,1.65,.27],[.21,1.56,.28]],12);for(let b of[-1,1]){let te=b*.324;oe(m,j,[[.977,.016,.294,.084,te],[1.034,.024,.387,.065,te],[1.292,.03,.433,.036,b*.313],[1.446,.043,.408,.037,b*.235],[1.487,.065,.375,.035,b*.138]],16),oe(m,re,[[1.006,.014,.286,.084,te*1.036],[1.067,.023,.375,.068,te*1.035],[1.287,.021,.419,.04,te*1.019],[1.439,.023,.398,.038,b*.275],[1.486,.053,.367,.036,b*.16]],16);for(let[Q,fe,J]of[[.017,me,0],[.006,H,.024]])Se(m,fe,Q,[[b*.292,1.404,-.338],[b*.342,1.15,-.315],[b*.356,1.055+J,-.24],[b*.36,1.027+J,.012],[b*.355,1.03+J,.362],[b*.345,1.106+J,.436],[b*.313,1.38,.433]],12);G(m,O,b*.363,1.189,.26,.074,.008,0,i/2),G(m,W,b*.362,1.189,.26,.052,.013,0,i/2),Me(m,O,b*.367,1.189,.26,.012,.028,.028),Se(m,w,.021,[[b*.207,1.524,-.068],[b*.362,1.354,-.128],[b*.395,1.113,-.108]],6),G(m,O,b*.415,1.092,-.112,.094,.012,0,i/2),Se(m,w,.031,[[b*.183,1.47,-.302],[b*.311,1.286,-.524],[b*.258,1.202,-.715],[b*.127,1.187,-.844],[0,1.164,-.88]],9),Se(m,C,.007,[[b*.189,1.486,-.313],[b*.343,1.298,-.527],[b*.286,1.214,-.741],[b*.144,1.199,-.867],[0,1.176,-.913]],9);for(let Q=0;Q<3;Q++){let fe=.187+.084*Q;oe(m,me,[[.883,.018,.015,fe,b*.35],[.968,.011,.01,fe,b*.35],[.99,.007,.008,fe,b*.35]],7),Me(m,O,b*.35,.981,fe,.015,.018,.014,0,0,0,6)}}G(m,O,0,1.159,-.919,.055,.011),Me(m,W,0,1.158,-.915,.042,.042,.023);let Ee=[];for(let b of[-1,1])for(let te of[!0,!1]){let Q=(te?.178:.19)*b,fe=te?-.542:.579,J=f(m,te?"肩":"胯",Q,1.205,fe),N=f(J,te?"膝":"飞节",0,-.579,0),I=f(N,"蹄",0,-.565,0);Ee.push({s:b,front:te,top:J,shin:N,foot:I});let M=te?y:S;te?oe(J,M,[[-.625,.065,.067,0],[-.563,.074,.072,.008],[-.45,.058,.066,.016],[-.327,.078,.115,.04],[-.185,.11,.158,.084],[-.043,.121,.184,.014],[.115,.131,.185,.006],[.238,.087,.124,.022],[.291,.04,.049,.046]],11):oe(J,M,[[-.625,.065,.067,0],[-.564,.07,.079,.008],[-.455,.067,.099,-.034],[-.318,.097,.157,-.098],[-.211,.119,.177,-.08],[-.084,.143,.207,-.036],[.071,.149,.234,.012],[.194,.132,.208,.023],[.287,.074,.159,.047],[.307,.034,.091,.045]],12);let _=te?b<0:b>0;oe(N,A,[[-.564,.051,.062,0],[-.493,.057,.062,.023],[-.426,.046,.048,.042],[-.3,.041,.044,.027],[-.136,.047,.054,.009],[-.023,.062,.073,0],[.046,.063,.061,0]],9),_&&oe(N,$,[[-.565,.055,.067,0],[-.493,.062,.068,.023],[-.426,.052,.054,.042],[-.367,.049,.052,.036],[-.336,.047,.05,.032]],9),oe(I,pe,[[-.078,.076,.088,-.022],[-.057,.077,.09,-.02],[.012,.063,.067,.005],[.029,.048,.051,.014]],11),oe(I,P,[[-.08,.078,.09,-.022],[-.066,.079,.092,-.022]],10)}let ge=new e.MeshStandardMaterial({vertexColors:!0,roughness:.75,metalness:.012});for(let{b,p:te,n:Q,c:fe,i:J}of d){if(delete b.userData.bin,!J.length)continue;let N=new e.BufferGeometry;N.setAttribute("position",new e.Float32BufferAttribute(te,3)),N.setAttribute("normal",new e.Float32BufferAttribute(Q,3)),N.setAttribute("color",new e.Float32BufferAttribute(fe,3)),N.setIndex(J);let I=new e.Mesh(N,ge);I.name=b.name+" · 形",I.castShadow=!0,I.receiveShadow=!0,b.add(I)}d.length=0;let K=0,Y=0,ve=0,Z=new e.Vector3;function ue(b,te,Q,fe){b=Math.max(0,Math.min(b||0,.1)),Q=Math.abs(Q||0),te=te||0,fe=fe||0;let J=1-Math.exp(-b*10);Y+=(c(Q/2.1)-Y)*J,ve+=(c((Q-6)/6)-ve)*J,K=(K+b*(4.6+Math.min(Q,7)*1.02+Math.min(Q,15)*.18)*Y)%l;let N=Y*fe,I=Y*(.036*n(2*K)*(1-ve)+.08*n(K-.4)*ve);m.position.y=.004*t(te*2.26)+I-.034*Y+.016*(1-Y),m.rotation.set(.075*Y*ve*t(K),0,.105*N+.018*Y*t(K)),p.rotation.set(.02*t(1.56*te)+Y*(.073*n(K)-.08*ve),fe*.113+.035*t(te*.8),.018*t(te*.9)),g.rotation.set(-.058-.42*Y-.1*ve*t(K),-.37*N,.14*t(te*2)+.089*Y*t(K));for(let{s:M,pivot:_}of Ce)Z.set(M*.114,.245,-.754).applyQuaternion(p.quaternion).add(p.position).sub(_.position),_.rotation.x=a(Z.y,-Z.z)-a(-.128,.895),_.rotation.y=-a(Z.x,-Z.z)+a(-M*.03,.895),_.scale.z=Z.length()/.905;for(let{s:M,front:_,top:L,shin:F,foot:k}of Ee){let B=M<0?0:1,ae=_?B*i:(1-B)*i,ee=_?.53*B:i+.55*(1-B),de=K+ae+(ee-ae)*ve,Ne=Math.max(0,-n(de)),z=Y*t(de)*(.455+.24*ve),X=L.position.y+m.position.y+L.position.x*m.rotation.z-L.position.z*m.rotation.x,q=X-.08-Y*Ne*(.158+.174*ve),he=(_?-1:1)*2*o(c(r(z*z+q*q)/1.144)),ne=a(-z,q)-.494*he;L.rotation.x=ne-m.rotation.x,F.rotation.x=he,k.rotation.x=-ne-he-.47*Y*Ne}}return ue(0,0,0,0),{root:u,seat:x,update:ue}}const gardenLeafShader=`
        uniform float gardenSeason;
        float gardenSeed(vec2 origin){
          vec3 p=fract(vec3(origin.xyx)*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yzx+33.33);
          return fract((p.x+p.y)*p.z);
        }
        vec3 gardenLeaves(vec3 rgb,float kind,float seed,vec3 local){
          bool pine=kind<1.5;
          bool willow=kind>1.5&&kind<2.5;
          bool ginkgo=kind>3.5;
          float exposure=clamp(.34+local.y*.052+.17*sin(local.x*2.+local.z*.9+seed*7.),.18,1.);
          float lightness=max(rgb.r,max(rgb.g,rgb.b));
          float shade=clamp(lightness*(ginkgo?1.15:2.45),.06,1.18);
          if(gardenSeason>2.5){
            float snow=clamp(.025+exposure*.86+shade*.18,.08,.98);
            vec3 shadow=pine?rgb*vec3(.74,.83,.99):vec3(.074,.095,.11)*(.57+shade);
            return mix(shadow,vec3(.75,.84,.93),pine?snow*snow*.65:snow*snow);
          }
          if(pine)return rgb*vec3(.86,1.08,1.12);
          if(gardenSeason>1.5){
            vec3 autumn=mix(vec3(.56,.035,.016),vec3(.98,.4,.036),seed);
            if(willow)autumn=mix(vec3(.19,.29,.045),vec3(.70,.46,.08),seed);
            if(ginkgo)autumn=mix(vec3(.81,.33,.015),vec3(.99,.72,.092),seed);
            return autumn*shade*(.78+exposure*.32);
          }
          if(gardenSeason>.5)return ginkgo?vec3(.18,.39,.044)*shade:rgb;
          vec3 spring=ginkgo?vec3(.38,.56,.104)*shade:rgb*vec3(1.22,1.18,1.02);
          if(willow)return spring;
          float bloom=smoothstep(.27,.61,seed)*smoothstep(.16,.83,exposure+.12*shade);
          vec3 petals=mix(vec3(.98,.275,.38),vec3(1.,.83,.68),seed);
          return mix(spring,petals*(.56+.44*shade),bloom);
        }
        `;
        function O8(s,e){let t=Mr,n=(ge=0,K=0,Y=0)=>new t.Vector3(ge,K,Y),i=ge=>new t.Color(ge),r=2*Math.PI,{sqrt:o,sin:a,cos:l,abs:c,min:h,max:u,pow:d}=Math,f=n(0,1,0),m=(ge,K=1,Y=0)=>n(K*l(ge),Y,-K*a(ge));function x(ge){return()=>(ge=Math.imul(ge,1664525)+1013904223>>>0)/4294967296}let g=new t.Group;g.name="林苑 · 时序",s.add(g);let p={value:0};function S(ge=null,K=!1,Y=!1){let ve=new t.MeshLambertMaterial({vertexColors:!0,map:ge,side:ge?t.DoubleSide:t.FrontSide,alphaTest:ge?.39:0});return(K||Y)&&(ve.customProgramCacheKey=()=>"grove_"+ +K+"_"+ +Y,ve.onBeforeCompile=Z=>{Z.uniforms.groveT=p,Z.uniforms.gardenSeason=garden.season,
        Z.fragmentShader=gardenLeafShader+`varying vec3 gardenBillboard;
        `+Z.fragmentShader.replace("#include <color_fragment>",`
          #include <color_fragment>
          if(gardenBillboard.x<-.5){
            vec3 rgb=diffuseColor.rgb;
            float species=-gardenBillboard.x;
            bool leaf=species>3.5?rgb.g>rgb.b*3.:rgb.g>rgb.r;
            if(leaf)diffuseColor.rgb=gardenLeaves(rgb,species,gardenBillboard.y,vec3(0.,gardenBillboard.z,0.));
          }
        `),
        Z.vertexShader=gardenLeafShader+`attribute float gardenLeaf;
        varying vec3 gardenBillboard;
        uniform float groveT;
`+Z.vertexShader.replace("#include <begin_vertex>",`
          #include <begin_vertex>
          float treeSeed=gardenSeed(instanceMatrix[3].xz);
          gardenBillboard=vec3(gardenLeaf,treeSeed,position.y);
          if(gardenLeaf>.5)vColor.rgb=gardenLeaves(vColor.rgb,gardenLeaf,treeSeed,position);
          vec3 g=(instanceMatrix*vec4(position,1.)).xyz;
          float gust=sin(groveT*1.16+dot(g.xz,vec2(.143,.117))+g.y*.27);
          float wind=${Y?"min(.104, position.y*.014)":"smoothstep(1.7,9.7,position.y)*.075"};
          transformed.x+=wind*gust;
          transformed.z+=wind*.55*sin(groveT*1.57+g.z*.31+g.y*.22);
          if(abs(gardenLeaf-2.)<.1){
            float drape=1.-smoothstep(1.,6.,position.y);
            transformed.x+=drape*(.13+.12*sin(groveT*1.3+g.y*.54+g.x*.42));
            transformed.z+=.089*drape*cos(groveT*1.65+.4*g.z+.85*g.y);
          }
        `),Y&&(Z.fragmentShader=Z.fragmentShader.replace("#include <normal_fragment_begin>",`
          #include <normal_fragment_begin>
          normal = normalize(.65*normal + (viewMatrix * vec4(0.,1.,0.,0.)).xyz);
        `))}),ve}let y=(ge,K)=>ge.clone().multiplyScalar(K);class v{constructor(){this.p=[],this.c=[],this.uv=[],this.ind=[]}vertex(K,Y,ve=0,Z=0){return this.p.push(K.x,K.y,K.z),this.c.push(Y.r,Y.g,Y.b),this.uv.push(ve,Z),this.p.length/3-1}tri(K,Y,ve){this.ind.push(K,Y,ve)}join(K,Y){let ve=K.length;for(let Z=0;Z<ve;Z++){let ue=(Z+1)%ve;this.tri(K[Z],K[ue],Y[Z]),this.tri(Y[Z],K[ue],Y[ue])}}card(K,Y,ve,Z,ue,b=0,te=1,Q=1){let fe=ve.clone().multiplyScalar(Q),J=this.vertex(K.clone().sub(ve),Z,b,0),N=this.vertex(K.clone().add(ve),Z,te,0),I=this.vertex(Y.clone().add(fe),ue,te,1),M=this.vertex(Y.clone().sub(fe),ue,b,1);this.tri(J,N,I),this.tri(J,I,M)}tube(K,Y,ve,Z){let ue,b=n(1,0,0);for(let te=0;te<K.length;te++){let Q=K[h(te+1,K.length-1)].clone().sub(K[u(0,te-1)]).normalize(),fe=Q.clone().cross(b);fe.lengthSq()<.001&&fe.copy(Q).cross(n(0,0,1)),fe.normalize(),b=fe.clone().cross(Q);let J=[];for(let N=0;N<ve;N++){let I=r*N/ve,M=Y[te]*(1+.08*a(N*2.7)),_=K[te].clone().addScaledVector(b,M*l(I)).addScaledVector(fe,M*a(I));J.push(this.vertex(_,y(Z,.86+.16*l(N*11)+.08*te)))}ue&&this.join(ue,J),ue=J}}crown(K,Y,ve,Z,ue,b,te,Q,fe){let J=null,N=m(Z,Y),I=m(Z+Math.PI*.5,Y*ue),M=this.vertex(K.clone().addScaledVector(f,-.72*ve),b),_=this.vertex(K.clone().addScaledVector(f,ve).addScaledVector(N,.07),te);for(let L of Q>6?[-.39,.09,.56]:[-.2,.41]){let F=[];for(let k=0;k<Q;k++){let B=(k+.21*L)*r/Q,ae=(.86+.32*fe())*(1-.84*L*L),ee=K.clone().addScaledVector(N,l(B)*ae).addScaledVector(I,a(B)*ae).addScaledVector(f,ve*(L+.28*(fe()-.5))),de=b.clone().lerp(te,u(0,L+.42)).multiplyScalar(.82+.36*fe());F.push(this.vertex(ee,de))}if(J)this.join(J,F);else for(let k=0;k<Q;k++)this.tri(M,F[(k+1)%Q],F[k]);J=F}for(let L=0;L<Q;L++)this.tri(J[L],J[(L+1)%Q],_)}geometry(){let K=new t.BufferGeometry;return K.setAttribute("position",new t.Float32BufferAttribute(this.p,3)),K.setAttribute("color",new t.Float32BufferAttribute(this.c,3)),K.setAttribute("uv",new t.Float32BufferAttribute(this.uv,2)),K.setIndex(this.ind),K.computeVertexNormals(),K.computeBoundingSphere(),K}}function T(ge,K,Y){if(typeof document>"u")return null;let ve=document.createElement("canvas");ve.width=ge,ve.height=K;let Z=ve.getContext("2d");Y(Z);let ue=new t.CanvasTexture(ve);return ue.colorSpace=t.SRGBColorSpace,ue}function A(ge,K){let Y=x(831+ge*45+K*42);return T(256,256,ve=>{ve.lineCap="round";for(let Z=0;Z<(ge?8:19);Z++){let ue=(Z-.5)*2.4,b=ge?24+206*Y():128+(Y()-.5)*32,te=ge?0:147+24*Y(),Q=ge?49*(Y()-.5):l(ue)*(70+42*Y()),fe=ge?156+97*Y():a(ue)*(45+26*Y())-54,J=(Y()-.5)*30;ve.lineWidth=2,ve.strokeStyle="#b5b5b5",ve.beginPath(),ve.moveTo(b,te),ve.quadraticCurveTo(b+Q*.5+J*.5,te+fe*.5,b+Q,te+fe),ve.stroke();for(let N=0;N<23;N++){let I=(N+Y())/23,M=135+(111*Y()|0),_=b+Q*I+J*I*(1-I),L=te+fe*I;ve.fillStyle="rgb("+M+","+M+","+M+")";let F=N%2?1:-1,k=ge?1.57+F*(.3+Y()*.5):Math.atan2(fe,Q)+F*(.25+Y()*.87),B=(ge?6:8)+Y()*(K?10:6);ve.beginPath(),ve.ellipse(_+l(k)*B*.8,L+a(k)*B*.8,B,K?1.8:ge?2.2:5.2,k,0,r),ve.fill()}}})}let P=S(woodlandSpray(0),!0,!0),D=S(woodlandSpray(1),!0,!0),E=S(woodlandSpray(2),!0,!0),w=S(null,!0),C=stoneCoat(S()),O={pine:[193,9.45,10,3.27,2444094,5473626,6901565],willow:[217,7.85,10,3.12,4220716,10598992,6115388],elm:[335,10.1,11,3.04,3300153,8956236,6901300],autumn:[492,11.3,13,2.32,11755801,16762169,6639673]};// Common geometry for garden specimens and wild groves. Keep all leaf
// texture creation outside the frame loop. Values here are luminance
// multipliers; light, season and the tree's individual colour come from S.
function woodlandSpray(kind){
  const rnd=x(796+kind*37),PI=Math.PI, TAU=2*PI;
  const texture=T(384,384,ctx=>{
    const tint=v=>{let k=Math.min(255,Math.max(0,v|0));return 'rgb('+k+','+k+','+k+')'};
    function tip(cx,cy,len,width,ang,tone){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.quadraticCurveTo(len*.44,-width,len,0);
      ctx.quadraticCurveTo(len*.6,width*.81,0,0);
      ctx.fillStyle=tint(tone);ctx.fill();
      if(width>6){
        ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.44,-width,len,0);
        ctx.fillStyle=tint(tone+21);ctx.fill()
      }
      ctx.restore()
    }
    function twig(ax,ay,bx,by,w,tone){
      ctx.strokeStyle=tint(tone);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
    }
    ctx.lineCap='round';
    if(kind===2){
      // Long willow stems with alternately placed lanceolate leaves.
      for(let j=0;j<7;j++){
        const a=42+46*j+rnd()*14,len=198+rnd()*172,f=rnd()*4,lean=(rnd()-.5)*38;
        let px=a,py=0;
        for(let k=1;k<=30;k++){
          let u=k/30,bx=a+Math.sin(u*5+f)*13+lean*u,by=len*u;
          twig(px,py,bx,by,2.8-u*1.7,155);
          let turn=(j+k)%2?1:-1;
          tip(bx,by,14+rnd()*15,9+rnd()*7,PI/2+turn*(.58+.59*rnd()),175+70*rnd());
          px=bx;py=by;
        }
      }
      return
    }
    const needle=kind===1,buds=[];
    for(let i=0;i<19;i++){
      const a=i*2.39996,s=.64+.34*rnd(),dx=Math.cos(a)*166*s,dy=Math.sin(a)*122*s-47;
      let bx=192+dx,by=232+dy;
      twig(192,232,bx,by,3,145);
      for(let j=1;j<=6;j++){
        const k=j/6,d=Math.atan2(dy,dx)+(j%2?1:-1)*(.37+.64*rnd());
        const px=192+dx*k,py=232+dy*k;
        let ex=px+Math.cos(d)*26,ey=py+Math.sin(d)*26;
        twig(px,py,ex,ey,1.7,152);
        const v=167+53*rnd()+(232-ey)*.14;
        if(needle){
          for(let h=0;h<12;h++){
            const theta=d+(h-5.5)*.19;
            tip(ex,ey,13+rnd()*23,3.2+rnd()*3,theta,v+28*rnd());
          }
        }else{
          if(j===5||j===3&&i%2===0)buds.push([ex,ey]);
          for(let h=0;h<5;h++){
            const theta=d+(h-2)*1.25;
            tip(ex,ey,13+rnd()*18,12+rnd()*13,theta,v+23*rnd());
          }
        }
      }
    }
    // Encode petal positions in R - B and ordinary greyscale in G. This
    // lets us turn blossoms on and off without duplicating the foliage.
    for(const [x0,y0] of buds){
      const radius=5+rnd()*6;
      for(let k=0;k<5;k++){
        const a=k*TAU/5;
        ctx.fillStyle='rgb(255,'+(177+rnd()*76|0)+',75)';
        ctx.beginPath();
        ctx.ellipse(x0+Math.cos(a)*radius*.65,y0+Math.sin(a)*radius*.65,radius*.65,radius*.46,a,0,TAU);
        ctx.fill()
      }
      ctx.fillStyle='rgb(255,133,5)';
      ctx.beginPath();ctx.arc(x0,y0,radius*.31,0,TAU);ctx.fill()
    }
  });
  if(texture)texture.anisotropy=2;
  return texture;
}
function woodlandGrain(mat){
  const random=x(23229);
  // R contains the dappled foliage, G contains furrows in the bark.
  const relief=T(512,512,ctx=>{
    ctx.fillStyle='#888800';ctx.fillRect(0,0,512,512);
    function wrap(a,b,w,h,fn){
      const dx=a<w?512:a>512-w?-512:0,dy=b<h?512:b>512-h?-512:0;
      fn(a,b);if(dx)fn(a+dx,b);if(dy)fn(a,b+dy);if(dx&&dy)fn(a+dx,b+dy);
    }
    for(let i=0;i<4400;i++){
      const a=random()*512,b=random()*512,r=(i<120?29:i<900?11:4)*(.71+random());
      let ang=random()*Math.PI;
      ctx.fillStyle='rgb('+(40+random()*213|0)+',128,0)';
      wrap(a,b,r,r,(u,v)=>{ctx.beginPath();ctx.ellipse(u,v,r,r*.6,ang,0,Math.PI*2);ctx.fill()});
    }
    ctx.globalCompositeOperation='lighten';
    ctx.lineCap='round';
    for(let i=0;i<1600;i++){
      let a=random()*512,b=random()*512,w=1+random()*4,l=16+random()*87,bend=random()*18-9;
      ctx.lineWidth=w;ctx.strokeStyle='rgb(0,'+(124+random()*131|0)+',0)';
      wrap(a,b,14,l+5,(u,v)=>{
        ctx.beginPath();ctx.moveTo(u,v);ctx.bezierCurveTo(u+bend,v+l*.3,u-bend,v+l*.8,u,v+l);ctx.stroke();
      });
    }
  });
  if(relief){relief.colorSpace=t.NoColorSpace;relief.wrapS=relief.wrapT=t.RepeatWrapping;relief.anisotropy=2}
  const old=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'woodland.relief';
  mat.onBeforeCompile=shader=>{
    old(shader);
    shader.uniforms.woodAtlas={value:relief};
    shader.vertexShader='varying vec3 woodPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      woodPoint=position;
    `);
    shader.fragmentShader='varying vec3 woodPoint;uniform sampler2D woodAtlas;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 scale=woodPoint;
      bool bark=gardenBillboard.x<.5;
      vec2 st=bark?vec2(scale.x*.66+scale.z*.37,scale.y*.36):
             vec2(scale.x+.38*scale.y,scale.z*.94-.73*scale.y)*.31;
      vec2 gr=texture2D(woodAtlas,st).rg;
      float coeff=bark?.29+gr.g*.99:.54+.84*gr.r;
      diffuseColor.rgb*=mix(coeff,1.,smoothstep(26.,92.,length(vViewPosition)));
    `)
  }
}
woodlandGrain(w);
function woodlandBuds(mat){
  const previous=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'woodland.buds';
  mat.onBeforeCompile=shader=>{
    previous(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      #ifdef USE_MAP
        diffuseColor.rgb=vec3(sampledDiffuseColor.g);
      #endif
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      #ifdef USE_MAP
        if(gardenSeason<.5 && gardenBillboard.y>.27){
          float flower=smoothstep(.12,.72,sampledDiffuseColor.r-sampledDiffuseColor.b);
          vec3 blossom=mix(vec3(.96,.22,.31),vec3(1.,.93,.86),sampledDiffuseColor.g);
          diffuseColor.rgb=mix(diffuseColor.rgb,blossom,flower*smoothstep(.27,.61,gardenBillboard.y));
        }
      #endif
    `);
  }
}
woodlandBuds(P);

function H(ge){let[K,Y,ve,Z,ue,b,te]=O[ge],Q=i(ue),fe=i(b),J=i(te),N=x(K),I=ge==="pine",M=ge==="willow",_=ge==="autumn",L=I?[n(0,-.7,0),n(-.11,.6,0),n(.06,2,-.12),n(.64,3.3,-.25),n(.91,4.1,-.26),n(.66,5.48,.03),n(.72,6.62,-.1),n(1.42,7.98,-.3),n(1.57,8.9,-.08)]:[n(0,-.75,0),n(.02,.7,-.05),n(-.13,1.91,.14),n(.08,Y*.33,.21),n(.24,Y*.46,.05),n(.39,Y*.63,-.17),n(.08,Y*.71,-.09),n(.11,Y*.8,.11),n(.27,Y*.9,.16)],F=[];for(let k=0;k<ve;k++){let B=k/(ve-1),ae=k*2.39996+.31+.29*N(),ee=L[2+Math.floor(B*5.99)],de=Z*(.78+.32*N())*(1-(M?.49:_?.82:.74)*B*B),Ne=ee.clone().add(m(ae,de));Ne.y=(I?3.8:M?5.25:_?4.22:4.81)*(1-B)+B*(Y-(I?.12:1.1))+.44*(N()-.5);let z=ee.clone().lerp(Ne,.53).add(m(ae+1.57,.15+.21*N(),I?-.38:.29)),X=z.clone().lerp(Ne,.44).add(m(ae+1.7,.82+.29*N(),I?.29:-.34)),q=(I?1.85:M?1.58:_?1.15:1.75)*(.9+.22*N())*(1-.22*B*B),he=(I?.59:M?1.04:_?1.44:1.47)*(.82+.29*N()),ne=.79+.38*N()+B*.1;F.push({s:ee,mid:z,end:Ne,fork:X,a:ae,r:q,thick:he,t:B,lo:y(Q,ne),hi:y(fe,ne)})}return{seed:K,axis:L,branches:F,pine:I,willow:M,gingko:_,low:Q,high:fe,woodColor:J}}function $(ge,K){let{seed:Y,axis:ve,branches:Z,pine:ue,willow:b,gingko:te,low:Q,high:fe,woodColor:J}=ge,N=new v,I=new v,M=new v,_=x(Y+73),L=[.5,.34,.29,.24,.19,.151,.107,.074,.025];if(N.tube(ve,L,K?8:4,J),K)for(let k=0;k<6;k++){let B=r*k/6;N.tube([n(0,.68,0),m(B,.48,.19),m(B,1.2,-.12)],[.18,.127,.015],4,J)}for(let k of Z){let{s:B,mid:ae,end:ee,fork:de,a:Ne,r:z,thick:X,t:q,lo:he,hi:ne}=k;if(N.tube(K?[B,ae,ee]:[B,ee],K?[.148-.075*q,.096-.039*q,.03]:[.13-.058*q,.03],K?5:3,J),K&&N.tube([ae,de],[.077,.021],4,J),N.crown(ee,z*.82,X*.79,Ne,.81,he,ne,K?9:6,_),
            N.crown(de,z*.59,X*.55,Ne+1.47,.8,he,ne,K?7:4,_),true)
          for(let Re=0;Re<(K?15:5);Re++){let De=Ne+Re*2.39996,ze=_()*.98-.41,primary=Re<(K?10:4),V=(primary?ee:de).clone().add(m(De,z*(primary?.78:.54)*(.7+.47*_()),X*ze)),
          Ae=(K?.72:.94)*z*(.68+.47*_()),ce=X*(ue?1.63:1.49);I.card(V.clone().addScaledVector(f,-ce*.49),V.clone().add(m(De,.24+_()*.65,ce*.59)),m(De+1.57,Ae),he.clone().lerp(ne,.49),y(ne,1.26+ze*.61))}if(b)for(let Re=0;Re<(K?8:4);Re++){let De=Ne+Re*2.4,ze=ee.clone().add(m(De,z*(.71+.22*_()),.14)),V=h(ze.y-.53,2.72+4.1*_()),Ae=ze.clone().add(m(De,.34+_()*.51,-V)),ce=he.clone().lerp(ne,.2+.8*_());M.card(Ae,ze,m(De+1.57,K?.44:.58),ce,y(ce,1.43),0,1,1.23)}}let F=[[N,w]];return F.push([I,ue?D:P]),b&&F.push([M,E]),F}function pe(ge){let{axis:K,branches:Y,seed:ve,woodColor:Z,willow:ue}=ge,b=new v,te=i(16777215),Q=T(768,256,J=>{let N=x(ve+88),I=256/14;for(let M=0;M<3;M++){J.save(),J.translate(M*256,0),J.beginPath(),J.rect(0,0,256,256),J.clip();let _=F=>[128+(M===1?F.z:F.x)*I,M===2?128-F.z*I:(13-F.y)*I],L=(F,k,B)=>{J.strokeStyle=B.getStyle(),J.lineCap="round",J.lineWidth=k,J.beginPath(),F.forEach((ae,ee)=>{let[de,Ne]=_(ae);ee?J.lineTo(de,Ne):J.moveTo(de,Ne)}),J.stroke()};for(let F=1;F<K.length;F++)L([K[F-1],K[F]],15-F*1.66,Z);for(let F of Y)L([F.s,F.mid,F.end],2.6,Z);for(let F of Y){let{end:k,fork:B,a:ae,r:ee,thick:de,hi:Ne,lo:z}=F;if(ue)for(let X=0;X<15;X++){let q=ae+2.4*X,he=k.clone().add(m(q,ee*N())),ne=he.clone().add(m(q,.32+N()*.6,-h(he.y-.75,2.25+3.8*N())));L([he,he.clone().lerp(ne,.6).add(m(ae,.19)),ne],1.8+1.7*N(),z.clone().lerp(Ne,.12+.84*N()))}for(let[X,q]of[[B,.74],[k,1]]){let[he,ne]=_(X),Re=I*q*ee,De=I*q*(M===2?ee*.9:de),ze=.13*l(ae);for(let V=0;V<28;V++){let Ae=V*2.4,ce=V===0?0:.31+.57*N(),be=he+ce*l(Ae)*Re,Ie=ne+ce*a(Ae)*De,Ue=u(.06,h(1,.48-.47*ce*a(Ae)+N()*.26));J.fillStyle=z.clone().lerp(Ne,Ue).getStyle();let Ge=V===0?.81:.2+N()*.24;J.beginPath(),J.ellipse(be,Ie,Re*Ge,De*Ge,ze,0,r),J.fill()}}}J.restore()}});b.card(n(0,-1,0),n(0,13,0),n(7,0,0),te,te,0,1/3),b.card(n(0,-1,0),n(0,13,0),n(0,0,7),te,te,1/3,2/3),b.card(n(0,6.3,-7),n(0,6.3,7),n(7,0,0),te,te,2/3,1);let fe=S(Q,!1,!0);return[[b,fe]]}function re(ge){let K=new v,Y=x(712),ve=i(7368544),Z=i(11906968),ue=[[-1.26,.06,1.9,.66,.18],[-.65,.35,3.34,.59,-.33],[.13,.24,1.29,.46,.02],[.92,.05,2.85,.64,-.32],[1.48,-.15,1.14,.87,.12],[-.33,-.58,1.1,.75,.3],[.29,-.74,.52,.56,.39]];for(let[b,te,Q,fe,J]of ue.slice(0,[7,6,5][ge])){let N=[14,7,4][ge],I=[14,4,1][ge],M=null;for(let _=0;_<=I;_++){let L=_/I,F=[],k=fe*(1.09-L*.33+.21*a(9.1*L+b*8))*(1-.5*d(L,8)),B=n(b+L*J+.12*a(L*7+te*4),Q*L-.26,te+.13*l(L*8+b));for(let ae=0;ae<N;ae++){let ee=r*ae/N,de=B.clone().add(m(ee,k*(.75+.39*Y()+.2*l(ee*3+L*3)),.2*Y()-.09));F.push(K.vertex(de,y(ve.clone().lerp(Z,L),.68+.48*Y())))}M&&K.join(M,F),M=F}for(let _=2;_<N;_++)K.tri(M[0],M[_-1],M[_])}return ge<2&&K.tube([n(-.84,2.31,.19),n(-.33,2.58,.26),n(.39,2.37,.09),n(.75,1.88,.09)],[.36,.31,.36,.32],ge?4:7,Z),[[K,C]]}function j(){let ge=new v,K=x(2026);for(let Y=0;Y<20;Y++){let ve=Y*2.39996,Z=m(ve,.42+K()*1.55,-.14),ue=i(5072943);for(let b=0;b<6;b++){let te=ve+b*1.1,Q=.4+.54*K(),fe=.026+.046*K(),J=Z.clone().add(m(te,.2*K())),N=J.clone().add(m(te,Q*.51,Q)),I=i(K()>.2?11191131:12957288),M=m(te+1.57,fe),_=ge.vertex(J.clone().sub(M),ue);ge.vertex(J.clone().add(M),ue),ge.vertex(N,I),ge.tri(_,_+1,_+2)}}return ge}function seasonalGeometry(buffer,material,species,lod){
          const geometry=buffer.geometry();
          if(species==="rock")return geometry;
          const code={pine:1,willow:2,elm:3,autumn:4}[species];
          const colors=geometry.getAttribute("color");
          const marks=new Int8Array(colors.count);
          if(buffer!==W){
            if(lod===2)marks.fill(-code);
            else if(material!==w)marks.fill(code);
            else for(let vertex=0;vertex<colors.count;vertex++){
              const red=colors.getX(vertex),green=colors.getY(vertex),blue=colors.getZ(vertex);
              if(code===4?green>blue*3.0:green>red)marks[vertex]=code;
            }
          }
          geometry.setAttribute("gardenLeaf",new t.BufferAttribute(marks,1));
          return geometry;
        }
        let W=j(),me=S(null,!1,!0);me.side=t.DoubleSide;let le=[],xe=new Map,Me=(ge,K)=>Math.floor(ge*.25)+Math.floor(K*.25)*4096;function Se(ge,K,Y,ve){let Z=xe.get(Me(ge,K));if(Z){for(let ue of Z)if(Y<ue.h&&(ge-ue.x)**2+(K-ue.z)**2<(ue.r+(ve?.16:0))**2)return!0}return!1}for(let ge of Object.keys(e)){if(ge!=="rock"&&!O[ge])continue;let K=ge==="rock",Y=K?e[ge]:e[ge].map(a=>Math.abs(a[0]-101.52)<.07&&Math.abs(a[1]-87.42)<.07?[97.32,81.75,...a.slice(2)]:a).filter(a=>Math.abs(a[0]-62.57)>7.94||Math.abs(a[1]-86.16)>7.17),ve=K?null:H(ge),Z=K?[re(0),re(1),re(2)]:[$(ve,!0),$(ve,!1),pe(ve)];K||Z[0].push([W,me]);let ue=Z.map((fe,J)=>fe.map(([N,I])=>{let M=h(Y.length,[140,495,Y.length][J]),_=new t.InstancedMesh(seasonalGeometry(N,I,ge,J),I,M);return _.name=(K?"岸石":ge)+" · "+J,_.castShadow=J===0&&(I===w||I===C),_.receiveShadow=J===0,_.frustumCulled=!1,_.count=0,_.visible=!1,_.instanceMatrix.setUsage(t.DynamicDrawUsage),_.instanceColor=new t.InstancedBufferAttribute(new Float32Array(M*3),3),_.instanceColor.setUsage(t.DynamicDrawUsage),g.add(_),_})),b=new Float32Array(Y.length*19),te=new t.Matrix4,Q=x(163);for(let fe=0,J=0;fe<Y.length;fe++,J+=19){let[N,I,M,_,L,F]=Y[fe];te.makeRotationY(_).scale(n(L,F,L)),te.setPosition(N,M,-I);let k={x:N,z:-I,r:K?L*.85+.14:L*.245+.19,h:M+(K?F*1.74:F*4)};if(!Y[fe][6])for(let ee=Math.floor((N-1.4)*.25);ee<=Math.floor((N+1.4)*.25);ee++)for(let de=Math.floor((-I-1.4)*.25);de<=Math.floor((-I+1.4)*.25);de++){let Ne=ee+de*4096;xe.has(Ne)||xe.set(Ne,[]),xe.get(Ne).push(k)}te.toArray(b,J);let B=.75+.4*Q(),ae=(Q()-.5)*(K?.06:.3);b[J+16]=B+ae,b[J+17]=B,b[J+18]=B-ae*.75}le.push({rock:K,arr:b,batches:ue,trees:Y})}let G=1/0,oe=1/0,Ce=-1;function Ee(ge,K,Y,ve=1){p.value=K;let Z=Y.x,ue=Y.z;if(!(ve===Ce&&(Z-G)**2+(ue-oe)**2<16)){Ce=ve,G=Z,oe=ue;const atFair=market.closeBy();for(let{rock:b,arr:te,batches:Q,trees}of le){let fe=[0,0,0];for(let J=0;J<te.length;J+=19){let N=te[J+12]-Z,I=te[J+14]-ue,M=N*N+I*I;if(M>(ve===0?b?25e3:87e3:b?82500:220900)||atFair&&trees[J/19][6]===2)continue;let _=M<(ve===0?530:1764)?0:M<(ve===0?5600:16900)?1:2,L=Q[_][0],F=fe[_]++;if(F>=L.instanceMatrix.count)continue;let k=L.instanceMatrix.array,B=L.instanceColor.array;for(let ae=0;ae<16;ae++)k[F*16+ae]=te[J+ae];for(let ae=0;ae<3;ae++)B[F*3+ae]=te[J+16+ae]}for(let J=0;J<3;J++){let N=Q[J][0],I=h(N.instanceMatrix.count,fe[J]);for(let M of Q[J])if(M.count=I,M.visible=!!I,!!I){M!==N&&(M.instanceMatrix.array.set(N.instanceMatrix.array.subarray(0,I*16)),M.instanceColor.array.set(N.instanceColor.array.subarray(0,I*3)));for(let _ of[M.instanceMatrix,M.instanceColor])_.clearUpdateRanges(),_.addUpdateRange(0,_.itemSize*I),_.needsUpdate=!0}}}}}return{update:Ee,blocked:Se,root:g}}function B8(s,e,t){let n=Mr,i=Math.PI,r=g=>Math.abs(Math.sin(g*321.2)*7731.31)%1,o=[];function a(g,p,S,y,v,T,A,P,D,E,w=0){let C=o.length;o.push({id:C,name:S,outfit:y,prop:v,x:(g-495)*2.82+T,z:(p-368)*2.82+A,dx:P,dz:D,lines:E,level:w,reader:0,dir:1,halt:.15+r(C+3)*2.4,speed:0,progress:0,angle:Math.atan2(-P,-D),ready:!1})}a(260,460,"画徒 · 阿青",3,"scroll",3.7,36.6,4.1,0,["正殿那块匾，得从右往左读。再往前几步，就能看清金线了。","要把两翼都收进画里，试试退到身后那道宫门前。","我的师父爱画水。他说，福海里藏着三座仙山。"]),a(260,460,"掌灯人 · 老叶",1,"lamp",-8.8,30.8,0,11.8,["我拿着小灯挨个儿看，哪盏宫灯的灯纸破了，就早早补上。","看那台阶两旁，灯座上的铜色叫日头一照，亮得跟金子似的。"]),a(260,460,"石匠 · 周师傅",2,"book",-4.7,89.5,0,11,["脚下这条路一直朝北，过御河就是二宫门。","平桥看起来简单，几块条石一接，石缝得成一条线。"]),a(260,460,"值事 · 梁安",3,"lamp",5,131,0,10,["大宫门左右各蹲着一只铜狮，你瞧见了么？","走到最南边，正对宫门的那堵就是影壁。"]),a(260,460,"漆工 · 润生",1,"book",-4.9,315,-11,0,["刚刷过漆的影壁，远看匀净，近看才见得出一层一层的颜色。","你顺着这条直道往北看，能望见园门。"]),a(539,251,"船家 · 沈伯",1,"lamp",5.4,42.1,7.4,0,["这儿是蓬岛瑶台的南埠。小船挨着石阶就好，可别往画舫边上挤。","往东南走是石拱桥，往西北走是曲桥。你想去哪座小岛？","走远些再回头看，三座岛才摆得开。"]),a(539,251,"乐师 · 松年",2,"scroll",-5.8,15.7,-8.5,0,["我在这儿调弦，隔着水，连最轻的一声都能飘到对岸。","东边是畅襟楼，我常从楼下绕到桥头去。"]),a(539,251,"园丁 · 秋实",3,"basket",-62,-62.4,4,0,["你从曲桥绕过来，一路可曾数过拐了几道弯？","这岛上的树长得密，接秀山房前头倒是凉快得很。"]),a(155,295,"木匠 · 何师傅",1,"book",33.3,-4.7,3,0,["这座水殿一共三十三间，沿着檐廊一拐，窗外就是另一面水。","若能从高处往下瞧，这四道折过去的屋脊就看得分明了。"]),a(365,348,"采莲人 · 菱香",2,"basket",49.3,1.9,5,0,["别只顾着往桥上走。贴着水面看，荷花刚好开在桥洞里。","这桥有九孔，中间最大。两头的牌坊叫金鳌和玉蝀。"]),a(365,348,"园丁 · 冯叔",1,"basket",-49.8,-1.9,-6,0,["一场风过来，先动的是荷叶，跟着才闻见花香。","想看整座桥，就沿着岸往旁边多走几步。"]),a(722,226,"花匠 · 秀云",2,"basket",7.3,35.7,5,-1.3,["这些盆树都摆在外圈。我每天绕着圆台走一趟，就知道哪盆缺了水。","上面还有一层圆台。从牌坊下往里看，三层檐子正好叠在一处。"],.86),a(722,226,"书吏 · 沈墨",3,"book",-19.4,-2.4,4,0,["要画海岳开襟，先在纸上画两个同心圆。","四座方亭落在四角，旁边的廊子却弯得像一张弓。"],2.6),a(757,108,"水工 · 石泉",1,"book",-43.6,-4.4,0,-7,["看池子后边，左右各有六座生肖像，你能找齐么？","顺着弧形石阶往上看，水槽就藏在栏杆旁。"]),a(798,107,"铜匠 · 许爷",3,"scroll",5.1,21,0,6,["当心前头的水花。池心那头鹿抬着角，两旁的猎狗全朝它奔去。","站到南边的屏座前，鹿、石龛和远瀛观的圆窗恰好排成一线。"]),a(678,136,"绣工 · 素绫",2,"scroll",6,24,4.9,0,["我来描谐奇趣的池沿。你看这一圈，像不像一朵海棠？","把两边八角楼的轮廓绣上去，这幅屏风就齐了。"]),a(678,79,"引路人 · 观棋",3,"lamp",3.8,46.2,5.3,0,["想进黄花阵？从南门进去，沿正中直走，先留心第一圈墙的缺口。","别一直绕着一圈跑。记住每道缺口朝哪边开，尽头是座八方亭。"]),a(257,393,"绘图师 · 砚之",3,"scroll",19.3,9,0,13,["沿着后湖找，几处院子散在水边，合起来才是九洲。","从九洲清晏往东走，便朝着曲院风荷去了。"]),a(352,253,"茶商 · 卢掌柜",1,"basket",6.6,-2.4,14.7,0,["沿着这条街走，两边的廊下最适合摆摊。小心别碰翻了我的竹篓。","再往南走，还有一处买卖街。"]),a(806,264,"藏书人 · 墨白",3,"book",-6.6,7.7,0,14.3,["一张书页受了潮，就得摊在背阴处慢慢晾。","你从含经堂向西北望，湖心那几层金瓦就是海岳开襟。"]),a(742,525,"园丁 · 石榴",2,"basket",5.9,7.2,0,13,["敷春堂前的花得一早浇。等到日头高了，我就去南湖边歇脚。","一直向南，出了这片院子，还能去迎晖殿看看。"]),a(743,620,"引路人 · 平生",1,"lamp",3.8,.8,5.2,0,["这里是绮春园。入了宫门往北，先是迎晖殿，再往前就是敷春堂。","要去正觉寺，出了院子往西北找。"]),a(663,594,"抄经人 · 明远",3,"book",-5,8.6,0,10.4,["正觉寺里安静，连纸上落了一粒沙，我也听得见。","寺的西边有问月楼。入夜后往那边散散步，倒是清静。"]);let l={};function c(g){if(l[g])return l[g].clone();let p=[],S=[],y=[];function v(O,H,$=0,pe=0,re=0,j=0,W=0){O.rotateX(W).rotateZ(j).translate(pe,$,re);let me=O.index?O.toNonIndexed():O;p.push(...me.attributes.position.array),S.push(...me.attributes.normal.array);let le=new n.Color(H);for(let xe=0;xe<me.attributes.position.count;xe++)y.push(le.r,le.g,le.b);me!==O&&me.dispose(),O.dispose()}let T=6501406,A=15510865,P=13121572,D=(O,H,$,pe,re=0,j=0,W=0,me=0)=>v(new n.CylinderGeometry(O,H,$,12),pe,re,j,W,me),E=(O,H,$,pe)=>v(new n.TorusGeometry(O,H,4,12,i),$,pe);if(g==="lamp"){E(.068,.007,T,-.069),D(.065,.065,.035,A,-.081),D(.074,.114,.078,16746306,-.127),D(.114,.114,.114,16009507,-.218),D(.114,.074,.074,P,-.31);for(let O=0;O<8;O++){let H=O*i/4;D(.005,.005,.119,A,-.217,.113*Math.cos(H),.113*Math.sin(H))}for(let O of[-.166,-.274])D(.117,.117,.011,A,O);D(.072,.072,.031,A,-.35),D(.016,.033,.113,P,-.42)}else if(g==="scroll"){D(.034,.034,.501,16772040,0,0,0,.2);for(let O of[-1,1])D(.037,.037,.03,A,O*.233,-.047*O,0,.2),D(.016,.016,.061,T,O*.267,-.054*O,0,.2),D(.036,.036,.029,P,O*.089,-.018*O,0,.2)}else if(g==="basket"){E(.153,.011,T,-.154),D(.176,.134,.169,12547890,-.241);for(let O=0;O<5;O++)D(.18-O*.009,.18-O*.009,.012,O%2?9261099:A,-.158-O*.039);for(let O=0;O<7;O++){let H=O*i*2/7;v(new n.IcosahedronGeometry(.055,0),O%2?15641717:12602435,-.132,.102*Math.sin(H),.102*Math.cos(H))}v(new n.IcosahedronGeometry(.07,0),15183945,-.129)}else{v(new n.BoxGeometry(.039,.24,.17),16772542,-.099);for(let O of[-1,1])v(new n.BoxGeometry(.008,.247,.18),2508640,-.099,O*.023),v(new n.BoxGeometry(.01,.109,.036),16771510,-.064,O*.026,-.043);for(let O=0;O<4;O++)v(new n.BoxGeometry(.059,.008,.023),A,-.013-O*.058,0,.079)}let w=new n.BufferGeometry;for(let[O,H]of[["position",p],["normal",S],["color",y]])w.setAttribute(O,new n.Float32BufferAttribute(H,3));let C=new n.Mesh(w,new n.MeshStandardMaterial({vertexColors:!0,roughness:.8,emissive:g==="lamp"?6297096:0}));return C.castShadow=!0,C.receiveShadow=!0,l[g]=C,C.clone()}let h=new Map;function u(g){if(h.has(g))return h.get(g);let{root:p,update:S}=t(g),y=new n.Group;p.scale.setScalar(gardenStride.scale);y.position.set(.006,-.32,-.013);let v;p.traverse(A=>{A.name==="护腕"&&(v=A)}),v?v.add(y):(p.add(y),y.position.set(.3,.82,-.08));let T={root:p,update:S,hand:y,inv:new n.Quaternion,id:-1};return s.add(p),h.set(g,T),T}function d(g){g.ready=!0;let p=g.dx,S=g.dz,y=Math.hypot(p,S),v=p/y,T=S/y,A=0;for(let P of[0,.64,-.64,1.19,-1.19]){let D=0;for(let E=0;E<=Math.ceil(y/.22);E++){let w=Math.min(y,E*.22),C=!0;for(let O of[0,.3,-.3]){let H=e(g.x+w*v-(P+O)*T,g.z+w*T+(P+O)*v);if(!Number.isFinite(H)||Math.abs(H-g.level)>.24){C=!1;break}}if(!C){D=0;continue}if(++D>A){A=D;let O=Math.max(0,(E-D+1)*.22);g.sx=g.x+O*v-P*T,g.sz=g.z+O*T+P*v,g.length=w-O}}if(A*.22>=y*.73)break}g.ok=A>2,g.ok&&(g.ux=v,g.uz=T,g.progress=g.length*r(g.id+11)*.58,g.px=g.sx+v*g.progress,g.pz=g.sz+T*g.progress,g.py=e(g.px,g.pz))}function f(g,p){let S=p.x-g.px,y=p.z-g.pz;for(let v=.1;v<.98;v+=.08)if(e(g.px+S*v,g.pz+y*v)>g.py+(p.y-g.py)*v+1.16)return!1;return!0}let m=null;function x(g,p,S){g=Math.min(.1,Math.max(0,g)),m=null;for(let v of h.values())v.root.visible=!1;let y=[];for(let v of o){if(Math.abs(S.x-v.x)>72||Math.abs(S.z-v.z)>72||(v.ready||d(v),!v.ok))continue;let T=S.x-v.px,A=S.y-v.py,P=S.z-v.pz;v.d2=T*T+P*P+A*A,v.d2<3025&&y.push(v)}y.sort((v,T)=>v.d2-T.d2);for(let v=0;v<Math.min(3,y.length);v++){let T=y[v],A=T.outfit;for(;h.get(A)?.root.visible;)A=A%3+1;let P=u(A),D=P.root;P.id!==T.id&&(P.id=T.id,D.name=T.name,D.scale.setScalar(.92+r(T.id+20)*.105),P.hand.clear(),P.tool=c(T.prop),P.hand.add(P.tool));let E=T.d2<=4.5**2&&Math.abs(S.y-T.py)<1.85&&f(T,S);E&&!m&&(m=T),T.halt>0&&(T.halt-=g);let w=T.length>1.1&&T.halt<=0&&!E?.94+r(T.id+10)*.41:0;if(w){let H=T.dir>0?T.length-T.progress:T.progress;w=Math.min(w,.25+H*1.6)}T.speed+=(w-T.speed)*(1-Math.exp(-g*7)),T.progress+=g*T.dir*T.speed,(T.progress<0||T.progress>T.length)&&(T.progress=Math.max(0,Math.min(T.progress,T.length)),T.speed=0,T.dir*=-1,T.halt=2.1+1.4*r(T.id+p)),T.px=T.sx+T.progress*T.ux,T.pz=T.sz+T.progress*T.uz,T.py=e(T.px,T.pz);let O=(E&&T.d2>.03?Math.atan2(T.px-S.x,T.pz-S.z):Math.atan2(-T.ux*T.dir,-T.uz*T.dir))-T.angle;T.angle+=Math.atan2(Math.sin(O),Math.cos(O))*(1-Math.exp(-g*(E?7:2.65))),D.visible=!0,D.position.set(T.px,T.py,T.pz),D.rotation.y=T.angle,P.update(g,T.speed,p+T.id*1.14,"walk"),P.hand.getWorldQuaternion(P.inv).invert(),P.tool.quaternion.copy(P.inv).multiply(D.quaternion),P.tool.rotateX(.088*T.speed*Math.sin(p*4.2+T.id)),P.tool.rotateZ(.12),(T.prop==="basket"||T.prop==="lamp")&&(P.tool.position.x=.046)}return m?m.name:""}return{update:x,locate(g){let p=o[g];return p.ready||d(p),{x:p.px??p.x,z:p.pz??p.z}},talk(){if(!m)return null;let g=m;return g.halt=3.7,{id:g.id,name:g.name,line:g.lines[g.reader++%g.lines.length]}}}}function z8(){let s,e,t,n,i,r,o,a,l,c=!0,h=!1,u=!1,d=0,f=0,m=0,x=0,g=0,p=0,S=0,y="walk",v=0,T=0,A=.32,P=10,D=[],E=new Map,w=Object.create(null),C=(I,M)=>I+Math.random()*(M-I),O=I=>Math.min(1,Math.max(0,I||0)),H=(I,M,_=.25)=>I.setTargetAtTime(M,s.currentTime,_);function $(I,M){let _=s.createGain();return _.gain.value=M,_.connect(I),_}function pe(I,M,_,L=.72){let F=s.createBiquadFilter();return F.type=M,F.frequency.value=_,F.Q.value=L,F.connect(I),F}function re(I,M,_,L,F=.14,k=.006){let B=s.createGain(),ae=s.createStereoPanner();return B.connect(ae),ae.pan.value=L,ae.connect(t),F&&ae.connect($(n,F)),B.gain.setValueAtTime(0,I),B.gain.linearRampToValueAtTime(_,I+k),B.gain.exponentialRampToValueAtTime(1e-5,I+M),B}function j(I,M,_,L,F,k=0,B=.15,ae=.009,ee="sine"){let de=s.createOscillator();return de.type=ee,de.frequency.setValueAtTime(M,I),de.frequency.exponentialRampToValueAtTime(_,I+L*.85),de.connect(re(I,L,F,k,B,ae)),de.start(I),de.stop(I+L),de}function W(I,M,_,L,F,k=0,B=.008,ae=.04){let ee=s.createBufferSource();ee.buffer=D[0],ee.connect(pe(re(I,L,F,k,ae,B),"bandpass",M,_)),ee.start(I,C(0,2.6)),ee.stop(I+L)}function me(I){let M=s.sampleRate,_=Math.floor(M*3.8),L=s.createBuffer(1,_,M),F=L.getChannelData(0),k=M/I,B=Math.floor(k-.5),ae=k-.5-B,ee=Math.floor(k*C(.135,.205)),de=new Float32Array(B+4);for(let ne=0;ne<B;ne++)de[ne]=C(-1,1)*.65+Math.sin(ne*2*Math.PI/B)*.63;let Ne=Math.pow(.001,1/(I*3.8)),z=0,X=.001,q=0,he=0;for(let ne=0;ne<_;ne++){let Re;if(ne<B)Re=de[ne]-de[(ne+B-ee)%B];else{let De=F[ne-B],ze=ne>B?F[ne-B-1]:De,V=De+(ze-De)*ae;Re=(z+V)*.5*Ne,z=V}F[ne]=Re}for(let ne=0;ne<_;ne++)q+=.41*(F[ne]-q),he+=.005*(q-he),F[ne]=(q-he)*Math.min(1,(_-1-ne)/(M*.15)),X=Math.max(X,Math.abs(F[ne]));for(let ne=0;ne<_;ne++)F[ne]/=X;return L}function le(I,M,_=.13,L=0,F=0){let k=146.8324*Math.pow(2,M/12);E.has(M)||E.set(M,me(k));let B=s.createBufferSource();B.buffer=E.get(M);let ae=re(I,4.1,_,L,.34,.003);ae.gain.setValueAtTime(_*.72,I+.72),B.detune.setValueAtTime(C(-2,2),I),F&&(B.detune.setValueAtTime(0,I+.21),B.detune.linearRampToValueAtTime(F,I+.43),B.detune.linearRampToValueAtTime(F-8,I+.56),B.detune.linearRampToValueAtTime(F,I+.77)),B.connect(ae),B.start(I),W(I,1470,1.35,.085,_*.4,L,.002,.14)}let xe=[[[0,0],[.8,7],[1.54,12],[2.6,14],[3.68,16,-200],[5.9,7],[6.04,12]],[[0,4],[.13,9],[1,12],[2.5,16],[2.89,14],[3.55,9],[5.35,7,200],[6.9,4]],[[0,0],[.05,12],[1.65,19],[2.1,21],[3,16],[4.4,14,-200],[6,7],[7.4,0]],[[0,-5],[.2,7],[1.94,9],[2.95,12],[4.62,14],[4.98,12],[5.93,7],[7.05,2,200]],[[0,9],[.09,16],[1.72,19],[2.95,14],[3.7,12],[5.2,9],[5.92,7],[7.53,0]]],Me=-1,Se=[];function G(I){if(I>=m){let M=Me<0?0:(Me+1+Math.floor(Math.random()*(xe.length-1)))%xe.length,_=C(1.05,1.26)+T*.21;Se=xe[M].map(([L,F,k])=>[I+L*_+.08,F,k]),Me=M,m=I+C(18,28)+5*T}for(;Se.length&&Se[0][0]<I+.55;){let[M,_,L]=Se.shift();M>=I&&M>p&&le(M,_,(_>11?.115:.15)*C(.88,1.08),C(-.27,.27),L)}}function oe(I){let M=C(-.83,.83),_=C(1450,2360),L=2+Math.floor(Math.random()*3);for(let F=0;F<L;F++){let k=I+F*.197,B=C(.105,.173),ae=_*C(.86,1.15),ee=j(k,ae,ae*.95,B,.02*(1-T),M,.41,B*.38);ee.frequency.cancelScheduledValues(k+.002),ee.frequency.exponentialRampToValueAtTime(ae*1.37,k+B*.37),ee.frequency.exponentialRampToValueAtTime(ae*.91,k+B*.84)}}function Ce(I){if(I>=f)if(T<.52)oe(I+.08),Math.random()<.36&&oe(I+1.03),f=I+C(6,14)*(P<9?.69:1);else{let M=C(-.9,.9),_=C(3300,4250);for(let L=0;L<6;L++)j(I+.06+L*.078,_,_*1.02,.066,.006*T,M,.1,.023);f=I+C(2,5)}I>=x&&(v>.1&&W(I+.04,C(440,835),.68,1.65,.09*v,C(-.9,.9),.36),x=I+C(1.1,3.7))}let Ee=[],ge=0,K=0;function Y(I){let M=s.sampleRate,_=Math.round(.23*M),L=s.createBuffer(1,_,M),F=L.getChannelData(0),k=[.95,1.05,.91,1.09][I],B=2*Math.PI*k,ae=0;for(let ee=0;ee<_;ee++){let de=ee/M,Ne=B*de,z=Math.max(0,de-.009),X=Math.max(0,de-.0125),q=B*X;ae+=.34*(C(-1,1)-ae);let he=(.24*Math.sin(Ne*485)+.13*Math.sin(Ne*793)+.12*Math.sin(Ne*1396))*Math.exp(-116*de),ne=(.24*Math.sin(q*324)+.17*Math.sin(q*656))*Math.exp(-95*X),Re=.54*Math.sin(B*(82*z+.42*(1-Math.exp(-94*z))))*Math.exp(-31*z),De=ae*(.58*Math.exp(-141*de)+.27*Math.exp(-35*z));F[ee]=(he+ne+Re+De)*Math.min(1,de*3200,(.23-de)*120)}return L}function ve(I){ge<I-.05&&(ge=I+.012,K=0);let M=O(S/15),_=S>=8.3,L=S>=3.2&&!_,F=_?[.154,.229,.161,.456]:L?[.054,.446,.059,.441]:[.245,.255,.255,.245],k=_?.541-.105*M:L?.833-.032*S:1.36-.164*S;for(;ge<I+.105;){let B=K,ae=(L?[0,3,2,1]:_?[0,2,1,3]:[0,1,2,3])[B],ee=Math.max(I+.004,ge),de=(ae<2?-.24:.24)*C(.85,1.08),Ne=(.155+.126*M)*[.85,.78,1,.87][B]*C(.91,1.04),z=s.createBufferSource();z.buffer=Ee[ae]||(Ee[ae]=Y(ae)),z.playbackRate.value=C(.94,1.055);let X=s.createStereoPanner();X.pan.value=de,z.connect($(X,Ne)),X.connect(t),X.connect($(n,.22)),z.start(ee),B===2&&(W(ee+.043,875,.61,.32,.138*M+.043,de,.027,.07),Math.random()<.52&&j(ee+.075,3090,3015,.087,.009,-de,.08,.003)),ge+=k*F[B]*C(.975,1.026),K=(B+1)%4}}function Z(I){if(y==="ride"&&S>=.32){ve(I);return}if(ge=0,S<.32||y==="jump"||y==="fly")return;if(y==="swim"||y==="boat"){if(I<g)return;let F=u?-.32:.32;u=!u;let k=y==="boat"?.94:.54;W(I+.01,490,.88,k,.2,F,k*.19),W(I+.1,1230,.6,k*.72,.085,F,k*.16),g=I+Math.max(.34,k*1.25-S*.025);return}if(I<d)return;u=!u;let M=u?-.124:.124,_=O(S/7),L=.46+_*.54;W(I+.012,C(388,580),.83,.175,.28*L,M,.008),W(I+.022,C(1250,2300),.65,.115,.081*L,M,.015),j(I+.008,C(108,155),56,.133,.086*L,M,.045,.005),d=I+Math.max(.236,Math.min(.64,.94/(S+.4)+.147))}function ue(){if(!h||!c||document.hidden||s.state==="suspended")return;let I=s.currentTime;H(i.gain,.044+.08*A+(y==="fly"?.09:y==="ride"?.057*O(S/15):0),.9),H(a.frequency,318+A*275+120*Math.sin(I*.31),1.2),H(r.gain,.12*v+.072*(y==="boat"||y==="swim"),.68),H(l.frequency,980+320*Math.sin(I*1.65),.34),H(o.gain,(.011+A*.018)*(1-.65*T),1.2),G(I),Ce(I),Z(I)}function b(){s&&H(e.gain,c&&!document.hidden?.78:0,.055)}let drizzle,cataract;function te(I,M,_,L){let F=$(t,0),k=pe(F,M,_,L),B=s.createBufferSource();return B.buffer=D[I%2],B.loop=!0,B.playbackRate.value=.89+I*.075,B.connect(k),B.start(0,I*.45),[F,k]}function Q(){if(!s){let I=window.AudioContext||window.webkitAudioContext;if(!I)return c=!1,!1;try{s=new I}catch{return c=!1,!1}let M=s.createDynamicsCompressor();M.threshold.value=-14,M.ratio.value=4,M.attack.value=.003,M.release.value=.22,M.connect(s.destination),e=$(M,0),t=$(e,1),n=s.createConvolver();let _=s.sampleRate,L=s.createBuffer(2,Math.floor(1.72*_),_);for(let F=0;F<2;F++){let k=L.getChannelData(F);for(let ee=Math.round(.026*_);ee<k.length;ee++)k[ee]=C(-1,1)*Math.exp(-4.15*ee/_);for(let ee of[.039,.065,.108,.152])k[Math.floor((ee+C(-.004,.004))*_)]+=C(2.6,5.1);let B=s.createBuffer(1,Math.floor((4+F*.39)*_),_),ae=B.getChannelData(0);for(let ee=0;ee<ae.length;ee++)ae[ee]=C(-1,1);D.push(B)}n.buffer=L,n.connect(pe(e,"lowpass",5200)),[i,a]=te(0,"bandpass",530,.9),[r,l]=te(1,"bandpass",1250,.63),[o]=te(2,"bandpass",3250,1.17),[drizzle]=te(3,"highpass",1900,.42),[cataract]=te(4,"bandpass",840,.68),h=!0,f=s.currentTime+2.85,m=s.currentTime+.21,document.addEventListener("visibilitychange",b),setInterval(ue,60)}return s.state==="suspended"&&s.resume().catch(()=>{}),b(),c}function fe(){return c=!c,c?Q():b(),c}function J(I,M={}){if(h){const near=Math.max(O(1-ui(we,{x:-345.5,z:-93})/38),O(1-ui(we,{x:-851,z:-192.9})/49));H(drizzle.gain,Math.max(lake.optics.uShower.value,rainLevel.value)*.046);H(cataract.gain,near*near*.105+west.rush()*.064)}S=Math.abs(M.speed||0),y=M.pose||"walk",v=O(M.water),T=O(M.night),A=O(M.wind??.32),P=M.daytime??10}function N(I){if(!h||!c)return;let M=s.currentTime+.014;if(!(M-(w[I]??-5)<.085))switch(w[I]=M,I){case"stamp":p=M+1.5,j(M,165,65,.32,.22,0,.09,.005,"triangle"),W(M,820,.8,.18,.37),le(M+.135,7,.19,-.18),le(M+.3,14,.18,.1),le(M+.49,19,.14,.25);break;case"finish":p=M+4.65,[0,7,12,14,16,19,24,12].forEach((_,L)=>le(M+[0,.09,.25,.46,.66,.94,1.39,1.46][L],_,.21,L*.09-.32)),j(M+1.45,1174.66,1174.66,3.1,.07,.25,.55,.025);break;case"warp":W(M,789,.65,1.45,.24,0,.34,.46),[7,14,19].forEach((_,L)=>le(M+L*.11,_,.13,.22-L*.22));break;case"map":W(M,1770,.88,.31,.18,-.06,.036),le(M+.01,12,.106);break;case"porcelainL":j(M,548,977,.081,.042,-.3,.13,.003);j(M+.016,782,763,.31,.019,-.24);break;case"porcelainR":j(M,648,1130,.066,.034,.29,.14,.003);j(M+.011,952,946,.28,.016,.22);break;case"songBell":case"shuiBell":case"yunBell":{
      const hz=I==="songBell"?293.66:I==="shuiBell"?440:659.25;
      for(const [ratio,len,gain] of [[1,5,.185],[1.004,3.8,.058],[2.38,2.7,.064],[3.91,1.5,.045],[5.29,.55,.023]])
        j(M,hz*ratio*1.001,hz*ratio,len,gain,I==="shuiBell"?.22:-.2,.19,.005);
      break;
    }case"tap":j(M,842,697,.14,.065),W(M,1120,.74,.068,.12);break;case"splash":W(M,514,.68,.78,.38,0,.046),W(M+.043,2200,.62,.73,.17,.17,.108);break;case"jump":W(M,485,.68,.24,.24,-.05,.012),W(M+.037,1015,.61,.27,.12,.035,.014);break;case"race":[7,12,19].forEach((_,L)=>le(M+L*.14,_,.23,.13));break;case"gate":j(M,880,880,.7,.092,-.19,.34),j(M+.06,1318.51,1318.51,.91,.076,.15,.37);break}}return{start:Q,toggle:fe,update:J,play:N}}function k8(s,e){let t=U,n=Oe,i=Math.PI*2,r=j=>Math.min(1,Math.max(0,j)),o=(j,W,me)=>{let le=r((me-j)/(W-j));return le*le*(3-2*le)},a=160121;function l(){return a=Math.imul(a,1664525)+1013904223>>>0,a/4294967296}function c(j,W,me){let le=new fn(j,W,me,Ht);return le.wrapS=le.wrapT=hs,le.magFilter=Tt,le.minFilter=Un,le.generateMipmaps=!0,le.needsUpdate=!0,le}function h(j,W,me){let le=new Float32Array(j*j),xe=1;for(let Me=W;Me<=j;Me*=2){let Se=new Float32Array(Me*Me);for(let G=0;G<Se.length;G++)Se[G]=(l()-.5)*xe;for(let G=0;G<j;G++){let oe=G*Me/j,Ce=Math.floor(oe),Ee=Ce*Me,ge=(Ce+1)%Me*Me;oe-=Ce,oe=oe*oe*(3-2*oe);for(let K=0;K<j;K++){let Y=K*Me/j,ve=Math.floor(Y),Z=(ve+1)%Me;Y-=ve,Y=Y*Y*(3-2*Y),le[G*j+K]+=(1-oe)*((1-Y)*Se[Ee+ve]+Y*Se[Ee+Z])+oe*((1-Y)*Se[ge+ve]+Y*Se[ge+Z])}}xe*=me}return le}function u(){let me=h(512,4,.56),le=h(512,32,.59),xe=new Uint8ClampedArray(512*512*4);for(let Me=0;Me<512;Me++)for(let Se=0;Se<512;Se++){let G=Se+512*Me,oe=G*4;xe[oe]=129+me[G]*151,xe[oe+1]=128+(le[512*Me+(Se+1&511)]-le[512*Me+(Se-1&511)])*315,xe[oe+2]=128+(le[Se+512*(Me+1&511)]-le[Se+512*(Me-1&511)])*315,xe[oe+3]=l()>.997?l()*255:0}return c(new Uint8Array(xe.buffer),512,512)}function d(){let W=new Uint8ClampedArray(8192);for(let me=0;me<3;me++){let le=new Float32Array(2048);for(let xe=8;xe<=2048;xe*=2){let Me=Array.from({length:xe},()=>l()-.5);for(let Se=0;Se<2048;Se++){let G=Se*xe/2048,oe=Math.floor(G);G-=oe,G=.65*G+.35*G*G*(3-2*G),le[Se]+=((1-G)*Me[oe]+G*Me[(oe+1)%xe])*Math.pow(8/xe,.69)}}for(let xe=0;xe<2048;xe++)W[xe*4+me]=133+145*le[xe]}return c(new Uint8Array(W.buffer),2048,1)}let f={skyRain:{value:0},skySeason:garden.season,uNoise:{value:u()},uRidges:{value:d()},uTime:{value:0},uHaze:{value:new n},uZenith:{value:new n},uCloud:{value:new n},uLight:{value:new t},uGold:{value:0},uDay:{value:1},uVisibility:{value:1},uSail:{value:0},uShower:lake.optics.uShower},m=`
  uniform float uTime,uDay,uGold,uVisibility,uSail;
  uniform vec3 uZenith,uHaze,uLight,uCloud;
  uniform sampler2D uNoise,uRidges;
  float cloudField(vec2 p) {
    float n = texture2D(uNoise,p).r;
    n += .26*(texture2D(uNoise, p*2.35+vec2(uTime*.0009,.18)).r-.5);
    return n;
  }
  vec3 air(vec3 d){
    float h=max(d.y,0.);
    vec3 c=mix(uHaze,uZenith,1.-exp(-h*3.2));
    float facing=max(0.,dot(d,uLight));
    vec3 glint=mix(vec3(.13,.20,.4),vec3(1.,.83,.54),uDay);
    c+=uVisibility*glint*((.03+.34*uGold)*pow(facing,4.)+.16*pow(facing,16.));
    return c;
  }
  vec2 projectionOfClouds(vec3 ray){
    return ray.xz*vec2(.135,.16)/(max(ray.y,0.)+.095)+vec2(-.00145,.00041)*uTime+cameraPosition.xz*.00028;
  }`,x=new sn({uniforms:f,side:Mr.DoubleSide,depthWrite:!1,vertexShader:`
    varying vec3 vDirection;
    void main(){
      // 天幕只占远平面。用视锥反推世界方向，避免立方体面跨过相机后裁出近景色块。
      vec2 ray=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0].x,projectionMatrix[1].y);
      vDirection=vec3(ray,-1.)*mat3(viewMatrix);
      gl_Position=vec4(position.xy,1.,1.);
    }`,fragmentShader:m+`

    varying vec3 vDirection;
    uniform float skyRain,skySeason;
    void main(){
      vec3 d=normalize(vDirection);
      float h=max(d.y,0.);
      float facing=max(dot(uLight,d),0.);
      float sun=smoothstep(.21,.84,uDay);
      float dusk=uGold*uDay;
      float clearAir=1.-skyRain;
      float snow=smoothstep(2.5,3.,skySeason);
      float amber=1.-smoothstep(0.,.72,abs(skySeason-2.));
      vec3 sky=air(d);
      // Low rose band and a cool cap opposite the evening sun.
      float band=max(0.,1.-abs(h-.194)*3.45);
      sky=mix(sky,vec3(.87,.30,.26),dusk*band*band*(.15+.2*facing)*clearAir);
      sky=mix(sky,uZenith,clearAir*.27*smoothstep(.13,.58,h));
      float a=length(d-uLight);
      float radius=mix(.032+uSail*.031,.019,sun);
      float edge=clamp(fwidth(a),.00065,.0034);
      float disk=(1.-smoothstep(radius-edge,radius+edge,a))*uVisibility;
      vec3 warm=mix(vec3(.55,.76,1.),mix(vec3(1.,.95,.78),vec3(1.,.61,.29),uGold),sun);
      sky+=uVisibility*warm*(.47*exp(-a*11.)+.48*exp(-a*43.))*(.2+.8*sun);
      if(uDay<.96 && h>0.){
        vec2 st=d.xz/(1.+h);
        float farStars=texture2D(uNoise,st*1.37+.37).a;
        float stars=texture2D(uNoise,st*.78).a;
        float twinkle=.85+.15*sin(d.x*152.+d.z*84.+uTime*2.4);
        float light=clearAir*(1.-uDay)*smoothstep(.05,.38,h);
        sky+=(vec3(.85,.9,1.)*stars*twinkle+vec3(.52,.6,.8)*farStars)*light;
        // A short-lived shooting star from a different direction each pass.
        float life=fract(uTime/19.7);
        if(life<.065){
          float t=life/.065;
          float turn=floor(uTime/19.7)*2.4+.63;
          vec2 axis=vec2(cos(turn),sin(turn));
          vec2 path=vec2(dot(st,axis),dot(st,vec2(-axis.y,axis.x)));
          vec2 dir=vec2(.78,.6258),v=vec2(.42,.035)+dir*t*.388-path;
          float dist=dot(v,dir);
          float w=length(v-dir*clamp(dist,0.,.154));
          float streak=(1.-smoothstep(0.,.154,dist))*(1.-smoothstep(.0003,.0021,w));
          sky+=vec3(.96,.88,.69)*light*streak*smoothstep(0.,.24,t)*(1.-smoothstep(.65,1.,t));
        }
      }
      sky+=vec3(.099,.164,.26)*uSail*(1.-sun)*exp(-a*12.);if(a<.085+.08*uSail){
        vec3 right=normalize(cross(uLight,vec3(0.,1.,0.)));
        vec2 moon=vec2(dot(d,right),dot(d,cross(right,uLight)))/radius;
        float crater=texture2D(uNoise,moon*.23+.14).r;
        float core=1.-smoothstep(.31,.985,length(moon));
        vec3 lunar=vec3(.83,.92,1.)*(.69+.32*crater+.15*core);
        sky=mix(sky,mix(lunar,vec3(1.55,1.39,1.1),sun),disk);
        float ring=(a-.055-uSail*.041)*110.;
        sky+=vec3(.31,.49,.92)*.029*exp(-ring*ring)*(1.-sun)*uVisibility;
      }

      // Wind-sheared veils above a denser layer of self-shading cumulus.
      vec2 p=projectionOfClouds(d);
      vec2 flow=p+vec2(-.0011,.00031)*uTime;
      float cirrus=texture2D(uNoise,flow*vec2(.84,3.98)+vec2(.18,.41)).r;
      float veil=smoothstep(.62,.84,cirrus)*smoothstep(.06,.36,h);
      sky=mix(sky,uCloud,veil*(.2+.06*amber)*(1.-.79*disk));
      float body=cloudField(p);
      float fray=texture2D(uNoise,p*4.16+vec2(uTime*.0021,.416)).r-.5;
      float shape=body+.154*fray+.107*skyRain+.016*snow-.022*amber;
      float cover=smoothstep(.506-.046*skyRain,.658,shape)*smoothstep(.025,.145,h);
      vec2 sampleDir=uLight.xz*.019+vec2(.003,.003);
      float back=cloudField(p+sampleDir);
      float trim=clamp(.47+(body-back)*4.7+.48*fray,0.,1.);
      float shade=smoothstep(.54,.834,back+.075*skyRain)*(1.-.38*trim);
      vec3 shadeColor=mix(uHaze*vec3(.53,.68,.82),uZenith*vec3(.97,.93,1.17),.36);
      vec3 clouds=mix(uCloud,shadeColor,shade);
      float nearSun=facing*facing*facing;
      float rim=trim*trim*(1.-.79*smoothstep(.59,.79,shape));
      clouds+=warm*rim*(.2+.68*nearSun)*(.15+.85*uDay)*uVisibility;
      clouds=mix(clouds,vec3(.94,.344,.164),dusk*clearAir*(1.-trim)*(.16+.23*nearSun));
      sky=mix(sky,clouds,cover*(.97-.35*disk)*(1.-uSail*.68*exp(-a*4.)));
      // Three independent layers of ridgelines. Mist pools in the valleys and
      // the sun grazes the side of each ridge, with pale high slopes in winter.
      if(d.y<.235){
        float az=atan(d.x,d.z)/6.2831853;
        vec3 ridge=texture2D(uRidges,vec2(az,.5)).rgb;
        vec3 adjacent=texture2D(uRidges,vec2(az+.00195,.5)).rgb;
        float turn=dot(uLight.xz,vec2(d.z,-d.x));
        vec3 lit=clamp(.45+(ridge-adjacent)*turn*4.3,0.,1.);
        vec3 peaks=vec3(.049,.029,.010)+ridge*vec3(.163,.116,.073);
        peaks-=clamp(cameraPosition.y/2400.,-.01,.45);
        float vapor=texture2D(uNoise,vec2(az*4.-uTime*.00156,h*9.87)).r;
        vec3 mask=1.-smoothstep(peaks-vec3(.0017,.0012,.00093),peaks+vec3(.0017,.0012,.00093),vec3(d.y));
        vec3 rock=mix(vec3(.007,.017,.043),vec3(.064,.17,.206),uDay);
        rock=mix(rock,vec3(.19,.164,.24),dusk*.61);
        vec3 tint=mix(rock,uHaze,vec3(.46,.35,.29));
        vec3 edge=smoothstep(peaks-.062,peaks,vec3(d.y)+.025*(vapor-.5));
        vec3 peakLight=(.018+.042*clearAir)*lit*uDay*edge+snow*edge*edge*smoothstep(vec3(.095,.08,.07),vec3(.184,.146,.104),peaks)*.275;
        vec3 daylight=mix(uHaze,vec3(1.,.735,.498),dusk*.64);
        sky=mix(sky,mix(uHaze,tint,.57)+peakLight.r*daylight,mask.r);
        sky=mix(sky,mix(uHaze,rock,.49)+peakLight.g*daylight,mask.g);
        sky=mix(sky,mix(uHaze,rock,.715)+peakLight.b*daylight,mask.b);
        float mist=smoothstep(.43,.79,vapor)*(1.-smoothstep(.039,.136,h));
        sky=mix(sky,uHaze,mist*(.49+skyRain*.29));
        sky=mix(uHaze,sky,smoothstep(-.014,.079,h)*(1.-skyRain*.16));
      }
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`}),g=new st(new Mr.PlaneGeometry(2,2),x);g.name="云山 · 天幕",g.frustumCulled=!1,g.renderOrder=950,s.add(g);let p=new qi({color:2126966,fog:!0,blending:Mr.CustomBlending,blendSrc:Mr.SrcAlphaFactor,blendDst:Mr.OneMinusSrcAlphaFactor,blendSrcAlpha:Mr.OneFactor,blendDstAlpha:Mr.OneMinusSrcAlphaFactor});p.onBeforeCompile=j=>{Object.assign(j.uniforms,f,lake.optics,stillWater.optics),j.vertexShader=`varying vec3 vLake;
`+j.vertexShader.replace("#include <begin_vertex>",`
       #include <begin_vertex>
       vLake=(modelMatrix*vec4(position,1.)).xyz;
    `),j.fragmentShader=m+`
uniform sampler2D uVista; uniform mat4 uVistaVP; uniform float uVistaMix,uWeather,uMonth;uniform vec4 uWake;uniform sampler2D uMirrorTex;uniform mat4 uMirrorVP;uniform float uPond,uShower;
varying vec3 vLake;
`+j.fragmentShader.replace("#include <opaque_fragment>",`
      vec2 p=vLake.xz;
      vec3 eye=normalize(cameraPosition-vLake);
      vec2 q=p*vec2(.037,.076);
      float t=uTime*.017;
      vec2 n=texture2D(uNoise,q+vec2(t*.24,-t)).gb-.5;
      n+=.62*(texture2D(uNoise,vec2(-q.y,q.x)*1.79+vec2(t*.86,.52*t)).gb-.5);
      n+=.30*(texture2D(uNoise,q*4.62+vec2(-t*1.56,.31*t)).gb-.5);
      vec3 N=normalize(vec3(n.x*.16,1.,n.y*.235));
      vec3 R=reflect(-eye,N);
      float fresnel=pow(1.-max(dot(N,eye),0.),3.);
      float cloud=smoothstep(.52,.72,texture2D(uNoise,projectionOfClouds(R)).r);
      vec3 refl=mix(air(R),uCloud,cloud*.55);
      float caustic=texture2D(uNoise,p*.009+vec2(.05*t,0.)).r;
      float fac=clamp(length(reflectedLight.directDiffuse)*10.,0.,1.);
      float sparkle=max(dot(R,uLight),0.);
      float spec=pow(sparkle,390.)+3.45*pow(sparkle,1770.);
      vec3 gold=mix(vec3(.31,.49,.76),vec3(1.,.92,.66),uDay);
      outgoingLight=outgoingLight*(.73+.46*caustic+.36*n.y);
      outgoingLight=mix(outgoingLight,refl*vec3(.73,.95,1.),(.09+.58*fresnel)*(.63+.37*fac));
      outgoingLight+=gold*spec*(.03+.97*fac)*uVisibility;
            float rangeLake=distance(vLake,cameraPosition);
      float nearLens=1.-smoothstep(21.,91.,rangeLake);
      float winter=smoothstep(2.5,2.8,uMonth);
      vec2 drift=p*vec2(.85,1.34)+vec2(uTime*.29,-uTime*.33);
      vec2 swell=texture2D(uNoise,drift*.015).gb-.5;
      vec3 pigment=mix(vec3(.011,.086,.111),vec3(.017,.266,.243),caustic);
      pigment=mix(pigment,vec3(.028,.131,.223),winter*.65);
      outgoingLight=mix(outgoingLight,pigment*(.21+.88*uDay)*(.62+.45*fac),.31);
      float veil=.0;
      if(uWeather>.015 && nearLens>.001 && winter<.5){
        vec2 grid=p*1.07;
        for(int layer=0;layer<2;layer++){
          vec2 id=floor(grid);
          float seed=fract(52.982*fract(dot(id,vec2(.06711056,.00583715))));
          vec2 off=fract(grid)-.5+.19*vec2(sin(seed*91.),cos(seed*45.));
          float phase=fract(seed*29.+uTime*1.24);
          float pulse=length(off)-phase*.351;
          float widthR=.009+min(.027,.42*fwidth(pulse));
          float ring=exp(-abs(pulse)/widthR);
          veil+=ring*(1.-phase)*smoothstep(.0,.14,phase);
          swell+=off*ring*1.9*uWeather;
          grid=grid*1.23+4.07;
        }
      }
      vec2 dBoat=p-uWake.xy,forwardBoat=vec2(sin(uWake.w),-cos(uWake.w));
      float back=-dot(dBoat,forwardBoat),across=abs(dot(dBoat,vec2(-forwardBoat.y,forwardBoat.x)));
      if(uSail>.5){
        float foam=max(0.,back+4.);
        across-=.37+.42*exp(-.11*foam);
        back=foam;
        outgoingLight+=vec3(.023,.065,.102)*(.4+caustic);
        outgoingLight+=vec3(.35,.51,.67)*pow(max(0.,dot(R,uLight)),95.)*(.15+abs(n.x)*2.2);
      }
      float wake=smoothstep(.22,2.,uWake.z)*(1.-smoothstep(2.,20.,back))*smoothstep(-.88,1.3,back)
                 *exp(-abs(across-.52-.36*back)*2.2)*(.5+.5*sin(back*4.4+uTime*3.));
      vec2 warpLake=n*vec2(.013,.033)+swell*vec2(.008,.018);
      warpLake.y+=.0019*sin(p.x*2.1+p.y*4.2+uTime*1.81)+.012*wake;
      if(uVistaMix>.01){
        vec4 mv=uVistaVP*vec4(vLake,1.);
        vec2 st=.5+.5*mv.xy/max(.001,mv.w);
        vec4 sceneMirror=texture2D(uVista,clamp(st+warpLake*(1.+uWeather*.77)*(1.-winter*.43),.001,.999));
        float inside=smoothstep(0.,.056,min(min(st.x,st.y),min(1.-st.x,1.-st.y)));
        float glaze=inside*uVistaMix*(.45+.33*fresnel)*smoothstep(0.,.4,sceneMirror.a);
        outgoingLight=mix(outgoingLight,sceneMirror.rgb*vec3(.76,.93,.97)+pigment*.045*uDay,glaze*sceneMirror.a);
      }
      float dazzle=pow(clamp(dot(normalize(R+vec3(.07*swell.x,.11*swell.y,0.)),uLight),0.,1.),175.);
      outgoingLight+=uVisibility*gold*dazzle*.22*(1.-.87*uWeather);
      outgoingLight+=vec3(.45,.67,.68)*(.24+.76*uDay)*(.57*wake+.77*uWeather*nearLens*veil);

float pool9=1.-smoothstep(3.4,6.1,length((vLake.xz-vec2(-10.,-129.))*vec2(.92,1.08)));
      float pondAlpha=1.-pool9*(.64+.143*uDay)*(1.-.36*fresnel);
      outgoingLight=mix(outgoingLight,vec3(.041,.32,.273)*(.33+.64*uDay)*(.61+.65*caustic),pool9*.36);
      if(uPond>.001){
        vec2 local=p+vec2(326.5,66.);
        float strength=uPond*(1.-smoothstep(29.,61.,distance(local,vec2(-12.,-14.))));
        vec4 mirror=uMirrorVP*vec4(vLake,1.);
        vec2 sampleAt=.5+.5*mirror.xy/max(.01,mirror.w);
        float a=length(local-vec2(-18.,-24.));
        float pulse=.5+.5*sin(a*11.-uTime*5.+n.x*3.7+caustic*2.);
        float rings=exp(-a*.81)*pulse;
        vec2 warp=n*vec2(.016,.038)*(1.+.88*uShower);
        warp.y+=.0037*sin(p.y*5.+uTime)+.027*rings;
        vec4 shine=texture2D(uMirrorTex,clamp(sampleAt+warp,.001,.999));
        float crisp=smoothstep(0.,.09,min(min(sampleAt.x,sampleAt.y),min(1.-sampleAt.x,1.-sampleAt.y)));
        vec3 teal=mix(vec3(.007,.039,.055),vec3(.033,.254,.228),uDay);
        outgoingLight=mix(outgoingLight,teal*(.78+.47*caustic),strength*.34);
        outgoingLight=mix(outgoingLight,shine.rgb*vec3(.72,.9,.99),crisp*strength*shine.a*(.48+.29*fresnel));
        outgoingLight+=strength*(vec3(.42,.6,.54)*rings*.6+.008*n.x);
        float fish=1.-smoothstep(.75,1.15,length((local+vec2(8.,2.3))/vec2(3.1,2.78)));
        pondAlpha=1.-fish*strength*(.61+.1*uDay);
      }
      #include <opaque_fragment>
      gl_FragColor.a=pondAlpha;
    `)};let S=new st(new bi(7400,7400),p);S.name="福海 · 涟漪",S.rotation.x=-Math.PI/2,S.position.y=-.65,S.receiveShadow=!0,S.renderOrder=900,s.add(S);let y=new hr(16773082,2.4),v=new lr(14809087,14272929,1.7);y.name="晷影",v.name="天光",y.castShadow=!0,y.shadow.mapSize.set(2048,2048),Object.assign(y.shadow.camera,{left:-49,right:49,top:49,bottom:-49,near:.5,far:200}),y.shadow.camera.updateProjectionMatrix(),y.shadow.normalBias=.032,y.shadow.bias=-19e-5,y.shadow.radius=1.3,s.add(y,y.target,v),s.fog=new Ks(16772820,.00315);let T=17,A=new Ye,P=new Float32Array(12*3*T),D=new et(P,3).setUsage(ac);A.setAttribute("position",D);let E=new st(A,new nn({side:$t,color:3424836}));E.name="飞雁",E.frustumCulled=!1,s.add(E);function w(j,W){let me=0;for(let le=0;le<T;le++){let xe=le>8?1:0,Me=le-9*xe,Se=j*(xe?.034:.047)+xe*3.38-.87-Me*.014,G=Math.cos(Se),oe=Math.sin(Se),Ce=85+60*xe+(Me%2?1:-1)*Me*1.75,Ee=W.x+G*Ce+Math.sin(j*.42+Me),ge=W.z+oe*Ce,K=32+xe*12+Math.sin(j*.9+le*5)*.68+Me*.34+3*Math.sin(j*.19+le*.18),Y=Math.sin(j*5.8+le*27)*(.36+.23*Math.cos(j*.84+le)),ve=(Z,ue,b)=>{P[me++]=Ee+G*Z-oe*b,P[me++]=K+ue,P[me++]=ge+oe*Z+G*b};for(let Z=-1;Z<=1;Z+=2)ve(0,0,.35),ve(Z*.44,.12+Y*.41,.03),ve(0,0,-.24),ve(Z*.44,.12+Y*.41,.03),ve(Z*1.04,Y,-.34),ve(0,0,-.24)}D.needsUpdate=!0}let C=new n,O=new n,H=new n,$=new t;function pe(j,W,me,le,xe,Me){j.copy(C.setHex(me)).lerp(O.setHex(le),Me),j.lerp(H.setHex(W),1-xe)}
    const mountainLight=[
      [0xbde5f0,0x347ccd,0xfff6ea,0xffb999,0x514e82],
      [0xb1e3ec,0x1469bb,0xf2fcff,0xffb380,0x354e87],
      [0xffedce,0x2a75b7,0xfff2d5,0xff9d65,0x625080],
      [0xd8e7ef,0x6c91bd,0xeff5ff,0xffcdb2,0x585a87]
    ];
    function paintAir(day,low){
      const wet=f.skyRain.value=r(Math.max(lake.optics.uShower.value,rainLevel.value));
      const colors=mountainLight[garden.season.value]||mountainLight[0];
      const sky=f.uZenith.value,fog=f.uHaze.value,cloud=f.uCloud.value;
      const dusk=day*low,highSun=day-dusk;
      fog.lerp(H.setHex(colors[0]),.78*highSun).lerp(H.setHex(colors[3]),.74*dusk)
         .lerp(H.setHex(0x415682),.5*(1-day));
      sky.lerp(H.setHex(colors[1]),.86*highSun).lerp(H.setHex(colors[4]),.84*dusk)
         .lerp(H.setHex(0x061535),.73*(1-day));
      cloud.lerp(H.setHex(colors[2]),.91*highSun).lerp(H.setHex(0xffc599),.52*dusk)
           .lerp(H.setHex(0x2a3d63),.56*(1-day));
      if(wet>0){
        const tone=(c,light,dark)=>c.lerp(H.setHex(dark).lerp(C.setHex(light),day),wet);
        tone(fog,0xadbec3,0x344b60);tone(sky,0x54738a,0x091b32);tone(cloud,0xccd8dc,0x334863);
        f.uVisibility.value*=1-.92*wet;
      }
    }
function re(j,W,me,le,xe){let Me=(me-6)*i/24,Se=Math.sin(Me),G=o(-.17,.15,Se),oe=1-o(.02,.75,Se),Ce=Se<-.04?-1:1,Ee=o(.006,.105,Math.abs(Se+.04)),ge=f.uLight.value.set(Math.cos(Me)*Ce,.04+.73*Math.abs(Se)+.13*Ee,.49*Math.abs(Se)).normalize();f.uSail.value=cruise.active||moon.active?1:0;if(moon.active&&G<.36)ge.set(...(moon.wishing?[.92,.66,-.76]:[1.,.49,.22])).normalize();else if(cruise.active&&G<.36)ge.set(.18,.273,-1).normalize();f.uTime.value=W,f.uDay.value=G,f.uGold.value=oe,f.uVisibility.value=Ee,pe(f.uHaze.value,4413051,12771817,16761748,G,oe),pe(f.uZenith.value,463149,3637191,6847657,G,oe),pe(f.uCloud.value,3492211,16776432,16768949,G,oe),paintAir(G,oe),s.fog.color.copy(f.uHaze.value),s.fog.density=.0041*f.skyRain.value+(.00312+oe*47e-5)/(1+Math.max(0,le.position.y-38)*.0036),pe(y.color,10799103,16774364,16760441,G,oe),pe(v.color,9547761,14282495,16769737,G,oe),pe(v.groundColor,7892122,14138791,13934720,G,oe),v.intensity=.73+G*(1.02-.15*oe)+.4*(1-Ee),y.intensity=(.75+G*(1.93-.38*oe))*Ee,y.intensity*=1-.54*f.skyRain.value,v.intensity*=1+.074*f.skyRain.value,y.target.position.copy(xe),y.position.copy(xe).addScaledVector(ge,100),g.position.copy(le.position),E.visible=G>.18,$.distanceToSquared(xe)>160*160?$.copy(xe):$.lerp(xe,1-Math.exp(-.11*j)),E.visible&&w(W,$)}return{update:re,water:S,sun:y}}async function V8(s,e,t,n){const stream = await openParkStream(e);
  let r=await new Response(stream.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),o=new Int16Array(r,t.ground,2800*2200),a=new Int32Array(110*140);qianhuGround(o);wulingGround(o);gaoGround(o);qichunMoonGround(o);a.fill(-1),t.tiles[0].forEach((C,O)=>a[C]=O*1e4);let l=new Uint8Array(r,t.tiles[1],t.tiles[0].length*1e4);function c(C,O){C+=1400,O+=1100;let H=Math.floor(C),$=Math.floor(O),pe=$*2800+H;return H<0||$<0||H>=2799||$>=2199?-9:(C-=H,O-=$,((o[pe]*(1-C)+o[pe+1]*C)*(1-O)+(o[pe+2800]*(1-C)+o[pe+2801]*C)*O)*.01)}function h(C,O){const boarding=cruise.deck(C,O);if(boarding!==null)return boarding;const gardenWest=west.height(C,O);if(gardenWest!==null)return gardenWest;const street=market.height(C,O);if(street!==null)return street;const deck=lake.height(C,O);if(deck!==null)return deck;const teaFloor=tea13.floor(C,O);if(teaFloor!==null)return teaFloor;
      const studioFloor=atelier.height(C,O);if(studioFloor!==null)return studioFloor;
      const entry=qichunEntryHeight(C,O,c,_t?null:we);if(entry!==null)return entry;
      const interior=palace.height(C,O);if(interior!==null)return interior;
      return templePairHeight(C,O,originalParkFloor)??originalParkFloor(C,O);
    }
    function originalParkFloor(C,O){let H=Math.round(C*5)+7e3,$=Math.round(O*5)+5500,pe=a[Math.floor($/100)*140+Math.floor(H/100)];if(pe>=0){let re=l[pe+H%100+$%100*100];if(re)return re*.05-1.8}return-5}function u(C,O){return Math.max(c(C,O),h(C,O))}let d={};for(let C of Object.keys(t.forest)){let[O,H]=t.forest[C],$=new Float32Array(r,H,O*6);d[C]=Array.from({length:O},(pe,re)=>$.subarray(re*6,re*6+6))}let f=new bo().load(document.getElementById("grass").src);f.colorSpace=Yt,f.anisotropy=4;let m=new qi({map:f,side:$t});m.onBeforeCompile=C=>{C.uniforms.woodlandShade=woodlandShade;C.uniforms.terrainFibres=terrainFibres;C.uniforms.moisture=rainLevel;C.uniforms.gardenSeason=garden.season;C.fragmentShader="uniform sampler2D terrainFibres,woodlandShade;uniform float moisture,gardenSeason;\n"+C.fragmentShader;C.fragmentShader=C.fragmentShader.replace("#include <map_fragment>",`
  #include <map_fragment>
  vec2 groundP=(vec2(vMapUv.x,1.-vMapUv.y)*vec2(1000.,759.)-vec2(495.,368.))*2.82;
  // 顺东坡露岩，随坡度显出层理。岸路和墙内不着石色。
  if(groundP.x>533.&&groundP.x<546.&&groundP.y>599.&&groundP.y<690.){
    vec3 slopeNormal=inverseTransformDirection(normalize(vNormal),viewMatrix);
    vec3 ore=texture2D(terrainFibres,groundP*vec2(.38,.13)).rgb;
    float strata=fract(.81*(groundP.x+.32*groundP.y+.15*sin(groundP.y*.87))+.12*(ore.r-.5));
    float seam=min(strata,1.-strata);
    float slope=1.-smoothstep(.69,.93,slopeNormal.y+.21*(ore.g-.5));
    float band=smoothstep(533.,537.,groundP.x)*(1.-smoothstep(543.,546.,groundP.x));
    vec3 mineral=mix(vec3(.136,.126,.105),vec3(.45,.43,.37),ore.g);
    diffuseColor.rgb=mix(diffuseColor.rgb,mineral*(.56+.44*smoothstep(.01,.13,seam)),slope*band);
  }
  // 北门外土色顺 templePassX 收进现有山口，坡、水岸不变。
  if(groundP.y>564.&&groundP.y<584.2&&groundP.x>471.&&groundP.x<486.){
    float z=groundP.y;
    float t=clamp((z-561.)/20.,0.,1.);
    float blend=smoothstep(561.,581.,z);
    float mid=mix(484.,473.76,blend);
    float across=(groundP.x-mid)/length(vec2(1.,3.072*t*(1.-t)));
    vec3 dust=texture2D(terrainFibres,groundP*.46).rgb;
    float edge=abs(across)+.43*(dust.r-.5)-.11*sin(2.*z);
    float width=.97+.41*blend;
    float worn=smoothstep(564.,570.,z)*(1.-smoothstep(583.97,584.19,z));
    vec3 earth=mix(vec3(.35,.284,.169),vec3(.54,.449,.287),dust.g);
    float grass=smoothstep(width-.59,width+.41,edge);
    diffuseColor.rgb=mix(diffuseColor.rgb,earth,worn*(1.-grass));
  }
  // 正觉寺西墙外的空带。两条原斜路转入山脚，南接横路，均为游园接线。
  if(groundP.x>425.&&groundP.x<434.5&&groundP.y>605.&&groundP.y<672.){
    float z=groundP.y;
    float mid=431.55-.94*smoothstep(627.,648.,z)+.39*sin((z-610.)*.16);
    mid-=1.94*(1.-smoothstep(608.4,612.,z))+2.8*smoothstep(662.,668.,z);
    float r=abs(groundP.x-mid);
    float blend=smoothstep(606.8,609.4,z)*(1.-smoothstep(666.,669.,z));
    float fork=length((groundP-vec2(430.2,616.9))*vec2(.79,1.));
    vec3 dust=texture2D(terrainFibres,groundP*.46).rgb;
    float edge=min(r,fork+.23)+.52*(dust.r-.5);
    float lane=(1.-smoothstep(.73,1.84,edge))*blend;
    vec3 soil=mix(vec3(.35,.284,.169),vec3(.54,.449,.287),dust.g);
    diffuseColor.rgb=mix(diffuseColor.rgb,soil,lane);
  }
  // 东墙原有横向土路止于院内，取同坡北侧草地替换穿墙段。
  vec2 annex=abs(groundP-vec2(531.2,653.7));
  if(annex.x<17.8&&annex.y<8.){
    float taper=(1.-smoothstep(13.8,17.8,annex.x))*(1.-smoothstep(5.,8.,annex.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv+vec2(0.,16./2140.38)).rgb,taper);
  }
  if(gardenSeason>2.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.85,.90),.79);
  else if(gardenSeason>1.5) diffuseColor.rgb*=vec3(1.31,.91,.59);
      float canopy=texture2D(woodlandShade,(groundP+vec2(1400.,1100.))/vec2(2800.,2200.)).r;
      diffuseColor.rgb*=1.-canopy*.41;
      float nearGround=1.-smoothstep(18.,80.,length(vViewPosition));
      if(nearGround>.001){
        vec3 turf=texture2D(terrainFibres,groundP*.139).rgb;
        vec3 meadow=texture2D(terrainFibres,groundP*.053).rgb;
        vec3 grain=texture2D(terrainFibres,groundP*.65).rgb;
        vec2 offset=vec2(.218*groundP.x+.141*groundP.y,.213*groundP.y-.13*groundP.x);
        vec3 extra=texture2D(terrainFibres,offset).rgb;
        float grit=.57*(meadow.r-.5)+.41*(turf.g-.5)+.27*(grain.b-.5)+.33*(extra.g-.5)+.21*(turf.r-.5);
        vec3 grass=vec3(.118,.231,.055);
        if(gardenSeason>2.5){grit*=.28;grass=vec3(.68,.77,.89);}
        else if(gardenSeason>1.5)grass=vec3(.45,.24,.051);
        else if(gardenSeason>.5)grass=vec3(.06,.17,.032);
        float moss=1.-smoothstep(.115,.195,abs(diffuseColor.r-diffuseColor.g));
        if(diffuseColor.b>diffuseColor.g*.92&&gardenSeason<2.5)moss=0.;
        diffuseColor.rgb=mix(diffuseColor.rgb,grass,.29*moss*nearGround)*(1.+grit*nearGround);
        diffuseColor.rgb*=1.-.149*moisture;
        diffuseColor.rgb*=1.+(turf.r-.54)*.68*canopy;
        if(canopy>.1&&length(vViewPosition)<14.&&(gardenSeason<.5||abs(gardenSeason-2.)<.1)){
          vec2 fallen=groundP*4.14;
          vec2 leaf=fract(fallen)-.5;
          vec3 grainId=texture2D(terrainFibres,(floor(fallen)+.5)/256.).rgb;
          leaf+=(grainId.rg-.5)*.74;
          float spot=length(vec2(leaf.x+leaf.y*(grainId.r-.46)*3.,leaf.y*1.92));
          float petal=(1.-smoothstep(.076,.145,spot))*smoothstep(.77,.86,grainId.b)*canopy;
          diffuseColor.rgb=mix(diffuseColor.rgb,gardenSeason<.5?vec3(.99,.55,.54):vec3(.86,.21,.016),petal);
        }
      }
      vec2 g=floor(vMapUv*vec2(67841.,56643.));
  vec3 grainHash=fract(vec3(g.xyx)*vec3(.1031,.1030,.0973));
      grainHash+=dot(grainHash,grainHash.yzx+33.33);
      float n=fract((grainHash.x+grainHash.y)*grainHash.z);
      n=mix(.51,n,1.-.64*step(2.5,gardenSeason));
  diffuseColor.rgb*=mix(.87+n*.21,1.0,smoothstep(4.,24.,length(vViewPosition)));
  `)};function x(C,O,H,$){let pe=new Uint16Array(r,O,3*C),re=new Float32Array(C*3);for(let j=0;j<re.length;j++)re[j]=H[j%3]+pe[j]*$[j%3];return re}let g=[];for(let[C,O,H,$,pe,re,j]of t.terrain){let W=x(C,pe,H,$),me=new Float32Array(C*2);for(let Me=0;Me<C;Me++)me[Me*2]=(W[Me*3]/2.82+495)/1e3,me[Me*2+1]=1-(W[Me*3+2]/2.82+368)/759;let le=new Ye;le.setAttribute("position",new et(W,3)),le.setAttribute("uv",new et(me,2)),le.setAttribute("normal",new et(new Int8Array(r,re,C*3),3,!0)),le.setIndex(new et(new Uint16Array(r,j,O),1)),le.computeBoundingSphere();qianhuShape(le,W);wulingShape(le,W);gaoShape(le,W);qichunMoonShape(Mr,le);let xe=new st(le,m);xe.receiveShadow=!0,s.add(xe),g.push(xe)}n(56),await new Promise(C=>setTimeout(C,5));let p={value:0},S={value:0},y=new ar({vertexColors:!0,side:$t,flatShading:!0,specular:1118481,shininess:15});y.shadowSide=$t,y.onBeforeCompile=C=>{C.uniforms.gardenSeason=garden.season,C.uniforms.night=S,C.uniforms.riverTime=p,C.vertexShader=gardenLeafShader+`attribute float tag; varying float vTag; varying vec3 vLocal;
`+C.vertexShader.replace("#include <begin_vertex>",`
    #include <begin_vertex>
    vTag=tag;vLocal=position;
    if(tag>10.5){
          vTag=0.;
          vColor.rgb=gardenLeaves(vColor.rgb,tag-10.,gardenSeed(instanceMatrix[3].xz),position);
        }
        if(vTag>1.5) transformed.x+=.023*sin(position.y*4.+position.z*1.5+position.x*2.); `),C.fragmentShader=`uniform float night,riverTime,gardenSeason; varying vec3 vLocal; varying float vTag;
`+C.fragmentShader.replace("#include <opaque_fragment>",`
     if(gardenSeason>2.5 && vTag<.5 && vLocal.y>1.95){
       float upward=(vec4(normal,0.)*viewMatrix).y;
       float frost=smoothstep(.36,.89,upward)*smoothstep(1.95,3.9,vLocal.y);
       outgoingLight=mix(outgoingLight,vec3(.79,.87,.95)*(.9-.77*night),frost*.86);
     }
     if(vTag>1.5)outgoingLight+=vec3(.19,.32,.35)*(.87+.56*sin(vLocal.y*11.+vLocal.x*2.-riverTime*9.));
     else if(vTag>.5)outgoingLight+=vec3(1.,.40,.082)*night*(.85+.05*sin(3.*riverTime+vLocal.x*.65));
     #include <opaque_fragment>
   `)};let v=[],T=new qe,A=new Rt,P=0;for(let[C,O,H,$,pe,re,j,W,me,le]of t.units){let xe=x(C,re,$,pe),Me=new Uint8Array(r,j,C*4),Se=new Float32Array(3*C),G=new Uint8Array(C);
        const gardenSpecies=le.includes("主干与枝桠")?
          ({"古松":1,"垂柳":2,"榆树":3,"银杏":4}[le.slice(0,2)]||0):0;
        for(let Y=0;Y<C;Y++){for(let ve=0;ve<3;ve++)Se[Y*3+ve]=(Me[Y*4+ve]/255)**2;G[Y]=Me[Y*4+3];
        if(gardenSpecies){
          const rgb=(Me[Y*4]<<16)|(Me[Y*4+1]<<8)|Me[Y*4+2];
          if(rgb!==0x4a3a2e&&rgb!==0x604936)G[Y]=10+gardenSpecies;
        }}let oe=new Ye,Ce=C<65536?new Uint16Array(r,W,O[2]):new Uint32Array(r,W,O[2]);oe.setAttribute("position",new et(xe,3)),oe.setAttribute("color",new et(Se,3)),oe.setAttribute("tag",new et(G,1)),oe.setIndex(new et(Ce,1)),oe.computeBoundingSphere(),oe.computeVertexNormals();let Ee=new Float32Array(r,me,H*16),ge=[],plantings=[];for(let Y=0;Y<H;Y++){
        T.fromArray(Ee,Y*16).transpose(),T.toArray(Ee,Y*16);
        if(gardenSpecies){
            const matrix=T.elements,kind=['','pine','willow','elm','autumn'][gardenSpecies];
            d[kind].push(plantings[Y]=[matrix[12],-matrix[14],matrix[13],
              Math.atan2(matrix[8],matrix[0]),Math.hypot(matrix[0],matrix[2]),
              matrix[5]*(gardenSpecies===3?1.09:1.02),1]);
        }
        let ve=oe.boundingSphere.clone().applyMatrix4(T);ge.push(ve)}let K=[];for(let Y=0;Y<3;Y++){let ve=new Ye;ve.attributes=oe.attributes,ve.index=oe.index,ve.boundingSphere=oe.boundingSphere,ve.setDrawRange(0,O[Y]);let Z=new er(ve,y,H);Z.instanceMatrix.setUsage(ac),Z.name=le,Z.frustumCulled=!1,Z.visible=!1,Z.receiveShadow=!0,Z.castShadow=Y>0,s.add(Z),K.push(Z)}v.push({lods:K,ctr:ge,ms:Ee,plantings,num:gardenSpecies?0:H,counts:O,tree:/树冠|主干|峰洞/.test(le)}),++P%27===0&&(n(57+Math.floor(P*.31)),await new Promise(Y=>setTimeout(Y,1)))}market.tag(v);
      for(const unit of v)if(unit.shopClear)for(const index of unit.shopClear){
        const tree=unit.plantings[index];if(tree)tree[6]=2
      }
      // Use the courtyard's own planting plan instead of procedural trees in the pool and doorways.
      for(const kind of Object.keys(d))d[kind]=d[kind].filter(([x,north])=>Math.abs(x+851)>16.5||Math.abs(north-197)>27);
      // Replant the shore pine to one side to keep the moonlit gate's view open.
      for(const tree of d.pine||[])if(Math.abs(tree[0]+671.16)<.4&&Math.abs(tree[1]+31.02)<.4)tree[0]+=6.8;
      // Keep the shoreline willow beside the lookout, clear of the east eave.
      for(const tree of d.willow||[])if(Math.abs(tree[0]+535.8)<.1&&Math.abs(tree[1]+5.64)<.1)tree[0]+=5.6;
      qianhuTrees(d,c);
      wulingTrees(d,c);
      gaoTrees(d,c);
      tongTrees(d,c);
      skyTrees(d,c);
      ruTrees(d,c);
      tianTrees(d,c);
      huayueTrees(d);
      clearGardenBanks(d);
      qichunMoonTrees(d,c);
      plantTempleHill(d,c);
      plantEastRidge(d,c);
      for(const group of Object.values(d))for(const tree of group){
        const x=tree[0],z=-tree[1];
        if(raiseWestRidge(x,z,0)>0)tree[2]=c(x,z)-.18;
      }
      // 西山林带在山肩上疏排，保留西墙外甬道与池边视线。
      for(const [x,z,scale,angle] of [[426.2,622,.66,.4],[422.7,628,.91,1.7],
          [424.9,632,.64,4.6],[417.8,635.5,.81,2.9],[421.3,641,.72,5.8]])
        d.pine.push([x,-z,c(x,z)-.21,angle,scale,scale]);
      buildMoonBridge(Mr,s);
      buildMoonApron(Mr,s);
      buildMoonSouth(Mr,s);
      buildYingWalk(Mr,s);
      openYingCorners(Mr,s,v[96]);
      openZhengNorth(Mr,s,v[97]);
      buildTempleWings(Mr,s,v[97]);
      dressTempleWalls(Mr,s,v[97]);
      buildEastYard(Mr,s,d,c);
      buildWestHut(Mr,s,d,c);
      buildTempleOuterGates(Mr,s,d,c);
      buildTempleStreet(Mr,s,c);
      buildStreetBridge(Mr,s,streetBridge);
      buildStreetBridge(Mr,s,bendBridge);
      clearTempleStreet(d,c);
      clearTempleRiver(d,c);
      // 原东岸石正好穿过桥面，顺岸挪到桥头以北，仍参与近景碰撞。
      for(const rock of d.rock||[]){
        if(Math.abs(rock[0]-557.42)<.05&&Math.abs(rock[1]+712.52)<.05){
          rock[0]=566;rock[1]=-707;rock[2]=c(566,707);
        }
      }
      buildTempleTowers(Mr,s);
      buildTempleForecourt(Mr,s,v[15].plantings);
      for(const tree of d.pine||[]){
        if(Math.abs(tree[0]-473.76)<.05&&Math.abs(tree[1]+700.30)<.05){
          tree[0]=465.3;tree[1]=-705.6;tree[2]=c(tree[0],-tree[1]);
        }
      }
      // 避开影壁及两端进路。坡脚改动范围内的树重新贴地。
      for(const kind of Object.keys(d))for(const tree of d[kind]){
        const x=tree[0],z=-tree[1],b=gateForecourt;
        if(x<=b.west||x>=b.east||z<=b.north||z>=b.south)continue;
        if(kind==='elm'&&Math.abs(x-705.94)<.05&&Math.abs(z-737.9)<.05)tree[0]=730;
        if(kind==='pine'&&Math.abs(x-699.36)<.05&&Math.abs(z-741.66)<.05)tree[0]=727.6;
        if(kind==='pine'&&Math.abs(x-677.74)<.05&&Math.abs(z-740.72)<.05)tree[0]=669.2;
        tree[2]=c(tree[0],z);
      }
      west.trackHaiyan(v[84].lods);
      buildQichunEntry(Mr,s);
      fitQuyuanBridge39(Mr,v,s,d,c);
      fitEastTerrace39(Mr,v,s);
      plantEastBank39(d,c);
      fitBitong(Mr,v);
      fitXing(Mr,v);
      fitTan(Mr,v);
      fitRu(Mr,v);
      fitChang(Mr,v);
      fitWuling(Mr,v);
      fitGao(v);
      const updateWan=fitWan(Mr,v);
      fitQinzheng(Mr,v);
      stillWater.sceneData(v,g);
      palace.forecourt.load(v,s);
      openGardenPassages(Mr,s,v);
      const updateCiyun=openCiyunTower(Mr,s,v);
      const updatePeonyDoors=openPeonyHalls(Mr,s,v);
      const updateAxisDoors=openAxisHalls(Mr,s,v),updateLakeGate=openLakeGate(Mr,s,v);
      const updateHallDoors=openHallGeometry(Mr,s,v);
      buildWaitingHalls(Mr,s,v);
      placeTemplePairs(Mr,s,v);
      buildTempleGate(Mr,s,v);
      buildKingHall(Mr,s,v);
      buildKingCourt(Mr,s,v[15].plantings);
      buildSanHall(Mr,s,v);
      buildSanAnnex(Mr,s);
      buildSanRails(Mr,s);
      buildSanCourt(Mr,s);
      buildSanReturns(Mr,s);
      buildTempleLanes(Mr,s);
      buildWenshu(Mr,s);
      buildSummitHall(Mr,s);
      buildSummitWings(Mr,s,v[15].plantings);
      buildTempleCorners(Mr,s);
      buildRearPath(Mr,s);
      let D=new Si,E=new qe;function w(C,O,H,$){updateWan(C);updateHallDoors(C,H,O);updateAxisDoors(C,H,O);updateLakeGate(C,H,O);updatePeonyDoors(C,H,O);updateCiyun(C,H,O);C.updateMatrixWorld(),D.setFromProjectionMatrix(E.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)),S.value=H,p.value=O;let pe=C.position,re=[210,375,540][$]+Math.max(0,pe.y-30)*1.6;for(let j of g){let W=j.geometry.boundingSphere;j.visible=pe.distanceToSquared(W.center)<(re+W.radius+50)**2&&D.intersectsSphere(W)}const midMarket=market.closeBy();const showWest=west.near();for(let{lods:j,ctr:W,ms:me,num:le,counts:xe,tree:Me,shopClear,retired}of v){for(let Se=0;Se<3;Se++)j[Se].count=0;for(let Se=0;Se<le;Se++){if(retired?.has(Se)||midMarket&&shopClear?.includes(Se)||showWest===1&&j===v[84].lods||showWest===2&&j===v[85].lods)continue;let G=W[Se],oe=pe.distanceTo(G.center)-G.radius;if(oe>re||oe>43&&!D.intersectsSphere(G))continue;let Ce=oe<(Me?[5,15,28][$]:[16,45,78][$])?2:oe<[42,101,150][$]?1:0;if(xe[Ce]===0)continue;let Ee=j[Ce];Ee.instanceMatrix.array.set(me.subarray(Se*16,Se*16+16),Ee.count*16),Ee.count++}for(let Se of j)Se.visible=Se.count>0,Se.visible&&(Se.instanceMatrix.needsUpdate=!0)}}return{land:c,ground:u,building:h,forest:d,update:w}}var Pe=s=>document.getElementById(s),lf=U,Is=Math.PI,{sin:jt,cos:mn,atan2:Ar,hypot:fc,min:_c,max:Wn,abs:Cs,exp:Sr}=Math,Li=(s,e,t)=>Wn(e,_c(t,s)),br=(s,e,t)=>s+(e-s)*t,Qd=(s,e)=>Ar(jt(e-s),mn(e-s)),wr=s=>String(Math.floor(s)).padStart(2,"0"),ui=(s,e)=>fc(s.x-e.x,s.z-e.z),Bh=s=>wr(s/60)+":"+wr(s%60)+"."+Math.floor(s%1*10),[H8,G8]=U8,Lt=H8.map(([s,e,t,n,i,r,o,a,l,c],h)=>{let u=(t-495)*2.82,d=(n-368)*2.82;return{id:h,name:s,zone:e,x:u+o,z:d+a,sx:u+i,sz:d+r,hint:l,seal:c}}),Ps=G8.map(([s,e])=>({x:44*2.82+s,z:-117*2.82+e})),im="YuanMing.1.12",jn={},zh=!0;try{jn=JSON.parse(localStorage.getItem(im)||"{}")||{}}catch{zh=!1}var Fn=jn.q??1,gc=jn.sound??!0,Cr=jn.spot??0,En=jn.target??0,gt=new Set(jn.seals||[]),Yn=jn.best||0,gn=jn.hour??9.2,Vo="intro",Xn="",Kt=0,ef="",Ji=!1,Rs=!1,dc=!1,ft=null,_t=null,At=!1,xt=0,wn=.09,pc=0,qn=0,Ho=4.65,Go=0,Zn=!0,ln=!1,pi=0,Er=0,Gn=0,we=new lf,on=new lf,Wo=new Set,an,Kn,mt,pt,cf,Gh,sm,di,Pi,Xt,Nn,kh,Vh=0,mc=0,Jn=0,rm=0,om=!1,tf=!1,tm=0,nf=performance.now(),hf=0,$n=()=>{try{localStorage.setItem(im,JSON.stringify({q:Fn,sound:gc,spot:Cr,target:En,seals:[...gt],best:Yn,hour:gn,delivered:Yo,outfit:Tr})),zh=!0}catch{zh=!1}};function yt(s,e=3){Pe("toast").textContent=s,Pe("toast").hidden=!1,Vh=e}function W8(s){console.error(s),Pe("splash").hidden=!1,Pe("error").hidden=!1,Pe("error").textContent="无法启动 3D 场景。请用启用了硬件加速的新版 Edge 或 Chrome 打开。 "+String(s?.message||s),Pe("start").textContent="重新载入",Pe("start").disabled=!1,Pe("start").onclick=()=>location.reload()}var am=["流畅","均衡","精细"];function uf(){if(!di)return;let s=innerWidth,e=innerHeight;di.setPixelRatio(_c(devicePixelRatio,[.8,1.25,1.75][Fn],Math.sqrt([81e4,212e4,365e4][Fn]/(s*e)))),di.setSize(s,e,!1),Kn.aspect=s/e,Kn.updateProjectionMatrix(),di.shadowMap.enabled!==Fn>0&&(di.shadowMap.enabled=Fn>0,an.traverse(t=>{t.material&&(t.material.needsUpdate=!0)})),Xn==="book"&&mf()}function X8(){Nn=new Vn;let s=new nn({color:16767872,side:$t,transparent:!0,opacity:.91,depthWrite:!1});for(let i=0;i<2;i++){let r=new st(new rr(1.22+i*.13,1.25+i*.15,64),s);r.rotation.x=-Is/2,r.position.y=.065,Nn.add(r)}let e=new st(new xs(.19),s);e.scale.y=1.7,Nn.add(e);let t=new Float32Array(32*3);for(let i=0;i<32;i++)t[3*i]=1.09*jt(i*52),t[3*i+1]=i*2.7%1.4+.15,t[3*i+2]=1.09*mn(i*52);let n=new Ye;n.setAttribute("position",new et(t,3)),Nn.add(new tr(n,new gs({color:16768375,size:.035}))),an.add(Nn),kh=Ps.slice(1).map((i,r)=>{let o=new Vn,a=Ps[r],l=new nn({color:16761946});for(let h of[-1,1]){let u=new st(new Wi(.08,.1,4.7,7),new qi({color:9578783}));u.position.set(h*6.5,1.54,0),o.add(u);let d=new st(new vs(.53,10,8),l);d.position.set(h*6.5,3.15,0),d.scale.y=1.4,o.add(d)}let c=new st(new or(6.5,.14,6,48,Is),l);return c.scale.y=.72,c.position.y=-.6,o.add(c),o.position.set(i.x,0,i.z),o.rotation.y=Ar(a.x-i.x,a.z-i.z),o.visible=!1,an.add(o),o})}function sf(){let s=-1,e=3.85;for(let t of Lt){let n=ui(we,t);!gt.has(t.id)&&n<e&&Cs(we.y-mt.ground(t.x,t.z))<1.65&&(e=n,s=t.id)}return s}function df(s,e,t){we.set(s,mt.ground(s,e),e),on.set(0,0,0),xt=pi=qn=t,wn=.085,Er=Go=Gn=0,ln=!1,Zn=!0,Ho=4.65,Wo.clear(),hf=0,pc=0,Pt=-1,Nt=!1,fi.root.visible=!1,mc=Vh=0,Rs=!1,Ji=!1,om=!1,_t=null,ft=null,pt.root.visible=!0,Hh(!1)}function xc(s,e=!0){Cr=s,e&&(En=s);let t=Lt[s];df(t.sx,t.sz,s===6?0:s===9?Is/2:Ar(t.x-t.sx,t.sz-t.z)),s===1&&(wn=-.21),$n(),mi()}function Hh(s){At=s,Pi.root.visible=s,Pi.update(0,Kt,0,0,!1),(s?Pi.seat:an).add(pt.root),pt.root.position.set(0,0,0),pt.root.rotation.set(0,0,0),Gn=0,qn=xt,Go=0,on.set(0,0,0),ln=!1,Zn=!0,s?(we.y=-.65,wn=.19,Pi.root.position.copy(we),Pi.root.rotation.y=-xt):(we.y=Wn(-.65,mt.ground(we.x,we.z)),ln=we.y<-.53,pi=xt,pt.root.position.copy(we))}function Xo(s,e){return mt.land(s,e)>-4.9&&mt.ground(s,e)<-.64}function q8(){if(Nt){yt("按 R 下马后即可乘船");return}if(!_t){if(ft){ff(!1);return}for(let s=At?1.3:0;s<9;s+=.7)for(let e=0;e<24;e++){let t=xt+(e%2?-1:1)*Math.ceil(e/2)*Is/12,n=we.x+jt(t)*s,i=we.z-mn(t)*s;if(At){let r=mt.ground(n,i);if(r<-.26||r>1.62||mt.land(n,i)<-4.9)continue}else if(!Xo(n,i)||!Xo(n-1.3*jt(xt),i+1.3*mn(xt))||!Xo(n+1.5*jt(xt),i-1.5*mn(xt)))continue;we.x=n,we.z=i,Hh(!At),Xt.play("splash"),yt(At?"W 前进　A / D 掌舵　Shift 加速　F 离船":"已靠岸");return}At?(we.x+=1.2*mn(qn),we.z+=1.2*jt(qn),Hh(!1),Xt.play("splash"),yt("已入水　按 F 重新登船")):yt("请靠近湖岸再按 F，或在舆图中选择福海竞渡")}}function lm(){lake.cancel();Cr=4;let s=Ps[0],e=Ps[1];df(s.x,s.z,Ar(e.x-s.x,s.z-e.z)),Hh(!0),ft={i:1,t:-3},Xt.play("race"),$i(),mi()}function ff(s){let e=ft.t;if(ft=null,!s){yt("已结束竞渡，按 F 可下船"),mi();return}let t=Yn;(!Yn||e<Yn)&&(Yn=e),$n(),mi(),pf(e<=75?"凌波":"泛舟",t&&t<=e?"巡湖归来":"福海新纪录","用时 "+Bh(e)+"　·　个人最佳 "+Bh(Yn)+(e<=75?"。获得凌波印，按 X 可换上靛蓝新衣。":"。再试一次，75 秒内绕湖可获凌波印。"))}function Y8(){if(Pt>=0){yt("传画途中请按 T 交谈，按 J 退出传画");return}if(At||_t)return;let s=sf();if(s<0){yt("靠近未收集的金印后再按 E");return}gt.add(s),Cr=s,En=Lt.find(e=>!gt.has(e.id))?.id??s,$n(),Xt.play("stamp"),mi(),om=!0,gt.size===Lt.length?pf("圆成","十二景成卷","你已集齐十二枚园印，解锁藤紫新衣。按 X 换装，继续游览三园。"):yt("已拓「"+Lt[s].seal+"」　"+gt.size+" / 12　·　按 M 选下一景",4)}function pf(s,e,t){Xt.play("finish"),Pe("sealWord").textContent=s,Pe("awardTitle").textContent=e,Pe("awardText").textContent=t,Fh("award")}function Z8(){if(!_t&&west.confined()){yt("请走出迷宫或殿堂再飞览");return}if(!_t&&market.indoors()){yt("请到店外飞览");return}if(!_t&&palace.inDoor(we.x,we.z)){yt("请到殿外围栏外再飞览");return}if(ft){yt("先按 F 退出竞渡");return}_t?(we.copy(_t.from),xt=_t.yaw,wn=_t.pitch,_t=null,on.set(0,0,0)):(_t={from:we.clone(),yaw:xt,pitch:wn},we.y+=4,wn=.31,on.set(0,0,0),yt("飞览　空格升高 · Ctrl 降低 · G 返回起飞点"))}function J8(s){if(palace.performing||palace.walk(s)||tea13.motion(s)||moon.motion(s)||life.motion(s)||cruise.motion(s)||worldPoet.active||wild.motion(s)||atelier.motion(s)||kite.motion(s))return;if(west.motion(s))return;if(market.motion(s))return;if(lake.updateMotion(s))return;let e=S=>+Wo.has(S),t=-palace.stick.z+e("KeyW")-e("KeyS")+e("ArrowUp")-e("ArrowDown"),n=palace.stick.x+e("KeyD")-e("KeyA")+e("ArrowRight")-e("ArrowLeft"),i=palace.sprint||e("ShiftLeft")||e("ShiftRight"),r=t*jt(xt)+n*mn(xt),o=-t*mn(xt)+n*jt(xt),a=Wn(1,fc(r,o));if(_t){let S=s*(i?66:16),y=we.x+S*r/a,v=we.z+S*o/a;mt.land(y,v)>-5&&(we.x=y,we.z=v),we.y=Li(we.y+S*(e("Space")-Wn(e("ControlLeft"),e("ControlRight"))),Wn(mt.ground(we.x,we.z)+1,1),235);return}if(At){if(ft&&(ft.t+=s,ft.t<0))return;pc=br(pc,Li(n,-1,1),1-Sr(-6*s)),qn+=pc*s*(1.48-.027*Cs(Gn)),Gn=br(Gn,Li(t,-1,1)*(t<0?5:i?17.5:10),1-Sr(-1.6*s));let S=we.x+jt(qn)*s*Gn,y=we.z-mn(qn)*s*Gn,v=Gn<0?-1.42:1.42;if(Xo(S,y)&&Xo(S+jt(qn)*v,y-mn(qn)*v)?(we.x=S,we.z=y):Gn*=.2,(Kt>hf||n)&&(xt+=Qd(xt,qn)*(1-Sr(-s*5.8))),ft&&ui(we,Ps[ft.i])<6.65&&(Xt.play("gate"),ft.i++,ft.i===Ps.length)){ff(!0);return}return}let l=ln?i?5.8:3:Nt?i?15:6:i?gardenStride.run:palace.inDoor(we.x,we.z)?gardenStride.inside:gardenStride.walk,c=1-Sr(-s*(Nt?7:13));on.x=br(on.x,r*l/a,c),on.z=br(on.z,o*l/a,c);let h=fc(on.x,on.z);h>.05&&(pi+=Qd(pi,Ar(on.x,-on.z))*(1-Sr(-s*17)));let u=we.x,d=we.z,f=Wn(1,Math.ceil(h*s/.13));function m(S,y){if(tea13.blocks(S,y)||life.blocked(S,y)||cruise.rail(S,y)||atelier.blocked(S,y)||kite.blocked(S,y))return false;if(atPeach(S,y))return false;if(west.blocked(S,y))return false;if(market.blocked(S,y))return false;if(lake.blocked(S,y))return false;if(Nt&&palace.inDoor(S,y))return false;if(cf?.blocked(S,y,we.y,Nt)||mt.land(S,y)<-4.7||Nt&&mt.ground(S,y)<-.43)return!1;let v=we.y+(ln?1.6:Zn?.84:.25);if(mt.ground(S,y)>v)return!1;const pad=Nt||ln?.24:gardenStride.radius;for(let[T,A]of[[pad,0],[-pad,0],[0,pad],[0,-pad]])if(mt.building(S+T,y+A)>v+.17)return!1;return!0}for(let S=0;S<f;S++){let y=we.x+on.x*s/f,v=we.z+on.z*s/f;m(y,we.z)&&(we.x=y),m(we.x,v)&&(we.z=v);let T=mt.ground(we.x,we.z);Zn&&T>we.y&&T-we.y<=1.61&&(we.y=T)}Er=br(Er,fc(we.x-u,we.z-d)/Wn(1e-4,s),c);let pad=Nt||ln?.13:gardenStride.probe,x=Wn(mt.ground(we.x,we.z),mt.building(we.x+pad,we.z),mt.building(we.x-pad,we.z),mt.building(we.x,we.z+pad),mt.building(we.x,we.z-pad)),g=x<-.57,p=g?-.65:x;Go-=s*21,we.y+=s*Go,we.y<=p+.035||Zn&&we.y-p<.45?(g&&!ln&&Xt.play("splash"),we.y=p,Go=0,Zn=!0,ln=g):(Zn=!1,ln=!1)}function $8(){if(tea13.camera())return;if(moon.camera())return;if(life.camera())return;if(cruise.camera())return;if(wild.camera())return;if(atelier.camera())return;if(kite.camera())return;if(worldPoet.camera())return;if(west.camera())return;if(market.camera())return;if(lake.camera())return;if(palace.camera())return;if(_t){Kn.position.copy(we),Kn.lookAt(we.x+jt(xt)*mn(wn),we.y-jt(wn),we.z-mn(xt)*mn(wn));return}let s=we.y+(Nt?Rs?2.3:1.87:At?1.29:ln?.67:gardenEye(Rs?1.56:1.19)),e=Rs?.02:At?Ho*1.54:Nt?Ho*1.38:Ho,t=mn(wn),n=-jt(xt)*t,i=mn(xt)*t,r=jt(wn);for(let o=.25;o<e;o+=.19)if(mt.ground(we.x+n*o,we.z+i*o)>s+o*r-.2){e=Wn(.13,o-.17);break}Kn.position.set(we.x+e*n,Wn(-.32,s+e*r),we.z+e*i),Kn.lookAt(we.x-n*.2,s-r*.2,we.z-i*.2),pt.root.visible=!Rs&&e>1.03}function cm(s){if(garden.active){garden.frame(s);return}if(Vo!=="play"||Xn)return;let e=Li((s-nf)/1e3,.001,.1);nf=s,Kt+=e,worldPoet.tick(e),gn=(gn+(worldPoet.active?0:e/70))%24;for(let r=0,o=Math.ceil(e/.024);r<o;r++)J8(e/o);let t=Li(.52-jt((gn-6)*Is/12)*3.5,0,1),n=Nt?"ride":_t?"fly":At?"boat":ln?"swim":Zn?"walk":"jump",i=At?Cs(Gn):Er;_t||(At?(Pi.root.position.copy(we),Pi.root.rotation.y=-qn,Pi.update(e,Kt,Gn,pc,!0)):Nt?(fi.root.position.set(we.x,br(fi.root.position.y,we.y,1-Sr(-e*24)),we.z),fi.root.rotation.y=-pi,fi.update(e,Kt,Er,Li(Qd(pi,Ar(on.x,-on.z))*1.5,-1,1))):(pt.root.position.x=we.x,pt.root.position.z=we.z,pt.root.position.y=Cs(pt.root.position.y-we.y)>1||!Zn?we.y:br(pt.root.position.y,we.y,1-Sr(-e*24)),pt.root.rotation.y=-pi),pt.root.scale.setScalar(Nt||At||ln?1:gardenStride.scale),pt.update(e,Nt||At||ln?i:i/gardenStride.scale,Kt,n)),$8(),_t&&(pt.root.visible=!1),f_(),sm.update(e,Kt,gn,Kn,we),mt.update(Kn,Kt,t,Fn),cf.update(e,Kt,we,Fn),ef=Gh.update(e,Kt,we),Xt.update(e,{speed:i,pose:n,night:t,daytime:gn,wind:_t?.9:.28,water:ln||At?1:mt.land(we.x,we.z)<0?.64:.07}),t_(e),garden.outdoors(e),palace.frame(e),lake.frame(e),market.frame(e),west.frame(e),worldPoet.frame(e),kite.frame(e),atelier.frame(e),wild.frame(e),cruise.frame(e),life.frame(e),moon.frame(e),tea13.frame(e),di.render(an,Kn),life.record(),moon.record(),tea13.record(),wild.record(),kite.record(),worldPoet.record(),lake.record(),(tm+=e)>15&&(tm=0,$n()),Xn||(rf=requestAnimationFrame(cm))}var K8=Pe("mini").getContext("2d"),j8=Pe("atlas").getContext("2d");function hm(s,e,t,n,i){s.save(),s.translate(e,t),s.rotate(n),s.beginPath(),s.moveTo(0,-i),s.lineTo(.72*i,.72*i),s.lineTo(0,.42*i),s.lineTo(-.72*i,.72*i),s.closePath(),s.lineWidth=i*.19,s.strokeStyle="#123136",s.fillStyle="#fff9dc",s.stroke(),s.fill(),s.restore()}function Q8(s,e,t,n,i){s.fillStyle=i,s.strokeStyle="#103034",s.lineWidth=2,s.beginPath(),s.moveTo(e,t-n),s.lineTo(e+n,t),s.lineTo(e,t+n),s.lineTo(e-n,t),s.closePath(),s.fill(),s.stroke()}function um(){return ft?Ps[ft.i]:Pt>=0?Gh.locate(qo[Pt][0]):gt.has(En)?null:Lt[En]}function e_(){let s=_t?.66:At?1.51:3.12,e=K8,t=195;if(e.fillStyle="#153438",e.fillRect(0,0,390,390),e.drawImage(quyuanMap39(Pe("paper")),t-(1400+we.x)*s,t-(1100+we.z)*s,2800*s,2200*s),e.fillStyle="#092b32c9",e.fillRect(0,0,390,390),e.save(),e.globalAlpha=.71,e.drawImage(quyuanMap39(Pe("paper")),t-(1400+we.x)*s,t-(1100+we.z)*s,2800*s,2200*s),e.restore(),e.font="bold 23px Georgia",e.strokeStyle="#102323",e.lineWidth=5,e.fillStyle="#fffde6",e.strokeText("N",185,33),e.fillText("N",185,33),e.save(),e.translate(t,t),e.rotate(xt),e.fillStyle="#fff8d441",e.beginPath(),e.moveTo(0,0),e.arc(0,0,92,-2.15,-.99),e.fill(),e.restore(),ft){e.strokeStyle="#ffe8ae",e.lineWidth=4,e.setLineDash([7,6]),e.beginPath(),e.moveTo(t,t);for(let i of Ps.slice(ft.i))e.lineTo(t+(i.x-we.x)*s,t+(i.z-we.z)*s);e.stroke(),e.setLineDash([])}let n=um();if(n){let i=_c(s,161/Wn(.01,ui(n,we)));Q8(e,t+i*(n.x-we.x),t+i*(n.z-we.z),14,"#ffcb55")}hm(e,t,t,At?qn:_t?xt:pi,22)}function mi(){if(Pe("actions").innerHTML="<span><kbd>M</kbd>舆图</span><span><kbd>R</kbd>骑马</span><span><kbd>G</kbd>飞览</span><span><kbd>H</kbd>手记</span>",Pt>=0){Pe("task").textContent="宫门传画　·　"+(Pt+1)+" / 4",Pe("mission").textContent=qo[Pt][1],Pe("tip").textContent=qo[Pt][2];return}Pe("task").textContent="三园寻印　·　"+wr(gt.size)+" / 12",Pe("mission").textContent=gt.size===12?"十二景成卷":Lt[En].name,Pe("tip").textContent=gt.size===12?"随心游览，或打开舆图参加福海竞渡。":gt.has(En)?"本景已拓印。按 M 选择下一景。":Lt[En].hint}var Nh=0;function t_(s){let e=um();Nh-=s,Vh-=s,mc-=s,Pe("hud").hidden=Ji,Pe("photoHint").hidden=!Ji||Kt>rm,Pe("chat").hidden=mc<=0,Pe("toast").hidden=Vh<=0;for(let i=0;i<kh.length;i++)kh[i].visible=!!ft&&ft.i===i+1&&!Ji;if(Nn.visible=!!e&&!Ji&&!ft&&ui(e,we)<135,Nn.visible&&(Nn.position.set(e.x,mt.ground(e.x,e.z),e.z),Nn.children[2].position.y=1.43+.13*jt(Kt*2.5),Nn.rotation.y=Kt*.75),Pe("actions").hidden=!!ft,Pe("goal").hidden=!e,e&&!Ji){let i=new lf(e.x,ft?5.2:mt.ground(e.x,e.z)+(Pt>=0?2.4:e===Lt[0]?5.86:2.05),e.z).project(Kn),r=ui(we,e),o=i.z<1&&i.z>-1&&Cs(i.x)<.91&&Cs(i.y)<.82,a=jt(Ar(e.x-we.x,we.z-e.z)-xt)>0?1:-1,l=o?Wn(15,50-i.y*50):45;o&&Cs(i.x)<.14&&!_t&&!Rs&&(l=_c(l,Nt?32:36)),Pe("goal").style.left=50+(o?i.x*50:a*44)+"%",Pe("goal").style.top=l+"%",Pe("distance").textContent=(o?"":a===1?"→ ":"← ")+Math.round(r)+" m",Pe("goal").hidden=r<2.7}if(ft&&(Pe("task").textContent="福海竞渡　·　"+wr(ft.i-1)+" / 12",Pe("mission").textContent=ft.t<0?"准备　"+Math.ceil(-ft.t):Bh(ft.t),Pe("tip").textContent="依次通过金环　·　目标 75 秒"),Nh>0)return;Nh=.09,e_();let t=Lt.reduce((i,r)=>ui(we,i)<ui(we,r)?i:r);Pe("region").textContent=northWalkName(we.x,we.z)||(ui(t,we)<100?t.name:we.z>58&&we.x>-155?"绮春园":we.x>457?"长春园":ui(Lt[4],we)<345?"福海":"圆明园"),Pe("clock").textContent=wr(gn)+" : "+wr(gn*60%60),Pe("mode").textContent=_t?"飞览":At?"行舟　"+Math.round(Cs(Gn)*3.6)+" km/h":Nt?Er>8?"疾驰":"骑行":ln?"游水":Er>5?"奔跑":"步行";let n="";_t?n="<kbd>空格 / Ctrl</kbd>升降　<kbd>G</kbd>返回":At?n=ft?"<kbd>Shift</kbd>加速　<kbd>F</kbd>退出竞渡":"<kbd>F</kbd>下船":Pt<0&&sf()>=0?n="<kbd>E</kbd>拓印 · "+Lt[sf()].name:ef?n="<kbd>T</kbd>交谈 · "+ef:Nt?n="<kbd>Shift</kbd>疾驰　<kbd>R</kbd>下马":Pt>=0?n="<kbd>R</kbd>唤马　<kbd>J</kbd>退出传画":ln?n="<kbd>F</kbd>登船":Kt<13&&!gt.size?n="<kbd>W A S D</kbd>移动　<kbd>Shift</kbd>奔跑　拖动鼠标环视":gt.size===1&&!Yo&&Kt<90?n="<kbd>J</kbd>接取宫门传画　<kbd>M</kbd>舆图":e&&ui(e,we)>130?n="<kbd>M</kbd>打开舆图，可快速前往":[[4,0],[0,4],[-4,0],[0,-4]].some(([i,r])=>Xo(we.x+i,we.z+r))&&(n="<kbd>F</kbd>登船"),Pe("prompt").innerHTML=n,Pe("prompt").hidden=!n||mc>0}function Fh(s){tea13.cancel();moon.cancel();life.cancel();cruise.cancel();wild.cancel();atelier.cancel();kite.cancel();west.cancel();garden.hide();palace.hide();lake.hide();market.cancel();Xn=s,Wo.clear(),dc=!1,document.exitPointerLock?.(),Pe("panel").hidden=!1,Pe("hud").hidden=!0,Pe("photoHint").hidden=!0;for(let e of["help","book","award"])Pe(e).hidden=e!==s;s==="help"&&(Pe("settings").textContent="画质 · "+am[Fn],Pe("sound").textContent=gc?"声音 · 开":"声音 · 关",Pe("saved").textContent=zh?"自动保存园印、画卷、花信和最近前往的景点。按 Esc 返回。":"当前浏览器限制本地存档，进度仅在本次打开期间保留。"),s==="book"&&(Jn=En,af(Jn),Xt.play("map")),$n()}var rf=0;function $i(){Xn="",Vo="play",Pe("splash").hidden=!0,Pe("panel").hidden=!0,Pe("hud").hidden=Ji,nf=performance.now(),Nh=0,cancelAnimationFrame(rf),rf=requestAnimationFrame(cm)}var of=[];function mf(){let s=Pe("atlas"),e=Math.round(s.clientWidth*1.5),t=Math.round(s.clientHeight*1.5);s.width=e,s.height=t;let n=_c(e/2800,t/2200),i=(e-2800*n)/2,r=(t-2200*n)/2,o=j8;o.drawImage(quyuanMap39(Pe("paper")),i,r,n*2800,n*2200),o.fillStyle="#15353940",o.fillRect(0,0,e,t);let a=h=>[e/2+n*h.x,t/2+n*h.z],l=a(we),c=a(Lt[Jn]);o.beginPath(),o.moveTo(...l),o.lineTo(...c),o.setLineDash([9,10]),o.lineWidth=3,o.strokeStyle="#ffedba",o.stroke(),o.setLineDash([]),o.textAlign="center",o.textBaseline="middle",o.font="bold "+Li(e/52,16,24)+"px Georgia",of.length=0,Lt.forEach((h,u)=>{let[d,f]=a(h);of.push([d,f]),o.beginPath(),o.arc(d,f,u===Jn?22:17,0,Is*2),o.fillStyle=u===Jn?"#ffda8d":gt.has(u)?"#a04130":"#0c3437",o.fill(),o.strokeStyle=u===Jn?"#fff6cc":"#f5e2b7",o.lineWidth=2,o.stroke(),o.fillStyle=u===Jn?"#1a302a":"#fff",o.fillText(String(u+1),d,f+1)}),hm(o,...l,xt,14)}function af(s){Jn=s;Pe("nineMapButton").hidden=s!==1||!!ft;let e=Lt[s];Pe("total").textContent="已拓 "+gt.size+" 景　·　共十二景",Pe("siteTitle").textContent=e.zone+" · "+e.name,Pe("siteInfo").textContent=(gt.has(s)?"已收集「"+e.seal+"」印。":e.hint)+"　距你 "+Math.round(ui(e,we))+" 米",Pe("trackSite").textContent=gt.has(s)?"已拓印":"设为目标",Pe("trackSite").disabled=gt.has(s),Pe("challenge").textContent="福海竞渡　·　"+(Yn?"最佳 "+Bh(Yn):"计时挑战"),[...Pe("spots").children].forEach((t,n)=>{t.className=(s===n?"sel ":"")+(gt.has(n)?"ok":""),t.firstChild.textContent=gt.has(n)?"✓":wr(n+1)}),mf()}function n_(){lake.cancel();Xt.play("warp"),xc(Jn,!gt.has(Jn)),gt.has(En)&&gt.size<12&&(En=Lt.find(s=>!gt.has(s.id)).id),mi(),$i(),yt("已到达　"+Lt[Jn].name,2)}function nm(){gc=Xt.toggle(),$n(),Pe("sound").textContent=gc?"声音 · 开":"声音 · 关",yt(Pe("sound").textContent,1.5)}function i_(){Ji=!Ji,rm=Kt+2.5}function s_(){let s=Nn.visible;const restoreMarks=palace.cleanShot();Nn.visible=!1,kh.forEach(e=>e.visible=!1),di.render(an,Kn),restoreMarks(),Nn.visible=s,Pe("gl").toBlob(e=>{if(!e)return;let t=document.createElement("a");t.href=URL.createObjectURL(e),t.download="圆明游记_"+Pe("region").textContent+"_"+Date.now()+".png",t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),5e3),yt("已导出画面")})}function r_(){uf(),Xn==="book"&&mf()}function o_(){addEventListener("resize",r_);for(let e of Lt){let t=document.createElement("button");t.innerHTML="<i></i>"+e.name,t.onclick=()=>af(e.id),Pe("spots").appendChild(t)}Pe("atlas").onclick=e=>{let t=0,n=1/0;of.forEach(([i,r],o)=>{let a=fc(i-e.offsetX*1.5,r-e.offsetY*1.5);a<n&&(t=o,n=a)}),af(t)},Pe("warp").onclick=n_,Pe("trackSite").onclick=()=>{lake.cancel();ft&&ff(!1),Pt=-1,En=Jn,mi(),$n(),$i()},Pe("challenge").onclick=lm,document.querySelectorAll(".resume").forEach(e=>e.onclick=$i),Pe("exit").onclick=()=>{tea13.cancel();moon.cancel();life.cancel();cruise.cancel();wild.cancel();atelier.cancel();kite.cancel();lake.cancel();garden.hide();Vo="intro",Xn="",Pe("panel").hidden=!0,Pe("splash").hidden=!1,Pe("start").innerHTML="继续游园<span>→</span>",tf=!0,$n()},Pe("settings").onclick=()=>{Fn=(Fn+1)%3,uf(),Pe("settings").textContent="画质 · "+am[Fn],$n()},Pe("sound").onclick=nm,Pe("full").onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})},Pe("home").onclick=()=>{xc(Cr,!1),$i()};let s=Pe("gl");s.addEventListener("pointerdown",e=>{dc=!0,s.setPointerCapture?.(e.pointerId)}),s.oncontextmenu=e=>e.preventDefault(),addEventListener("pointerup",()=>dc=!1),addEventListener("mousemove",e=>{!Xn&&Vo==="play"&&(dc||document.pointerLockElement===s)&&(xt+=e.movementX*.0034,hf=Kt+1.7,wn=Li(wn+e.movementY*.0034,_t?-1.52:-.54,_t?1.52:1.22))}),s.onwheel=e=>{Ho=Li(Ho+e.deltaY*.006,2.1,12)},addEventListener("keydown",e=>{if(garden.active)return;let t=e.code;if(Vo==="play"&&((t==="Space"||t.startsWith("Arrow"))&&e.preventDefault(),!e.repeat)){if(Xn){(t==="Escape"||Xn==="book"&&t==="KeyM"||Xn==="help"&&t==="KeyH")&&$i();return}switch(Wo.add(t),t){case"KeyN":garden.advance();break;case"KeyH":case"Escape":Fh("help");break;case"KeyM":Fh("book");break;case"KeyE":if(!palace.interact())Y8();break;case"KeyT":h_();break;case"KeyR":u_();break;case"KeyJ":ft?yt("按 F 退出竞渡后可传画"):dm();break;case"KeyX":c_();break;case"KeyF":q8();break;case"KeyG":Z8();break;case"Space":!_t&&!At&&!Nt&&Zn&&!ln&&(Zn=!1,Go=6.7,Xt.play("jump"));break;case"KeyC":Rs=!Rs;break;case"KeyP":i_();break;case"KeyK":s_();break;case"KeyV":nm();break;case"KeyL":gn=gn<6?8.7:gn<11?13:gn<16?17.22:gn<19?21:5.95,$n();break;case"KeyQ":document.pointerLockElement?document.exitPointerLock():s.requestPointerLock()?.catch(()=>yt("可按住鼠标拖动视角"));break}}}),addEventListener("keyup",e=>Wo.delete(e.code)),addEventListener("blur",()=>{Wo.clear(),dc=!1,!garden.active&&!worldPoet.active&&!kite.active&&!atelier.active&&!wild.active&&!cruise.active&&!life.active&&!moon.active&&!tea13.active&&!Xn&&Vo==="play"&&Fh("help")}),addEventListener("pagehide",$n)}async function a_(){let s=r=>{Pe("bar").style.width=r+"%"},e=Pe("world");e.remove(),an=new js,Kn=new Et(57,innerWidth/innerHeight,.1,3200),di=new uc({canvas:Pe("gl"),antialias:!0,powerPreference:"high-performance",alpha:!1}),di.shadowMap.type=To;let t=di.getContext(),n=t.getExtension("WEBGL_debug_renderer_info");jn.q===void 0&&n&&/SwiftShader|llvmpipe/i.test(t.getParameter(n.UNMASKED_RENDERER_WEBGL))&&(Fn=0),uf(),s(23),mt=await V8(an,e,D8,s),sm=k8(an,di),pt=jd(0,Tr),Oh.set(Tr,pt),an.add(pt.root),fi=F8(an),fi.root.visible=!1,d_(),Pi=N8(an),Pi.root.visible=!1,cf=O8(an,mt.forest),Gh=B8(an,mt.ground,jd),Xt=z8(),o_(),p_(),X8(),s(95),await Promise.all([Pe("paper").decode(), ...art13.map(img=>img.decode())]),xc(Cr,!1);let i=()=>{Xt.start(),!tf&&!gc&&Xt.toggle(),tf=!0};const walkEntry=northWalkEntry();Pe("start").innerHTML=(walkEntry?walkEntry[1].split(" · ")[0]:jn.spot!=null?"继续游园":"启程入园")+"<span>→</span>",Pe("start").disabled=!1,Pe("start").onclick=()=>{i(),beginNorthWalk(walkEntry)},Pe("post").hidden=!1,Pe("post").onclick=()=>{i(),Pt=-1,dm()},Pe("quick").hidden=!1,Pe("quick").onclick=()=>{i(),lm()},garden.install(i),palace.install(i),lake.install(i),market.install(i),west.install(i),worldPoet.install(i),kite.install(i),atelier.install(i),wild.install(i),cruise.install(i),life.install(i),moon.install(i),tea13.install(i),s(100),Pe("track").hidden=!0}
