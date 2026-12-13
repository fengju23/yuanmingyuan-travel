// 慈云普护. The historic park mesh uses different units from the shoreline.
// Keep the stair flights, railings and decks in the local tower coordinates.
function createCiyunRoute(T){
  const {abs,min,max,hypot,sin,cos,PI,SQRT2}=Math,$=id=>document.getElementById(id);
  const X=-640.14,Z=-205.86,Y=.065991,S=.759;
  const decks=[1.29,8.31,14.94],platforms=[4.8,11.625];
  const positions=[[-4.29,0],[4.69,0],[-3.79,0]];
  const names=['松风','水纹','云影'],sounds=['songBell','shuiBell','yunBell'];
  const rootKey='YuanMing.ciyun.1',bar=$('nineWalk');
  const oct=(x,z)=>max(abs(x),abs(z),(abs(x)+abs(z))/SQRT2);
  const inside=(x,z)=>oct(x-X,z-Z)<6.2*S;
  const near=(x,z)=>x-X> -36&&x-X<27&&z-Z> -13.6&&z-Z<39.3;
  const active=()=>near(we.x,we.z)&&!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&!worldPoet.active&&!garden.active;
  const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
  let root,tower,shore,bells,bridge,pavilion,wall,pool,vines,focused=false,mask=0,last=-1,score=-1,beat=0;
  const save=()=>({heard:mask});
  function restore(data){
    if(!Number.isInteger(data?.heard)||data.heard<0||data.heard>7)return;
    mask=data.heard;
    try{localStorage.setItem(rootKey,String(mask))}catch{}
  }
  try{restore({heard:Number(localStorage.getItem(rootKey))})}catch{}
  function setup(){
    root=new T.Group();root.position.set(X,0,Z);root.name='慈云普护 · 北岸';
    tower=new T.Group();tower.position.y=Y;tower.scale.setScalar(S);root.add(tower);
    buildCiyunStair(T,tower);
    bells=buildCiyunBells(T,tower,positions,decks);
    shore=buildCiyunShore(T,root);
    bridge=buildCiyunBridge(T,root);
    wall=buildCiyunWall(T,root);
    pavilion=buildCiyunPavilion(T,root);
    pool=buildCiyunPool(T,root);
    vines=buildCiyunVines(T,root);
    an.add(root);
  }
  function height(x,z){
    if(!near(x,z))return null;
    const a=x-X,b=z-Z;
    if(shore){
      const floor=shore.height(a,b)??bridge.height(a,b)??vines.height(a,b)??wall.height(a,b)??pavilion.height(a,b)??pool.height(a,b);
      if(floor!=null)return floor;
    }
    if(oct(a,b)>7.24*S)return null; // Keep both original stone flights.
    if(!_t&&!Nt&&inside(x,z)&&inside(we.x,we.z)&&hypot(we.x-x,we.z-z)<.74)
      return max(Y+decks[0]*S,we.y);
    return Y+decks[0]*S;
  }
  const closest=(h,a,b)=>abs(h-a)<=abs(h-b)?a:b;
  // A planar height map cannot distinguish four overlapping flights. Resolve
  // the connected surface from the preceding foot height, with no floor jumps.
  function surface(x,z,h){
    const a=abs(x),b=abs(z),d=oct(x,z);
    if(a<.11&&z>=-1.56&&z<=1.56)return null;
    const eastDeck=h>14.3&&x>0&&z>=-1.56;
    if(z>=-3.03&&z<=1.56&&a<=1.80&&!eastDeck){
      if(z<=-1.56)return closest(h,...platforms);
      const f=(1.56-z)/3.12;
      return x>0?closest(h,1.29+3.51*f,8.31+3.315*f):closest(h,8.31-3.51*f,14.94-3.315*f);
    }
    const y=closest(h,closest(h,decks[0],decks[1]),decks[2]),level=decks.indexOf(y);
    if(level===0){
      if(x>4.83&&x<5.32&&b<1.85)return null;
      if(d>4.86&&d<5.53&&(a>1.78||b<4.75))return null;
    }else if(d>(level===1?5.49:4.56))return null;
    const r=[5.2,5.41,4.486][level];
    if(hypot(max(a,b)-r,min(a,b)-r*.4142)<(level?.29:.36))return null;
    const [bx,bz]=positions[level];
    if(hypot(x-bx,z-bz)<.50)return null;
    return y;
  }
  const probes=[[.24,0],[-.24,0],[0,.24],[0,-.24]];
  function motion(dt){
    if(!inside(we.x,we.z)||_t||Nt||At||ft||ln||worldPoet.active||garden.active)return false;
    const key=k=>+Wo.has(k);
    const f=-palace.stick.z+key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown');
    const s=palace.stick.x+key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft');
    let x=(we.x-X)/S,z=(we.z-Z)/S,h=(we.y-Y)/S;
    if(oct(x,z)>5.65)h=decks[0]; // A jump onto the outer plinth lands on stone.
    const pace=(palace.sprint||key('ShiftLeft')||key('ShiftRight'))?2.61:1.65;
    const rate=pace*min(dt,.055)/max(1,hypot(f,s));
    const dx=(f*sin(xt)+s*cos(xt))*rate,dz=(s*sin(xt)-f*cos(xt))*rate;
    const fromX=x,fromZ=z;
    function test(u,v){
      const next=surface(u,v,h);
      if(next===null||abs(next-h)>.53)return false;
      for(const [a,b] of probes){
        const step=surface(u+a,v+b,next);
        if(step===null||abs(step-next)>.56)return false;
      }
      x=u;z=v;h=next;return true;
    }
    if(!test(x+dx,z+dz)){test(x+dx,z);test(x,z+dz)}
    we.set(X+x*S,Y+h*S,Z+z*S);on.set(0,0,0);Go=0;Zn=true;
    Er=hypot(x-fromX,z-fromZ)*S/max(dt,.001);
    if(Er>.05)pi=Math.atan2(x-fromX,fromZ-z);
    return true;
  }
  function camera(){
    if(!active())return false;
    const a=we.x-X,b=we.z-Z;
    const weight=min((27-a)/2.2,(36+a)/2.55,(13.6+b)/4,(39.3-b)/1.55);
    return courtyardCamera(weight,1.51);
  }
  function nearby(){
    const x=(we.x-X)/S,z=(we.z-Z)/S,h=(we.y-Y)/S;
    for(let i=0;i<3;i++){
      if(abs(h-decks[i])>.14)continue;
      if(i===0&&x>2.29&&x<4.93&&abs(z)<1.72)return 3;
      if(hypot(x-positions[i][0],z)<(last===i?2.42:2.29)&&oct(x,z)<4.98+(i===1?.55:0))return i;
    }
    return -1;
  }
  function ring(i){
    Xt.play(sounds[i]);bells.swing(i,Kt);
  }
  function stop(){last=-1;score=-1}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play'||!bells)return false;
    const i=nearby();if(i<0)return false;
    if(i===3){if(mask===7)bells.keepsake(garden.season.value);return true}
    if(mask===7){score=Kt;beat=0}
    else ring(i);
    return true;
  }
  const tune=[[0,0],[.82,1],[1.53,2],[2.83,1],[3.4,0],[4.28,2],[4.82,1],[5.97,0]];
  function frame(){
    const range=hypot(we.x-X,we.z-Z);
    if(range<114&&!root)setup();
    if(root){
      root.visible=range<120&&!worldPoet.active;
      if(root.visible){
        const night=Li(.52-sin((gn-6)*PI/12)*3.5,0,1);
        const season=garden.season.value;
        shore.update(Kt,season,night);
        bridge.update(Kt,season,night);pavilion.update(Kt,season,night);wall.update(Kt,season,night);
        vines.update(Kt,season,night);
        pool.update(Kt,season,night,we.x-X,we.z-Z);
        tower.visible=range<57;
        if(tower.visible)bells.update(Kt,mask,night);
      }
    }
    if(!active()){
      if(focused){focused=false;stop();mi();bar.hidden=true}
      return false;
    }
    focused=true;
    const x=we.x-X,z=we.z-Z,h=(we.y-Y)/S,quiet=!Ji&&!Xn&&Vo==='play';
    const i=nearby(),guide=gardenGuides();
    if(i!==last){
      last=i;
      if(i>=0&&i<3){
        if(score<0)ring(i);
        if(!(mask&(1<<i)))restore({heard:mask|(1<<i)});
      }
    }
    if(score>=0){
      if(range>8)score=-1;
      else if(Kt-score>=tune[beat][0]){
        ring(tune[beat++][1]);if(beat===tune.length)score=-1;
      }
    }
    const count=(mask&1)+(mask>>1&1)+(mask>>2&1);
    let place=z>32?'听荷台':x< -3&&z>10?'半月廊':z>8?'慈云南径':'慈云普护';
    if(x>=3&&x<=7.94&&z>17.54&&z<24.36)place='藤荫小轩';
    if(x< -13&&abs(z-12.1)<3.3)place='西汊木桥';
    if(x>7.3&&z<26)place=z>19?'花窗小院':z>1.4?'踏石观鱼':'临水楼';
    if(inside(we.x,we.z)){
      place=h>14.89?'三层 · 云影':h>8.36?'上层折梯':h>8.26?'二层 · 水纹':h>1.34?'下层折梯':'一层 · 松风';
      if(i>=0&&i<3&&mask===7)place='一层东壁 · 留笺';
      if(i===3&&mask!==7)place='慈云听铃 · '+count+' / 3';
    }
    set('region',place);$('goal').hidden=true;$('prompt').hidden=true;Nn.visible=false;
    bar.hidden=!quiet||i<0||(i===3&&mask!==7);
    if(!bar.hidden)set('nineAction',i===3?'留存画笺':mask===7?'三铃合奏':'再听'+names[i]+'　'+count+'/3');
    if(guide){
      set('task','慈云听铃　·　'+count+' / 3');set('mission',place);
      set('tip',mask===7?'三铃已齐，一层东壁可取画笺。':'沿折梯上楼。松风在一层西侧，水纹在二层东侧，云影在三层西侧。');
    }
    return true;
  }
  return {height,inside:(x,z)=>inside(x,z)||abs(x-X-14)<5.1&&abs(z-Z+3)<2.7,action,stop,save,restore,frame,motion,camera};
}
