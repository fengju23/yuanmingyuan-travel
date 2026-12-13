function makeMarket(T){
  const $=s=>document.getElementById(s),ux=-360.96,uz=-236.88,X=()=>we.x-ux,Z=()=>we.z-uz,clip=v=>Math.max(0,Math.min(1,v));
  const town=['松风茶庄','云锦绸庄','瑞彩灯坊','街心花摊'];
  const xs=[-19.8,0,19.8,12],names=['海棠红','湖水青','桂花金'],colors=[0xff583f,0x4ed7c6,0xffba32];
  const key='YuanMing.street.1',state={};
  let root,shops=[],locals=[],walkers=[],lamp,sky,street,shopLight,fill,craft,dialog,dye=-1,screen='',lastHour=0,portraitFrame=0;
  let path=[],target=-1,fete=-1,step=0,hadUI=false;
  const next=()=>state.ready?3:state.cloth>=0?2:state.money>=5?1:state.owned?4:0;
  const near=(x,z)=>Math.abs(x)<29.3&&z>=-10.6&&z<13.93;
  const inside=(x,z)=>z<.46&&z>-9.8?xs.slice(0,3).findIndex(a=>Math.abs(x-a)<8.31):-1;
  const indoors=()=>inside(X(),Z())>=0;
  const covered=(x,z)=>inside(x-ux,z-uz)>=0;
  const closeBy=()=>Math.abs(X())<122&&Math.abs(Z())<110;
  function tag(v){
    for(let [i,list]of [[7,[71]],[8,[99,100]],[9,[98,99]],[13,[105,106,107]],[16,[61,62]],[19,[10,11]],[48,[0]]])v[i].shopClear=list;
  }
  function height(a,b){
    const x=a-ux,z=b-uz;
    if(Math.abs(x)>28.68||z< -10.99||z>12.9)return null;
    const dx=Math.min(...xs.slice(0,3).map(q=>Math.abs(x-q)));
    if(dx<=8.43&&z>=-9.8&&z<=.32){
      if(z<=-.15&&(dx>2.72&&z>-.86||dx>3.56||z< -4.78))return 3.94;
      return .52;
    }
    if(dx<3.36&&z>.32&&z<1.107)return z<.697?.38:.243;
    return .107;
  }
  function blocked(a,b){
    let x=a-ux,z=b-uz;
    if(!near(x,z))return false;
    const d=Math.min(Math.abs(x+19.8),Math.abs(x),Math.abs(x-19.8));
    if((z<.57&&z>-9.9&&d<8.64)&&(Nt||d>3.39||z< -4.51||(z> -1.1&&d>2.52)))return true;
    if((z<1.46&&z>-.04&&d>4.57&&d<6.65)||(z>=10.25&&z<12.42&&[-22,-13,-4,5,16,24].some(v=>Math.abs(x-v)<2.45)))return true;
    if(Math.abs(Math.abs(x)-9.4)<.41||Math.abs(Math.abs(x)-28.2)<.41){
      if(Math.min(Math.abs(z-1.61),Math.abs(z-9.42))<.4)return true;
    }
    return Math.hypot(x-12,z-8.5)<.49;
  }
  function build(){
    root=new T.Group();root.name='买卖街 · 灯市奇缘';an.add(root);root.position.set(ux,0,uz);
    street=streetCraft(T,root);sky=marketFete(T,root);
    const soft=new T.MeshBasicMaterial({map:TCanvasBloom(T),color:0x1e120d,opacity:.52,transparent:true,depthWrite:false});
    const shade=new T.PlaneGeometry(1.42,1);
    function person(i,j=0){
      const m=makeMerchant(T,i,j);root.add(m.root);
      const blur=new T.Mesh(shade,soft);blur.rotation.x=-Math.PI/2;blur.position.y=.019;m.root.add(blur);
      return m;
    }
    for(let i=0;i<3;i++){
      const home=new T.Group();home.position.set(xs[i],.52,-5);root.add(home);
      const anim=buildShop(T,home,i),goods=stockShop(T,home,i),m=person(i);
      m.root.position.set(xs[i],.52,-6.68);shops.push({anim,home,goods});locals.push(m);
    }
    const girl=person(5);girl.root.position.set(12,.107,8.5);girl.root.rotation.y=Math.PI;locals.push(girl);
    for(let i=0;i<6;i++){
      const m=person(i%2===0?3:4,(i>>1)%2);walkers.push({...m,i,lane:[2.85,6.1,7.54,3.44,7.87,3.44][i],angle:i*.864+.12});
    }
    shopLight=new T.PointLight(0xffd49a,0,12,1.55);root.add(shopLight);
    fill=new T.HemisphereLight(0xffe1bd,0x986256,0);root.add(fill);
  }
  function storage(){
    try{localStorage.setItem(key,JSON.stringify(state))}catch{}
  }
  function restore(s){
    const ok=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n;
    const owned=ok(s?.owned,7)?s.owned:0,cloth=ok(s?.cloth,2)?s.cloth:-1;
    Object.assign(state,{money:ok(s?.money,999999)?s.money:0,orders:ok(s?.orders,999999)?s.orders:0,
      cloth,owned,ready:cloth>=0&&s?.ready===true,wear:ok(s?.wear,2)&&(owned&(1<<s.wear))?s.wear:-1,
      tiles:Array.isArray(s?.tiles)&&s.tiles.length===3&&s.tiles.every(i=>ok(i,2))?[...s.tiles]:[1,2,1]});
    storage();
  }
  function keepsake(){
    const k=state.ready?state.cloth:state.wear;
    if(k<0){if(lamp)lamp.group.visible=false;return}
    if(!lamp){
      lamp=silkLamp(T,colors[k]);const hook=new T.Mesh(new T.CylinderGeometry(.014,.014,.53,7),new T.MeshStandardMaterial({color:0xab6932}));
      hook.rotation.z=Math.PI/2;hook.position.set(-.238,.411,0);lamp.group.add(hook);
      lamp.group.position.set(.509,.02,.244);
    }
    const par=pt.root.getObjectByName('衣襟');if(!par)return;
    if(lamp.group.parent!==par)par.add(lamp.group);
    lamp.group.visible=!_t&&!ln&&!At;
    lamp.group.rotation.x=.15*Math.sin(Kt*3.5)*clip(Er*.5);
    if(k!==dye){dye=art13[2].complete?k:-1;lamp.color(colors[k],craft.art(k))}
  }
  function enter(){
    lake.cancel();
    if(!root)build();
    if(gardenGuides()){
      df(ux-22.31,uz+6.05,1.024);wn=-.029;Ho=3.36;
      gn=state.owned?18.46:17.32;lastHour=state.owned?2:1;
    }else{
      // Land on the street facing the relevant doorway, never behind its counter.
      const i=next()===4?0:next();
      df(ux+xs[i],uz+(i===3?4.36:6.05),i===3?Math.PI:0);wn=i===3?.09:-.094;
      lastHour=gn<15?0:gn<18.5?1:2;
      yt(i===3?'走到花摊前，与小满说话。':'沿台阶走进'+town[i]+'，靠近柜台。');
    }
    Wo.clear();screen='';$i();Xt.play('warp');
  }
  function cancel(){
    path=[];target=-1;fete=-1;hide();
  }
  function stop(){
    path=[];target=-1;Wo.clear();on.set(0,0,0);Go=Er=0;screen='';dc=false;
  }
  function approach(i){
    if(!gardenGuides()){yt(town[i]+'　·　'+['街西第一家','长街中间','街东第一家','灯坊斜对面'][i]);return}
    stop();document.exitPointerLock?.();
    let a=X(),b=Z(),shop=inside(a,b);
    if(shop<0&&(b<.22||b>9.73||Math.abs(a)>27.63)){
      df(ux+Math.max(-26,Math.min(a,26)),uz+5.1,0);a=X();b=Z();
    }
    target=i;
    if(shop>=0&&shop!==i)path.push([xs[shop],Math.min(-1.25,b)],[xs[shop],5.05]);
    if(shop!==i&&shop<0){
      if(b<1.52&&Math.min(...xs.slice(0,3).map(x=>Math.abs(x-a)))<3.42){
        let k=xs.slice(0,3).find(x=>Math.abs(x-a)<3.42);
        path.push([k,b],[k,5.05]);
      }else path.push([a,5.05]);
    }
    if(i<3){
      if(shop!==i)path.push([xs[i],5.05]);
      else path.push([xs[i],Math.min(-1.18,b)]);
      path.push([xs[i],-3.04]);
    }else path.push([12,5.05],[12,6.63]);
    Xt.play('tap');
  }
  function celebrate(){
    stop();
    if(gardenGuides()){df(ux+11.2,uz+7.28,-.09);wn=.04}
    else yt('灯会开了，走到街上抬头看烟花。');
    fete=0;gn=18.63;lastHour=2;step=-1;Xt.play('finish');
  }
  function endShow(){
    fete=-1;screen='';
    if(gardenGuides()){df(ux+14.51,uz+5.32,-1.33);wn=.006;Ho=3.8}
  }
  function motion(dt){
    if(fete>=0){
      fete+=dt;gn=18.63+clip(fete/5)*.6;
      if(fete>=16)endShow();
      else if(Math.floor(fete/2.06)!==step){step=Math.floor(fete/2.06);if(step)Xt.play('gate')}
      return gardenGuides();
    }
    if(!path.length)return false;
    if(!gardenGuides()){stop();return false}
    const [tx,tz]=path[0],dx=tx-X(),dz=tz-Z(),d=Math.hypot(dx,dz);
    const rate=Z()<.85?3.5:5.45,v=Math.min(rate*dt,d);
    if(d>.001){
      let yaw=Math.atan2(dx,-dz);
      pi+=Qd(pi,yaw)*(1-Math.exp(-12*dt));
      xt+=Qd(xt,yaw)*(1-Math.exp(-5.4*dt));wn+=(.07-wn)*(1-Math.exp(-4*dt));
      we.x+=dx*v/d;we.z+=dz*v/d;
    }
    we.y=mt.ground(we.x,we.z);Zn=true;Er=rate;
    if(d<=v+.0001){
      path.shift();
      if(!path.length){
        const i=target;stop();pi=xt=i<3?0:Math.PI;wn=i<3?.065:.241;
        if(i===3)Ho=2.25;
      }
    }
    return true;
  }
  function camera(){
    if(fete>=0&&gardenGuides()){
      let u=clip(fete/6);u=u*u*(3-2*u);let narrow=clip((1.2-Kn.aspect)*1.7);
      Kn.position.set(ux+11.84-(8.3-5.1*narrow)*u+Math.sin(fete*.32)*1.5,2.34+(5.51-1.09*narrow)*u,uz+10.55+.96*narrow+u*(10.75-4.13*narrow));
      Kn.lookAt(ux+11.67+(-5.67+9.95*narrow)*u,1.17+u*(5.45-1.99*narrow),uz+7.58-(12.2-4*narrow)*u);
      pt.root.visible=true;return true;
    }
    if(_t||Nt||At||!near(X(),Z()))return false;
    const face=indoors()||Z()<1.74&&Z()>-.66||Rs||Z()>9.23||(!path.length&&Math.hypot(X()-12,Z()-8.5)<2.56);
    let r=face?0:Math.min(Ho,3.65);
    if(!gardenGuides()){
      const u=clip((Z()-.58)/3.54);
      r=Rs?0:Math.min(Ho,3.65)*u*u*(3-2*u);
    }
    if(r>0){
      for(let j=.24;j<=r;j+=.18){
        const a=X()-Math.sin(xt)*j,b=Z()+Math.cos(xt)*j;
        if((b<.17&&inside(a,b)>=0)||(b>10.05&&Z()<10.05)||blocked(ux+a,uz+b)){r=Math.max(0,j-.23);break}
      }
    }
    const vx=Math.sin(xt)*Math.cos(wn),vy=-Math.sin(wn),vz=-Math.cos(xt)*Math.cos(wn);
    const y=we.y+(gardenGuides()?(r<.96?1.59:1.38):1.59-.21*clip(r/3.65));
    Kn.position.set(we.x-vx*r,Math.max(we.y+.35,y-vy*r),we.z-vz*r);
    Kn.lookAt(we.x+vx,y+vy,we.z+vz);pt.root.visible=r>.96;return true;
  }
  function hide(){
    $('marketUI').hidden=true;document.body.classList.remove('inTown','onParade','watchFete');
    if(hadUI){hadUI=false;mi()}
  }
  function leave(){
    if(!dialog.open)return;
    cancelAnimationFrame(portraitFrame);dialog.close();Wo.clear();screen='';$i();
  }
  function trade(i){
    if(dialog.open)return;
    stop();Xn='market';document.exitPointerLock?.();cancelAnimationFrame(rf);
    hide();$('hud').hidden=true;garden.hide();lake.hide();palace.hide();
    dialog.showModal();craft(i);$('leaveShop').focus({preventScroll:true});
    if(!gardenGuides())return;
    // Separate, stationary portrait shot while the player considers a choice.
    const start=performance.now(),cast=locals[i];
    let tick=-200,faceOnly=i<4;
    function portrait(now){
      if(!dialog.open)return;
      portraitFrame=requestAnimationFrame(portrait);
      if(now-tick<(faceOnly?58:380))return;
      tick=now;
      if(faceOnly){
        const side=Kn.aspect>1.14?.36:0;
        const lift=Kn.aspect<.9?.46:0;
        const faceX=ux+xs[i],faceY=i===3?1.21:1.98,faceZ=uz+(i===3?8.5:-6.68);
        Kn.position.set(faceX,faceY+.24,faceZ+(i===3?-2.27:2.88));
        Kn.lookAt(faceX+(i===3?-1:1)*side*(i===3?2.13:3.04),faceY-.15-lift,faceZ);
        pt.root.visible=false;As.visible=false;
        if(i===3)cast.root.rotation.y=Math.PI;
        cast.update(Kt+(now-start)*.001,0,1);
        mt.update(Kn,Kt,clip(.52-Math.sin((gn-6)*Math.PI/12)*3.5),Fn);
      }
      di.render(an,Kn);
    }
    portrait(start);
  }
  function vendor(){
    if(Math.hypot(X()-12,Z()-8.5)<2.58)return 3;
    const i=inside(X(),Z());
    if(!gardenGuides())return i>=0&&Z()<-2.54&&Math.abs(X()-xs[i])<2.78?i:-1;
    return i>=0&&Z()<-1.19?i:-1;
  }
  function primary(){
    if(fete>=0&&gardenGuides()){endShow();return}
    if(path.length){stop();return}
    const i=vendor();
    if(i>=0)trade(i);
    else if(gardenGuides()){if(next()===4)celebrate();else approach(next())}
  }
  function other(){
    if(!gardenGuides())return;
    if(fete>=0){s_();return}
    const i=vendor();
    if(i>=0&&(i===next()||next()===4)){const k=inside(X(),Z());df(ux+xs[i],uz+(k>=0?3.44:4.05),k>=0?0:Math.PI);return}
    if(i>=0&&i!==next())approach(next());else if(next()===4)approach(0);else trade(4);
  }
  function ui(){
    const guided=gardenGuides(),i=vendor();
    if(Ji||Xn||Vo!=='play'||garden.active||!near(X(),Z())||_t||Nt||At||Pt>=0||ft||!guided&&i<0){if(hadUI)hide();return}
    Nn.visible=false;$('goal').hidden=true;$('prompt').hidden=true;hadUI=true;
    document.body.classList.add('inTown');$('marketUI').hidden=false;
    const p=next(),walking=path.length>0,show=fete>=0&&guided;
    const stamp=[guided,state.money,p,i,walking,show,lastHour,state.wear,target,indoors(),state.owned].join('|');
    if(stamp===screen)return;screen=stamp;
    document.body.classList.toggle('onParade',walking||show);document.body.classList.toggle('watchFete',show);
    let task=['到茶庄备茶','到绸庄买绢','到灯坊拼画','去花摊找小满','再看灯会'];
    let title=['五文买灯绢','锦上选花','灯影成画','小满的心愿','灯火满街'][p];
    let tip=['替周掌柜备茶，赚第一笔灯钱。','拿五文钱，挑一种喜欢的灯绢。','转动三片灯绢，拼好灯画。','把花灯交给花摊前的小满。','绯灯新衣已解锁。点灯谱更换挂灯。'][p];
    let label=task[p],alt=p===4?'再做一盏':'查看灯谱';
    if(walking){label='停下脚步';alt='';title='前往'+town[target];tip='沿街走一走，稍后就到。'}
    else if(show){title='满街灯火';tip='小满说，明年还要和你一起做灯。';label='回到街上';alt='留影'}
    else if(i>=0){
      title=town[i];label=['找周掌柜备茶','找锦娘选绢','找沈师傅裱灯','和小满说话'][i];
      if(i!==p&&p!==4){alt=task[p];tip='下一站　'+town[p]}else{alt='回到街上';if(p===4)tip='可以再做一盏其他颜色的灯。'}
    }
    $('purse').textContent='灯谱　'+names.filter((_,j)=>state.owned&(1<<j)).length+'/3　·　'+state.money+' 文　↗';
    $('streetTitle').textContent=title;$('streetTip').textContent=tip;
    $('mAct').textContent=label;$('mNext').textContent=alt;$('mNext').hidden=!guided||!alt;
    $('streetTime').textContent=['晨光','夕照','夜市'][lastHour]+'　↻';
  }
  function frame(dt){
    keepsake();
    if(!closeBy()){if(root)root.visible=false;if(hadUI)hide();return}
    if(!root)build();root.visible=true;
    const a=X(),b=Z(),season=garden.season.value,night=clip(.52-Math.sin((gn-6)*Math.PI/12)*3.5);
    const local=clip((57-Math.hypot(a,b))/24);
    fill.intensity=local*(.15+night*1.24);
    const shop=inside(a,b);
    shopLight.position.set(shop>=0?xs[shop]:a,3.56,shop>=0?-4.25:b-.23);
    shopLight.intensity=local*(shop>=0?14+night*9:1+night*9);
    street(night,Kt);sky(fete,Kt,night);
    const active=vendor();
    shops.forEach(({anim,home,goods},i)=>{
      let close=Math.hypot(a-xs[i],b+5)<33;
      goods.visible=locals[i].root.visible=close;home.visible=!gardenGuides()||shop<0||shop===i;
      if(home.visible)anim(Kt,season,.42,night);
      if(close)locals[i].update(Kt+i*1.14,0,active===i?1:0);
    });
    const kid=locals[3];kid.root.visible=!gardenGuides()||shop<0;
    kid.root.rotation.y=fete>=0?Math.PI:Math.atan2(a-12,b-8.5);kid.update(Kt,0,active===3?.9:0);
    walkers.forEach(m=>{
      m.root.visible=(!gardenGuides()||shop<0)&&Math.abs(a)<59&&Math.abs(b)<38;
      if(!m.root.visible)return;
      const slow=Math.hypot(m.root.position.x-a,m.root.position.z-b)<1.89;
      const speed=slow?.17:1;
      m.angle+=dt*(.047+.003*m.i)*speed;
      let x=25.1*Math.sin(m.angle),z=m.lane+.36*Math.cos(m.angle*2.3+m.i);
      if(Math.abs(a-x)<1.41&&Math.abs(z-b)<.87)z+=Math.sign(z-b||1)*(.87-Math.abs(z-b))*clip(1.41-Math.abs(a-x));
      if(Math.abs(x-12)<1.14&&z>7.46)z-=.85*clip(1.4-Math.abs(x-12));
      m.root.visible=Math.hypot(x+ux-Kn.position.x,z+uz-Kn.position.z)>.96;
      if(active===3&&Math.abs(x-12)<1.19&&z>=5.1)m.root.visible=false;
      m.root.position.set(x,.107,z);m.root.rotation.y=Math.atan2(25.1*Math.cos(m.angle),-.8*Math.sin(m.angle*2.3+m.i));
      m.update(Kt+m.i,Math.abs(Math.cos(m.angle))*speed,0);
    });
    ui();
  }
  function install(unlock){
    let saved;try{saved=JSON.parse(localStorage.getItem(key))}catch{}restore(saved);
    dialog=$('workshop');craft=lanternWorkshop($,state,names,town,approach,leave,celebrate,storage,next);
    // In free play, workshop directions are plain hints, not travel controls.
    new MutationObserver(()=>{
      if(!dialog.open||gardenGuides())return;
      for(const btn of $('sales').querySelectorAll('button.buy')){
        if(!btn.textContent.startsWith('去'))continue;
        const hint=document.createElement('span');
        hint.textContent='下一步　'+btn.textContent;btn.replaceWith(hint);
      }
    }).observe($('sales'),{childList:true});
    $('marketGo').hidden=false;$('marketGo').onclick=()=>{unlock();enter()};
    $('marketMap').onclick=enter;$('mAct').onclick=primary;$('mNext').onclick=other;
    $('purse').onclick=()=>{if(!path.length&&fete<0)trade(4)};
    $('streetTime').onclick=()=>{lastHour=(lastHour+1)%3;gn=[9.38,17.32,19.3][lastHour];Xt.play('tap')};
    $('townPhoto').onclick=s_;$('townAtlas').onclick=()=>Fh('book');
    $('leaveShop').onclick=leave;dialog.oncancel=e=>{e.preventDefault();leave()};
    addEventListener('keydown',e=>{
      if(dialog.open){e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();leave()}return}
      if(Xn||Vo!=='play'||garden.active||$('marketUI').hidden&&(fete<0||!gardenGuides())&&!path.length)return;
      if(e.code==='KeyE'||e.code==='KeyT'&&vendor()>=0){
        e.stopImmediatePropagation();if(!e.repeat)primary();return;
      }
      if(!path.length&&(fete<0||!gardenGuides()))return;
      if(e.code==='Escape'){primary();e.stopImmediatePropagation();return}
      if(path.length&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.code)){stop();return}
      if(!['KeyK','KeyV','KeyM','KeyH'].includes(e.code))e.stopImmediatePropagation();
    },true);
  }
  return {frame,camera,tag,height,blocked,closeBy,indoors,covered,cancel,motion,install,save:()=>({...state}),restore,unlocked:()=>!!state.owned};
}

const market=makeMarket(Mr);
