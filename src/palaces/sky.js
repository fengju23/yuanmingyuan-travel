// Plate 08. The original octagonal landmark is north of the waterfront.
const skySite={X:-719.10,Z:-205.86,base:1.14,upper:4.82,steps:23,start:30.1,end:37,
  pier:[[8.94,42.5],[12.4,42.5],[16.2,45.24],[20,42.5],[24,42.5],[24,36],[19,33],[19,26]]};

function skyPath(x){
  const d=Math.min(1,Math.max(0,(Math.abs(x)-7.54)/11.46));
  return x>0?.18+.67*d:.18+.15*d+.359*Math.sin(Math.PI*d);
}

function skyTrees(forest,ground){
  const {X,Z}=skySite;
  for(const [kind,x,z,a,b] of [
    ['willow',-5.64,28.2,-13.9,19.31],['willow',23.5,32.9,25.9,29.4],
    ['willow',-15.04,37.6,-16.45,31.35],['willow',-13.16,37.6,-14.29,29.68],
    ['rock',1.88,37.6,10.6,37.4]
  ])for(const tree of forest[kind]||[]){
    if(Math.abs(tree[0]-X-x)>.09||Math.abs(tree[1]+Z+z)>.09)continue;
    tree[0]=X+a;tree[1]=-Z-b;tree[2]=ground(X+a,Z+b)-.045;
  }
}

// The boards, rails and walkable polygons use the same mitred joints.
function skyWalkways(){
  const {pier}=skySite;
  const normal=(a,b)=>{
    const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
    return [-z/l,x/l];
  };
  const joint=pier.map((p,i)=>{
    const a=normal(pier[Math.max(0,i-1)],pier[Math.max(1,i)]);
    const b=normal(pier[Math.min(i,pier.length-2)],pier[Math.min(i+1,pier.length-1)]);
    const k=1/(1+a[0]*b[0]+a[1]*b[1]);
    return d=>[p[0]+d*k*(a[0]+b[0]),p[1]+d*k*(a[1]+b[1])];
  });
  return joint.slice(1).map((end,i)=>{
    const start=joint[i],shape=w=>[start(-w),end(-w),end(w),start(w)];
    const inner=shape(1.13),deck=shape(1.38);
    const hit=(x,z,ring)=>ring.every(([u,v],j)=>{
      const [a,b]=ring[(j+1)%4];return (a-u)*(z-v)-(b-v)*(x-u)>=-.0001;
    });
    return {start,end,deck,contains:(x,z)=>hit(x,z,inner),edge:(x,z)=>hit(x,z,deck)};
  });
}

