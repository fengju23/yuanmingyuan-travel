// Plate 01 and references 61/62. Park local coordinates are relative to
// the inner gate. Positive z is south. No change to the original seal route.
function createForecourt(T){
  const X=-662.7,Z=318.44,wingZ=38.1,table=33.53;
  const {abs,hypot,min,max}=Math,$=id=>document.getElementById(id);
  const bar=$('nineWalk'),floor=.0220156+.827*.696;
  let units,root,art,focused=false,at=0,mode=0;
  const load=(v,scene)=>{
    const outer=shapeMainGate(T,v,scene);
    units=[v[0],v[6],v[7],outer,v[5]];
  };
  const inside=(x,z)=>abs(abs(x-X)-22.4)<2.96&&abs(z-Z-wingZ)<8.41;
  const active=()=>abs(we.x-X)<34&&we.z-Z> -32&&we.z-Z<100&&!_t&&!Nt&&!At&&!ft&&!ln&&
    Pt<0&&!worldPoet.active&&!garden.active;
  function height(x,z){
    const d=abs(abs(x-X)-22.4)/.951,u=abs(z-Z-wingZ)/.955;
    if(d>6.14||u>10.4)return null;
    if(u<1.19&&d<4.7)return floor;
    if(d<2.55&&u<8.13){
      if(abs(z-Z-table)<1.93&&d<1.13)return 4;
      if(abs(z-Z-42.68)<1.63&&d<.93)return 4;
      if(u>7.76&&d<2.12)return 4;
      return floor;
    }
    if(d<3.16&&u<8.71)return 4;
    if(d<4.7){
      if(abs(d-4.17)<.25&&[1.96,5.52,8.35,10.07].some(p=>abs(u-p)<.25))return 4;
      if(abs(u-10.07)<.22&&(d<.22||abs(d-2.87)<.22))return 4;
      return floor;
    }
    if(u<1.99&&d<6.1)return .022+.827*(d<5.04?.68:d<5.38?.51:d<5.72?.34:.17);
    return null;
  }
  function camera(){
    if(!active())return false;
    const x=abs(we.x-X),z=we.z-Z;
    return courtyardCamera(min((34-x)/4,(z+32)/7,(100-z)/8),1.51);
  }
  function near(){
    const x=we.x-X,z=we.z-Z;
    if(abs(abs(x)-22.4)>2.16||abs(z-table)>2.35)return 0;
    return x<0?-1:1;
  }
  function stop(){
    at=mode=0;
    if(focused){focused=false;bar.hidden=true;mi()}
  }
  function action(){
    if(!active()||!near()||Ji||Xn||Vo!=='play')return false;
    at=near();mode=mode?0:1;
    Xt.play(mode?'porcelainL':'porcelainR');return true;
  }
  function set(id,t){if($(id).textContent!==t)$(id).textContent=t}
  function frame(){
    const x=we.x-X,z=we.z-Z,range=hypot(x,z-28);
    if(!root&&units&&range<142){
      root=new T.Group();root.position.set(X,0,Z);root.name='正大光明 · 重门春晓';
      art=buildForecourt(T,root,units,floor);an.add(root);units=null;
    }
    const here=active(),i=here?near():0;
    if(i!==at){at=i;mode=0}
    if(root){
      root.visible=range<155&&!worldPoet.active;
      if(root.visible)art.update(Kt,Li(.52-Math.sin((gn-6)*Math.PI/12)*3.5,0,1),x,z,i*mode);
    }
    if(!here){if(focused)stop();return false}
    focused=true;
    const room=inside(we.x,we.z),guide=gardenGuides();
    const name=room?(x<0?'西配殿 · 舆图馆':'东配殿 · 木作馆'):
      z>47?'大宫门':z>27?'门内广场':z>12?'御河石桥':z> -9?'二宫门':'正大光明 · 前庭';
    set('region',name);
    $('goal').hidden=true;$('prompt').hidden=true;Nn.visible=false;
    bar.hidden=!i||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden)set('nineAction',i<0?(mode?'收起灯迹':'点亮御路'):(mode?'合起门楼':'分看梁架'));
    if(guide){
      set('task','重门春晓');set('mission',name);
      set('tip',room?'北案上的模型可以动手看。按 E 或轻点案旁的操作。':'门内西侧看中轴沙盘，东侧看大宫门梁架。过桥再往北是正大光明。');
    }
    return true;
  }
  return {height,inside,camera,action,frame,stop,load};
}
