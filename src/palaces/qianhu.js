// Plate 03: keep the two promontories and a low opening between them.
// Both the walking grid and draw mesh are cut from their original heights.
function qianhuCut(x,z){
  if(x< -684||x> -650||z<103||z>217)return 0;
  const d=z<155?z-103:217-z;
  if(d>27)return 0;
  const width=Math.abs(x+(z<155?671.16:662.70));
  const u=Math.min(1,d/3,(27-d)/4,Math.max(0,(11-width)/6.5));
  return u*u*(3-2*u);
}
function qianhuGround(grid){
  for(let z=103;z<=217;z++)for(let x=-684;x<=-650;x++){
    const i=(z+1100)*2800+x+1400;
    grid[i]-=Math.round(qianhuCut(x,z)*Math.max(0,grid[i]+7));
  }
}
function qianhuShape(mesh,positions){
  const b=mesh.boundingSphere;
  if(Math.abs(b.center.x+667)>b.radius+18||Math.abs(b.center.z-160)>b.radius+59)return;
  let changed=false;
  for(let i=0;i<positions.length;i+=3){
    const cut=qianhuCut(positions[i],positions[i+2]);
    if(!cut)continue;
    positions[i+1]-=cut*Math.max(0,positions[i+1]+.07);changed=true;
  }
  if(changed){
    mesh.deleteAttribute('normal');mesh.computeVertexNormals();mesh.computeBoundingSphere();
  }
}
function qianhuTrees(forest,land){
  for(const kind in forest)forest[kind]=forest[kind].filter(tree=>{
    const [x,n,y]=tree,z=-n;
    if(z<103||z>217)return true;
    if(Math.abs(x+(z<155?671.16:662.7))<4.2)return false;
    if(qianhuCut(x,z)>0)tree[2]=Math.min(y,land(x,z)-.05);
    return true;
  });
}

