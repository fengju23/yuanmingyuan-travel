function createPalaces(T){
  const $=id=>document.getElementById(id);
  const halls=parkHalls, stroll=createLakeWalk(T);
  const prints=createWoodprint(), ensemble=createEnsemble(T);
  const ateliers=halls.filter(h=>h.art);
  let lastArtSeason=-1;
  const blossoms=['海棠','荷风','丹桂','寒梅'];
  const verses=['春风拂槛，海棠初绽','夏风过水，荷香满袖','秋月照庭，金桂飘香','冬雪压枝，梅蕊先开'];
  const flowersX=[-12.65,-6.98,6.98,12.65];
  const radii=[149,294,421];
  const scroll=$('scrollGame');
  const angles=[2,5,6];
  const key='YuanMing.paint.1';
  let light,paintings,flowers,inside=null,selected=null,preview=false,acquired=0,lastPrompt='',priorInside=null;
  let mobileAction=null,look=null,stickId=null,navSprint=false,route=false;
  let desk='',station='',still=0,dismissed=false;
  const stick={x:0,z:0};
  const isTouch=()=>navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
  const solved=()=>angles.every(n=>n===0);
  const complete=()=>solved()&&acquired===15;
  const save=()=>({rings:angles.slice(),flowers:acquired,prints:prints.save(),music:ensemble.save(),axis:stroll.save(),peony:stroll.peony.save(),bitong:stroll.bitong.save(),ciyun:stroll.ciyun.save(),qin:stroll.qin.save()});
  function persist(){try{localStorage.setItem(key,JSON.stringify(save()))}catch{}}
  function restore(data,startup=false){
    if(!Array.isArray(data?.rings)||data.rings.length!==3||!data.rings.every(i=>Number.isInteger(i)&&i>=0&&i<8))return;
    angles.splice(0,3,...data.rings);
    acquired=Number.isInteger(data.flowers)&&data.flowers>=0&&data.flowers<=15?data.flowers:0;
    if(!startup&&data.prints)prints.restore(data.prints);
    if(!startup&&data.music)ensemble.restore(data.music);
    if(!startup&&data.axis)stroll.restore(data.axis);
    if(!startup&&data.peony)stroll.peony.restore(data.peony);
    if(!startup&&data.qin)stroll.qin.restore(data.qin);
    if(!startup&&data.ciyun)stroll.ciyun.restore(data.ciyun);
    if(!startup&&data.bitong)stroll.bitong.restore(data.bitong);
    lastPrompt='';persist();
  }
  function local(h,x,z){return [(x-h.x)/h.scale,(z-h.z)/h.sz]}
  function nearest(x,z){
    for(const h of halls)if(Math.abs(x-h.x)<18&&Math.abs(z-h.z)<10)return h;
    return null;
  }
  function height(x,z){
    const h=nearest(x,z);if(!h)return stroll.height(x,z);
    const [a,c]=local(h,x,z);
    const w=Math.abs(a),d=Math.abs(c);
    if(w<1.65&&c>5.48&&c<6.88)return h.base+.036;
    if(w>=15.96||d>=6.1)return null;
    if(w>14.38||d>5.55)return h.base+5;
    if((Math.abs(w-4.61)<.39||Math.abs(w-10.92)<.39)&&Math.abs(d-3.62)<.39)return h.base+5;
    if(h.art){
      if(h.art==='music'){
        if((w<3.8&&Math.abs(c+3.2)<1.08)||
           (Math.abs(a+7)<1.64&&d<.81)||(Math.abs(a-7)<1.36&&d<.98))return h.base+3;
      }else if((w<2.6&&Math.abs(c+1.86)<.69)||
               (Math.abs(w-7)<2.02&&Math.abs(c-.1)<.69))return h.base+2.5;
      if(Math.abs(w-12.65)<1.1&&d<.68)return h.base+3;
    }else if(h.spot===0){
      if(w<3.52&&c< -1.65&&c> -4.96)return h.base+3;
      if(Math.abs(w-7)<2.03&&Math.abs(c-.22)<.66)return h.base+1.65;
    }else{
      if(w<3.61&&c< -3.18&&c> -4.37)return h.base+4.4;
      if(w<2.77&&Math.abs(c+2.69)<.69)return h.base+1.85;
      if((Math.abs(w-6.98)<1.41||Math.abs(w-12.65)<1.41)&&Math.abs(c-.22)<.68)return h.base+1.65;
    }
    return h.base+.036;
  }
  function inDoor(x,z){
    if(tea13.inside(x,z)||atelier.indoors(x,z))return true;
    const h=nearest(x,z);if(!h)return stroll.inside(x,z);
    const [a,c]=local(h,x,z);
    return (Math.abs(a)<1.95&&c>=5.4&&c<7.45)||(Math.abs(a)<15.96&&Math.abs(c)<6.05);
  }
  function camera(){
    if(stroll.camera())return true;
    if(ensemble.active&&!desk){ensemble.camera();pt.root.visible=false;return true}
    if(_t||At||Nt)return false;
    if(!gardenGuides()){
      const x=we.x,z=we.z;
      if(Math.abs(x-62.57)<7.9&&Math.abs(z+86.16)<10.6)
        return courtyardCamera(Math.min((10.6-Math.abs(z+86.16))/5.5,(7.9-Math.abs(x-62.57))/2.4));
      if(Math.abs(x-165)<10&&Math.abs(z+111)<11.8)
        return courtyardCamera(Math.min((11.8-Math.abs(z+111))/4.4,(10-Math.abs(x-165))/2.6));
      const h=nearest(x,z);
      if(h){
        const [a,c]=local(h,x,z);
        return courtyardCamera(Math.min((11.4-Math.abs(c))/4.1,(18-Math.abs(a))/2.3));
      }
    }
    if(!inDoor(we.x,we.z))return false;
    Kn.position.set(we.x,we.y+gardenEye(1.63),we.z);
    Kn.lookAt(we.x+Math.sin(xt)*Math.cos(wn),we.y+gardenEye(1.63)-Math.sin(wn),we.z-Math.cos(xt)*Math.cos(wn));
    pt.root.visible=false;return true;
  }
  function models(h){
    if(!paintings){
      paintings=[paintScroll(0),null,paintScroll(2)];
      flowers=Array.from({length:4},(_,i)=>paintFlower(i));
    }
    const root=new T.Group();root.name=h.title+' · 内檐陈设';
    root.position.set(h.x,h.base,h.z);root.scale.set(h.scale,h.sy,h.sz);
    h.studio=buildInterior(T,root,h.spot===11||h.art==='print',paintings,flowers,h.art);
    if(h.art){
      h.markers=[];
      an.add(root);h.root=root;
      return;
    }
    h.markers=(h.spot?flowersX:[-7,7]).map((pos,i)=>{
      const marker=new T.Group();marker.position.set(pos,h.spot?3.15:1.65,.22);
      const mat=new T.MeshBasicMaterial({color:0xffce68});
      marker.add(new T.Mesh(new T.OctahedronGeometry(.092),mat));
      const frame=new T.Mesh(new T.TorusGeometry(.181,.011,6,4),mat);
      marker.add(frame);root.add(marker);return marker;
    });
    an.add(root);h.root=root;
  }
  function drawScroll(){
    const g=$('landscape').getContext('2d');
    g.save();g.translate(512,512);g.drawImage(paintings[2],-512,-512);
    if(!preview&&!solved()){
      for(let i=2;i>=0;i--){
        g.save();g.beginPath();g.arc(0,0,radii[i],0,Math.PI*2);g.clip();
        g.rotate(Math.PI/4*angles[i]);g.drawImage(paintings[2],-512,-512);g.restore();
        g.strokeStyle=angles[i]?'#57391dcc':'#fff3af';g.lineWidth=5;
        g.beginPath();g.arc(0,0,radii[i],0,Math.PI*2);g.stroke();
      }
    }
    g.restore();
    const done=solved();
    $('paintTitle').textContent=done?'山水归卷':'重拼山水';
    $('paintLocation').textContent='正大光明　/　'+(selected===0?'西案':'东案');
    $('paintHint').textContent=done?(acquired===15?'四时花信已齐。你已获得月白新衣，收卷后可保存四时花笺。':'画边题着「四时花信」。去敷春堂，在四座花案前，调到与花相应的季节。'):(isTouch()?'轻点画环旋转。':'轻点画环或按 1、2、3 旋转。')+'把红日移到右上，接好石桥与两岸。';
    $('spinTools').hidden=done;$('studyScroll').hidden=done;$('nextHall').hidden=!done||acquired===15||!gardenGuides();
    if(desk)$('paintHint').textContent=done?'石桥相接，山水归卷。':'轻点画环旋转，让石桥和两岸相接。';
    $('studyScroll').textContent=preview?'继续拼画':'查看原画';
  }
  function turn(i){
    if(solved())return;
    preview=false;angles[i]=(angles[i]+1)%8;
    Xt.play(solved()?'finish':angles[i]===0?'gate':'tap');
    persist();drawScroll();
    if(complete())gf(4);
  }
  function openScroll(){
    Wo.clear();resetTouch();dc=false;document.exitPointerLock?.();cancelAnimationFrame(rf);
    Xn='scroll';preview=false;$('hud').hidden=true;hide();garden.hide();
    drawScroll();scroll.showModal();
  }
  function closeScroll(){
    if(!scroll.open)return;
    scroll.close();if(desk)leaveDesk();else $i();
  }
  function cleanShot(){
    const markers=halls.flatMap(h=>h.markers||[]).filter(m=>m.visible);
    markers.forEach(m=>m.visible=false);
    return ()=>markers.forEach(m=>m.visible=true);
  }
  function openAlbum(){
    if(!gardenGuides()){
      if(desk||!inside||selected<0)return;
      renderFlowerCard($('albumArt'),flowers,acquired);sit('album');return;
    }
    Wo.clear();resetTouch();dc=false;document.exitPointerLock?.();cancelAnimationFrame(rf);
    Xn='album';$('hud').hidden=true;hide();garden.hide();
    renderFlowerCard($('albumArt'),flowers,acquired);$('album').showModal();
  }
  function closeAlbum(){
    if(!$('album').open)return;
    $('album').close();if(desk)leaveDesk();else $i();
  }
  function visit(i){
    const h=halls[i];
    if(scroll.open)scroll.close();
    if(document.pointerLockElement)document.exitPointerLock();
    resetTouch();xc(h.spot,true);df(h.x,h.z+17*h.sz,0);
    wn=h.art?-.13:.035;route=gardenGuides();mi();$i();Xt.play('warp');
  }
  function closestStation(h,a,c){
    if(!gardenGuides()){
      // Distances from the actual front and side edges, measured in metres.
      const near=(x,z,w,d)=>Math.hypot(Math.max(0,Math.abs(a-x)-w)*h.scale,
        Math.max(0,Math.abs(c-z)-d)*h.sz)<1.38;
      if(h.art){
        const music=h.art==='music';
        if(music?near(0,-3.2,3.34,1.08):near(0,-1.86,2.6,.69))return 0;
        if(near(-7,0,music?1.64:2.02,.76))return 1;
        if(near(7,0,music?1.36:2.02,.84))return 2;
        return -1;
      }
      return (h.spot?flowersX:[-7,7]).findIndex(x=>near(x,.22,h.spot?1.41:2.03,.67));
    }
    if(h.art){
      if(Math.abs(a)<3.2&&c<2.6&&c> -3.6)return 0;
      if(Math.hypot(a+7,c)<3.32)return 1;
      if(Math.hypot(a-7,c)<3.32)return 2;
      return -1;
    }
    const marks=h.spot?flowersX:[-7,7];
    return marks.findIndex(v=>Math.hypot(v-a,c-.22)<2.57);
  }
  // Non-modal desks leave the scene clock, viewpoint and movement controls alone.
  // Closing a desk by hand suppresses reopening it until the visitor steps away.
  function leaveDesk(){
    if(!desk)return;
    const panel=$(desk);
    panel.classList.remove('atDesk');
    document.body.classList.remove('atHallDesk');
    desk='';dismissed=true;still=0;lastPrompt='';
    persist();
  }
  function putAway(){
    if(!desk)return;
    if(desk==='concert')ensemble.close();
    else if(desk==='woodprint')prints.close();
    else if(desk==='album')closeAlbum();
    else closeScroll();
  }
  function sit(id){
    desk=id;dc=false;
    if(document.pointerLockElement)document.exitPointerLock?.();
    document.body.classList.add('atHallDesk');
    $('hallUI').hidden=true;
    if(id==='concert')ensemble.open(inside,selected,leaveDesk,true);
    else if(id==='woodprint')prints.open(garden.season.value,['print','paper','gallery'][selected],leaveDesk,true);
    else{
      if(id==='scrollGame'){preview=false;drawScroll()}
      $(id).classList.add('atDesk');$(id).show();
    }
    // show() focuses its first button. Don't turn the next movement key into a click.
    if($(id).contains(document.activeElement))document.activeElement.blur();
  }
  function freeDesk(dt,show){
    const next=show&&selected>=0?inside.spot+'/'+selected:'';
    const moving=!!(stick.x||stick.z)||Math.hypot(on.x,on.z)>.1||
      ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].some(k=>Wo.has(k));
    if(next!==station||moving||!next){
      const changed=next!==station||!!desk;
      putAway();still=0;
      if(changed)dismissed=false;
      station=next;
    }
    if(!next||moving||desk||dismissed||(!inside.art&&inside.spot))return;
    still+=dt;
    if(still>=.55)sit(inside.art==='music'?'concert':inside.art==='print'?'woodprint':'scrollGame');
  }
  function interact(){
    if(!inside)return stroll.interact();
    if(!gardenGuides()){
      if(desk){putAway();return true}
      if(selected<0)return true;
      if(inside.art||!inside.spot){
        sit(inside.art==='music'?'concert':inside.art==='print'?'woodprint':'scrollGame');return true;
      }
    }
    if(inside.art){
      if(selected<0){yt('走到正中或两侧的案台前，再按 E。');return true}
      const room=inside, index=selected;
      Wo.clear();resetTouch();dc=false;document.exitPointerLock?.();on.set(0,0,0);
      hide();garden.hide();$('hud').hidden=true;
      if(room.art==='print'){
        cancelAnimationFrame(rf);Xn='woodprint';
        prints.open(garden.season.value,['print','paper','gallery'][index],()=>{
          lastPrompt='';persist();$i();
        });
      }else ensemble.open(room,index,()=>{lastPrompt='';persist();Wo.clear()});
      return true;
    }
    if(selected===-1){yt(inside.spot?'走近花案，按 N 换到花开的季节':'到殿内两侧的画案旁查看画卷');return true}
    if(!inside.spot){openScroll();return true}
    const flag=1<<selected;
    if(acquired&flag){yt('已录「'+blossoms[selected]+'」');return true}
    if(garden.season.value!==selected){yt(verses[selected]+'。请先切换季节。');return true}
    acquired|=flag;persist();Xt.play('stamp');
    if(complete()){
      gf(4);hide();pf('花信','一卷四时','山水归卷，四季花信已齐。你已换上月白新衣。回到殿内，点「四时花笺」可保存四幅花鸟画。');
    }else yt('花信入卷　·　'+blossoms[selected]+'　'+count()+' / 4');
    return true;
  }
  function count(){return acquired.toString(2).split('1').length-1}
  function hide(){
    putAway();station='';still=0;dismissed=false;
    stroll.hide();
    $('hallUI').hidden=true;$('travelPad').hidden=true;
    document.body.classList.remove('inHall','freeHall');resetTouch();lastPrompt='';
  }
  function resetTouch(){
    stick.x=stick.z=0;stickId=null;look=null;
    $('walkPad').firstElementChild.style.transform='none';
  }
  function outside(){
    const h=inside;if(!h)return;
    if(Pt>=0)return;
    const back=Cr;df(h.x,h.z+10.75*h.sz,Math.PI);Cr=back;route=false;
    resetTouch();mi();
  }
  function refreshHall(a,c){
    const h=inside;
    if(h.art){
      const ink=h.art==='print', n=ink?prints.count():ensemble.count();
      const label=ink?['套印山水','挑选画样','翻看画册']:['敲编钟','弹古琴','击鼓'];
      const stamp=[h.spot,n,selected].join(':');
      if(lastPrompt===stamp)return;
      lastPrompt=stamp;
      $('task').textContent=(ink?'蓬岛瑶台':'方壶胜境')+'　·　'+h.title;
      $('mission').textContent=(ink?'山水四印　':'钟声三曲　')+n+' / '+(ink?4:3);
      $('tip').textContent=selected<0?(ink?'正中套印，左案选画，右案赏画。':'正中编钟，左案古琴，右架大鼓。'):
        (ink?['擦印三道颜色，收下一幅园景。','从四季山水中挑一张画样。','可保存印好的山水画。']:['听一遍钟声，再依次敲响。','试着拨动七根琴弦。','鼓心、鼓边与鼓框，音色各异。'])[selected];
      $('hallUse').hidden=selected<0;
      if(selected>=0)$('hallUse').textContent=(isTouch()?'':'E　')+label[selected];
      $('showAlbum').hidden=true;
      $('hallRoute').hidden=false;
      $('hallRoute').textContent=ink?'去乐堂':'去画阁';
      return;
    }
    const first=!h.spot;
    const k=garden.season.value;
    const atDoor=c>2.79&&Math.abs(a)<4.8;
    const key=[h.spot,selected,acquired,solved(),k,atDoor].join('/');
    if(key===lastPrompt)return;
    lastPrompt=key;
    $('task').textContent='一卷四时　·　'+h.title;
    $('mission').textContent=complete()?'花信已齐':first?(solved()?'山水归卷':'重拼山水'):'四时花信　'+count()+' / 4';
    $('tip').textContent=first?(solved()?'前往敷春堂，寻四季花信。':selected>=0?'打开画卷，旋转画环。':'靠近任一侧的画案。'):'走近两侧花案，按花期换季。';
    if(atDoor&&(!first||!solved()))$('tip').textContent='直走越过红柱，再往两侧找'+(first?'画案。':'花案。');
    if(!first&&selected>=0)$('tip').textContent=verses[selected];
    if(complete())$('tip').textContent='点「四时花笺」保存花鸟画。';
    if(!first&&acquired===15&&!solved())$('tip').textContent='花信已齐，前往正大光明修画。';
    $('hallUse').hidden=selected<0||(!first&&!!(acquired&(1<<selected)));
    $('showAlbum').hidden=!acquired||(first&&!complete());
    const press=isTouch()?'':'E　';
    if(selected>=0)$('hallUse').textContent=first?press+(solved()?'展卷':'修复画卷'):(k===selected?press+'收取 · ':'换季 · ')+blossoms[selected];
    $('hallRoute').hidden=complete()||(first?!solved():acquired!==15);
    $('hallRoute').textContent=first?'前往敷春堂':'前往正大光明';
  }
  function frame(dt){
    const h=nearest(we.x,we.z);
    const guided=gardenGuides();
    for(const hall of halls){
      const distance=Math.hypot(we.x-hall.x,we.z-hall.z);
      if(distance<61&&!hall.root)models(hall);
      if(!hall.root)continue;
      hall.root.visible=distance<66;
      if(!hall.root.visible)continue;
      if(hall.art==='music')hall.studio.update(dt);
      if(hall.art==='print'&&lastArtSeason!==garden.season.value&&hallPrintImage.naturalWidth){
        lastArtSeason=garden.season.value;hall.studio.showSeason(lastArtSeason);
      }
      hall.markers.forEach((marker,i)=>{
        marker.visible=guided&&!Ji&&distance<22&&Math.hypot(we.x-hall.x-marker.position.x*hall.scale,we.z-hall.z-.22*hall.scale)>2.55*hall.scale&&(hall.spot?!(acquired&(1<<i)):!solved());
        marker.rotation.y=Kt*1.7;
        marker.position.y=(hall.spot?3.15:1.65)+.085*Math.sin(Kt*2+i);
      });
    }
    const [a,c]=h?local(h,we.x,we.z):[Infinity,Infinity];
    const within=h&&Math.abs(a)<15.85&&Math.abs(c)<6.05&&!_t&&!Nt&&!At;
    inside=within&&Pt<0?h:null;
    if(inside!==priorInside){
      if(!inside)mi();
      else route=false;
      priorInside=inside;lastPrompt='';
    }
    if(ensemble.active&&!desk){
      $('hud').hidden=true;garden.hide();Nn.visible=false;ensemble.frame(dt);return;
    }
    const hidden=Ji||!!Xn||Vo!=='play'||garden.active;
    const show=inside&&!hidden;
    document.body.classList.toggle('freeHall',!!show&&!guided);
    document.body.classList.toggle('inHall',!!show);
    $('travelPad').hidden=hidden||!isTouch();
    selected=show?closestStation(inside,a,c):-1;
    if(!guided||desk||station)freeDesk(dt,!guided&&show);
    if(desk==='concert')ensemble.frame(dt);
    $('hallUI').hidden=!show||!!desk||(!guided&&selected<0);
    if(show){
      if(guided||selected>=0)refreshHall(a,c);
      Nn.visible=false;
    }else if(guided&&!hidden&&h&&c>6&&Math.abs(a)<4.6&&!_t&&Pt<0){
      $('prompt').hidden=false;
      $('prompt').textContent=Nt?'按 R 下马，再步行入殿':'穿过两盏宫灯下的正门入殿';
    }
    if(guided&&route&&!hidden&&!inside&&Pt<0){
      const target=halls.find(t=>t.spot===Cr);
      if(target&&Math.hypot(we.x-target.x,we.z-target.z)<29){
        Nn.visible=false;$('goal').hidden=true;$('prompt').hidden=true;
        $('task').textContent=target.art?(target.art==='print'?'蓬岛瑶台　·　山水套印':'方壶胜境　·　琴钟鼓乐'):'一卷四时　·　入殿寻画';$('mission').textContent=target.title;
        $('tip').textContent=isTouch()?'推动左侧摇杆，穿过两盏宫灯下的正门。':'按住 W 直行，穿过两盏宫灯下的正门。';
      }else {route=false;mi()}
    }
    if(!hidden&&isTouch()){
      const seal=!At&&Pt<0&&sf()>=0;
      mobileAction=At?q8:seal?Y8:ef?h_:ln?q8:()=>{Rs=!Rs};
      $('doTap').hidden=!!inside;
      $('doTap').textContent=At?(ft?'退出':'下船'):seal?'拓印':ef?'交谈':ln?'登船':'视角';
      $('prompt').hidden=true;
      $('dashTap').textContent=At?'加速':'跑';
    }
    light.intensity=within?13:0;
    stroll.frame();
    if(h)light.position.set(h.x+Math.max(-12,Math.min(12,a))*.84,h.base+4.28,h.z+1.6);
  }
  function install(unlock){
    stroll.install(unlock);
    light=new T.PointLight(0xffdda6,0,12,1.5);an.add(light);
    try{restore(JSON.parse(localStorage.getItem(key)),true)}catch{}
    for(const [i,h] of ateliers.entries()){
      const entry=$(i?'chimeGo':'printGo');
      entry.onclick=()=>{unlock();visit(halls.indexOf(h))};
    }
    $('explore').hidden=false;
    $('explore').onclick=()=>{unlock();visit(solved()&&acquired!==15?1:0)};
    $('showAlbum').onclick=openAlbum;
    $('closeAlbum').onclick=closeAlbum;
    $('album').addEventListener('cancel',e=>{e.preventDefault();closeAlbum()});
    $('keepAlbum').onclick=()=>{
      const a=document.createElement('a');
      a.download='圆明游记·四时花笺.png';a.href=$('albumArt').toDataURL('image/png');a.click();
    };
    $('hallUse').onclick=()=>{
      if(inside?.spot===11&&selected>=0&&garden.season.value!==selected&&!(acquired&(1<<selected))){
        garden.advance();return;
      }
      interact();
    };
    $('hallExit').onclick=outside;
    $('hallRoute').onclick=()=>visit(inside?.art?(inside.spot===4?3:2):(inside?.spot?0:1));
    $('nextHall').onclick=()=>visit(1);
    $('studyScroll').onclick=()=>{preview=!preview;drawScroll()};
    $('closeScroll').onclick=closeScroll;
    scroll.addEventListener('cancel',e=>{e.preventDefault();closeScroll()});
    $('landscape').onclick=e=>{
      const bounds=e.currentTarget.getBoundingClientRect();
      const r=1024*Math.hypot((e.clientX-bounds.left)/bounds.width-.5,(e.clientY-bounds.top)/bounds.height-.5);
      const i=radii.findIndex(radius=>r<=radius);if(i>=0)turn(i);
    };
    [...$('spinTools').children].forEach((b,i)=>b.onclick=()=>turn(i));
    addEventListener('keydown',e=>{
      if($('album').open){
        if(desk&&e.code!=='Escape')return;
        e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();closeAlbum()}
        return;
      }
      if(!scroll.open)return;
      if(desk&&e.code!=='Escape'&&!/^Digit[1-3]$/.test(e.code))return;
      e.stopImmediatePropagation();
      if(e.repeat)return;
      if(e.code==='Escape'){e.preventDefault();closeScroll()}
      if(/^Digit[1-3]$/.test(e.code))turn(Number(e.code.slice(-1))-1);
    },true);
    const canvas=$('gl'),pad=$('walkPad');
    const steer=e=>{
      const box=pad.getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dz=e.clientY-box.top-box.height/2;
      const distance=Math.max(36,Math.hypot(dx,dz));
      stick.x=dx/distance;stick.z=dz/distance;
      pad.firstElementChild.style.transform='translate('+stick.x*32+'px,'+stick.z*32+'px)';
    };
    pad.onpointerdown=e=>{stickId=e.pointerId;pad.setPointerCapture(e.pointerId);steer(e)};
    pad.onpointermove=e=>{if(stickId===e.pointerId)steer(e)};
    pad.onlostpointercapture=()=>{stickId=null;stick.x=stick.z=0;pad.firstElementChild.style.transform='none'};
    canvas.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch'||garden.active||Xn||Vo!=='play')return;
      e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);
      look={id:e.pointerId,x:e.clientX,y:e.clientY};
    },true);
    canvas.addEventListener('pointermove',e=>{
      if(look?.id!==e.pointerId||garden.active||Xn)return;
      xt+=(e.clientX-look.x)*.005;wn=Li(wn+(e.clientY-look.y)*.005,-1.1,1.15);
      look.x=e.clientX;look.y=e.clientY;
    });
    canvas.addEventListener('lostpointercapture',e=>{if(look?.id===e.pointerId)look=null});
    $('dashTap').onclick=()=>{navSprint=!navSprint;$('dashTap').setAttribute('aria-pressed',String(navSprint))};
    $('bookTap').onclick=()=>Fh('help');$('mapTap').onclick=()=>Fh('book');
    $('doTap').onclick=()=>mobileAction?.();
  }
  return {install,hide,save,restore,height,frame,camera,forecourt:stroll.forecourt,walk:stroll.motion,interact,inDoor,stick,complete,cleanShot,get performing(){return ensemble.active&&!desk},get sprint(){return navSprint&&!!(stick.x||stick.z)}};
}
