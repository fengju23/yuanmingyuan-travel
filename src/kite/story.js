function makeKiteTrip(T){
  let commission=null;
  function custom(index,map,back){
    document.exitPointerLock?.();dc=false;fov=Kn.fov;
    document.body.classList.add('inKite');$('kiteUI').hidden=false;
    const m=ready().toys[index].root.children[0].material;
    commission={m,old:m.map,back};
    m.map=m.emissiveMap=map;
    launch(false,index);$('kLeave').textContent='回鸢坊';$i()
  }
  function clearDesign(){
    if(!commission)return;
    const {m,old}=commission;m.map=m.emissiveMap=old;commission=null;
  }
  const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a);
  const {hypot,sin,cos,atan2,PI,min,max,exp}=Math,limit=(v,a,b)=>max(a,min(b,v));
  const sites=[[51.4,-95.6],[63,-98.35],[74.8,-98.5],[80,-98.45]],trees=[[48,-98.75],[54.8,-98.72],[68.8,-99.38],[83.5,-99.15]];
  const names=['阿棠','陆掌柜','芸娘'],roles=['引路人','春和纸行','云雀鸢坊'];
  const toys=['双喜燕','花间蝶','锦鲤'],cost=[6,8,10],limbs=['扎骨','糊面','系线'];
  const stages=['结识阿棠','去纸行选纸','到鸢坊扎鸢','去湖边放飞','收下春信'],key='YuanMing.kite.1';
  const fresh=()=>({step:0,cash:0,design:0,discount:false,made:0,owned:0});
  let st=fresh(),world,mode='',speaker=-1,pose=0,lastLine=0,fov=57,route,flight,queued=false,exhibit=-1,holding=false,closeTo=-1,finger=0;
  const done=()=>[0,1,2].filter(i=>st.owned&(1<<i)),earned=i=>!!(st.owned&(1<<i));
  const save=()=>({...st});
  function store(){
    try{localStorage.setItem(key,JSON.stringify(st))}catch{}
  }
  function restore(data){
    if(!data)return;
    const ok=(n,u)=>Number.isInteger(n)&&n>=0&&n<=u;
    if(!ok(data.step,4)||!ok(data.design,2)||!ok(data.cash,12)||!ok(data.made,3)||!ok(data.owned,7))return;
    st={step:data.step,cash:data.cash,design:data.design,made:data.made,discount:!!data.discount,owned:data.owned};
    if(st.step===1)st.cash=12;
    if(st.step===2&&st.made===3)st.step=3;
    if(st.step===4)st.owned|=1<<st.design;
    if(st.step>=3)st.made=3;
    store()
  }
  const ready=()=>world||(world=buildStrand7(T,sites,trees));
  const tall=()=>innerWidth<=650&&innerWidth/innerHeight<10/9||innerWidth/innerHeight<=.9;
  function legend(note){
    $('kTask').textContent=note||stages[st.step];
    $('kPlace').textContent='纸鸢春信　·　'+(st.step>0?st.cash+' 文':'福海南岸');
    $('kMeter').style.setProperty('--stage',(st.step+1)*20+'%');
    $('kBook').textContent='鸢谱 '+done().length+'/3';
  }
  function change(m,note){
    mode=m;legend(note);queued=false;$('kPrint').hidden=true;$('kShot').hidden=m!=='fly';Wo.clear();dc=false;Er=0;on.set(0,0,0);
    $('kBox').hidden=m!=='talk';$('kPath').hidden=m!=='walk';
    $('kFly').hidden=$('kDrag').hidden=m!=='fly';$('kNear').hidden=true;
    $('kBook').hidden=m==='fly'||m==='walk';
    $('kLeave').textContent=m==='fly'?'收线':'自由游园';
    lastLine=Kt;exhibit=-1;holding=false;speaker=-1;pose=finger=0;
  }
  function panel(i,txt,p=0,headline,role,over){
    change('talk');speaker=i;pose=p;
    $('kOver').textContent=over||['福 海　／　初 见','福 海　／　选 纸','福 海　／　扎 鸢','福 海　／　迎 风','福 海　／　归 来'][st.step];
    $('kiteArt14').hidden=i!==0||!!headline;$('kName').textContent=headline||names[i];$('kRole').textContent=role||roles[i];$('kLine').textContent=txt;
    $('kBox').classList.toggle('model13',i===2||i===1||!!over?.includes('鸢谱'));$('kChoice').replaceChildren();$('kBox').scrollTop=0;
  }
  function option(label,fn,main=false){
    const b=document.createElement('button');b.textContent=label;
    if(main)b.className='kGold';
    b.onclick=()=>{Xt.play('tap');fn()};$('kChoice').append(b);return b
  }
  function greet(){
    panel(0,'你听，桃枝上沙沙响。今儿的风正好！陪我扎只纸鸢，去福海试试风吧。',1);
    option('好，一起去',accept,true);
    option('你在等谁？',()=>{
      panel(0,'等一位肯替我捎信的人。去年我和姐姐约好，春天一来，就在湖两岸放纸鸢。她看见了，也会放一只。',0);
      option('我替你捎这封信',accept,true);
      option('先去逛逛',leave)
    });
    option('先去逛逛',leave)
  }
  function accept(){
    Object.assign(st,{step:1,cash:12,discount:false,made:0,design:[0,1,2].find(i=>!earned(i))??0});store();
    panel(0,'这十二文是咱们买纸的钱。看见那串小旗了吗？顺着小旗走，头一家就是陆掌柜的纸行。',1);
    next()
  }
  function next(){
    const n=min(st.step,3);
    option(['再聊聊','跟阿棠去纸行','跟阿棠去鸢坊','跟阿棠去湖边'][n],()=>walk(n),true);
    option('自己走过去',leave);option('直接到达',()=>arrive(n))
  }
  function merchant(){
    panel(1,'纸铺在竹骨上，风一吹就活了。三包彩纸都配好了竹篾和线。你挑一包，或是先猜个谜，省两文。');
    option('挑一包彩纸',()=>shop(st.design),true);
    if(!st.discount)option('猜灯谜',()=>riddle(false));else option('两文优惠已记下',()=>shop(st.design));
    option('再逛逛',leave)
  }
  function riddle(again){
    panel(1,(again?'再想想，得用线牵着。':'听好了。')+'有翅没羽毛，借风上九霄。看似去千里，一线系小桥。');
    for(const a of ['飞燕','纸鸢','春云'])option(a,()=>a==='纸鸢'?win():riddle(true));
    option('先挑纸',()=>shop(st.design))
  }
  function win(){st.discount=true;store();Xt.play('stamp');shop(st.design)}
  function shop(i){
    const price=cost[i]-(st.discount?2:0);
    panel(1,['墨燕点红，衔一枝春。','蝶翅对称，缀两朵牡丹。','鳞光点金，让鱼也游上天。'][i]+(st.discount?' 谜底猜对，已减两文。':' ')+(earned(i)?' 这款已入谱。':''),
      3,toys[i],price+' 文','春和纸行　／　选花样');
    exhibit=i;holding=true;
    toys.forEach((a,k)=>option(a,()=>shop(k)).setAttribute('aria-pressed',String(k===i)));
    option('付 '+price+' 文，买这包纸',()=>{
      if(st.step!==1||st.cash<price)return;
      Object.assign(st,{cash:st.cash-price,design:i,step:2});store();Xt.play('stamp');
      panel(1,'喏，收好。往前走几步，找挂着燕子和蝴蝶的摊子。芸娘的手艺，在这条街上数第一。',3);
      exhibit=i;holding=true;next()
    },true);
    option('返回纸行',merchant)
  }
  function artisan(){
    panel(2,'来，把纸铺开。先让它站得稳，再给它穿花衣，最后才牵得住。试着依次选出三道工序吧。',0);
    option(st.made?'接着扎':'动手扎'+toys[st.design],()=>craft(),true);
    option('竹篾要怎么挑？',()=>{
      panel(2,'看两根篾条弯起来是不是一样。左右轻重不齐，飞上天可就总往一边歪啦。');
      option('明白了，我来试试',()=>craft(),true)
    })
  }
  function craft(miss=false){
    const j=st.made;
    panel(2,(miss?'还早了一步。':'')+['现在只有竹篾，先把它们绑成翅膀和脊梁。','骨架扎好了！把彩纸铺在两翼，抹平褶子。','花衣穿好了，再找准中间的位置，拴好提线。'][j],
      3,toys[st.design],'第 '+'一二三'[j]+' 步','云雀鸢坊　／　'+(limbs.slice(0,j).join(' · ')||'开工'));
    exhibit=st.design;holding=true;
    for(const i of [2,0,1])if(i>=j)option(limbs[i],()=>{
      if(i!==j){craft(true);return}
      Xt.play('stamp');st.made++;
      if(st.made<3){store();craft();return}
      st.step=3;store();
      panel(2,'成了！你拿牢线轴，阿棠帮你托着。风一起，慢慢把线放长。',3);exhibit=st.design;holding=true;next()
    })
  }
  function shore(){
    panel(0,'我喊一声就松手！你只管往左右带线，让'+toys[st.design]+'依次穿过三个金环。别急，没时间限制。',1);
    option('迎风放飞',()=>launch(false),true);option('请阿棠帮忙',()=>launch(true));option('稍后再来',leave)
  }
  function reward(){
    const complete=done().length===3;
    panel(0,complete?'燕子、蝴蝶、锦鲤，全飞上天啦！这本鸢谱就送给你吧。以后想放哪只，尽管来找我。':'看，对岸也升起了一只纸鸢！姐姐收到了。来，把咱们的'+toys[st.design]+'收进鸢谱，留作纪念。',1,undefined,complete?'鸢谱集齐':'春信已达');
    option('翻开鸢谱',()=>gallery(st.design),true);
    option('双鸢留影',()=>launch(false,st.design));option('再扎一只',again);option('湖边漫步',leave)
  }
  function again(){st.step=0;st.made=0;st.cash=0;st.discount=false;store();accept()}
  function gallery(i){
    panel(0,earned(i)?['燕子衔春，见信如面。','春风来去，花影成双。','一尾红鲤，游过云间。'][i]:'还未入谱。在纸行选中这款，扎好纸鸢，穿过三个金环就能收录。',3,toys[i],earned(i)?'已入谱':'待收录','福海鸢谱　／　'+done().length+' 款');
    exhibit=i;holding=true;
    toys.forEach((a,k)=>option(a,()=>gallery(k)).setAttribute('aria-pressed',String(k===i)));
    if(earned(i))option('自由放飞',()=>launch(false,i),true);
    if(st.step===4)option('再扎一只',again);
    option(st.step===4?'返回湖边':'继续故事',resume)
  }
  function talk(i){
    const n=st.step<3?st.step:0;
    if(st.step===3&&i===0&&world.crew[0].root.position.x<78){
      panel(0,'纸鸢扎好了！咱们去岸边，那里没有树枝，放起线来不容易挂住。',1);next();return
    }
    if(i===n){[greet,merchant,artisan,shore,reward][st.step]();return}
    const need=['阿棠在小旗下面等你。','陆掌柜就在前头，先去选一包彩纸吧。','把纸交给芸娘，她会教你怎么扎。','到湖边找阿棠，一起放风筝。','阿棠在湖边等你。'][st.step];
    panel(i,['走累了？站这儿歇一会儿。','要是风歇了，就把线收一点。','这风吹得稳，正适合试飞。'][i]+need);
    if(i===0)next();else{option('继续故事',resume,true);option('再逛逛',leave)}
  }
  function place(x,z){return V(x,mt.ground(x,z),z)}
  function stand(n){
    const [x,z]=sites[n];return place(x-(n>0&&n<3?1.68:0),z+(n>0&&n<3?2.06:0));
  }
  function position(n){
    const [x,z]=sites[n];df(x,z+(n?3.08:3.3),0);
    const a=ready().crew[0].root;a.position.copy(stand(n));a.rotation.y=0;
  }
  function arrive(n){route=null;position(n);talk(n===3?0:n)}
  function resume(){
    route=null;flight=null;
    position(min(st.step,3));
    [greet,merchant,artisan,shore,reward][st.step]()
  }
  function enter(i=-1){
    document.exitPointerLock?.();west.cancel();lake.cancel();market.cancel();palace.hide();
    fov=Kn.fov;document.body.classList.add('inKite');$('kiteUI').hidden=false;
    Wo.clear();dc=false;
    if(i<0){
      garden.change(0);gn=15.15;rainLevel.value=0;resume()
    }else{
      df(we.x,we.z,xt);talk(i)
    }
    $i()
  }
  function cancel(){
    $('kiteUI').hidden=true;
    if(!mode)return;
    clearDesign();mode='';queued=false;$('kPrint').hidden=true;flight=route=null;exhibit=speaker=closeTo=-1;finger=0;
    Kn.fov=fov;Kn.updateProjectionMatrix();pt.root.visible=true;Wo.clear();Er=0;dc=false;
    document.body.classList.remove('inKite')
  }
  function leave(){
    if(mode==='walk'){xt=pi=PI/2;wn=.15}
    cancel();yt('靠近人物交谈，或从舆图回到「纸鸢春信」。')
  }
  function walk(n){
    const guide=world.crew[0].root;
    const start=guide.position.clone(),end=stand(n);
    // Leave the shop fronts a clear walking lane.
    if(start.x>end.x-.8||hypot(start.x-we.x,start.z-we.z)>6){
      position(n-1);start.copy(guide.position)
    }
    const [x,z]=sites[n],a=we.clone(),b=place(x,z+3.1);
    route={n,a,b,start,end,len:start.distanceTo(end),s:0};
    if(route.len<.2){arrive(n);return}
    change('walk');$('kPlace').textContent='阿棠带路　·　福海南岸';
    guide.rotation.y=atan2(end.x-start.x,end.z-start.z);xt=pi=atan2(b.x-a.x,a.z-b.z);
  }
  function launch(aid,free=-1){
    position(3);world.crew[0].root.position.copy(place(78.05,-98.4));
    change('fly',free>=0?'自由放飞':'穿过金环　0 / 3');
    gn=16.92;
    flight={i:free>=0?free:st.design,free:free>=0,t:0,u:free>=0?-.29:0,v:0,h:free>=0?1.2:0,n:0,aim:null,boost:0,aid,hold:0};
    $('kPilot').hidden=false;$('kAid').hidden=free>=0;$('kPlace').textContent='福海　／　'+toys[flight.i];$('kMeter').style.setProperty('--stage',free>=0?'100%':'0%');
    tips();Xt.play('warp')
  }
  function tips(){
    const a=flight.aid;
    $('kAid').textContent=a?'自己掌线':'阿棠帮忙';$('kAid').setAttribute('aria-pressed',String(a));
    if(flight.n===3)return;$('kHints').textContent=a?'阿棠正在帮你牵线':flight.free?'左右牵线　·　看纸鸢随风飞舞':'滑动屏幕或按 ← →　·　对准金环';
  }
  function land(){
    if(commission){const onBack=commission.back;cancel();onBack();return}
    const free=flight.free,i=flight.i;flight=null;position(3);if(free)gallery(i);else if(st.step===4)reward();else shore()
  }
  const gates=[-.54,.62,-.27];
  function advanceFlight(dt){
    if(!$('kPrint').hidden)return;
    const f=flight;f.t+=dt;
    if(f.n===3){
      f.boost-=dt;f.u+=(-.34-f.u)*(1-exp(-dt*1.7));f.v*=exp(-dt*2);f.h+=(1.16-f.h)*(1-exp(-dt*1.1));
      if(f.boost<=0){position(3);flight=null;reward()}
      return
    }
    const {n,free}=f,goal=gates[n]||0;
    const dir=finger||+Wo.has('KeyD')+ +Wo.has('ArrowRight')-Wo.has('KeyA')-Wo.has('ArrowLeft');
    const dest=f.aid?goal:f.aim,auto=dest!=null;
    const wind=.34*sin(f.t*1.7)+.17*sin(f.t*3.7);
    const drive=auto?limit((dest-f.u)*21,-4.2,4.2):dir*4.7;
    f.v+=(drive+wind-(auto?7:5.3)*f.v)*dt;
    f.u=limit(f.u+f.v*dt,-.94,.94);
    f.h+=(1+(free?.55+.45*sin(f.t*.54):n*.62)-f.h)*(1-exp(-dt*1.47));
    if(f.boost>0){
      f.boost-=dt;

      return
    }
    if(free||f.t<1.3)return;
    f.hold=Math.abs(f.u-goal)<.155?f.hold+dt:0;
    if(f.hold>.18){
      f.hold=0;f.n++;f.boost=.85;Xt.play('stamp');
      if(f.n===3){
        st.step=4;st.owned|=1<<f.i;store();Xt.play('finish');f.boost=3.2;
        $('kHints').textContent='对岸有回信了！';$('kPilot').hidden=true;$('kDrag').hidden=true;
      }
      $('kTask').textContent=f.n===3?'春信已达':'穿过金环　'+f.n+' / 3';
      $('kMeter').style.setProperty('--stage',100*f.n/3+'%');
    }
  }
  function motion(dt){
    if(!mode)return false;
    if(mode==='walk'){
      const r=route;r.s=min(r.s+dt*2.25,r.len);
      const u=r.s/r.len,lead=world.crew[0].root;
      lead.position.lerpVectors(r.start,r.end,u);if(r.n===3)lead.position.z+=.84*sin(PI*u);lead.position.y=mt.ground(lead.position.x,lead.position.z);
      we.lerpVectors(r.a,r.b,u);we.y=mt.ground(we.x,we.z);Er=2.25;
      if(r.s>=r.len){arrive(r.n)}
    }else if(mode==='fly')advanceFlight(dt);
    return true
  }
  function lens(a){if(Kn.fov!==a){Kn.fov=a;Kn.updateProjectionMatrix()}}
  function flightScene(){
    const f=flight,aspect=Kn.aspect,k=f.i,n=f.n;
    lens(limit(51/aspect,42,66));Kn.position.set(80,1.69,-96.2);
    const depth=6.7+f.h*1.42;
    const y=2.06+f.h*1.92+.11*sin(f.t*2.66);
    const z=-96.2-depth,span=depth*Math.tan(Kn.fov*PI/360)*min(aspect,1.82)*.79;
    const s=limit(span/2.63,.59,1.27);
    Kn.lookAt(80,y-.106*depth,z);
    const toy=world.toys[k],a=toy.root;
    a.position.set(80+f.u*span,y,z);a.rotation.set(.34+sin(f.t)*.09,.12*sin(f.t*1.78),-f.v*.35+.08*sin(f.t*3));
    a.scale.setScalar(s);toy.update(Kt,.87);
    if(n===3||f.free){
      const other=world.toys[(k+1)%3],rise=n===3?max(0,f.boost-1.4):0;
      other.root.position.set(80+span*(.77+.07*sin(Kt*.9)),y+.25+.18*sin(Kt*1.14)-rise*2.5,z-5);
      other.root.rotation.set(.21,-.14,-.17+.13*sin(Kt*1.28));other.root.scale.setScalar(s*.87);other.update(Kt+.8,.73)
    }
    world.reel(f.t,a,.6,depth);
    const halo=world.ring,idx=n-(f.boost>0?1:0);
    halo.position.set(80+(gates[idx]||0)*span,y,z-.16);halo.rotation.z=Kt*.34;
    halo.scale.setScalar(s*(1+max(0,f.boost)*.81));
  }
  function camera(){
    if(!mode)return false;
    const portrait=tall(),aspect=Kn.aspect;
    pt.root.visible=mode==='walk';
    if(mode==='fly'){flightScene();return true}
    if(mode==='walk'){
      const h=world.crew[0].root.position;
      lens(portrait?68:53);
      const extra=portrait?1.4:0;
      Kn.position.set(we.x-3.32-extra,2.2+extra*.25,we.z+1.37+extra*.64);
      Kn.lookAt(h.x+1.3,1.18,(h.z+we.z)/2-.58);
      return true
    }
    const p=world.crew[speaker].root.position,m=speaker>0;
    const ang=m?.035:.19,d=holding?2.0:m?1.74:1.72;
    const gap=limit(aspect,1.05,1.95),z=portrait?(m?2.03:1.78):d;
    lens(portrait?limit(43/aspect,56,79):holding?43:39);
    const cy=p.y+(holding?1.31:1.36);
    const dx=portrait?0:gap*z*(holding?.17:.141);
    Kn.position.set(p.x+ang*z,p.y+1.49,p.z+z);
    const yoff=portrait?z*Math.tan(Kn.fov*PI/360)*.422:0;
    Kn.lookAt(p.x+dx,cy-yoff,p.z-ang*dx);
    return true
  }
  function blocked(x,z){
    if(x<45||x>87||z< -103||z> -92)return false;
    return sites.slice(1,3).some(([a,b])=>Math.abs(a-x)<2.42&&Math.abs(b-z)<1.36)
      ||trees.some(([a,b])=>hypot(a-x,b-z)<.55)||!!world&&hypot(world.crew[0].root.position.x-x,world.crew[0].root.position.z-z)<.49
  }
  function frame(dt){
    if(!mode&&(tea13.active||moon.active||life.active||worldPoet.active||Math.abs(we.x-66)>64||Math.abs(we.z+97)>60)){
      if(world)world.root.visible=false;
      $('kiteUI').hidden=true;closeTo=-1;return
    }
    const w=ready();w.root.visible=true;
    const night=limit(.52-sin((gn-6)*PI/12)*3.5,0,1);
    w.wind(Kt,garden.season.value,night);
    let near=-1,nn=4.1;
    w.crew.forEach((h,i)=>{
      const p=h.root.position;
      const d=hypot(we.x-p.x,we.z-p.z),talking=mode==='talk'&&i===speaker,walking=mode==='walk'&&i===0;
      const priority=i===st.step&&i>0&&d<=3.27?1.8:0;
      if(d-priority<nn){nn=d-priority;near=i}
      const greet=!mode&&d<5||mode==='walk'&&i>0&&route.n===i&&d<6;
      if(!walking){
        const a=talking?(i?.039:.19):d<5?atan2(we.x-p.x,we.z-p.z):sin(Kt*.67+i)*.14;
        const yaw=i?limit(a,-.47,.47):a,dy=yaw-h.root.rotation.y;
        h.root.rotation.y+=atan2(sin(dy),cos(dy))*(talking?1:1-exp(-dt*6));
      }
      const talk=talking?limit((4.25-Kt+lastLine)*2,0,1):0;
      h.update(Kt+i*3.61,walking?1:0,talk,talking?.86:greet?.7:.2,talking?pose:greet?1:0);
    });
    const flying=mode==='fly';
    w.thread.visible=flying;w.ring.visible=flying&&!flight.free&&flight.n<3;
    const reply=flying&&(flight.free||flight.n===3);
    const making=!flying&&speaker===2&&st.step===2&&holding;
    w.rods.visible=making&&st.made===0;
    if(w.rods.visible)w.crew[2].offer.getWorldPosition(w.rods.position);
    w.toys.forEach(({root,update},i)=>{
      root.visible=!w.rods.visible&&((flying?flight.i:exhibit)===i||reply&&(flight.i+1)%3===i);if(!root.visible)return;
      const sketch=!flying&&speaker===2&&st.made===1&&st.step===2;
      root.children[0].visible=!sketch;root.children[2].visible=flying||speaker!==2||st.made===3;
      if(flying)return;
      const obj=w.crew[speaker];
      obj.offer.getWorldPosition(root.position);
      root.position.y+=.023;root.position.z+=.004;
      root.rotation.set(-.21,.075*sin(Kt*1.1),.042*sin(Kt*1.4));root.scale.setScalar(speaker===0?.46:.405);update(Kt,.24)
    });
    if(mode){
      As.visible=mode==='walk';Nn.visible=false;for(const o of kh)o.visible=false;
      if(mode==='walk'){
        const n=route.n;
        $('kRoad').textContent='前往'+['','春和纸行','云雀鸢坊','放飞处'][n]+'　·　还有 '+Math.ceil(route.len-route.s)+' 米';
        $('kMeter').style.setProperty('--stage',100*route.s/route.len+'%');
      }
    }else{
      if(Xn||Vo!=='play'||garden.active||Ji||_t||ft||Nt||At||Pt>=0||(!gardenGuides()&&nn>2.35))near=-1;
      if(near!==closeTo||!$('kiteUI').hidden&&near<0||$('kiteUI').hidden&&near>=0){
        closeTo=near;$('kiteUI').hidden=near<0;
        if(near>=0){
          for(const id of ['kBox','kPath','kDrag','kFly'])$(id).hidden=true;
          $('kNear').hidden=false;$('kNear').textContent='和'+names[near]+'交谈　E';
        }
      }
    }
  }
  function record(){
    if(!queued||!flight)return;
    queued=false;
    try{
      const canvas=$('gl'),photo=document.createElement('canvas');
      const w=photo.width=canvas.width,h=photo.height=canvas.height;
      const g=photo.getContext('2d'),size=min(w,h)*.044;
      g.drawImage(canvas,0,0);
      g.strokeStyle='#ffebbaac';g.lineWidth=max(1,size*.032);g.strokeRect(size*.55,size*.55,w-size*1.1,h-size*1.1);
      g.fillStyle='#13352ede';g.fillRect(.54*size,h-size*2.45,size*10.5,size*1.9);
      g.fillStyle='#fff2cf';g.font=size+'px KaiTi,STKaiti,serif';g.fillText('福海双鸢 · '+toys[flight.i],size*1.01,h-size*1.18);
      $('kPrintPic').src=photo.toDataURL('image/jpeg',.95);$('kPrint').hidden=false;Xt.play('stamp')
    }catch{$('kHints').textContent='暂时没拍下来，请再试一次。'}
  }
  function backPhoto(){$('kPrint').hidden=true;$('kPrintPic').removeAttribute('src');Wo.clear();finger=0}
  function install(unlock){
    $('kShot').onclick=()=>{if(flight)queued=true};
    $('kBack').onclick=backPhoto;
    $('kDownload').onclick=()=>{
      const a=document.createElement('a');a.href=$('kPrintPic').src;a.download='圆明游记·福海双鸢·'+toys[flight.i]+'.jpg';
      document.body.appendChild(a);a.click();a.remove()
    };
    try{restore(JSON.parse(localStorage.getItem(key)))}catch{}
    $('kiteGo').hidden=false;$('kiteGo').onclick=()=>{unlock();enter()};$('kiteMap').onclick=()=>enter();
    $('kNear').onclick=()=>{if(closeTo>=0)enter(closeTo)};
    $('kLeave').onclick=()=>mode==='fly'?land():leave();
    $('kBook').onclick=()=>gallery(st.design);
    $('kSkip').onclick=()=>{if(route)arrive(route.n)};$('kStop').onclick=leave;
    $('kAid').onclick=()=>{if(!flight)return;flight.aid=!flight.aid;flight.aim=null;tips()};
    const drag=$('kDrag');
    const aim=e=>{
      if(!flight)return;flight.aid=false;finger=0;tips();
      flight.aim=limit((e.clientX/innerWidth-.5)*2.52*max(1,Kn.aspect/1.82),-.94,.94)
    };
    drag.onpointerdown=e=>{drag.setPointerCapture(e.pointerId);aim(e)};
    drag.onpointermove=e=>{if(drag.hasPointerCapture(e.pointerId))aim(e)};
    for(const [id,dir]of [['kLeft',-1],['kRight',1]]){
      const el=$(id);
      el.onpointerdown=e=>{if(!flight)return;el.setPointerCapture(e.pointerId);flight.aid=false;flight.aim=null;finger=dir;tips()};
      el.onlostpointercapture=()=>{if(finger===dir)finger=0};
    }
    addEventListener('blur',()=>{finger=0;Wo.clear()});
    addEventListener('keydown',e=>{
      if(wild.active||atelier.active||Xn||Vo!=='play'||garden.active||worldPoet.active)return;
      const c=e.code;
      if(!mode){
        if(closeTo>=0&&c==='KeyE'&&!e.repeat&&!$('kiteUI').hidden){
          e.stopImmediatePropagation();e.preventDefault();enter(closeTo)
        }
        return
      }
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.altKey||e.metaKey||c==='Tab'||c==='Enter')return;
      e.preventDefault();if(e.repeat)return;
      if(!$('kPrint').hidden){if(c==='Escape')backPhoto();return}
      if(c==='KeyM'){Fh('book');return}
      if(c==='KeyK'&&flight){queued=true;return}
      if(c==='Escape'){if(mode==='fly')land();else leave();return}
      if(mode==='fly'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(c)){
        flight.aid=false;flight.aim=null;Wo.add(c);tips();return
      }
      if(mode==='walk'&&['KeyW','KeyA','KeyS','KeyD'].includes(c)){leave();Wo.add(c);return}
      if(c==='KeyE'||c==='Space'){
        if(mode==='talk')$('kChoice').querySelector('.kGold')?.click();
        else if(mode==='walk')$('kSkip').click()
      }
    },true);
    addEventListener('keyup',e=>{if(mode)Wo.delete(e.code)},true);
  }
  return {custom,install,save,restore,record,motion,frame,camera,cancel,blocked,get active(){return !!mode}}
}

const kite=makeKiteTrip(Mr);