// A slight offset breaks the sightline without diverting the straight walking lane.
function qianhuBend(d,b){
  const u=Li((d-5.5)/(b.length-5.5),0,1);
  return b.dir*.66*Math.sin(u*Math.PI*2)*Math.sin(u*Math.PI);
}
function createQianhu(T){
  const {sin,cos,abs,hypot,min,max,PI}=Math;
  const $=id=>document.getElementById(id),bar=$('nineWalk');
  const banks=[{x:-671.16,z:130,dir:1,length:29.5},{x:-662.7,z:186,dir:-1,length:30}];
  const boat={x:banks[1].x,z:181.8},deck=.04;
  let art,focus=false,side=1,destination=1,progress=1,passenger=false;
  const running=()=>progress<1;
  const open=()=>!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&!worldPoet.active&&!garden.active;
  const aboard=()=>abs(we.x-boat.x)<1.46&&abs(we.z-boat.z)<4.1&&we.y>-.4&&we.y<.42;
  const atEdge=b=>abs(we.x-b.x)<2.08&&(b.z-we.z)*b.dir>=0&&(b.z-we.z)*b.dir<3.4;
  const near=()=>!running()&&(aboard()||atEdge(banks[1-side]));
  function ridge(d,length){
    const n=Math.min(3,Math.floor((d-5)/.5)+1,Math.floor((length-6-d)/.5)+1);
    return deck+Math.max(0,n)*.145;
  }
  function height(x,z){
    if(x< -679||x> -655||z<100.5||z>216)return null;
    const u=abs(x-boat.x),v=abs(z-boat.z);
    if(u<1.69&&v<=4.21){
      if(u>1.32||(v>3.98&&(running()||u>.89||(z-boat.z)*banks[side].dir>0)))return 3;
      return deck;
    }
    for(const b of banks){
      const d=(b.z-z)*b.dir,w=abs(x-b.x);
      if(d<0||d>b.length)continue;
      if(d<5.5&&w<2.59){
        if((w>2.29||d<.18&&(w>.9||running()||b!==banks[side]))||(abs(w-1.88)<.4&&abs(d-.91)<.43))return 3;
        return deck;
      }
      if(abs(x-b.x-qianhuBend(d,b))<1.64)return ridge(d,b.length);
      if((x-b.x-3.62)**2+(d-12)**2<.68||(x-b.x+3.82)**2+(d-16.8)**2<.66)return 3;
      if(w<2.9&&abs(d-9)<.41&&w>1.89&&w<2.62)return 3;
    }
    return null;
  }
  function stop(){
    if(focus){focus=false;bar.hidden=true;mi()}
  }
  function action(){
    if(!open()||Ji||Xn||Vo!=='play'||!near())return false;
    passenger=aboard();destination=1-side;progress=0;
    if(passenger){on.set(0,0,0);Go=0;Zn=true}
    Xt.play('porcelainL');return true;
  }
  function motion(dt){
    if(!running())return false;
    // A map jump or flight leaves the boat sailing empty. Never recall the player.
    if(passenger&&(!open()||!aboard()))passenger=false;
    const oldX=boat.x,oldZ=boat.z;
    progress=min(1,progress+dt/14);
    const u=.5-.5*cos(progress*PI),t=side?1-u:u;
    boat.x=-671.16+8.46*t-3.1*sin(PI*t)**2;
    boat.z=134.2+47.6*t;
    if(!running()){side=destination;boat.x=banks[side].x}
    if(!passenger)return false;
    const key=k=>+Wo.has(k),f=-palace.stick.z+key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown');
    const s=palace.stick.x+key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft');
    const scale=2.05*dt/max(1,hypot(f,s));
    const x=we.x-oldX,z=we.z-oldZ;
    const a=Li(x+(sin(xt)*f+cos(xt)*s)*scale,-max(.92,abs(x)-dt),max(.92,abs(x)-dt));
    const b=Li(z+(-cos(xt)*f+sin(xt)*s)*scale,-max(3.64,abs(z)-dt),max(3.64,abs(z)-dt));
    we.set(boat.x+a,deck,boat.z+b);Zn=true;Go=0;on.set(0,0,0);
    Er=hypot(a-x,b-z)/max(.001,dt);if(Er>.05)pi=Math.atan2(a-x,z-b);
    if(!running()){passenger=false;Xt.play('porcelainR')}
    return true;
  }
  function camera(){
    if(!open())return false;
    const w=min((3.4-abs(we.x-boat.x))/2,(7.8-abs(we.z-boat.z))/3.4);
    return w>0&&courtyardCamera(w,1.53);
  }
  function label(id,value){
    const e=$(id);if(e.textContent!==value)e.textContent=value;
  }
  function frame(){
    const distance=hypot(we.x+667, we.z-158);
    if(!art&&distance<163)art=buildQianhu(T,banks,boat,ridge);
    if(art){
      art.root.visible=distance<180&&!worldPoet.active;
      if(art.root.visible)art.update(Kt,Li(.52-sin((gn-6)*PI/12)*3.5,0,1),garden.season.value,running()?sin(progress*PI):0);
    }
    if(!open()||we.z<=108.2||we.z>216.5||abs(we.x+667)>12){stop();return false}
    focus=true;
    const onBoat=aboard();
    label('region',onBoat?'前湖 · 兰舟':we.z<157?'前湖 · 北汀':'前湖 · 南渡');
    $('goal').hidden=$('prompt').hidden=true;Nn.visible=false;
    bar.hidden=!near()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden)label('nineAction',onBoat?(side?'舟行九洲':'舟行南岸'):'唤舟');
    if(gardenGuides()){
      label('task','前湖晚渡');
      label('mission',$('region').textContent);
      label('tip',running()?'舟行水上，可四下观景。':'走到船上，按 E 或轻点开船。对岸有船时，可在石灯旁唤舟。');
    }
    return true;
  }
  return {frame,height,action,motion,camera,stop};
}
