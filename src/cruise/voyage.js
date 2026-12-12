function makeVoyage10(T){
  const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a);
  const {sin,cos,atan2,PI,min,max,abs,exp,hypot}=Math,clamp=(x,l,h)=>min(h,max(l,x)),lerp=(a,b,f)=>a+(b-a)*f;
  const keyName='YuanMing.sail.1',keyset=new Set(),touch=new Map(),eye=V(),aim=V();
  const marks=['穿过月洞桥','登湖心岛','烹茶赏月','弹水上清音','展福海图','点亮祈愿灯'];
  const pieces=['赏茶','抚琴','展卷'], labels=['月下烹茶','水上清音','福海夜泛'];
  const seq=[0,2,3,4,2],sounds='宫商角徵羽';
  let harbor,mode='',stamp=0,stored,view=0,pick=-1,show=-1,move=0,turn=0,streak=0,track=false,memo='',quiet=0,cue='',orbit=0,tilt=0,zoom=1,drag=null,near=-1,park=-1;
  let vessel,sound,since=-50,lastUI='',post=0,old=0,timers=[];
  const trail=[],align=[];
  function deck(x,z){
    if(park<0||abs(x-124)>1.78)return null;
    const d=park?z+286:-98-z;
    return d>32||d< -1.05?null:clamp(.244+min(0,d)*.22,.01,.244)
  }
  function rail(x,z){
    if(moon.inWater(x,z))return true;if(park<0)return false;
    const d=park?z+286:-98-z;
    return (d>0&&d<32.46&&abs(x-124)<2.05&&(Nt||abs(x-124)>1.4||d>31.48))||
           (abs(x-120)<2.2&&abs(z+(park?265:126))<6.9)
  }
  const state=()=>stamp;
  function restore(x){
    if(Number.isInteger(x)&&x>=0&&x<=63){
      stamp=x;try{localStorage.setItem(keyName,String(stamp))}catch{}
    }
  }
  function mark(i){if(!(stamp&(1<<i))){restore(stamp|(1<<i));Xt.play('gate')}}
  function announce(text,time=2.45){quiet=time;cue=text}
  function handoff(){
    keyset.clear();touch.clear();drag=null;
    for(const el of $('sailWheel').children)el.classList.remove('hold')
  }
  function reset(){orbit=tilt=0;zoom=1;handoff()}
  function setMode(m){reset();mode=m;quiet=0;pick=-1;streak=0;track=false;lastUI='';cancelTune()}
  function start(side=0){
    document.exitPointerLock?.();dc=false;Wo.clear();wild.cancel();atelier.cancel();kite.cancel();west.cancel();lake.cancel();market.cancel();palace.hide();
    if(!mode){stored=Kn.fov;old=gn}
    if(!harbor)harbor=makeHarbor10(T);
    harbor.root.visible=true;harbor.lotus.clear();show=-1;park=-1;trail.length=align.length=0;gn=20.14;rainLevel.value=0;
    df(120,side?-265:-126,0);pt.root.visible=false;Nn.visible=false;we.y=-.65;
    vessel={x:120,z:we.z,yaw:0,v:0,helm:0};view=0;since=-50;
    trail.push([120,vessel.z,0]);setMode('helm');
    document.body.classList.add('inSail');$('sailUI').hidden=false;$('sailLog').hidden=$('sailNear').hidden=true;
    $i();Xt.play('warp');pose();hud()
  }
  function cancel(side){
    near=-1;$('sailUI').hidden=true;$('sailNear').hidden=true;
    if(!mode)return;
    const n=side??(vessel.z<-209);
    park=+n;harbor.boat.position.set(120,0,n?-265:-126);harbor.boat.rotation.set(0,0,0);
    harbor.root.visible=false;harbor.lotus.clear();setMode('');pt.root.visible=true;
    document.body.classList.remove('inSail');$('sailLog').hidden=true;
    Kn.fov=stored;Kn.updateProjectionMatrix();gn=old;dc=false;
    df(124,n?-290:-96,n?PI:0);
  }
  function leave(){const shore=vessel.z<-209;cancel(shore);gn=20.17;yt(shore?'已上湖心岛，靠近水岸可再登舟。':'回到福海南岸，靠近水岸可再登舟。')}
  function note(k){
    if(!gc)return;
    try{
      if(!sound)sound=new (window.AudioContext||window.webkitAudioContext)();
      if(sound.state==='suspended')sound.resume();
      const t=sound.currentTime,f=[196,220,246.942,293.665,329.628][k];
      for(const [n,level,sec] of [[1,.24,2.86],[2.002,.105,1.68],[3.01,.059,1.08],[4.024,.022,.7],[5.05,.016,.31]]){
        let o=sound.createOscillator(),g=sound.createGain();
        o.frequency.setValueAtTime(f*n*1.012,t);o.frequency.exponentialRampToValueAtTime(f*n,t+.09);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.01);
        g.gain.exponentialRampToValueAtTime(.0001,t+sec);o.connect(g);g.connect(sound.destination);o.start(t);o.stop(t+sec+.02)
      }
    }catch{Xt.play('tap')}
  }
  function cancelTune(){for(const id of timers)clearTimeout(id);timers=[];for(const b of $('sailNotes').children)b.classList.remove('hold')}
  function play(k,listen){
    const b=$('sailNotes').children[k];note(k);
    b.classList.add('hold');timers.push(setTimeout(()=>b.classList.remove('hold'),280));
    if(listen)return;
    if(seq[streak]===k)streak++;else{streak=k===0?1:0;announce('再试一次，从宫音开始',.92)}
    if(streak===5){mark(3);streak=0;announce('一曲奏毕，余音落在水面上。',3.2)}
    else if(streak>0)quiet=0
  }
  function tune(){cancelTune();streak=0;announce(gc?'听一遍，再跟着弹':'声音已关闭，可跟着亮起的琴音弹',2.68);seq.forEach((k,i)=>timers.push(setTimeout(()=>play(k,true),i*470)))}
  function examine(i){
    reset();cancelTune();pick=i;streak=quiet=0;lastUI='';
    if(i===0){mark(2);Xt.play('splash')}
    if(i===1)tune();
    if(i===2){mark(4);Xt.play('map')}hud()
  }
  const inReach=()=>vessel.z<=-254&&vessel.z>=-276&&vessel.x<=120.41&&abs(vessel.x-120)<9;
  function intoRoom(){
    vessel.v=vessel.helm=0;setMode('room');move=2.86;turn=0;quiet=0;Xt.play('tap');hud()
  }
  function dock(){
    vessel.x=120;vessel.z=-265;vessel.v=vessel.yaw=vessel.helm=0;trail.length=0;trail.push([120,-265,0]);
    setMode('shore');move=-269;turn=0;show=-1;post=124;
    mark(1);Xt.play('tap');hud()
  }
  function returnHelm(){
    setMode('helm');show=-1;view=0;Xt.play('tap');hud()
  }
  function prayer(){
    show=0;reset();mark(5);Xt.play('warp');harbor.lotus.release(118,-258,Kt);hud()
  }
  function master(){
    if(mode==='helm'){
      if(inReach()&&!track){dock();return}
      track=!track;quiet=0;
      if(track){reset();view=0;recover(vessel)}
      else{vessel.v=vessel.helm=0;announce('已停船，按住方向键掌舵')}
    }else if(mode==='room'){
      if(pick===1)tune();
      else if(pick===0)examine(0);
      else if(pick===2)examine(-1);
      else examine(1)
    }else if(mode==='shore'){
      if(show>=0)leave();
      else prayer()
    }
    hud()
  }
  function alt(){
    if(mode==='helm')intoRoom();
    else if(mode==='room')examine(pick===-1?0:-1);
    else if(mode==='shore')returnHelm()
  }
  function more(){
    if(mode==='room')examine(pick<0?2:(pick+1)%3);
    else if(mode==='shore'){if(show>=0)prayer();else leave()}
    else if(Kt-since>1.18){
      since=Kt;const a=vessel;
      harbor.lotus.release(a.x+sin(a.yaw)*2-5*cos(a.yaw),a.z-2*cos(a.yaw)-5*sin(a.yaw),Kt);
      Xt.play('splash');announce('莲灯入水，随波而行',1.3)
    }
  }
  function changeView(){
    if(mode==='shore'){moon.enter(true);return}
    if(mode==='room'||mode==='shore'){returnHelm();return}
    view=(view+1)%3;reset();hud()
  }
  function log(open){
    handoff();$('sailLog').hidden=!open;
    if(!open)return;
    cancelTune();
    $('sailList').innerHTML=marks.map((t,i)=>(stamp&(1<<i))?'<b>◆　'+t+'</b>':'<span>◇　'+t+'</span>').join('');
    $('sailLog').querySelector('h2').textContent=stamp===63?'月满福海　·　六景齐集':'福海夜航';
  }
  function back(){
    if(!$('sailLog').hidden)log(false);
    else if(pick>=0)examine(-1);
    else if(mode!=='helm')returnHelm();
    else leave()
  }
  function down(k){return keyset.has(k)||[...touch.values()].includes(k)}
  function fits(x,z,a){
    if(x<78||x>162||z< -274||z> -112)return false;
    const s=sin(a),c=cos(a);
    for(const f of [-6.64,-5,-3,-1,0,1,3,5,6.64]){
      const w=abs(f)>6?.91:abs(f)>4?1.64:1.98;
      for(const e of [-w,0,w]){
        const u=x+s*f+c*e,v=z-c*f+s*e;
        if(abs(v+182)<=4.64&&abs(u-120)>7.55)return false;
        if(abs(v+182)<10.5&&hypot(abs(u-120)-32.5,v+182)<11.12)return false;
        if(v<-253.8||v>-130.2){
          if(u>=122.18&&u<=125.93||moon.inWater(u,v)||tea13.blocks(u,v))return false;
          if(v< -258&&u>90&&u<106&&hypot(u-98,v+264)<7.7)return false;
        }
      }
    }
    return true
  }
  // Check a line to the fairway. Backtrack over recorded safe poses around obstructions.
  function recover(s){
    align.length=0;
    let source=[s.x,s.z,s.yaw];
    for(let j=trail.length-1;j>=-1;j--){
      const [x,z,yaw]=source,target=[120,clamp(z,-265,-120),0];
      let clear=true;
      const n=Math.ceil(max(1,abs(x-120)*7,abs(yaw)*53,abs(z-target[1])*7));
      for(let i=1;i<=n;i++){
        if(!fits(lerp(x,120,i/n),lerp(z,target[1],i/n),yaw*(1-i/n))){clear=false;break}
      }
      if(clear){align.push(target);break}
      if(j>=0){source=trail[j];align.push(source)}
    }
    align.reverse()
  }
  function navigate(dt,throttle,rudder){
    const s=vessel;
    if(throttle||rudder){if(track){track=false;quiet=0}}
    if(track){
      const next=align[align.length-1];
      if(next){
        let d=hypot(next[0]-s.x,next[1]-s.z),a=next[2]-s.yaw;a=atan2(sin(a),cos(a));
        const frac=min(1,dt/max(.0001,d/6,abs(a)/1.33));
        s.v=d>0?min(6,d/dt):0;
        s.x=lerp(s.x,next[0],frac);s.z=lerp(s.z,next[1],frac);s.yaw+=a*frac;
        if(frac>=1){s.yaw=next[2];align.pop();if(!align.length){trail.length=0;trail.push([120,s.z,0])}}
        return
      }
      s.v=lerp(s.v,min(8.28,max(1.72,(s.z+265)*1.32)),1-exp(-dt*2.9));
      s.z=max(-265,s.z-dt*s.v);
      if(s.z< -264.92){
        track=false;s.x=120;s.yaw=s.v=s.helm=0;s.z=-265;Xt.play('splash');announce('已到湖心岛，点「靠岸登岛」上栈桥',3.2)
      }
    }else{
      s.helm=lerp(s.helm,rudder,1-exp(-6.9*dt));
      const newYaw=s.yaw+s.helm*dt*.95;
      let accepted=fits(s.x,s.z,newYaw);
      if(accepted)s.yaw=atan2(sin(newYaw),cos(newYaw));
      s.v=lerp(s.v,throttle*(throttle<0?4.58:9.8),1-exp(-dt*(throttle?1.96:2.85)));
      let nx=s.x+sin(s.yaw)*s.v*dt,nz=s.z-cos(s.yaw)*s.v*dt;
      if(abs(s.v)>.006&&fits(nx,nz,s.yaw)){s.x=nx;s.z=nz}
      else if(abs(s.v)>.006){accepted=false;s.v=0}
      const [x,z,yaw]=trail[trail.length-1];
      if(abs(s.x-120)<.04&&abs(s.yaw)<.01){trail.length=1;trail[0]=[s.x,s.z,s.yaw]}
      else if(abs(s.yaw-yaw)>.024||hypot(x-s.x,z-s.z)>.127)trail.push([s.x,s.z,s.yaw]);
      if(!accepted)announce('前方受阻，倒船转向或选循灯夜航',1.62)
    }
    if(s.z<-188&&s.z>=-192&&abs(s.x-120)<8.6&&!(stamp&1)){mark(0);announce('月洞桥　·　水中有一轮圆月',2.66)}
  }
  function pose(){
    const s=vessel,b=harbor.boat;
    b.position.set(s.x,.033*sin(Kt*1.36)+.026*cos(Kt*1.11),s.z);
    b.rotation.order='YXZ';b.rotation.set(.006*cos(Kt*1.25),-s.yaw,.008*sin(Kt*1.57)-s.helm*.017);
    we.set(mode==='shore'?post:s.x,-.65,mode==='shore'?move:s.z);
  }
  function motion(dt){
    if(!mode)return false;
    if(!$('sailLog').hidden)return true;
    const t=+(down('KeyW')||down('ArrowUp'))- +(down('KeyS')||down('ArrowDown'));
    const a=+(down('KeyD')||down('ArrowRight'))- +(down('KeyA')||down('ArrowLeft'));
    quiet-=dt;
    if(mode==='helm')navigate(dt,t,a);
    if(mode==='room'&&pick<0){
      turn=clamp(turn+a*dt*1.41,-.42,.42);move=clamp(move-t*dt*1.82,-4.66,4.66);
    }
    if(mode==='shore'){
      if(show>=0)show+=dt;
      else{post=clamp(post+a*dt*2.09,122.87,125.13);move=clamp(move-t*dt*3.64,-285,-254.8)}
    }
    pose();return true
  }

  function camera(){
    if(!mode)return false;
    const s=vessel,b=harbor.boat;
    const tall=clamp((1.25-Kn.aspect)*1.19,0,1),v=mode==='helm'?view:-1;
    let fov=55+14*tall,swivel=true;
    const local=vec=>vec.applyQuaternion(b.quaternion).add(b.position).add(harbor.root.position);
    if(v>=0){
      const delta=abs(s.z+182);
      const cover=delta<9.6||((s.z+182)*cos(s.yaw)<0&&delta<27);
      const bow=v===1||(v===0&&cover);
      if(bow){
        eye.set(0,2.57,-3.91);aim.set(0,2.54,-17);
        fov=65+12*tall
      }else{
        let side=v===2?1.13:-.48+.246*tall;
        const distance=(v===2?19.4:18.6)*(1+.14*tall)*zoom;
        if(cover)side=(s.z<-182?PI:0)+s.yaw;
        aim.set(0,3.07,-1.59);eye.set(sin(side-orbit)*distance,clamp(4.4+distance*(tilt+.044),1.26,26),cos(side-orbit)*distance);
        const ez=local(eye.clone()).z;
        if(abs(ez+182)<5||(ez+182)*(s.z+182)<0){eye.set(0,2.57,-3.91);aim.set(0,2.54,-17);fov=65+12*tall}
        else swivel=false
      }
      local(eye);local(aim)
    }else if(mode==='room'){
      if(pick<0){
        eye.set(turn,2.32,move);aim.set(turn,2.04,move-4.19);fov=76+12*tall;
      }else{
        const targets=[[.11,2.41,-1.44,-.97,1.73,-1.75],[-.29,2.52,-.18,.89,1.718,0],[.04,2.69,1.87,-.97,1.70,1.75]];
        const [x,y,z,px,py,pz]=targets[pick];
        aim.set(px,py,pz);eye.set(x-Math.sign(px)*.39*tall,y+.25*tall,z);
        fov=51+tall*(pick===1?38:32);
      }
      local(eye);local(aim)
    }else{
      if(show>=0){
        eye.set(124.29,1.96,-272.21);aim.set(120.04,6+min(12,show*.66),-248);
        fov=61+tall*16;
      }else{
        eye.set(post,1.98,move);aim.set(post-2.34,1.75,move-5.22);fov=71+tall*10;
      }
    }
    if(swivel){
      aim.sub(eye);const radius=aim.length(),az=atan2(aim.x,-aim.z)+orbit;
      const pitch=clamp(Math.asin(aim.y/radius)-tilt,-1.44,1.37);
      aim.set(sin(az)*cos(pitch),sin(pitch),-cos(az)*cos(pitch)).multiplyScalar(radius).add(eye)
    }
    Kn.position.copy(eye);Kn.lookAt(aim);
    if(Kn.fov!==fov){Kn.fov=fov;Kn.updateProjectionMatrix()}
    return true
  }
  function hud(){
    const s=vessel,h=mode==='helm',room=mode==='room',shore=mode==='shore',hold=show>=0;
    const distance=Math.ceil(hypot(s.x-120,s.z+(s.z>-182?182:265)));
    let a='进舱',b=track?'停船':inReach()?'靠岸登岛':'循灯夜航',c='放莲灯',name=s.z>-146?'南岸登舟':s.z>-198?'月洞映波':s.z>-250?'莲灯引路':'湖心灯埠';
    let hint=track?'正在循灯行驶，拖动画面赏景':inReach()?'已近码头，可以靠岸登岛':'按住方向键掌舵，或点循灯夜航';
    const speed=Math.round(abs(s.v)*10)/10;
    let sub=(s.z>-182?'月洞桥':'灯埠')+' '+distance+' 米　·　'+speed.toFixed(1)+' m/s';
    if(track&&align.length>0)hint='正在沿原路回到灯道';
    if(!track&&abs(s.x-120)>6&&!inReach())hint='航线在'+(s.x<120?'东':'西')+'侧，点循灯夜航可回航线';
    if(room){
      name=pick<0?'画舫雅集':labels[pick];sub=pick<0?'沿舱漫步　·　拖动环顾':'舱中三赏　·　'+(pick+1)+' / 3';
      hint=pick<0?'沿舱走动，轻点茶席、琴或画卷':['点一盏茶，听它的声音','跟弹　'+[...seq].map((n,i)=>i===streak?'【'+sounds[n]+'】':sounds[n]).join(' '),'找一找，点一下画里的小舟'][pick];
      a=pick===-1?'赏茶':'回舱';b=pick<0?'抚琴':['再沏一壶','听一遍','收卷'][pick];c=pick<0?'展卷':pieces[(pick+1)%3];
    }
    if(shore){
      name=hold?'万灯入夜':'栈桥听水';sub=hold?'湖心岛　·　祈愿':'湖心岛　·　步行';
      hint=hold?'灯随风去，愿今夜长留。':'沿栈桥漫步，点亮湖心岛的祈愿灯';
      a='回船';b=hold?'登岛游园':'点亮祈愿灯';c=hold?'再放一次':'游园'
    }
    if(quiet>0)hint=cue;
    if(sub!==memo){$('sailMeter').textContent=sub;memo=sub}
    const next=[a,b,c,name,hint,stamp,view,mode,pick].join('/');
    if(lastUI===next)return;
    lastUI=next;
    $('sailTitle').textContent=name;$('sailHint').textContent=hint;
    $('sailRegion').textContent='夜航手记　'+(stamp.toString(2).split('1').length-1)+'/6　↗';
    $('sailAlt').textContent=a;$('sailAct').textContent=b;$('sailMore').textContent=c;
    $('sailView').textContent=h?['船头','侧看','跟船'][view]:shore?'去望月阁':'掌舵';
    $('sailOut').textContent=h?'离船':'游园';
    $('sailWheel').hidden=pick>=0||hold;
    $('sailNotes').hidden=pick!==1;
  }
  function frame(dt){
    if(mode){
      Nn.visible=As.visible=pt.root.visible=false;for(const o of kh)o.visible=false;
      harbor.update(Kt,show);hud();return
    }
    if(harbor&&park>=0){
      if(hypot(we.x-124,we.z+(park?287:97))>66)park=-1;
      harbor.root.visible=park>=0&&!At&&!ft&&!_t&&!garden.active&&!worldPoet.active&&!kite.active&&!wild.active&&!atelier.active;
      if(harbor.root.visible)harbor.update(Kt,-1)
    }
    const pickUp=(tea13.active||moon.active||Xn||Vo!=='play'||garden.active||worldPoet.active||atelier.active||kite.active||wild.active||Ji||Nt||At||ft||_t||Pt>=0)?-1:deck(we.x,we.z)!==null?park:hypot(we.x-124,we.z+96)<7.7?0:hypot(we.x-124,we.z+290)<7.7?1:-1;
    if(pickUp!==near){
      near=pickUp;$('sailUI').hidden=$('sailNear').hidden=near<0
    }
  }
  function install(unlock){
    try{restore(Number(localStorage.getItem(keyName)))}catch{}
    $('sailGo').hidden=false;$('sailGo').onclick=()=>{unlock();start()};
    $('sailMap').onclick=()=>start();$('sailNear').onclick=()=>start(near);
    $('sailBook').onclick=()=>log(true);$('sailClose').onclick=()=>log(false);
    $('sailAtlas').onclick=()=>Fh('book');$('sailRestart').onclick=()=>start();
    $('sailAlt').onclick=alt;$('sailAct').onclick=master;$('sailMore').onclick=more;
    $('sailView').onclick=changeView;$('sailOut').onclick=leave;
    $('sailSnap').onclick=()=>{s_();announce('已请求保存无界面的夜游照片')};
    for(const [i,b] of Array.from($('sailNotes').children).entries())b.onclick=()=>{cancelTune();play(i,false)};
    for(const b of $('sailWheel').children){
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);b.classList.add('hold')};
      b.onpointercancel=b.onlostpointercapture=b.onpointerup=e=>{touch.delete(e.pointerId);b.classList.remove('hold')}
    }
    const panel=$('sailLook');
    panel.onpointerdown=e=>{panel.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,orbit,tilt]};
    panel.onpointermove=e=>{
      if(e.pointerId!==drag?.[0])return;
      orbit=drag[3]+(drag[1]-e.clientX)*3.37/innerHeight;
      tilt=clamp(drag[4]+(drag[2]-e.clientY)*1.93/innerHeight,-.79,.99)
    };
    panel.onpointerup=e=>{
      if(!drag||mode!=='room'||hypot(drag[1]-e.clientX,drag[2]-e.clientY)>8)return;
      // Project the three cabin objects in the current view, including roll.
      const px=(x,y,z)=>{
        const p=V(x,y,z).applyQuaternion(harbor.boat.quaternion).add(harbor.boat.position).add(harbor.root.position).project(Kn);
        return p.z<1?[(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]:[1e7,1e7]
      };
      const dist=([x,y])=>hypot(x-e.clientX,y-e.clientY);
      if(pick<0){
        const places=[[-.97,1.746,-1.75],[.89,1.745,0],[-.97,1.637,1.75]];
        let target=-1,r=innerHeight*.19;
        places.forEach(([x,y,z],i)=>{
          for(const a of [-.5,-.29,0,.29,.5]){const d=dist(px(x,y,z+a));if(d<r){target=i;r=d}}
        });
        if(target>=0)examine(target)
      }else if(pick===1){
        const keys=seq.map((_,i)=>px(.89,1.747,(i-2)*.277));
        cancelTune();play(keys.map(dist).indexOf(min(...keys.map(dist))),false)
      }else if(pick===2){
        if(dist(px(-.826,1.62,1.806))<max(28,innerHeight*.077)){announce('寻到画中舟了！左岸亭台，右岸拱桥。',3.5);Xt.play('gate')}
        else announce('看两岸之间，靠近画卷下沿',2.6)
      }else if(pick===0){
        let n=0,score=1e6;
        [[-.299,.141],[.027,.15],[.272,.079]].forEach(([x,z],i)=>{
          const d=dist(px(-.97+z,1.753,-1.75-x));if(d<score){score=d;n=i}
        });
        announce(['第一盏，尝花香。','第二盏，听橹声。','第三盏，邀明月。'][n]);note([0,2,4][n])
      }
    };
    panel.onlostpointercapture=()=>drag=null;
    panel.ondblclick=reset;
    panel.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*exp(e.deltaY*.00067),.72,1.62)};
    addEventListener('blur',handoff);
    addEventListener('keyup',e=>keyset.delete(e.code),true);
    addEventListener('keydown',e=>{
      if(tea13.active||moon.active||life.active||Xn||Vo!=='play'||garden.active||wild.active||worldPoet.active||kite.active||atelier.active)return;
      const c=e.code;
      if(!mode){
        if(near>=0&&c==='KeyE'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();start(near)}
        return
      }
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.altKey||e.metaKey||c==='Tab'||c==='Enter')return;
      e.preventDefault();if(e.repeat)return;
      if(c==='Escape'){back();return}
      if(c==='KeyM'){Fh('book');return}
      if(c==='KeyH'){log($('sailLog').hidden);return}
      if(!$('sailLog').hidden)return;
      if(c.startsWith('Arrow')||['KeyW','KeyS','KeyA','KeyD'].includes(c))keyset.add(c);
      if(c==='KeyE'||c==='Space')master();
      if(c==='KeyC')mode!=='helm'?returnHelm():intoRoom();
      if(c==='KeyV')changeView();
      if(c==='KeyK')$('sailSnap').click();
      if(c==='KeyR')reset();
      if(pick===1&&/^Digit[1-5]$/.test(c))$('sailNotes').children[+c.slice(-1)-1].click()
    },true)
  }
  function atIsland(){
      if(!harbor)harbor=makeHarbor10(T);
      park=1;harbor.boat.position.set(120,0,-265);harbor.boat.rotation.set(0,0,0);
      harbor.root.visible=true;harbor.lotus.clear()
    }
    return {atIsland,board:()=>start(1),install,cancel,motion,camera,frame,deck,rail,save:state,restore,get active(){return !!mode},wake(u){u.set(vessel.x,vessel.z,abs(vessel.v),vessel.yaw)}}
}

const cruise=makeVoyage10(Mr);
