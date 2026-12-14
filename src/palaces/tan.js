// Plate 10. Existing centres, one-degree south gallery and turned wings.
const tanGrove=[[-4.18,16.4],[5.44,14.5],[11.8,18.37],[-13.46,14.15],[-19.88,12.18],[19.88,15.19],[-11.43,-18.07],[11.66,-18.52]];
const tanRocks=[[-8.88,15.51],[8.83,17.24]];
const tanDepth=[1.18,1.16];
const tanSite={X:-854.46,Z:-45.12,a:Math.PI/180};
const tanHomes=[[0,-4.45,0,.979],[-20.47,-1.78,1,.7921],[20.47,-1.78,-1,.7921]]
  .map(([x,z,turn,k],i)=>{
    const a=turn*Math.PI/15;
    return {x,z,a,k,c:Math.cos(a),s:Math.sin(a),d:tanDepth[i?1:0],floor:.044498+k*(i?.456:.696)};
  });
function tanWorld(x,z){
  const {X,Z,a}=tanSite;
  return [X+x*Math.cos(a)+z*Math.sin(a),Z+z*Math.cos(a)-x*Math.sin(a)];
}
function fitTan(T,units){
  tanRocks.forEach(([x,z],i)=>{
    const u=units[9],slot=69+i,m=new T.Matrix4().fromArray(u.ms,slot*16);
    const [a,b]=tanWorld(x,z);m.setPosition(a,-5,b); // Replaced by the two stratified peaks at the same coordinates.
    m.toArray(u.ms,slot*16);
    u.ctr[slot]=u.lods[2].geometry.boundingSphere.clone().applyMatrix4(m);
  });
  tanHomes.forEach(({d},i)=>{
    const u=units[i?8:7],slot=i?29+i:22;
    const m=new T.Matrix4().fromArray(u.ms,16*slot),e=m.elements;
    m.scale(new T.Vector3(1,1,d/Math.hypot(e[8],e[10])));
    m.toArray(u.ms,16*slot);
    u.ctr[slot]=u.lods[2].geometry.boundingSphere.clone().applyMatrix4(m);
  });
}

