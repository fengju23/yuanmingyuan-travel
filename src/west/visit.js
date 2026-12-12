function makeWest(T){
  const w=fountainWorld(T),$=i=>document.getElementById(i),clip=x=>Math.max(0,Math.min(x,1)),D=Math.hypot;
  const smooth=u=>clip(u)**2*(3-2*clip(u)),vec=(x,y,z)=>new T.Vector3(x,y,z);
  const key='YuanMing.west.1',state={},pad=$('westUI');
  let panel='',action='',seconds=0,path=[],where=-1,focus=0,litUntil=-1,ledger,maze,mazeRoot,party,jewel,light,wisps,sparkles,clockAt=0,paper=false,tell=false;
  let testing=false,manual=false,elapsed=0,past=[],lastPaint=-1,lastStamp='',finishedMaze=false,angle=0,custom=false,stage=0;
  const count=()=>[1,2,4].filter(m=>state.gears&m).length;
  const indoors=()=>w.covered(we.x,we.z);
  const blank=()=>({gears:0,trials:0,pipes:ledger.seed.slice(),started:false,done:false,best:0,hand:2});
  function save(){return {...state,pipes:state.pipes.slice()}}
  function store(){try{localStorage.setItem(key,JSON.stringify(save()))}catch{}lastStamp=''}
  function restore(s){
    const ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    Object.assign(state,blank());
    if(s&&typeof s==='object'){
      state.gears=ok(s.gears,7)?s.gears:0;
      state.trials=state.gears&1?3:ok(s.trials,2)?s.trials:0;
      if(Array.isArray(s.pipes)&&s.pipes.length===12&&s.pipes.every(v=>ok(v,3)))state.pipes=s.pipes.slice();
      state.hand=ok(s.hand,11)?s.hand:2;
      state.done=state.gears===7&&s.done===true;
      state.started=s.started===true;
      state.best=Number.isFinite(s.best)&&s.best>0&&s.best<86400?s.best:0;
    }
    store();
  }
  function get(bit){if(!(state.gears&bit)){state.gears|=bit;Xt.play('stamp');store()}}
  function preview(i,all=false){focus=i;custom=!all;litUntil=all?Kt+7:-1;seconds=0;Xt.play('splash')}
  function release(){
    action='';path=[];seconds=0;panel='';paper=false;custom=false;Wo.clear();dc=false;on.set(0,0,0);Er=0;
    $('westPuzzle').hidden=true;$('westChart').hidden=true;lastStamp='';
  }
  function close(){release();document.exitPointerLock?.()}
  function hide(){
    pad.hidden=true;document.body.classList.remove('inWest','onTrack','inPuzzle','inMaze','waterDance');lastStamp='';
  }
  function cancel(){if(panel||action||paper)release();if(testing)manual=false;hide()}
  function set(a){
    release();document.exitPointerLock?.();action=a;seconds=0;
  }
  function open(s){
    if(testing)manual=false;
    close();panel=s;if(s==='valves'&&!state.started){state.started=true;store()}ledger[s]();lastStamp='';
  }
  function teleport(i,x,z,yaw,pitch){
    let [a,b]=w.places[i];df(a+x,b+z,yaw);wn=pitch;
  }
  function go(i){
    lake.cancel();market.cancel();close();testing=false;finishedMaze=false;
    if(i===0){
      xc(9);teleport(1,-50.6,0,Math.PI/2,-.106);gn=15.25;stage=0;litUntil=Kt+8;
      set('arrival');
    }else if(i===1){
      xc(8);teleport(0,0,47,0,.068);gn=17.84;stage=1;
      testing=true;manual=true;tell=false;elapsed=0;past=[[0,47]];lastPaint=-1;
    }else{
      xc(10);teleport(2,0,27,0,-.072);gn=15.95;stage=0;
      if(i===3)stairs();else set('panorama');
    }
    $i();mi();Xt.play('warp');
  }
  function stairs(){
    const [x,z]=w.xy(2);
    if(Math.abs(x)>8||z<14.2||z>32||w.where()!==2)teleport(2,0,23,0,-.04);
    set('stairs');path=[[0,17.26],[16,17.26],[22.32,15.74],[22.32,5.4],[16,4.22],[16,-10.68],[0,-11.28],[0,-21.87]];
  }
  function gallery(){
    teleport(1,-45.46,0,Math.PI/2,-.05);set('gallery');
    path=[[-44.68,17.96],[-28,18.3]];
    for(let i=0;i<=39;i++)path.push([-17.5-10.5*Math.cos(i*Math.PI/78),17.5-10.5*Math.sin(i*Math.PI/78)]);
    path.push([-15.83,7],[-15.83,0],[-18.1,0]);
  }
  function show(){
    set('concert');teleport(2,-2.67,22,.065,-.07);gn=17.4;stage=1;Xt.play('finish');
  }
  function win(){state.done=true;store();gf(7);show()}
  function mazeInit(){
    const floor=(x,z)=>mt.ground(516.06+x,-814.98+z);
    maze=makeMazeMap(floor);mazeRoot=new T.Group();mazeRoot.position.set(516.06,0,-814.98);mazeRoot.name='黄花阵 · 迷灯';an.add(mazeRoot);
    party=mazeGala(T,mazeRoot,floor);
    const gold=new T.MeshBasicMaterial({color:0xffcd6a}),blur=TCanvasBloom(T);
    light=new T.PointLight(0xffbe58,0,16,1.6);light.position.set(0,4,0);mazeRoot.add(light);
    jewel=new T.Group();jewel.position.set(0,3.18,0);mazeRoot.add(jewel);
    for(let j=0;j<2;j++){let ring=new T.Mesh(new T.TorusGeometry(.48+j*.17,.024,8,42),gold);ring.rotation.y=j*1.57;jewel.add(ring)}
    jewel.add(new T.Mesh(new T.OctahedronGeometry(.29),gold));
    const halo=new T.Sprite(new T.SpriteMaterial({map:blur,color:0xffb239,blending:T.AdditiveBlending,transparent:true,opacity:.89,depthWrite:false}));
    halo.scale.setScalar(3.64);jewel.add(halo);
    wisps=new T.InstancedMesh(new T.OctahedronGeometry(.089),gold,220);wisps.frustumCulled=false;mazeRoot.add(wisps);
    sparkles=new T.InstancedMesh(new T.PlaneGeometry(.52,.52),new T.MeshBasicMaterial({map:blur,color:0xffca3c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),220);sparkles.frustumCulled=false;mazeRoot.add(sparkles);
  }
  function lead(){
    const points=maze.path(...w.xy(0));
    if(!points.length&&D(...w.xy(0))>6){go(1);return}
    manual=false;tell=true;set('guide');path=points.concat([[0,3.44],[0,1.3]]);
  }
  function motion(dt){
    if(action||panel)seconds+=dt;
    if(panel)return true;
    if(action==='concert'){
      gn=17.4+1.93*smooth(seconds/7);if(seconds>18){release();stage=2}return true;
    }
    if(!path.length)return false;
    const zone=action==='guide'?0:action==='stairs'?2:1;
    let [x,z]=w.xy(zone),[tx,tz]=path[0],dx=tx-x,dz=tz-z,d=D(dx,dz);
    let pace=zone===0?5.9:zone===2&&z<3&&z> -9?4.25:zone===1&&x> -30?3.2:5.84;
    let travel=Math.min(d,pace*dt);
    if(d>.0001){
      const yaw=Math.atan2(dx,-dz);
      xt+=Qd(xt,yaw)*(1-Math.exp(-dt*5.83));pi+=Qd(pi,yaw)*(1-Math.exp(-dt*12));
      wn+=((zone===0?.153:zone===2?z< -13?-.18:-.041:.062)-wn)*(1-Math.exp(-dt*5));
      we.x+=travel*dx/d;we.z+=travel*dz/d;
    }
    Er=pace;Zn=true;we.y=mt.ground(we.x,we.z);Go=0;
    if(d<travel+.0001){
      path.shift();if(!path.length){
        release();xt=pi=zone===1?-Math.PI*.5:0;wn=zone===2?-.188:zone===1?.26:.05;
        if(zone===2&&state.gears===7)open('clock');
      }
    }
    return true;
  }
  function viewpoint(id,pos,at,player=false){
    const [a,b]=w.places[id];
    Kn.position.set(pos[0]+a,pos[1],pos[2]+b);Kn.lookAt(at[0]+a,at[1],at[2]+b);pt.root.visible=player;return true;
  }
  function camera(){
    const id=w.where();
    if(id<0||At||Nt||_t||Pt>=0)return false;
    let narrow=clip((1.24-Kn.aspect)*1.47),portrait=Kn.aspect<.93;
    const q=seconds;
    if(panel==='dial'||action==='arrival'){
      if(panel==='dial'&&custom){
        let a=w.animal(focus);
        if(a){
          let dx=Math.sin(a.yaw),dz=Math.cos(a.yaw);
          return viewpoint(1,[a.x+dx*5.3+dz*2.2,3.39+1.5*narrow,a.z+dz*5.3-dx*2.2],[a.x+(portrait?dx*.6:dz*1.35),2.3+.3*narrow-narrow*1.7,a.z+(portrait?dz*.6:-dx*1.35)]);
        }
      }
      let close=panel==='dial',sw=close?0:(1-smooth(q/5.5));
      return viewpoint(1,[-52.4-5*sw-5*narrow,5.18+4.3*sw+1.66*narrow,(close?-3:-6*sw)],[-24,5.22-2*narrow,close&&!portrait?8.6:0]);
    }
    if(panel==='valves')return viewpoint(2,[-10.7+5.8*narrow,7.5+3*narrow,28.2+6*narrow],[portrait?0:10.11,4.48-3.61*narrow,2.46]);
    if(panel==='clock'){
      return viewpoint(2,[.04,7.98,-22.3+6.3*narrow],[portrait?0:1.81,8.44-2.28*narrow,-27.66]);
    }
    if(action==='concert'){
      const a=smooth(q/5),b=smooth((q-5)/6),c=smooth((q-11)/6.5);
      const x=16.1*Math.sin((q-3)*.32);
      return viewpoint(2,[x*(1-.65*c),4.18+4.13*a+5.4*b-7.81*c,19+7.8*b+9*c+10*narrow],[0,4.91+2*c,-1-b*3]);
    }
    if(action==='panorama')return viewpoint(2,[5.3*(1-smooth(q/4)),5.3+1.32*narrow,32+8.2*narrow],[0,6.09,-4]);
    if(id===0){
      let [x,z]=w.xy(0),r=D(x,z);
      if(r<4.7||Rs)return first();
      if(r>6&&r<45||action==='guide'){
        const range=2.92,dx=Math.sin(xt),dz=-Math.cos(xt);
        return viewpoint(0,[x-range*dx,2.85+.24*narrow+Math.sin(wn)*range,z-range*dz],[x+dx*1.52,1.12-Math.sin(wn)*1.45,z+dz*1.52],true);
      }
      return false;
    }
    if(indoors()||Rs)return first();
    if(id===2||id===1){
      let range=Math.min(5.4,Ho);
      const dx=Math.sin(xt)*Math.cos(wn),dz=-Math.cos(xt)*Math.cos(wn),dy=-Math.sin(wn);
      for(let t=.3;t<range;t+=.22)if(mt.ground(we.x-dx*t,we.z-dz*t)>we.y+1.5-dy*t-.14){range=Math.max(.01,t-.28);break}
      if(range<.92)return first();
      Kn.position.set(we.x-range*dx,Math.max(we.y+.36,we.y+1.67-range*dy),we.z-range*dz);
      Kn.lookAt(we.x+dx,we.y+1.67+dy,we.z+dz);pt.root.visible=true;return true;
    }
    return false;
    function first(){
      Kn.position.copy(we);Kn.position.y+=1.61;
      Kn.lookAt(Kn.position.clone().add(vec(Math.sin(xt)*Math.cos(wn),-Math.sin(wn),-Math.cos(xt)*Math.cos(wn))));
      pt.root.visible=false;return true;
    }
  }
  const dummy=new T.Object3D();
  function mazeFrame(dt,active){
    if(!maze)mazeInit();
    const [x,z]=w.xy(0),n=clip(.53-Math.sin((gn-6)*Math.PI/12)*3.55);
    mazeRoot.visible=true;party(Kt,garden.season.value,n);
    jewel.rotation.y=Kt*1.8;jewel.position.y=3.12+.16*Math.sin(Kt*2);light.intensity=9+16*n;
    if(!active)return;
    const dist=D(x,z);
    if(!testing&&!finishedMaze&&z>=44&&z<=49&&Math.abs(x)<3.1){testing=manual=true;elapsed=0;tell=false;past=[]}
    if(testing){
      elapsed+=dt;
      const last=past[past.length-1];
      if(!last||D(last[0]-x,last[1]-z)>.55){past.push([x,z]);if(past.length>1200)past.shift()}
    }
    if(dist<3.64&&we.y>1.06&&!finishedMaze&&!path.length){
      finishedMaze=true;tell=false;
      if(testing&&manual&&elapsed>8&&(!state.best||elapsed<state.best))state.best=elapsed;
      testing=false;get(2);store();Xt.play('gate');
    }
    jewel.visible=!finishedMaze;
    if(Kt-lastPaint>.32||lastPaint<0){
      if(paper)maze.paint($('mazePaper'),x,z,xt,tell,past);
      lastPaint=Kt;
      let hit=0,px=x,pz=z;
      if(tell&&!finishedMaze)for(const [a,b] of action==='guide'?path:maze.path(x,z)){
        const d=D(a-px,b-pz),m=Math.ceil(d/1.09);
        for(let i=1;i<=m&&hit<220;i++){
          dummy.position.set(px+(a-px)*i/m,.59+.071*Math.sin(hit+Kt*3),pz+(b-pz)*i/m);
          dummy.quaternion.copy(Kn.quaternion);dummy.updateMatrix();wisps.setMatrixAt(hit,dummy.matrix);sparkles.setMatrixAt(hit++,dummy.matrix)
        }
        px=a;pz=b;
      }
      wisps.count=sparkles.count=hit;wisps.instanceMatrix.needsUpdate=sparkles.instanceMatrix.needsUpdate=true;
    }
  }
  function frame(dt){
    const id=w.where(),active=!Xn&&!Ji&&!garden.active&&Vo==='play'&&!At&&!Nt&&!_t&&Pt<0&&!ft;
    if(id!==where){
      if(where===0){testing=false;manual=false;tell=false;finishedMaze=false}
      where=id;lastStamp='';
      if(id===-1)cancel();
    }

    if(action==='gallery'&&seconds>45)release();if(panel||action==='concert'||action==='arrival'||action==='panorama')As.visible=false;
    if(mazeRoot)mazeRoot.visible=false;
    if(D(...w.xy(0))<89)mazeFrame(dt,id===0&&active);
    const sign=panel==='dial'&&custom?focus:Math.floor((gn+1)/2)%12;
    let all=Kt<litUntil||gn>=12&&gn<12.14&&panel!=='dial';
    const valves=panel==='valves'||state.started&&!(state.gears&4)?ledger.flow():7;
    w.frame(dt,sign,all,valves,state.hand*2,action==='concert');
    if(id<0||!active){if(!pad.hidden)hide();return}
    ui(id);
  }
  function ui(id){
    Nn.visible=false;$('goal').hidden=true;$('prompt').hidden=true;
    pad.hidden=false;document.body.classList.add('inWest');
    const walking=path.length>0,show=action==='concert',seal=sf();
    const code=[id,action,panel,walking,show,seal,indoors(),paper,tell,finishedMaze,state.gears,state.done,stage,testing?Math.floor(elapsed):0].join('|');
    if(code===lastStamp)return;
    lastStamp=code;
    document.body.classList.toggle('onTrack',walking||show);
    document.body.classList.toggle('inPuzzle',!!panel);
    document.body.classList.toggle('waterDance',show);
    document.body.classList.toggle('inMaze',id===0);
    const here=indoors();
    let title=['黄花阵','海晏堂',here?'远瀛观':'大水法'][id];
    let text=['穿过南门，登上阵心八方亭。','按时辰选生肖，找回第一枚字轮。',here?'用三枚字轮校准水钟。':'接通三路喷泉，找回「泉」字轮。'][id];
    let main=['看阵图','听水辨时',here?'拨动水钟':'接通水路'][id],other=['跟灯走','登双弧阶',here?'回到池边':'登阶入殿'][id],third='游线';
    if(id===1&&state.gears&1){main='前往黄花阵';other='再看生肖';third='登双弧阶';text='「时」字轮已得。沿游线去阵中取灯。'}
    if(id===2&&!here&&state.gears&4){main='登阶入殿';other='再接水路';text='循石阶进入远瀛观，找到殿内的大钟。'}
    if(id===0){
      third='回南门';
      if(testing)title+='　'+Math.floor(elapsed)+' 秒';
      if(tell)text='沿金色路标走到八方亭。';
      if(finishedMaze){main='前往大水法';text='已得「花」字轮'+(manual?'　·　用时 '+elapsed.toFixed(1)+' 秒':'。下一站去接通水路。');title='八方亭';other='再走一次';third='游线'}
      if(paper)main='收起阵图';
    }
    if(walking){main='停下脚步';other=third='';text=action==='guide'?'跟着金灯绕过石墙。':action==='stairs'?'沿东侧石阶登上远瀛观。':'拾级登台，回望十二时泉。'}
    if(show){title='水舞西洋楼';text='已解锁「沧浪」。点左上角游线可换装。';main='回到池边';other='留影';third=''}
    if(!show&&!walking&&state.done&&id===2&&here){main='再看水舞';text='钟声已响，水法重新运转。'}
    if(!walking&&!show&&seal>=0)third='拓印';
    $('westAct').classList.toggle('useKey',third!=='拓印');$('westExtra').classList.toggle('useKey',third==='拓印');
    $('westPath').textContent='水法寻踪　·　'+count()+' / 3　↗';
    $('westTitle').textContent=title;$('westTip').textContent=text;
    $('westSun').textContent=['晴昼','夕照','月夜'][stage]+' ↻';
    for(const [b,t]of [['westAct',main],['westNext',other],['westExtra',third]]){$(b).textContent=t;$(b).hidden=!t}
    $('westChart').hidden=!paper;
    $('mazeHelp').textContent=tell?'隐藏引路':'点亮引路';
  }
  function use(id){
    const label=$(id).textContent;
    switch(label){
      case '停下脚步':close();return;
      case '听水辨时':case '再看生肖':open('dial');return;
      case '登双弧阶':gallery();return;
      case '前往黄花阵':case '再走一次':case '回南门':go(1);return;
      case '跟灯走':lead();return;
      case '看阵图':case '收起阵图':paper=!paper;lastPaint=-1;return;
      case '前往大水法':go(2);return;
      case '接通水路':case '再接水路':open('valves');return;
      case '登阶入殿':stairs();return;
      case '回到池边':release();teleport(2,0,23,0,-.068);return;
      case '拨动水钟':open(state.gears===7?'clock':'guide');return;
      case '再看水舞':show();return;
      case '留影':s_();return;
      case '拓印':Y8();return;
      case '游线':open('guide');
    }
  }
  function install(unlock){
    ledger=waterWorks($,state,{go,save:store,get,close,win,show,preview});
    let old;try{old=JSON.parse(localStorage.getItem(key))}catch{}restore(old);
    $('westGo').hidden=false;$('westGo').onclick=()=>{unlock();go(0)};$('westMap').onclick=()=>go(0);
    $('westPath').onclick=()=>open('guide');$('closeWater').onclick=close;
    for(let id of ['westAct','westNext','westExtra'])$(id).onclick=()=>{Xt.play('tap');use(id)};
    $('mazeHelp').onclick=()=>{tell=!tell;manual=false;lastPaint=-1};
    $('mazeClose').onclick=()=>paper=false;
    $('westSun').onclick=()=>{stage=(stage+1)%3;gn=[15.42,17.66,19.58][stage];Xt.play('tap')};
    $('westShot').onclick=s_;$('westAtlas').onclick=()=>Fh('book');
    addEventListener('keydown',e=>{
      if(worldPoet.active||Xn||garden.active||Vo!=='play'||pad.hidden)return;
      if(panel){
        if(e.code==='Escape'){e.preventDefault();close()}
        e.stopImmediatePropagation();return;
      }
      if(e.code==='KeyE'){e.stopImmediatePropagation();if(!e.repeat)use(sf()>=0&&!path.length&&action!=='concert'?'westExtra':'westAct');return}
      if((paper||action)&&e.code==='Escape'){e.stopImmediatePropagation();close();return}
      if(['arrival','panorama'].includes(action)){close();return}
      if(!path.length&&action!=='concert')return;
      if(path.length&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){close();return}
      if(!['KeyM','KeyH','KeyV','KeyK'].includes(e.code))e.stopImmediatePropagation();
    },true);
    $('gl').addEventListener('pointerdown',()=>{if(action==='arrival'||action==='panorama')close()},true);
    $('walkPad').addEventListener('pointerdown',()=>{if(action==='arrival'||action==='panorama')close()},true);
  }
  return {...w,install,camera,motion,frame,cancel,save,restore,unlocked:()=>state.done};
}

const west=makeWest(Mr);