function createSkyRoute(T){
  const {X,Z,base,upper,start,end,steps}=skySite,{abs,hypot,min,max}=Math;
  const ways=skyWalkways(),album=skyArtwork(),bar=document.getElementById('nineWalk');
  let root,paint,focused=false;
  const near=(x,z)=>abs(x)<27&&z>13.6&&z<50.9;
  const active=()=>!_t&&!Nt&&!At&&!ln&&!ft&&Pt<0&&!worldPoet.active&&!garden.active&&near(we.x-X,we.z-Z);
  const high=()=>we.y>=upper-.61&&abs(we.x-X)<8.53&&we.z-Z>29.37&&we.z-Z<41.93;
  const atArt=()=>active()&&high()&&abs(we.x-X+6)<1.53&&we.z-Z>38.04&&we.z-Z<40.41;
  const desk=createNearbyDesk(album,atArt);
  function height(xx,zz){
    const x=xx-X,z=zz-Z,w=abs(x);
    if(!near(x,z))return null;
    if(w>8.88&&z>25.99){
      const onPath=ways.find(p=>p.contains(w,z));
      if(onPath){
        if(x<0&&abs(w-22.28)<.13&&abs(abs(z-42.5)-.99)<.13)return 9;
        return z>=30?base:base-(30-z)*(x<0?.214:.074);
      }
      if(ways.some(p=>p.edge(w,z)))return 9;
    }
    if(w<1.62&&z>=44&&z<48.46){
      if(w>1.32||z>48.25)return 9;
      return base-.17*min(6,1+Math.floor((z-44)/.342));
    }
    if(w<=9&&z>=29&&z<=44){
      const stair=abs(x+6);
      if(stair<1.29&&z>start-.12&&z<end+.13){
        if(stair>1.045)return 9;
        return base+(upper-base)*min(steps,max(0,1+Math.floor((z-start)*steps/(end-start))))/steps;
      }
      if(high()){
        if(w>8.12||z<29.64||z>41.63)return 9;
        if(stair<1.31&&z<start)return 9;
        if(stair<1.53&&abs(z-40.47)<.15)return 9;
      }else if((w>8.8&&z<41.33)||(z>43.71&&w>1.32))return 9;
      if(!high()&&abs(w-7.91)<.13&&[30.42,35.42,40.52].some(p=>abs(z-p)<.13))return 9;
      if(abs(w-4.47)<.14&&(abs(z-31)<.14||abs(z-39.8)<.14||abs(z-35.4)<.14))return 9;
      if(w>1.64&&w<4.53&&(abs(z-31)<.116||abs(z-39.8)<.116))return 9;
      // The upper west bay opens onto the stair landing.
      const openBay=high()&&x<0&&z>36.56;
      if(!openBay&&abs(w-4.47)<.103&&z>31&&z<39.8&&abs(z-35.4)>1.12)return 9;
      if(abs(x-2.88)<1.08&&abs(z-36.96)<.465)return 9;
      if(abs(x+2.95)<1.03&&abs(z-32.01)<.34)return 9;
      return high()?upper:base;
    }
    if(w<=9&&z>=26.9&&z<29)return .18+.16*(1+Math.floor((z-26.9)/.35));
    if(w<7.54&&z>=23.5&&z<26.9)return .18;
    if(w>=7.54&&w<20.34&&z>23.54&&z<=26)return skyPath(x);
    if(z>=14&&z<23.5&&(w<1.64||abs(x+6)<1.46))return .11+(z-14)*.07/9.5;
    return null;
  }
  function inside(x,z){return abs(x-X)<8.55&&z-Z>=29&&z-Z<41.95}
  function stop(){desk.hide();focused=false}
  function action(){
    if(!atArt()||Ji||Xn||Vo!=='play')return false;
    if(album.visible())album.close();else desk.open(0);
    return true;
  }
  function camera(){
    if(!active())return false;
    const x=we.x-X,z=we.z-Z;
    return courtyardCamera(min((z-14)/5,(27-abs(x))/1.5,(50.9-z)/1.25),1.56);
  }
  function frame(){
    const x=we.x-X,z=we.z-Z,r=hypot(x,z-35);
    if(r<148&&!root){
      root=new T.Group();root.position.set(X,0,Z);root.name='上下天光 · 临湖重楼';an.add(root);
      paint=buildSkyHall(T,root,ways,album.image);
    }
    if(root){
      root.visible=r<153&&!worldPoet.active;
      if(root.visible)paint(r,garden.season.value,gn);
    }
    if(!active()){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    focused=true;
    const art=atArt(),w=abs(x),title=art?'天光寻影':w>9&&z>26?
      (w>21&&z>40?(x<0?'西牌楼':'东水亭'):'九折水廊'):
      z<29?'上下天光 · 柳径':abs(x+6)<1.3&&z>=start&&z<end?'临湖木梯':
      high()?'天光楼 · 平座':z>=44?'临水石阶':z>40?'曲栏观澜':'天光楼 · 水厅';
    desk.update(art?0:-1);
    const set=(id,text)=>{const n=document.getElementById(id);if(n.textContent!==text)n.textContent=text};
    set('region',title);Nn.visible=false;
    for(const id of ['goal','prompt'])document.getElementById(id).hidden=true;
    bar.hidden=!gardenGuides()||!art||album.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){set('nineAction','赏画');set('mission',title);set('tip','按 E 找画里的倒影，走开收卷。')}
    return true;
  }
  return {height,inside,action,camera,frame,stop};
}