function createTanAlbum(){
  const panel=document.createElement('aside'),image=new Image(),label=document.createElement('output');
  panel.id='tanAlbum';panel.hidden=label.hidden=true;label.id='tanWatch';
  panel.innerHTML=`<header>鱼乐观澜　<span>坦坦荡荡 · 鱼藻图</span><button type="button">收起</button></header>
    <footer><span></span><a download="坦坦荡荡·鱼乐观澜.jpg">保存画卷</a></footer>`;
  const footer=panel.querySelector('footer'),link=panel.querySelector('a');
  image.alt='水草间游动的朱鳞、丹顶与墨金';image.src='assets/images/yule.jpg';link.href=image.src;
  image.draggable=false;panel.insertBefore(image,footer);document.body.append(panel,label);
  const key='YuanMing.tanFish.1',names=['朱鳞','丹顶','墨金'];
  let seen=0,done=null,last=-1,since=0;
  try{seen=Number(localStorage.getItem(key))&7}catch{}
  function watch(i){
    if(last!==i){last=i;since=Kt;label.hidden=true}
    if(i<0||Kt-since<.68)return;
    if(!(seen&(1<<i))){
      seen|=1<<i;
      try{localStorage.setItem(key,String(seen))}catch{}
    }
    if(label.hidden){
      label.textContent=names[i]+'　·　'+names.filter((_,j)=>seen&(1<<j)).length+' / 3'+(seen===7?'　殿内西案可藏画':'');
      label.hidden=false;
    }
  }
  function close(){
    panel.hidden=true;const cb=done;done=null;cb?.();
  }
  panel.querySelector('button').onclick=close;
  for(const type of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(type,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  return {image,watch,visible:()=>!panel.hidden,close,open(i,cb){
    done=cb;panel.hidden=false;link.hidden=seen!==7;
    footer.firstElementChild.textContent=seen===7?'三尾俱见，鱼藻成卷。':
      '殿后池边，沿三块花砖各停一停。　'+names.map((n,j)=>(seen&(1<<j)?'● ':'○ ')+n).join('　');
  }};
}

function createTanRoute(T){
  const {abs,cos,sin,hypot,min,max}=Math,{X,Z,a}=tanSite,c=cos(a),s=sin(a);
  const $=id=>document.getElementById(id),bar=$('nineWalk'),book=createTanAlbum();
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
  const near=(x,z)=>abs(x)<28.5&&z> -22&&(z<23||abs(x)<3.6&&z<49);
  const active=()=>!_t&&!Nt&&!At&&!ln&&!ft&&Pt<0&&!worldPoet.active&&!garden.active&&near(...local(we.x,we.z));
  const desk=createNearbyDesk(book,active);
  const wing=(x,z)=>{
    const h=tanHomes[x<0?1:2],u=x-h.x,v=z-h.z;
    return [(u*h.c-v*h.s)/h.k,(u*h.s+v*h.c)/h.d,h];
  };
  function inside(Xw,Zw){
    if(abs(Xw-X)>29||abs(Zw-Z)>19)return false;
    const [x,z]=local(Xw,Zw);
    if(abs(x)<8.41&&abs(z+4.45)<3.1*tanDepth[0])return true;
    const [u,v]=wing(x,z);
    return abs(u)<5.1&&abs(v)<2.46;
  }
  function height(Xw,Zw){
    if(abs(Xw-X)>29||abs(Zw-Z)>23)return null;
    const [x,z]=local(Xw,Zw),ax=abs(x),dz=abs(z-8.9);
    if((z>11||z< -17)&&tanGrove.some(([u,v])=>hypot(x-u,z-v)<.26))return 4;
    if(z>13&&tanRocks.some(([u,v])=>hypot(x-u,z-v)<.61))return 4;
    if(dz<2.42&&x> -15.1&&x<13.32){
      if(abs(x-.297)<.993)return dz<1.75?.383:dz<2.09?.266:.153;
      if(abs(dz-1.198)<.145)return 4;
    }
    if(ax<10.45){
      const h=tanHomes[0],d=abs(z-h.z)/h.d,w=ax/h.k;
      if(w<1.125&&d<4.33)return h.floor;
      if(d<2.531&&w<8.09)return abs(w-4.75)<1.62&&abs(z-h.z)<.71?4:h.floor;
      if(d<3.13&&w<8.63)return 4;
      if(d<4.71&&w<10.29){
        if(abs(d-4.17)<.22&&[1.92,5.53,8.35,10.07].some(p=>abs(w-p)<.21))return 4;
        if(abs(w-10.07)<.22&&(d<.22||abs(d-2.87)<.22))return 4;
        return h.floor;
      }
      if(w<2&&d<6.1)return .0445+h.k*(d<5.04?.68:d<5.38?.51:d<5.72?.34:.17);
    }
    if(ax>13&&z> -9){
      const [a,b,h]=wing(x,z),u=abs(a),v=abs(b);
      if(v<2.11&&u<4.78)return abs(u-3.34)<1.18&&abs(b*h.d+.38*h.k)<.44?4:h.floor;
      if(v<2.51&&u<5.18)return u<1.33&&b>0?h.floor:4;
      if(v<3.76&&u<6.55)return abs(u-1.92)<.23&&abs(v-3.215)<.23?4:h.floor;
      if(b>=3.76&&b<4.8&&u<1.9)return .0445+h.k*(v<4.096?.441:v<4.436?.294:.147);
    }
    if(z< -10){
      if(ax<10.9&&z< -12.83&&z> -18.44)return 4;
      if(ax<11.45&&z< -10.16&&z>= -12.83)return .115;
      const u=abs(ax-14.2),v=abs(z+15.3);
      if(abs(u-1.84)<.22&&abs(v-1.84)<.22||u<1.88&&z< -17&&z> -17.44)return 4;
      if(u<2.18&&v<2.18)return .25;
      if(ax<16.55&&z> -18.57)return .114;
    }
    if(abs(ax-13.7)<1.1&&z> -10.16&&z<3.74)return .085;
    if(z>11.3&&z<22.75&&abs(x-.297)<1.19||z>2.71&&z<6.6&&abs(x-.297)<1.18||
        ax<19.55&&abs(z-4.66)<.96)return .085;
    // Ignore the baked footprint of the two rocks now beside the bridge path.
    if(ax>13&&ax<17.25&&z>2.82&&z<7.09)return 0;
    return null;
  }
  let root,animate,focused=false;
  const atDesk=(x,z)=>abs(x+4.65)<2.15&&abs(z+4.45)<2.1?0:-1;
  function stop(){desk.hide();book.watch(-1);focused=false}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(book.visible()){book.close();return true}
    const i=atDesk(...local(we.x,we.z));if(i<0)return false;
    desk.open(i);return true;
  }
  function camera(){
    if(!active())return false;
    const [x,z]=local(we.x,we.z);
    // Ease the sightline down towards the fish. Leave mouse pitch and saved bearings intact.
    const bank=max(0,min(1,(-z-9.3)/2.83,(z+14)/1.1,(11.5-abs(x))/1.5));
    const glance=bank*max(0,cos(xt+a))**3*max(0,1-abs(wn+.08)/.65);
    return courtyardCamera(min((z+22)/3.4,(18-z)/5,(28.5-abs(x))/3.2),1.56,wn+.568*glance);
  }
  function frame(){
    const distance=hypot(we.x-X,we.z-Z);
    if(distance<119&&!root){
      root=new T.Group();root.name='坦坦荡荡 · 鱼乐国';root.position.set(X,0,Z);root.rotation.y=a;an.add(root);
      animate=buildTanGarden(T,root,book.image);
    }
    const [x,z]=local(we.x,we.z),here=active();
    const school=here&&z< -11.52&&z> -13&&abs(x)<8.7&&abs(x-7*Math.round(x/7))<1.69?
      1+Math.round(x/7):-1;
    if(root){
      root.visible=distance<125&&!worldPoet.active;
      if(root.visible)animate(distance,garden.season.value,school,Kt,gn);
    }
    if(!here){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    focused=true;
    const i=atDesk(x,z),title=z>22.75?'坦坦荡荡 · 石桥':z>6.51&&z<11.28?'观鱼南廊':
      z< -10?(abs(x)>11?'临池小亭':school<0?'观鱼池':'观鱼池 · '+['朱鳞','丹顶','墨金'][school]):i===0?'鱼乐观澜':
      inside(we.x,we.z)&&abs(x)>13?(x<0?'听水轩':'临渊斋'):'坦坦荡荡';
    if($('region').textContent!==title)$('region').textContent=title;
    Nn.visible=false;$('goal').hidden=$('prompt').hidden=true;
    desk.update(i);
    book.watch(!Ji&&!Xn&&Vo==='play'&&Zn&&hypot(on.x,on.z)<.22?school:-1);
    bar.hidden=!gardenGuides()||i<0||book.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){$('nineAction').textContent='看画';$('mission').textContent=title;$('tip').textContent='按 E 看鱼藻图，走开即可收起。'}
    return true;
  }
  return {frame,height,inside,camera,action,stop};
}
