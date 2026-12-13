function makeTea13(T){
  const $=k=>document.getElementById(k),{sin,cos,min,max,abs,PI,hypot,exp,atan2}=Math,clamp=(x,l=0,h=1)=>min(h,max(x,l)),v=(x,y,z)=>new T.Vector3(165+x,.76+y,-111+z);
  const key='YuanMing.tea.1',names=['阿蘅','祝伯','阿棠','阿棠'],seasons='春夏秋冬',poems=['梅开春信','荷风晚渡','桂影斜阳','围炉听雪'],varieties=['茉莉花茶','荷叶茶','桂花乌龙','陈皮红茶'];
  const guests=[1,2,0,0],choices=[2,0,3,1],hours=[8.62,14.18,17.34,19.78],times=['晨光','午后','晚霞','月夜'];
  const requests=['阿蘅带来一篓小白花，花苞像珍珠。她想喝一杯有茉莉香的茶。','祝伯刚收了船。扇子上画着一张大圆叶，叶心还有滚动的水珠。','阿棠拍了拍衣袖，细碎的金色小花落了一桌。她说，香气和八月的桂树一样。','阿棠把晒干的橘子皮放到炉边。她想喝一杯带果皮香的红茶。'];
  const replies=['你听，茶壶刚响，窗外的梅树上也传来了一声鸟叫。','这一口有荷塘的清香。等晚风起来，我带你去坐船。','姐姐上回把桂花夹进信里。这回我想请她来，趁热喝一杯。','雪把石阶盖白了。我把脚印留在门口，姐姐和爹一看就能找到我。'];
  const bounds=[[[48,68],[56,76]],[[58,77],[62,82]],[[65,82],[61,78]],[[73,92],[67,85]]];
  const blank=()=>({part:0,heat:0,level:0}),empty=()=>({s:3,h:2,seal:0,rounds:Array.from({length:4},blank)});
  let st=empty(),world,prior,mode='',pause=false,open=0,elapsed=0,auto=false,holding=false,held=0,drop=false,pour=0,left=0,near=false,photo=false,bad=-1,drag=null,stored=true;
  let x=0,z=15.6,yaw=0,pitch=.115,reveal=false,audio=null,noise=null;
  const keys=new Set(),touch=new Map(),row=()=>st.rounds[st.s],save=()=>st;
  const inHouse=()=>z<4.17&&z> -3.88&&abs(x)<5.6,finished=()=>st.seal===15;
  const count=()=>[0,1,2,3].filter(i=>st.seal&(1<<i)).length;
  function write(){try{localStorage.setItem(key,JSON.stringify(st));stored=true}catch{stored=false}}
  function restore(a){
    const ok=(n,k)=>Number.isInteger(n)&&n>=0&&n<=k;
    if(!a||!ok(a.s,3)||!ok(a.h,3)||!ok(a.seal,15)||!Array.isArray(a.rounds)||a.rounds.length!==4)return;
    if(!a.rounds.every((r,i)=>r&&ok(r.part,4)&&[r.heat,r.level].every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&(r.part<4||a.seal&(1<<i))))return;
    st={s:a.s,h:a.h,seal:a.seal,rounds:a.rounds.map(({part,heat,level})=>({part,heat,level}))};write()
  }
  function ready(){
    if(world)return;
    const root=new T.Group(),court=makeTeaCourt13(T),house=makeTeaHouse13(T),set=makeTeaSet13(T);
    set.root.position.z=-.86;
    root.name='听雪茶舍';root.add(court.root,house.root,set.root);root.position.copy(v(0,0,0));an.add(root);
    world={root,court,house,set,people:[]}
  }
  function person(i){
    if(!world.people[i]){
      const o=i===0?makePerson7(T,0):makeActor11(T,i);world.root.add(o.root);o.root.traverse(child=>{if(child.name==='箍绳竹篙')child.visible=false});world.people[i]=o
    }
    return world.people[i]
  }
  function height(){
    if(z<5.66)return 0;
    if(z<8.1)return -.70*(z-5.66)/2.44;
    return max(-.69,mt.ground(x+165,z-111)-.706)
  }
  const sync=()=>we.copy(v(x,height(),z));
  const text=(k,s)=>{if($(k).textContent!==s)$(k).textContent=s};
  // Enter from the garden without replacing the walk controller. If a visitor
  // changes guide settings on the deck, leave a way back out through the doors.
  let localSeat=false,localHour=null;
  const deck=(a,b)=>abs(a)<7.36&&b>=-5.72&&b<5.71||abs(a)<1.94&&b>=5.71&&b<8.1;
  const inside=(a,b)=>deck(a-165,b+111);
  const free=()=>localSeat||!mode&&(!gardenGuides()||inside(we.x,we.z));
  function solid(a,b,r){
    const d=abs(a);
    if(abs(d-7.11)<.105+r&&abs(b)<5.61+r||abs(b+5.57)<.11+r&&d<7.09+r)return true;
    if(abs(b-5.49)<.124+r&&d>1.82-r&&d<7.18+r)return true;
    if(abs(d-1.86)<.11+r&&b>5.52-r&&b<7.92+r)return true;
    if(abs(b+3.9)<.145+r&&d<5.73+r||abs(d-5.6)<.145+r&&abs(b)<4.02+r)return true;
    if(abs(b-3.9)<.17+r&&d>1.53-r&&d<5.72+r)return true;
    return abs(b-4.18)<.12+r&&d<3.34+r&&d<1.657*open+1.62+r&&d>=1.657*open-.01-r
  }
  function floor(a,b){
    a-=165;b+=111;
    if(!deck(a,b)||!free())return null;
    if(solid(a,b,0))return 4.3;
    // The five risers match court.js. Never query mt.ground from its own hook.
    if(b<5.67||abs(a)>1.94)return .76;
    return .76-.142*min(5,1+Math.floor((b-5.67)/.455))
  }
  function blocks(a,b){
    a-=165;b+=111;
    const d=abs(a);
    if(d>7.8||b< -6.4||b>8.2)return false;
    if(!free()||Nt)return d<7.67&&abs(b)<6.37||d<2.37&&b>=6&&b<8.16;
    if(solid(a,b,.24))return true;
    // Low furniture blocks feet, not the third-person line of sight.
    return d<1.6&&abs(b+.86)<1.035||abs(d-4.98)<.67&&abs(b)<1.5||
      hypot(d-3.6,abs(b)-2.81)<.72||hypot(d-2.39,b-5.19)<.59
  }
  function atTable(){
    const dx=max(0,abs(we.x-165)-1.33),dz=max(0,abs(we.z+111.86)-.76);
    return hypot(dx,dz)<1.86&&abs(we.y-.76)<.45&&!ln&&Zn
  }
  function available(){
    return Vo==='play'&&!Xn&&!At&&!Nt&&!Ji&&!ft&&!_t&&Pt<0&&!garden.active&&!cruise.active&&!moon.active&&
      !life.active&&!wild.active&&!kite.active&&!worldPoet.active&&!atelier.active
  }
  function takeTea(){
    if(mode||!near||!available())return;
    if(!free()){enter();return}
    if(!atTable())return;
    // The seated camera is temporary; we, xt, wn and the chosen camera mode
    // stay on the exact tile and bearing from which the tea was selected.
    document.exitPointerLock?.();dc=false;Wo.clear();on.set(0,0,0);palace.hide();
    prior=[Kn.fov,gn,rainLevel.value,garden.season.value];
    localSeat=true;localHour=gn;st.s=garden.season.value;
    st.h=hours.reduce((best,h,i)=>abs(h-gn)<abs(hours[best]-gn)?i:best,0);
    ready();near=false;pt.root.visible=Nn.visible=false;document.body.classList.add('inTea13');
    $('teaUI').hidden=false;$('teaNear').hidden=true;seat()
  }
  function hush(){if(noise){try{noise.stop()}catch{}noise=null}}
  function sound(heat){
    if(!gc)return;
    try{
      hush();audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();
      const rate=audio.sampleRate,b=audio.createBuffer(1,rate*2,rate),a=b.getChannelData(0);
      for(let j=0;j<a.length;j++)a[j]=(Math.random()-.5)*(heat?(j%4093<178?.29:.06):.21+.13*sin(44*j/rate));
      const node=audio.createBufferSource(),filter=audio.createBiquadFilter();
      filter.type='bandpass';filter.frequency.value=heat?620:1460;filter.Q.value=heat?.55:1.31;
      node.buffer=b;node.loop=true;node.connect(filter);filter.connect(audio.destination);node.start();noise=node
    }catch{}
  }
  function release(){
    keys.clear();touch.clear();drag=null;hush();holding=drop=false;left=0;
    $('teaHold').classList.remove('held');for(let b of $('teaKeys').children)b.classList.remove('held')
  }
  function set(m){
    release();auto=photo=pause=false;bad=-1;elapsed=pour=0;mode=m;
    $('teaSheet').hidden=true;$('teaPlay').hidden=m!=='brew';$('teaTrip').hidden=m==='brew';$('teaKeys').hidden=m!=='walk';
    if(!m)return;
    if(m==='brew'&&row().part===4){if(finished())for(let i of [0,1,2])person(i);else person(guests[st.s])}
    hud();camera()
  }
  function enter(){
    if(mode)return;
    document.exitPointerLock?.();dc=false;Wo.clear();moon.cancel();life.cancel();cruise.cancel();wild.cancel();atelier.cancel();kite.cancel();west.cancel();lake.cancel();market.cancel();palace.hide();
    prior=[Kn.fov,gn,rainLevel.value,garden.season.value];
    ready();df(165,-95.3,0);
    if(!gardenGuides()){
      wn=-.061;mi();$i();Xt.play('warp');return;
    }
    gn=hours[st.h];rainLevel.value=0;garden.change(st.s);
    pt.root.visible=Nn.visible=false;world.root.visible=true;document.body.classList.add('inTea13');
    $('teaUI').hidden=false;$('teaNear').hidden=true;
    x=0;z=15.64;yaw=0;pitch=.081;open=0;sync();set('walk');$i();Xt.play('warp')
  }
  function cancel(){
    near=false;$('teaUI').hidden=true;if(!mode)return;
    write();set('');document.body.classList.remove('inTea13');
    Kn.fov=prior[0];Kn.updateProjectionMatrix();gn=prior[1];rainLevel.value=prior[2];
    if(garden.season.value!==prior[3])garden.change(prior[3]);
    pt.root.visible=true;dc=false;
    if(localSeat){localSeat=false;localHour=null;Wo.clear();on.set(0,0,0);return}
    df(165,-95.3,0)
  }
  function change(i){
    write();localHour=null;st.s=i;st.h=[0,2,2,2][i];garden.change(i);gn=hours[st.h];write();set(mode);Xt.play('tap')
  }
  function seat(m='brew'){
    if(localSeat){open=1;set('brew');return}
    x=0;z=2.23;yaw=0;pitch=-.07;open=1;sync();set(m)
  }
  function back(){
    if(pause){pause=false;$('teaSheet').hidden=true;return}
    if(localSeat||mode==='walk'){cancel();return}
    write();seat('walk')
  }
  function main(){
    if(mode==='view'){seat();return}
    if(mode==='walk'){
      if(inHouse()||auto||abs(x)>1.25&&z<5.5){seat();return}
      auto=true;hud();return
    }
    if(mode!=='brew')return;
    const r=row();
    if(r.part===3){
      st.seal|=1<<st.s;r.part=4;write();set('brew');Xt.play('stamp');return
    }
    if(r.part===4){photo=true;return}
    if(r.part===0){bad=4;hud()}
  }
  function choose(i){
    if(pause||mode!=='brew'||row().part!==0)return;
    bad=i;
    if(i===st.s){row().part=1;bad=-1;write();Xt.play('gate')}else Xt.play('tap');
    hud()
  }
  function reset(){
    if(row().part===4){st.rounds[st.s]=blank();write();set('brew');return}
    release();pour=0;
    if(row().part>=2){row().part=2;row().level=0}else row().heat=0;
    write();hud()
  }
  function start(){
    const r=row();if(holding||drop||pause||mode!=='brew'||![1,2].includes(r.part))return;
    if((r.part===1?r.heat:r.level)*100>bounds[st.s][r.part-1][1])reset();
    holding=true;held=0;left=0;drop=false;$('teaHold').classList.add('held');sound(r.part===1)
  }
  function check(){
    const r=row();if(r.part!==1&&r.part!==2)return;
    const val=(r.part===1?r.heat:r.level)*100,[a,b]=bounds[st.s][r.part-1];
    if(Math.round(val)>=a&&Math.round(val)<=b){
      r.part++;Xt.play(r.part===3?'gate':'tap')
    }
    write();hud()
  }
  function stop(){
    if(!holding)return;
    holding=false;$('teaHold').classList.remove('held');hush();
    if(row().part===2&&held<.53){left=.082;drop=true;return}
    if(row().part===1&&held<.17)row().heat=min(1,row().heat+(.17-held)*.252);
    check()
  }
  function brew(dt){
    const r=row();
    if(holding)held+=dt;
    if(holding&&r.part===1)r.heat=min(1,r.heat+dt*.252);
    pour=clamp(pour+dt*(r.part===2&&(holding||drop)?2.29:-2.64));
    if(r.part===2&&pour>.9&&(holding||drop)){
      const delta=drop?min(left,dt*.34):dt*.34;
      r.level=min(1,r.level+delta);
      if(drop&&(left-=delta)<.00001){drop=false;check()}
    }
    if(holding&&(r.part===1?r.heat:r.level)>=1)stop();
    if(r.part===1||r.part===2)meter()
  }
  function meter(){
    const r=row(),fire=r.part===1,[a,b]=bounds[st.s][r.part-1],val=(fire?r.heat:r.level)*100,too=val>b;
    $('teaFill').style.width=$('teaMark').style.left=val+'%';$('teaZone').style.left=a+'%';$('teaZone').style.width=(b-a)+'%';
    text('teaTarget',(fire?'火候':'杯量')+'　'+a+' – '+b+'%');text('teaNow',Math.round(val)+'%');
    text('teaHold',too?'重新按住':holding?val>=a?'现在松开':'继续按住':fire?'按住添火':'按住斟茶');
    text('teaNote',too?(fire?'火太旺了。松开再按，重新添火。':'茶斟多了。松开再按，重新斟一杯。'):val>=a?'到了青色区间，松手就好。':fire?'按住添火，白线进入青色区间就松开。':'按住提壶，杯量到青色区间时松开。')
  }
  function hud(){
    const i=st.s,r=row(),part=r.part;
    text('teaStatus','茶笺　'+count()+' / 4　↗');text('teaPlace',mode==='walk'?'听雪茶舍':poems[i]);
    text('teaHour',times[st.h]+' ▾');text('teaExit',mode==='walk'?'游园':'起身');
    [...$('teaMonths').children].forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(j===i));b.classList.toggle('finished',!!(st.seal&(1<<j)))
    });
    if(mode!=='brew'){
      text('teaWalk',mode==='view'?'拖动画面，静听窗外的四季。':inHouse()?'点茶席入座，或沿着窗边走走。':auto?'正在入舍，方向键可接管。':'沿石阶向前走，拖动画面环顾。');
      text('teaTour',mode==='view'?'回舍内':'赏窗景');text('teaIn',mode==='view'||inHouse()?'围炉煮茶':auto?'直接入座':'沿阶入舍');return
    }
    $('teaArt14').dataset.print14=part===4&&finished()?3:guests[i];
    $('teaPlay').dataset.visit14=part===4?'yes':'no';
    text('teaWho',(part===4&&finished()?'一家人':names[i])+'　·　'+seasons[i]+'日茶约');
    text('teaSeq',['选茶','添火','斟茶','奉茶','茶成'][part]+'　'+min(4,part+1)+'/4');
    text('teaTask',part===4?(finished()?'四时团圆':'茶暖人心'):part===0?'替'+names[i]+'选茶':varieties[i]);
    const control=part===1||part===2;
    $('teaPicks').hidden=part!==0;$('teaControls').hidden=part===0;$('teaHold').hidden=$('teaMeter').hidden=!control;
    $('teaDone').hidden=control;$('teaRetry').disabled=drop;
    text('teaDone',part===3?'奉茶':'收藏茶笺');text('teaRetry',part===4?'再泡一壶':part>1?'重新斟茶':'重新添火');
    if(part===0){
      text('teaNote',bad===4?'点选下方的茶。'+requests[i]:bad>=0?'再想想。'+requests[i]:requests[i]);
      [...$('teaPicks').children].forEach((b,j)=>b.classList.toggle('picked',choices[j]===bad))
    }else if(control)meter();
    else text('teaNote',part===3?'火候刚好，茶也斟好了。请'+names[i]+'来喝一杯吧。':finished()?'四季的茶都齐了。阿蘅掀开帘子，祝伯收好船桨，一家人在窗前相聚。':replies[i])
  }
  function add(tag,s,parent='teaPages'){
    const e=document.createElement(tag);e.textContent=s;$(parent).append(e);return e
  }
  function button(s,fn,gold=false,p='teaFoot'){
    const b=add('button',s,p);b.onclick=fn;if(gold)b.className='gold13';return b
  }
  function sheet(title){
    release();write();pause=true;photo=false;$('teaSheet').hidden=false;$('teaSheet').firstElementChild.scrollTop=0;
    text('teaTitle',title);$('teaPages').replaceChildren();$('teaFoot').replaceChildren()
  }
  function book(){
    sheet('四时茶笺');
    add('p',finished()?'四杯茶，四场相聚。回到任意一季，都能邀一家人合影。':'选一个时节，按客人的口味煮一杯茶。换季会保留每一壶茶的进度。');
    poems.forEach((s,i)=>button((st.seal&(1<<i)?'◆ ':'◇ ')+s+'　·　'+['待选茶','添火中','斟茶中','待奉茶','已赴约'][st.rounds[i].part],()=>{change(i);seat()},false,'teaPages'));
    add('small','方向键或 WASD 走动，拖动环顾，E 入座或奉茶，按住空格添火、斟茶，N 换季。建筑、茶方和故事均为游园创作。'+(stored?'':'当前浏览器未能保存茶笺。'));
    button('继续赴约',()=>{let i=[0,1,2,3].find(j=>!(st.seal&(1<<j)));if(i!==undefined)change(i);seat()},true);
    button('望月阁',()=>{cancel();$('moonMap').click()});button('三园舆图',()=>Fh('book'))
  }
  function record(){
    if(!photo||pause||!mode)return;photo=false;
    const el=di.domElement,w=clamp(el.width,800,1920),h=Math.round(el.height*w/el.width),p=Math.round(w*.026),paper=document.createElement('canvas');
    paper.width=w+p*2;paper.height=h+p+Math.round(w*.146);
    const c=paper.getContext('2d');c.fillStyle='#fff4d9';c.fillRect(0,0,paper.width,paper.height);
    c.drawImage(el,p,p,w,h);c.strokeStyle='#aa8656';c.lineWidth=w*.002;c.strokeRect(p,p,w,h);
    c.fillStyle='#263831';c.font=Math.round(.052*w)+'px KaiTi,STKaiti,serif';
    const gathering=mode==='brew'&&row().part===4&&finished(),title=gathering?'四时团圆':poems[st.s];
    c.fillText(title,p,h+p+.09*w);
    c.fillStyle='#7f4c32';c.font=Math.round(.024*w)+'px KaiTi,STKaiti,serif';c.textAlign='right';
    c.fillText('听雪茶舍　·　'+(mode==='brew'&&row().part>0?varieties[st.s]:seasons[st.s]+'日')+'　 /　'+times[st.h],w+p,h+p+.084*w);
    const data=paper.toDataURL('image/jpeg',.95);
    sheet(title);const image=add('img','');image.src=data;image.alt=title;
    const a=add('a','保存图片','teaFoot');a.className='gold13';a.download='圆明游记·'+title+'.jpg';a.href=data;
    button('回茶舍',back);
    if(!finished())button('下一季',()=>{let i=1;while(st.seal&(1<<((st.s+i)%4)))i++;change((st.s+i)%4);seat()});
    else button('再赏月色',()=>{cancel();$('moonMap').click()})
  }
  function allow(a,b){
    const d=abs(a);
    if(b>16.25||b< -5.08||d>6.67||b>5.12&&d>1.47)return false;
    if(b>3.46&&b<4.68&&d<6.07&&!(d<1.19&&open>.86))return false;
    if(b< -3.35&&b> -4.39&&d<6.03)return false;
    if(b<4.6&&b> -4.4&&d>5.07&&d<6.08)return false;
    if(d>4.11&&d<5.65&&abs(b)<1.54||abs(d-3.6)<.76&&abs(abs(b)-2.81)<.71)return false;
    return !(d<1.68&&abs(b+.86)<1.14)
  }
  function motion(dt){
    if(!mode)return false;
    gn=localHour??hours[st.h];if(pause)return true;elapsed+=dt;
    if(mode==='brew'){brew(dt);return true}
    const down=k=>keys.has(k)||[...touch.values()].includes(k);
    if(mode!=='walk')return true;
    let u=+(down('KeyD')||down('ArrowRight'))- +(down('KeyA')||down('ArrowLeft')),b=+(down('KeyS')||down('ArrowDown'))- +(down('KeyW')||down('ArrowUp'));
    if(u||b)auto=false;
    if(down('KeyQ')||down('KeyR'))yaw+=dt*1.85*(+down('KeyR')- +down('KeyQ'));
    if(auto&&z<3.61&&!inHouse()){seat();return true}
    if(auto){
      u=-x;b=(abs(x)>1.16?4.86:2.23)-z;
      yaw+=atan2(-sin(yaw),cos(yaw))*(1-exp(-6*dt));pitch+=((z<6?-.054:.093)-pitch)*(1-exp(-dt*3));
      if(hypot(x,z-2.23)<.15){seat();return true}
    }else [u,b]=[u*cos(yaw)-b*sin(yaw),u*sin(yaw)+b*cos(yaw)];
    const move=min(1,dt*(auto?3.94:z>6?3.66:2.5)/max(auto?.01:1,hypot(u,b)));
    if(allow(x+u*move,z))x+=u*move;if(allow(x,z+b*move))z+=b*move;sync();return true
  }
  function camera(){
    if(!mode)return false;
    const ratio=Kn.aspect,portrait=ratio<=1,meeting=row().part===4;
    let eye,aim,fov=portrait?79:65,sx=0,sy=0;
    if(mode==='walk'){
      eye=v(x,height()+1.61,z);aim=eye.clone().add(new T.Vector3(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)))
    }else if(mode==='view'){
      eye=v(.22,1.86,-2.13);aim=v(.22+sin(yaw)*3,1.91+pitch*2,-6.45);
      fov=portrait?72:58
    }else{
      const all=meeting&&finished(),d=meeting?all?4.34:3.95:3.02,goal=meeting?-1.74:-.86;
      eye=v(.01,meeting?2.67:2.22,goal+d);aim=v(0,meeting?1.05:1.18,goal);
      if(portrait){
        fov=max(54,2*Math.atan((all?2.09:1.59)/(ratio*d))*180/PI);
        sy=-clamp(($('teaPlay').offsetHeight-112)/innerHeight,.07,.275)
      }else{
        sx=clamp(($('teaPlay').offsetWidth+innerWidth*.065)/innerWidth,.19,.49);
        fov=max(meeting?36:37,2*Math.atan((all?2.14:1.54)/(ratio*d*(.97-sx)))*180/PI)
      }
    }
    Kn.position.copy(eye);Kn.lookAt(aim);Kn.fov=fov;Kn.updateProjectionMatrix();
    if(!photo&&(sx||sy)){Kn.projectionMatrix.elements[8]=sx;Kn.projectionMatrix.elements[9]=sy;Kn.projectionMatrixInverse.copy(Kn.projectionMatrix).invert()}
    return true
  }
  function frame(dt){
    if(!mode){
      const walking=free();
      near=available()&&(walking?atTable():abs(we.x-165)<6.4&&we.z< -89&&we.z> -105);
      if(near)text('teaNear',walking?'入座泡茶　E':'进听雪茶舍　E');
      $('teaUI').hidden=$('teaNear').hidden=!near;
      if(abs(we.x-165)>79||abs(we.z+111)>92||Vo!=='play'){if(world)world.root.visible=false;return}
      ready()
    }else{
      Nn.visible=As.visible=pt.root.visible=false;for(const o of kh)o.visible=false;
      if(mode==='walk'){
        text('teaWalk',inHouse()?'点茶席入座，或沿着窗边走走。':auto?'正在入舍，方向键可接管。':'沿石阶向前走，拖动画面环顾。');
        text('teaIn',inHouse()?'围炉煮茶':auto?'直接入座':'沿阶入舍')
      }
    }
    const s=mode?st.s:garden.season.value,night=clamp(.51-sin((gn-6)*PI/12)*3.4);
    const on=localSeat||(mode?inHouse()||abs(x)<2.8&&z>0&&z<7.52:
      free()&&!_t&&!At&&!Nt&&abs(we.x-165)<3.16&&abs(we.z+106.9)<4.32);
    open=clamp(open+(on?1:-1)*dt*1.8);world.root.visible=true;
    world.house.frame(open,s,night);world.court.frame(Kt,s,night);
    const r=row();world.set.root.scale.setScalar(mode==='brew'&&r.part===4?.74:1);world.set.root.visible=!!mode||Kn.position.distanceToSquared(world.root.position)<850;
    if(world.set.root.visible)world.set.frame(Kt,s,r.heat,pour,r.level);
    const show=mode==='brew'&&r.part===4;
    for(const [i,o] of world.people.entries()){
      if(!o)continue;
      o.root.visible=show&&(finished()||i===guests[s]);if(!o.root.visible)continue;
      o.root.position.set(finished()?[0,-1.13,1.13][i]:.06,0,-2.08);
      o.root.rotation.y=finished()?[0,.22,-.22][i]:0;
      o.update(Kt+i,0,+(elapsed<4.2&&i===guests[s]),.94,elapsed<2.25?1:0)
    }
  }
  function install(unlock){
    try{const a=localStorage.getItem(key);if(a)restore(JSON.parse(a))}catch{}
    cast14.install();$('teaGo').hidden=false;$('teaGo').onclick=()=>{unlock();enter()};$('teaMap').onclick=enter;$('teaNear').onclick=takeTea;
    $('teaBook').onclick=book;$('teaClose').onclick=$('teaExit').onclick=back;
    $('teaHour').onclick=()=>{localHour=null;st.h=(st.h+1)%4;gn=hours[st.h];write();text('teaHour',times[st.h]+' ▾')};
    $('teaShot').onclick=()=>{photo=true};
    $('teaTour').onclick=()=>{seat(mode==='view'?'walk':'view');if(mode==='view')pitch=0};
    $('teaIn').onclick=$('teaDone').onclick=main;$('teaRetry').onclick=reset;
    choices.forEach(i=>button(varieties[i],()=>choose(i),false,'teaPicks'));
    [...$('teaMonths').children].forEach((b,i)=>b.onclick=()=>change(i));
    const hold=$('teaHold');
    hold.onpointerdown=e=>{e.preventDefault();hold.setPointerCapture(e.pointerId);start()};
    hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=stop;
    hold.oncontextmenu=e=>e.preventDefault();hold.onclick=e=>{if(e.detail===0){start();stop()}};
    for(const b of $('teaKeys').children){
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);b.classList.add('held')};
      b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{touch.delete(e.pointerId);b.classList.remove('held')}
    }
    const look=$('teaLook');
    look.onpointerdown=e=>{look.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,yaw,pitch]};
    look.onpointermove=e=>{
      if(e.pointerId!==drag?.[0]||mode==='brew'||pause)return;
      const u=drag[1]-e.clientX,h=e.clientY-drag[2];
      if(hypot(u,h)>8)auto=false;
      yaw=drag[3]+u*3.37/min(innerWidth,innerHeight);
      pitch=clamp(drag[4]+h*2.24/innerHeight,-1.32,1.4);
      if(mode==='view'){yaw=clamp(yaw,-1.48,1.48);pitch=clamp(pitch,-.82,1.02)}
    };
    look.onpointerup=e=>{
      if(e.pointerId!==drag?.[0]||hypot(e.clientX-drag[1],e.clientY-drag[2])>7||mode!=='walk'||pause)return;
      if(!inHouse()){if(abs(x)<1.4&&cos(yaw)>.7)main();return}
      const ray=new T.Raycaster();camera();Kn.updateMatrixWorld();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},Kn);
      if(ray.intersectObjects(world.set.root.children,true).length)seat()
    };
    look.onlostpointercapture=()=>drag=null;
    addEventListener('blur',()=>{if(mode){release();write()}});
    addEventListener('keyup',e=>{keys.delete(e.code);if(mode&&e.code==='Space')stop()},true);
    addEventListener('keydown',e=>{
      const k=e.code;
      if(!mode){if(near&&k==='KeyE'&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();takeTea()}return}
      e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey||e.altKey||k==='Tab'||k==='Enter')return;
      e.preventDefault();if(e.repeat)return;
      if(k==='Escape'){back();return}
      if(k==='KeyH'){if(pause)back();else book();return}
      if(k==='KeyM'){Fh('book');return}
      if(pause)return;
      if(k==='KeyN')change((st.s+1)%4);
      else if(k==='KeyK')photo=true;
      else if(k==='Space'&&mode==='brew'&&[1,2].includes(row().part))start();
      else if(k==='KeyE'||k==='Space')main();
      else if(/^Digit[1-4]$/.test(k))choose(choices[+k.slice(-1)-1]);
      else if(mode==='walk')keys.add(k)
    },true)
  }
  return {install,motion,camera,frame,record,save,restore,cancel,floor,inside,blocks,get active(){return !!mode}}
}
