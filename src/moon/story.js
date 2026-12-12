function makePenglai12(T){
  const $=id=>document.getElementById(id),{PI,abs,sin,cos,hypot,min,max,exp,atan2}=Math,V=(...a)=>new T.Vector3(...a);
  const clip=(v,a,b)=>max(a,min(v,b)),mod=n=>(n%8+8)%8,delta=(a,b)=>atan2(sin(b-a),cos(b-a));
  const key='YuanMing.moon.1',keys=new Set(),hands=new Map(),hours=[17.36,20.15,8.14],sky=['黄昏','夜色','清晨'];
  const names=['金铜浑仪','青玉莲灯','山水转心瓶','海上生明月'],places=[[-4.17,-2.23,.58],[4.17,-2.23,-.58],[-5.23,1.62,PI/2],[0,-4.35,0]];
  const effects=[[[1,0],[0,1]],[[1,1],[0,1]],[[1,-1],[1,2]]];
  const rules=['金轮转金星，玉轮转青珠。','金轮带着青珠转，玉轮只转青珠。','金轮让两星反向各走一格，玉轮让金星走一格、青珠走两格。'];
  const lore=['一颗星亮了。阿棠把它描在了纸鸢上。','莲灯映出半轮明月，湖心的水也亮了。','瓶里的山水动了。山那边，有人撑着船。'];
  const initial=()=>({rings:[[6,7],[5,3],[3,4]],hour:0,seen:false,wishes:0});
  const wishes=['常相见','岁平安','好前程'];
  let wish=0,flight=false;
  let st=initial(),world,stored=true,mode='',x=0,z=22,yaw=0,pitch=.136,prior,auto=false,drag=null,photo=false,pause=false,which=-1,step=0;
  let opened=0,fill=0,retreat=0,cue='',quiet=0,guide=false,near=false,journal=[],timer=0;
  const angles=[0,0,0],draw=[0,0],done=i=>st.rings[i].every(n=>n===0),count=()=>+done(0)+done(1)+done(2);
  const save=()=>st,write=()=>{try{localStorage.setItem(key,JSON.stringify(st));stored=true}catch{stored=false}};
  function restore(d){
    if(!d||!Array.isArray(d.rings)||d.rings.length!==3||!d.rings.every(a=>Array.isArray(a)&&a.length===2&&a.every(v=>Number.isInteger(v)&&v>=0&&v<8))||![0,1,2].includes(d.hour)||typeof d.seen!=='boolean')return;
    st={rings:d.rings.map(a=>a.slice()),hour:d.hour,seen:d.seen,wishes:Number.isInteger(d.wishes)?d.wishes&7:0};fill=count();write()
  }
  function ready(){
    if(world)return;
    const root=new T.Group(),house=makeMoonHouse12(T),wall=makeMoonDial12(T),relics=makeRelics12(T);
    root.name='望月阁';root.rotation.y=-PI/2;root.position.set(146,1.1,-270);
    root.add(makeMoonWalk12(T),house.root,wall.root,...relics.roots);
    wall.root.position.set(0,2.26,-4.361);
    relics.roots.forEach((o,i)=>{const [a,b,r]=places[i];o.position.set(a,0,b);o.rotation.y=r;angles[i]=-st.rings[i][0]*PI/4});
    world={root,house,wall,relics,lamp:makeWish12(T,wishes)};root.visible=false;an.add(root)
  }
  const pos=(a,b,c)=>V(146-c,b+1.1,a-270),sync=()=>we.copy(pos(x,moonHeight12(z),z));
  function clear(){
    keys.clear();hands.clear();drag=null;
    for(const b of $('moonWheel').children)b.classList.remove('held')
  }
  function set(m){
    clear();auto=false;pause=false;guide=false;photo=false;quiet=0;timer=0;mode=m;world.lamp.root.visible=m==='wish';
    $('moonSend').hidden=m!=='view'&&m!=='memory'||count()<3&&m!=='memory';$('moonHour').hidden=m==='wish';
    $('moonPuzzle').hidden=m!=='gear';$('moonWheel').hidden=m!=='walk';$('moonTrip').hidden=m==='gear';
    $('moonSheet').hidden=true;$('moonTags').hidden=m!=='walk';$('moonOut').textContent=m==='walk'?'游园':'放下';
    if(m){camera();hud()}
  }
  function enter(fromBoat=false){
    if(mode)return;
    if(fromBoat===true){st.hour=1;write()}
    document.exitPointerLock?.();dc=false;Wo.clear();life.cancel();cruise.cancel();wild.cancel();atelier.cancel();kite.cancel();west.cancel();lake.cancel();market.cancel();palace.hide();
    prior=[Kn.fov,gn,rainLevel.value];ready();cruise.atIsland();rainLevel.value=0;gn=hours[st.hour];
    df(124,-290,PI);pt.root.visible=false;Nn.visible=false;world.root.visible=true;
    retreat=0;x=0;z=21.85;yaw=0;pitch=.157;opened=0;fill=count();step=0;which=-1;
    document.body.classList.add('inMoon');$('moonUI').hidden=false;$('moonNear').hidden=true;
    set('walk');sync();$i();Xt.play('warp')
  }
  function cancel(){
    $('moonUI').hidden=true;near=false;
    if(!mode)return;
    set('');document.body.classList.remove('inMoon');Kn.fov=prior[0];Kn.updateProjectionMatrix();gn=prior[1];rainLevel.value=prior[2];pt.root.visible=true;dc=false;
    df(124,-290,PI)
  }
  const boat=()=>{cancel();cruise.board()};
  const next=()=>{let n=0;while(n<3&&done(n))n++;return n};
  function outside(){return abs(x)>6.44||z>4.74||z< -4.4}
  function back(){
    if(pause){pause=false;$('moonSheet').hidden=true;return}
    if(mode==='walk'){cancel();return}
    set('walk')
  }
  function center(){retreat=0;
    x=0;z=2.37;yaw=0;pitch=.06;opened=1;sync();set('walk')
  }
  function examine(i){
    if(outside()){center();return}
    retreat=0;which=i;step=0;journal=[];
    if(i===3){
      if(count()===3){st.seen=true;write();Xt.play('warp')}
      set('view');return
    }
    draw[0]=st.rings[i][0]*PI/4;draw[1]=st.rings[i][1]*PI/4;
    set('gear');gearText()
  }
  function pickWish(){
    sheet('把心愿捎给月亮');
    item('p','阿棠提来三盏纸灯。她想让湖对岸的家人知道，自己在这儿等他们。你想点亮哪一盏？');
    wishes.forEach((s,i)=>act((st.wishes&(1<<i)?'◆　':'◇　')+s+'　·　'+['明年此夜，一家人再聚。','顺风顺水，平安到家。','书卷常开，心愿有成。'][i],()=>{
      wish=i;flight=false;world.lamp.paint(i);gn=20.15;set('wish')
    },false,'moonPages'));
    item('small','已经寄出 '+[0,1,2].filter(i=>st.wishes&(1<<i)).length+' / 3 种祝愿。');
  }
  function main(){
    if(mode==='wish'){
      if(flight){photo=true;return}
      flight=true;timer=0;st.wishes|=1<<wish;st.seen=true;write();Xt.play('warp');hud();return
    }
    if(mode==='walk'&&retreat){boat();return}
    if(mode==='gear'){if(done(which))examine(next());return}
    if(mode==='view'||mode==='memory'){
      if(mode==='memory'||count()===3)photo=true;else examine(next());
      return
    }
    if(outside()){
      if(auto||z<5.7||abs(x)>5.9||z<7.4&&abs(x)>1.4){center();return}
      auto=true;quiet=0;return
    }
    examine(next())
  }
  function returnTo(){
    if(mode==='wish'){pickWish();return}
    if(mode!=='walk'){back();return}
    if(z<4.6&&!outside()){x=0;z=2.45;yaw=PI;pitch=.015;opened=1;sync();auto=false;quiet=2.7;cue='沿灯桥往回走，或直接登舟';retreat=1;return}
    boat()
  }
  function text(id,s){let el=$(id);if(el.textContent!==s)el.textContent=s}
  function hud(){
    const walk=mode==='walk',n=next(),out=outside(),complete=mode==='memory'||count()===3;
    text('moonCount','蓬岛游记　'+count()+' / 3　↗');
    if(mode==='wish'){
      text('moonTitle',wishes[wish]);text('moonReturn','换一盏');
      text('moonAction',flight?'收藏月色':'放飞愿灯');
      text('moonHint',flight?st.wishes===7?'三愿齐聚，明年此夜再相见。':'愿这盏灯，照亮归家路。':'一盏纸灯，寄往湖的另一边。');
      text('moonOut','回阁');return
    }
    text('moonTitle',mode==='gear'?names[which]:mode==='memory'?'月满福海':mode==='view'?['一弯新月','月出东山','月照莲池','月满福海'][count()]:z>7.6?'灯桥望月':out?'临水回廊':'望月阁');
    text('moonHour',sky[st.hour]+' ▾');
    if(mode==='gear')return;
    let label=out?auto?'直接入阁':'沿桥入阁':complete?'赏满月':'找'+names[n];
    let hint=out?auto?'正向阁中走去　·　方向键可接管':'拖动画面环顾，按住方向键行走':complete?'三件器物已点亮，画里有鹤飞过':'轻点器物，找回失落的月光';
    if(!walk){
      label=complete?'收藏月色':'找'+names[n];
      hint=complete?'海上生明月，天涯共此时。':'还差'+(3-count())+'件器物，画中月才会圆。'
    }
    if(walk&&retreat){label='登画舫';hint='沿灯桥走回码头，或直接登舟'}
    text('moonHint',quiet>0?cue:hint);text('moonAction',label);
    text('moonReturn',walk?retreat?'回阁中':out?'登舟':'去门口':'回阁中')
  }
  function stepGear(i){
    if(done(which)||pause)return;
    journal.push(st.rings[which]);if(journal.length>200)journal.shift();
    st.rings[which]=st.rings[which].map((v,j)=>mod(v+effects[which][i][j]));step++;guide=false;
    Xt.play(done(which)?'stamp':'tap');write();gearText();hud()
  }
  // Search all 64 pairs of dial positions. Only reveal a single shortest move.
  function clue(){
    const q=[[...st.rings[which],-1,0]],seen=new Set();
    for(let i=0;i<q.length;i++){
      let [a,b,first,n]=q[i],s=8*a+b;
      if(!s)return '先转'+(first?'玉轮':'金轮')+'，最快还需 '+n+' 步。';
      if(seen.has(s))continue;seen.add(s);
      effects[which].forEach(([u,v],j)=>q.push([mod(a+u),mod(b+v),n?first:j,n+1]))
    }
  }
  function gearText(){
    const solved=done(which);
    text('moonTask',solved?'月光归位':'双星对准正上方');
    text('moonRule',solved?lore[which]:guide?clue():rules[which]);
    text('moonGearA',solved?count()===3?'赏满月':'下一件':'转金轮');
    $('moonGearB').hidden=$('moonTip').hidden=$('moonUndo').hidden=solved;
    $('moonUndo').disabled=!journal.length;text('moonTip',guide?'看规则':'提示');
    text('moonExit','放下')
  }
  function dial(dt){
    const c=$('moonDial').getContext('2d'),p=st.rings[which];
    c.clearRect(0,0,384,384);c.save();c.translate(192,194);
    function arc(x,y,r,color,line=0){
      c.beginPath();c.arc(x,y,r,0,2*PI);if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
    }
    arc(0,0,178,'#102b37');arc(0,0,173,'#dbad698c',2);
    for(let i=0;i<64;i++){
      const ang=i*PI/32;c.save();c.rotate(ang);c.fillStyle=i%8?'#9a8969':'#ffd18b';c.fillRect(-1.5,-167,3,i%8?6:12);c.restore()
    }
    c.fillStyle='#ffebb12b';c.beginPath();c.moveTo(0,0);c.lineTo(-29,-178);c.lineTo(29,-178);c.closePath();c.fill();
    for(let j of [0,1]){
      const color=j?'#99ffe4':'#ffce71',r=j?91:139;
      arc(0,0,r,color,2.4);
      for(let k=0;k<8;k++)arc(r*sin(k*PI/4),-r*cos(k*PI/4),k?5:18,k?color:'#fff3dc',k?0:3);
      draw[j]+=delta(draw[j],p[j]*PI/4)*(1-exp(-19*dt));
      c.save();c.rotate(draw[j]);c.translate(0,-r);c.shadowColor=color;c.shadowBlur=16;
      if(j)arc(0,0,13,color);
      else{c.beginPath();for(let i=0;i<16;i++){const r=i%2?8:21;c.lineTo(sin(i*PI/8)*r,-cos(i*PI/8)*r)}c.closePath();c.fillStyle=color;c.fill()}
      c.restore()
    }
    arc(0,0,49,'#ffdc8f');if(!done(which))arc(14,-8,45,'#112d38');
    c.restore()
  }
  function sheet(s){
    clear();pause=true;auto=false;$('moonSheet').hidden=false;$('moonSheet').querySelector('article').scrollTop=0;
    text('moonHeading',s);$('moonPages').replaceChildren();$('moonFoot').replaceChildren()
  }
  function item(tag,label,parent='moonPages'){
    const p=document.createElement(tag);p.textContent=label;$(parent).append(p);return p
  }
  function act(label,fn,gold=false,parent='moonFoot'){
    const b=item('button',label,parent);b.onclick=fn;if(gold)b.className='lit12';return b
  }
  function book(){
    sheet(count()===3?'月满福海':'一轮月，三道谜');
    item('p',count()===3?'画里的月亮圆了。点「赏月」看白鹤掠过湖面，还能放飞一盏愿灯。':'阿棠说，月光藏在三件器物里。把金星和青珠都转到顶端的白圈里。');
    names.slice(0,3).forEach((s,i)=>act((done(i)?'◆　':'◇　')+s+'　·　'+['寻星','照莲','转山河'][i],()=>{retreat=0;center();examine(i)},false,'moonPages'));
    item('small','按住方向键或 WASD 行走，拖动环顾。E 互动，H 看游记，N 换时辰，M 开舆图。望月阁和故事为游园创作。'+(stored?'':'浏览器未能保存本轮进度。'));
    act('赏月',()=>{retreat=0;center();examine(3)},true);act('登画舫',boat);act('三园舆图',()=>Fh('book'));
    const seasonButton=act('换季 · '+'春夏秋冬'[garden.season.value],()=>{garden.advance();seasonButton.textContent='换季 · '+'春夏秋冬'[garden.season.value]});
    if(count()===3)act('去煮茶',()=>{cancel();$('teaMap').click()});
    if(count()===3)act('再解一次',()=>{
      sheet('重开三道谜');item('p','本次的机关会复原，已获得的满月纪念和其他游园进度都会保留。');
      act('开始新一轮',()=>{let h=st.hour,w=st.wishes;st=initial();st.hour=h;st.wishes=w;st.seen=true;for(let i=0;i<3;i++){
        let a=1+Math.floor(4*Math.random()),b=1+Math.floor(4*Math.random());
        st.rings[i]=[0,1].map(k=>mod(-effects[i][0][k]*a-effects[i][1][k]*b))
      }write();retreat=0;center()},true);act('先不重开',book)
    })
    else if(st.seen)act('重温满月',()=>{retreat=0;center();which=3;set('memory')})
  }
  function record(){
    if(!photo||pause||!mode)return;
    if((mode==='view'||mode==='memory')&&fill<(mode==='memory'?3:count())-.01)return;
    photo=false;
    const el=di.domElement,w=clip(el.width,800,1920),h=Math.round(w*el.height/el.width),pad=Math.round(w*.024);
    const paper=document.createElement('canvas');paper.width=w+2*pad;paper.height=h+pad+Math.round(w*.14);
    const c=paper.getContext('2d');c.fillStyle='#122f37';c.fillRect(0,0,paper.width,paper.height);
    c.drawImage(el,pad,pad,w,h);c.strokeStyle='#ecbc74';c.lineWidth=w*.002;c.strokeRect(pad,pad,w,h);
    c.fillStyle='#ffe3a6';c.font=''+Math.round(w*.049)+'px KaiTi, STKaiti, serif';
    const name=mode==='wish'?(st.wishes===7?'三愿齐聚':wishes[wish]):mode==='memory'||mode==='view'&&count()===3?'月满福海':$('moonTitle').textContent;
    c.fillText(name,pad,h+pad+w*.088);c.textAlign='right';c.font=''+Math.round(w*.022)+'px KaiTi, STKaiti, serif';
    c.fillText('圆明游记　·　蓬岛瑶台　 /　'+(mode==='wish'?'月夜':sky[st.hour]),pad+w,h+pad+w*.084);
    const data=paper.toDataURL('image/jpeg',.95);
    sheet('月色留笺');const img=item('img','');img.src=data;img.alt=name;
    const a=item('a','保存图片','moonFoot');a.href=data;a.download='圆明游记·'+name+'.jpg';
    act('继续游览',back);act('登画舫',boat)
  }
  function allow(a,b){
    const d=abs(a);
    if(b>7.16)return b<22.94&&d<1.49;
    if(b< -7.13||d>8.08)return false;
    if((b>3.96&&b<5.34&&d<6.97)&&!(d<1.39&&opened>.89))return false;
    if(b< -3.78&&b> -5.08&&d<6.96)return false;
    if(d>5.93&&d<7.04&&b> -5.08&&b<5.32)return false;
    for(const [u,v,r] of places.slice(0,3)){
      if(abs((a-u)*cos(r)-(b-v)*sin(r))<1.38&&abs((a-u)*sin(r)+(b-v)*cos(r))<.91)return false
    }
    return true
  }
  function motion(dt){
    if(!mode)return false;
    gn=mode==='wish'?20.15:hours[st.hour];if(pause)return true;timer+=dt;quiet-=dt;
    if(mode!=='walk')return true;
    const down=c=>keys.has(c)||Array.from(hands.values()).includes(c);
    let u=+(down('KeyD')||down('ArrowRight'))- +(down('KeyA')||down('ArrowLeft')),v=+(down('KeyS')||down('ArrowDown'))- +(down('KeyW')||down('ArrowUp'));
    if(u||v)auto=false;
    if(down('KeyQ')||down('KeyR'))yaw+=dt*1.85*(+down('KeyR')- +down('KeyQ'));
    const ux=u*cos(yaw)-v*sin(yaw),uz=v*cos(yaw)+u*sin(yaw);
    if(auto){
      u=-x;v=z>7.16?max(-1.7,2.37-z):abs(x)>1.23?6.27-z:2.37-z;

      yaw+=delta(yaw,0)*(1-exp(-dt*4));pitch+=((z<7?.06:.12)-pitch)*(1-exp(-dt*4));
      if(hypot(x,z-2.37)<.17){center();return true}
    }else{u=ux;v=uz}
    const dist=hypot(u,v),speed=dt*(auto?4.64:z>7.18?4.26:2.9)/max(auto?.001:1,dist);
    if(dist>.001){
      const m=min(1,speed);
      if(allow(x+u*m,z))x+=u*m;if(allow(x,z+v*m))z+=v*m;sync()
    }
    if(z>5.52||abs(delta(yaw,0))<1.4)retreat=0;
    return true
  }
  function camera(){
    if(!mode)return false;
    let fov=Kn.aspect<1?79:67,sx=0,sy=0,eye,aim;
    if(mode==='wish'){
      eye=V(126.5,2.38,-254.11);
      aim=V(146,6.21,-275.8);fov=Kn.aspect<1?78:64
    }else if(mode==='walk'){
      eye=pos(x,1.64+moonHeight12(z),z);aim=eye.clone().add(V(cos(yaw)*cos(pitch),sin(pitch),sin(yaw)*cos(pitch)))
    }else{
      const gear=mode==='gear',[a,b,r]=places[gear?which:3],portrait=Kn.aspect<=1;
      let d=gear?2.86:4.54;
      fov=gear?portrait?max(44,2*Math.atan(.96/(d*Kn.aspect))*180/PI):48:portrait?max(52,2*Math.atan(2.45/(d*Kn.aspect))*180/PI):55;
      if(gear){
        if(portrait)sy=-min(.324,($('moonPuzzle').offsetHeight+18)/innerHeight);
        else sx=clip(($('moonPuzzle').offsetWidth+innerWidth*.07)/innerWidth,.18,.5);
      }
      eye=pos(a+sin(r)*d,gear?1.79:2.07,b+cos(r)*d);aim=pos(a,gear?1.24:2.19,b)
    }
    Kn.position.copy(eye);Kn.lookAt(aim);Kn.fov=fov;Kn.updateProjectionMatrix();
    if(sx||sy){Kn.projectionMatrix.elements[8]=sx;Kn.projectionMatrix.elements[9]=sy;Kn.projectionMatrixInverse.copy(Kn.projectionMatrix).invert()}
    return true
  }
  function tags(){
    Kn.updateMatrixWorld();
    for(const [i,b] of [...$('moonTags').children].entries()){
      let [a,d]=places[i];b.hidden=true;
      if(outside()||pause)continue;
      const p=pos(a,i===3?3.81:2.43,d).project(Kn);
      if(abs(p.x)>.845||p.y>.67||p.y<-.54||p.z>=1||p.z<=0)continue;
      b.hidden=false;b.style.left=(p.x+1)*50+'%';b.style.top=(1-p.y)*50+'%';
      const t=(i<3&&done(i)?'✓ ':'')+(i===3?'赏月':names[i]);if(b.textContent!==t)b.textContent=t
    }
  }
  function frame(dt){
    if(!mode){
      near=Vo==='play'&&!Xn&&!At&&!Nt&&!Ji&&!ft&&!_t&&Pt<0&&!garden.active&&!cruise.active&&!wild.active&&!life.active&&!kite.active&&!worldPoet.active&&!atelier.active&&abs(we.x-124)<5&&we.z> -297&&we.z< -252;
      $('moonUI').hidden=$('moonNear').hidden=!near;
      if(!cruise.active&&!near&&(abs(we.x-146)>82||abs(we.z+270)>75)){
        if(world)world.root.visible=false;return
      }
      if(!world&&we.z> -164)return;
      ready()
    }else{
      Nn.visible=As.visible=pt.root.visible=false;for(const o of kh)o.visible=false;
      hud();if(mode==='walk')tags();if(mode==='wish')world.lamp.frame(timer,flight,Kn.aspect);if(mode==='gear')dial(dt)
    }
    world.root.visible=true;
    const show=!!mode&&(!outside()||z>0&&z<9.14&&abs(x)<3.2);
    opened=clip(opened+(show?1:-1)*dt*1.84,0,1);
    const target=mode==='memory'?3:count();fill+=clip(target-fill,-dt*.9,dt*.82);
    world.house.frame(opened,clip(.52-sin((gn-6)*PI/12)*3.5,0,1));
    world.wall.frame(Kt,fill);
    for(let i=0;i<3;i++)angles[i]+=delta(angles[i],-st.rings[i][0]*PI/4)*(1-exp(-16*dt));
    world.relics.frame(Kt,angles,[done(0),done(1),done(2)])
  }
  function select(e){
    if(mode==='wish'&&!flight&&!pause){main();return}
    if(mode!=='walk'||pause)return;
    if(outside()){if(z>5.24&&abs(x)<1.5&&abs(delta(yaw,0))<.8)main();return}
    const ray=new T.Raycaster();camera();Kn.updateMatrixWorld();world.root.updateMatrixWorld(true);
    ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},Kn);
    const hit=ray.intersectObjects([...world.relics.roots,world.wall.root],true)[0];
    if(!hit){
      // Gaps between armillary bands and lantern petals should also accept touches.
      let n=-1,d=Infinity;
      for(let j=0;j<3;j++){
        const p=pos(places[j][0],1.55,places[j][1]),near=ray.ray.closestPointToPoint(p,V());
        if(near.distanceToSquared(p)>.71**2||near.distanceToSquared(Kn.position)<.1)continue;
        const l=near.distanceToSquared(Kn.position);if(l<d){d=l;n=j}
      }
      if(n>=0)examine(n);return
    }
    for(let parent=hit.object;parent;parent=parent.parent){
      const n=[...world.relics.roots,world.wall.root].indexOf(parent);
      if(n>=0){examine(n);return}
    }
  }
  function install(unlock){
    try{const v=localStorage.getItem(key);if(v)restore(JSON.parse(v))}catch{}
    $('moonGo').hidden=false;$('moonGo').onclick=()=>{unlock();enter()};$('moonMap').onclick=$('moonNear').onclick=enter;
    $('moonSend').onclick=pickWish;
    $('moonHour').onclick=()=>{st.hour=(st.hour+1)%3;gn=hours[st.hour];write();hud()};
    $('moonPhoto').onclick=()=>{photo=true};$('moonBook').onclick=book;
    $('moonBack').onclick=$('moonExit').onclick=$('moonOut').onclick=back;
    $('moonAction').onclick=main;$('moonReturn').onclick=()=>retreat&&mode==='walk'?center():returnTo();
    $('moonGearA').onclick=()=>done(which)?main():stepGear(0);$('moonGearB').onclick=()=>stepGear(1);
    $('moonUndo').onclick=()=>{if(journal.length&&!done(which)){st.rings[which]=journal.pop();step--;guide=false;write();gearText()}};
    $('moonTip').onclick=()=>{guide=!guide;gearText()};
    $('moonDial').onclick=e=>{const r=$('moonDial').getBoundingClientRect();stepGear(hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)/r.width>.30?0:1)};
    names.forEach((s,i)=>act(s,()=>examine(i),false,'moonTags'));
    for(const b of $('moonWheel').children){
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hands.set(e.pointerId,b.dataset.k);b.classList.add('held')};
      b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{hands.delete(e.pointerId);b.classList.remove('held')}
    }
    const l=$('moonLook');
    l.onpointerdown=e=>{l.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,yaw,pitch]};
    l.onpointermove=e=>{
      if(e.pointerId!==drag?.[0]||mode!=='walk'||pause)return;
      const d=drag[1]-e.clientX,h=e.clientY-drag[2];
      if(hypot(d,h)>8)auto=false;
      yaw=drag[3]+d*3.3/min(innerWidth,innerHeight);
      pitch=clip(drag[4]+h*2.42/innerHeight,-1.35,1.47)
    };
    l.onpointerup=e=>{if(e.pointerId===drag?.[0]&&hypot(e.clientX-drag[1],e.clientY-drag[2])<7)select(e)};
    l.onlostpointercapture=()=>drag=null;
    addEventListener('blur',clear);addEventListener('keyup',e=>keys.delete(e.code),true);
    addEventListener('keydown',e=>{
      if(!mode)return;
      e.stopImmediatePropagation();const k=e.code;if(e.altKey||e.metaKey||e.ctrlKey||k==='Tab'||k==='Enter')return;
      e.preventDefault();if(e.repeat)return;
      if(k==='Escape'){back();return}
      if(k==='KeyM'){Fh('book');return}
      if(k==='KeyH'){if(pause)back();else book();return}
      if(pause)return;
      if(k==='KeyN'&&mode!=='wish')$('moonHour').click();else if(k==='KeyK')photo=true;
      else if(k==='KeyE'||k==='Space')main();
      else if(mode==='gear'){
        if(k==='ArrowLeft'||k==='Digit1')$('moonGearA').click();
        if(k==='ArrowRight'||k==='Digit2')stepGear(1);
        if(k==='KeyZ')$('moonUndo').click();
        if(k==='KeyT')$('moonTip').click()
      }else if(mode==='walk')keys.add(k)
    },true)
  }
  return {install,enter,cancel,motion,camera,frame,record,save,restore,get active(){return !!mode},get wishing(){return mode==='wish'},inWater(a,b){return abs(b+270)<8.83&&abs(a-146)<7.93||abs(b+270)<2.27&&a>125.85&&a<139}}
}

const moon=makePenglai12(Mr);
