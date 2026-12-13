function makeAtelier8(T){
  const $=id=>document.getElementById(id),key='YuanMing.atelier.1',names=['双喜燕','花间蝶','锦鲤'];
  const {sin,cos,PI,hypot,max,min,exp}=Math,limit=(n,a,b)=>max(a,min(b,n));
  const X=62.57,Z=-86.16,Y=.083,eye=new T.Vector3(),target=new T.Vector3();
  let step='',room,brush,quiet=false,paint=0,drafts=[[],[],[]],lamp=false,opening=0,latched=0,dayHour=15.76;
  let oldFov=57,pitch=0,angle=0,x=0,z=8.4,drag,stick=[0,0],canOpen=false,tool=0,tone=0,mirror=true;
  let atTable=false;
  let fabrics13=[0,0,0];const save=()=>({index:paint,drafts,fabrics13});
  function store(){
    try{localStorage.setItem(key,JSON.stringify(save()));$('aSaved').textContent='本机已存 · '+drafts[paint].length+' 笔'}
    catch{$('aSaved').textContent='存储已满，请导出'}
  }
  function restore(d){
    if(!d||!Array.isArray(d.drafts)||d.drafts.length!==3||!Number.isInteger(d.index)||d.index<0||d.index>2)return;
    paint=d.index;
    fabrics13=Array.isArray(d.fabrics13)&&d.fabrics13.length===3?d.fabrics13.map(n=>Number.isInteger(n)&&n>=0&&n<5?n:0):[0,0,0];
    drafts=d.drafts.map(a=>Array.isArray(a)&&a.length<=192?a.filter(s=>Array.isArray(s)&&s.length<=1027&&s.every(n=>Number.isInteger(n)&&n>=0&&n<=1024)):[]);
    if(room)initDrawings();
    store()
  }
  function mark(el,i){
    Array.from($(el).children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
  }
  function commit(){
    if(!brush||quiet)return;
    const lines=brush.save();
    mark('brocades13',fabrics13[paint]);
    drafts[paint]=lines;
    const canvas=room.maps[paint].image;
    const c=canvas.getContext('2d');c.clearRect(0,0,1024,1024);c.drawImage($('aSheet'),0,0);
    room.maps[paint].needsUpdate=true;

    $('aUndo').disabled=!brush.canUndo();$('aRedo').disabled=!brush.canRedo();
    $('aClear').disabled=lines.length===0;
    if(lines.length>=192)$('aSaved').textContent='已满 192 笔';
  }
  function choose(i){
    if(i!==paint){paint=i;quiet=true;brush.load(i,drafts[i]);quiet=false;commit()}
    mark('aForms',i);store();
    const list=room.toys;
    for(let n=0;n<3;n++){
      let k=(n+paint)%3;
      const r=list[k].root;
      if(n===0){
        r.position.set(0,1.275,-.79);r.rotation.set(-1.47,0,0);r.scale.setScalar(.98);r.children[2].visible=false;
      }else{
        r.position.set(n===1?-2.9:2.9,2.02,-2.48);r.rotation.set(0,n===1?.096:-.096,n===1?.09:-.09);r.scale.setScalar(.87);r.children[2].visible=true;
      }
    }
  }
  function initDrawings(){
    const initial=paint;
    for(let i=0;i<3;i++){
      paint=(initial+i+1)%3;
      quiet=true;brush.load(paint,drafts[paint]);quiet=false;commit()
    }
    choose(initial)
  }
  function build(){
    if(room)return;
    const root=new T.Group(),house=makeHouse8(T),furn=makeFurniture8(T);
    root.position.set(X,Y,Z);root.rotation.y=PI;root.add(house.root,furn.root);an.add(root);
    const maps=[],toys=[0,1,2].map(i=>{
      const toy=makeKite7(T,i),m=toy.root.children[0].material,canvas=document.createElement('canvas');
      canvas.width=canvas.height=1024;
      const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
      maps.push(tex);m.map=m.emissiveMap=tex;m.emissive.setHex(0x888888);root.add(toy.root);return toy
    });
    const warmth=studioLights8(T,root);
    room={root,house,furn,maps,toys,warmth};
    brush=makePainter8(T,$('aSheet'),()=>{if(step!=='draw')commit()},()=>fabrics13[paint]);
      if(!art13[2].complete)art13[2].addEventListener('load',()=>{if(room)initDrawings()},{once:true});
    initDrawings()
  }
  function resetView(){
    drag=null;stick=[0,0];Wo.clear();$('aStick').firstElementChild.style.transform='none';angle=pitch=0
  }
  function action(text,fn,gold=false){
    const b=document.createElement('button');b.textContent=text;b.onclick=()=>{Xt.play('tap');fn()};
    if(gold)b.className='aGold';$('aNav').appendChild(b)
  }
  function screen(s){
    step=s;resetView();$('aNav').replaceChildren();$('aOpen').hidden=true;
    $('aTag').hidden=$('aStrip').hidden=$('aGuide').hidden=s==='draw';
    $('aArt').hidden=s!=='draw';$('aStick').hidden=s!=='inside';
    $('aHint').hidden=false;$('aLight').textContent=lamp?'日景':'掌灯';
    $('aLeave').textContent=s==='outside'?'自由游园':'走出鸢坊';
    const mobile=matchMedia('(pointer:coarse)').matches;
    if(s==='outside'){
      opening=latched=0;x=0;z=9.18;
      $('aHint').textContent='推门进屋，给自己的纸鸢添上几笔。';
      action('推门入坊',begin,true);action('直接到画案',draw)
    }else if(s==='enter'||s==='exit'){
      opening=s==='enter'?0:1;
      $('aHint').hidden=true;action('跳过',()=>screen(s==='enter'?'inside':'outside'))
    }else if(s==='inside'){
      opening=latched=1;x=0;z=2.14;pitch=-.113;
      $('aHint').textContent=mobile?'左侧摇杆走动，拖动画面环顾':'WASD 走动　·　拖动环顾　·　E 作画';
      action('坐下作画',draw,true);action('看画案',inspect);action('门边看湖',windowView)
    }else if(s==='desk'){
      opening=latched=1;
      $('aHint').textContent=names[paint]+'　·　'+(drafts[paint].length?'已绘 '+drafts[paint].length+' 笔':'等待点彩');
      action('继续作画',draw);action('去放飞',fly,true);action('起身',()=>screen('inside'))
    }else if(s==='window'){
      opening=latched=1;
      $('aHint').textContent='福海南岸　·　门前是春市';
      action('回到屋内',()=>screen('inside'));action('坐下作画',draw,true)
    }else if(s==='draw'){
      opening=latched=1;choose(paint)
    }
  }
  function seasonLabel(){$('aTag').firstElementChild.textContent='福 海　／　'+'春夏秋冬'[garden.season.value]+' 日'}
  function begin(){Xt.play('gate');screen('enter')}
  function inspect(){screen('desk')}
  function windowView(){screen('window')}
  function draw(){screen('draw')}
  // Normal play stays in park coordinates, including while the painting sheet is open.
  function useTable(){
    if(!canOpen||step)return;
    if(gardenGuides()&&!indoors(we.x,we.z)){enter();begin();return}
    document.exitPointerLock?.();dc=false;on.set(0,0,0);palace.hide();oldFov=Kn.fov;
    atTable=true;canOpen=false;document.body.classList.add('inArt8');draw();
  }
  function enter(inside=false){
    document.exitPointerLock?.();kite.cancel();west.cancel();lake.cancel();market.cancel();palace.hide();
    dc=false;Wo.clear();oldFov=Kn.fov;
    if(!gardenGuides()){
      build();df(X,Z-8.34,PI);wn=-.055;$i();Xt.play('warp');
      yt('丹青鸢坊　沿石阶入门，走到画案旁。');return;
    }
    df(X,Z-6.03,PI);seasonLabel();gn=lamp?19.12:dayHour;rainLevel.value=0;
    build();document.body.classList.add('inArt8');$('atelier8').hidden=false;
    screen(inside?'desk':'outside');$i()
  }
  function cancel(){
    canOpen=false;$('atelier8').hidden=true;
    if(!step)return;
    resetView();step='';if(!atTable)opening=latched=0;
    atTable=false;
    pt.root.visible=true;Kn.fov=oldFov;Kn.updateProjectionMatrix();dc=false;document.body.classList.remove('inArt8')
  }
  function leave(){
    if(atTable){cancel();return}
    if(step==='outside'||step==='exit'){cancel();df(X,Z-5.54,PI);wn=.085;return}
    Xt.play('gate');screen('exit')
  }
  function fly(){
    const back=atTable?[we.x,we.z,xt,wn,Rs,gn]:null;
    store();cancel();kite.custom(paint,room.maps[paint],()=>{
      if(!back){enter(true);return}
      df(back[0],back[1],back[2]);wn=back[3];Rs=back[4];gn=back[5];latched=1;$i()
    })
  }
  function indoors(a,b){
    return Math.abs(a-X)<5.28&&Math.abs(Z-b)<3.49;
  }
  function height(a,b){
    const w=Math.abs(a-X),v=Z-b;
    if(w<5.39&&v>=-3.49&&v<=4.1)return Y+.32;
    if(w<1.70&&v>4.1&&v<4.8)return Y+(v<4.45?.215:.108);
    return null;
  }
  function blocked(a,b){
    const dx=Math.abs(a-X),d=Z-b;
    if(dx>=5.28||d< -3.49||d>5)return false;
    if(Nt||gardenGuides()&&!indoors(we.x,we.z))
      return d<=4.27||dx<1.98;
    // The two leaves swing inwards around (+/-1.196,3.191) on the raised porch.
    if(d>3.49)return false;
    if(d>2.85)return dx>.89||latched<.94;
    if(dx>3.33||d< -2.19)return true;
    if(d>1.72&&Math.abs(dx-1.2)<.32)return true;
    return dx<1.93&&d<.25&&d> -1.75;
  }
  function motion(dt){
    if(!step)return false;
    if(step==='enter'||step==='exit'){
      opening=limit(opening+dt*(step==='enter'?1:-1)*.404,0,1);
      const f=limit((opening-.048)/.356,0,1);
      latched=f*f*(3-2*f);
      if(opening===1||opening===0)screen(opening?'inside':'outside');
    }else if(step==='inside'){
      const key=c=>+Wo.has(c),a=key('KeyD')-key('KeyA')+stick[0],b=key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown')-stick[1];
      angle+=(key('ArrowRight')-key('ArrowLeft'))*dt*1.65;
      const speed=dt*2.17/max(1,hypot(a,b));
      const free=(u,v)=>Math.abs(u)<3.33&&v> -2.19&&v<2.42&&(Math.abs(u)>1.93||v>.25||v< -1.75)&&!(Math.abs(Math.abs(u)-1.2)<.26&&v>1.72);
      const nx=x+(a*cos(angle)+b*sin(angle))*speed,nz=z+(a*sin(angle)-b*cos(angle))*speed;
      if(free(nx,z))x=nx;if(free(x,nz))z=nz
    }
    return true
  }
  function camera(){
    if(atTable)return false;
    if(!step)return false;
    const portrait=Kn.aspect<.97;
    let fov=portrait?76:65;
    if(step==='inside'){
      eye.set(x,1.86,z);target.set(x+sin(angle),1.86+Math.tan(pitch),z-cos(angle));
    }else if(step==='window'){
      eye.set(.13,1.87,1.05);target.set(.09+angle,1.68+pitch,4.26);fov=portrait?74:65
    }else if(step==='desk'||step==='draw'){
      const distance=portrait?2.78:1.98;
      eye.set(0,1.2+distance*.91,-.75+distance*.433);target.set(0,1.18,-.75);
      fov=portrait?72:58
    }else{
      const v=opening*opening*(3-2*opening),d=1-v;
      eye.set(0,1.86+.28*d,2.14+7.04*d+(portrait?1.22*d:0));
      const a=.038*d-.113*v+pitch*d;
      target.set(eye.x+sin(angle*d),eye.y+Math.tan(a),eye.z-cos(angle*d));
      fov=portrait?76:65
    }
    if(Kn.fov!==fov){Kn.fov=fov;Kn.updateProjectionMatrix()}
    Kn.position.set(X-eye.x,Y+eye.y,Z-eye.z);Kn.lookAt(X-target.x,Y+target.y,Z-target.z);pt.root.visible=false;return true
  }
  function frame(dt){
    const visible=Math.abs(we.x-X)<64&&Math.abs(we.z-Z)<58&&!worldPoet.active;
    if(!visible&&!step){if(room)room.root.visible=false;$('atelier8').hidden=true;canOpen=false;return}
    build();room.root.visible=true;
    const w=Math.abs(we.x-X),d=Z-we.z,inside=indoors(we.x,we.z);
    const free=!gardenGuides()||inside;
    if(!step){
      const open=free&&!_t&&!Nt&&!At&&(inside||w<2.32&&d>=3.49&&d<7.26);
      latched=limit(latched+(open?1:-1)*dt*2.8,0,1);
    }
    const dusk=limit(.52-sin((gn-6)*PI/12)*3.5,0,1);
    room.warmth(dusk);room.house.update(Kt,latched,dusk);room.furn.update(Kt,dusk);
    for(let i=0;i<3;i++)if(paint!==i)room.toys[i].update(Kt,.09);
    if(step){
      As.visible=Nn.visible=false;for(const o of kh)o.visible=false
    }else{
      const near=free?w<2.28&&d>-.45&&d<1.55:w<2.35&&d>4.4&&d<7.74;
      canOpen=near&&!Ji&&!Xn&&!ft&&!garden.active&&!Nt&&!At&&!_t&&!kite.active&&Vo==='play'&&Pt<0;
      $('atelier8').hidden=$('aOpen').hidden=!canOpen;
      if(canOpen){
        const label=free?'坐下作画　E':'推门进鸢坊　E';
        if($('aOpen').textContent!==label)$('aOpen').textContent=label;
      }
    }
  }
  function install(unlock){
    try{restore(JSON.parse(localStorage.getItem(key)))}catch{}
    $('studioGo8').hidden=false;$('studioGo8').onclick=()=>{unlock();enter()};$('studioMap8').onclick=()=>enter();
    $('aOpen').onclick=useTable;
    $('aQuarter').onclick=()=>{garden.advance();seasonLabel();Xt.play('tap')};
    $('aLight').onclick=()=>{lamp=!lamp;gn=lamp?19.12:dayHour;$('aLight').textContent=lamp?'日景':'掌灯';Xt.play('tap')};
    $('aLeave').onclick=leave;
    $('aUndo').onclick=()=>{brush.undo();commit();store()};$('aRedo').onclick=()=>{brush.redo();commit();store()};
    $('aClear').onclick=()=>{brush.clear();commit();store()};
    $('aStand').onclick=()=>atTable?cancel():inspect();$('aFly').onclick=fly;
    $('aKeep').onclick=()=>{
      const a=document.createElement('a');a.download='丹青鸢坊·'+names[paint]+'.png';a.href=$('aSheet').toDataURL('image/png');
      document.body.appendChild(a);a.click();a.remove()
    };
    for(const [id,fn] of [['aForms',i=>choose(i)],['aPens',i=>{tool=i;brush.tool(i)}],['aColors',i=>{tone=i;brush.color(i)}]]){
      Array.from($(id).children).forEach((b,i)=>b.onclick=()=>{fn(i);mark(id,i)});mark(id,0)
    }
    [...$('brocades13').children].forEach((b,i)=>b.onclick=()=>{
      if(!brush||!art13[2].naturalWidth)return;
      fabrics13[paint]=i;brush.refresh13();commit();store();Xt.play('tap')
    });
    function sym(){brush?.mirror(mirror);$('aMirror').setAttribute('aria-pressed',String(mirror));$('aMirror').textContent=mirror?'对称开':'对称关'}
    sym();$('aMirror').onclick=()=>{mirror=!mirror;sym()};
    for(const k of ['pointerup','pointercancel','lostpointercapture']){
      $('aSheet').addEventListener(k,()=>queueMicrotask(()=>{if(brush&&step==='draw'){commit();store()}}))
    }
    const view=$('aView'),pad=$('aStick');
    view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,pitch,e.pointerId]};
    view.onpointermove=e=>{
      if(!drag||e.pointerId!==drag[4])return;
      const l=step==='inside'?PI*9:.51;
      angle=limit(drag[2]+(drag[0]-e.clientX)*3.35/innerHeight,-l,l);
      pitch=limit(drag[3]+(e.clientY-drag[1])*2.4/innerHeight,step==='inside'?-1.27:-.43,step==='inside'?1.18:.48)
    };
    view.onlostpointercapture=()=>drag=null;
    function steer(e){
      const r=pad.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.width-.5,n=max(.34,hypot(a,b));
      stick=[a/n,b/n];pad.firstElementChild.style.transform='translate('+a/n*69+'%,'+b/n*69+'%)'
    }
    pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)};
    pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)};
    pad.onlostpointercapture=()=>{stick=[0,0];pad.firstElementChild.style.transform='none'};
    addEventListener('keydown',e=>{
      if(wild.active||Xn||Vo!=='play'||worldPoet.active||garden.active||kite.active)return;
      const c=e.code;
      if(!step){
        if(canOpen&&c==='KeyE'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();useTable()}
        return
      }
      e.stopImmediatePropagation();
      if(e.metaKey||e.ctrlKey){
        if(c==='KeyZ'&&step==='draw'){e.preventDefault();$(e.shiftKey?'aRedo':'aUndo').click()}
        return
      }
      if(c==='Tab'||c==='Enter'||e.altKey)return;
      e.preventDefault();if(e.repeat)return;
      if(c==='Escape'){
        if(atTable)cancel();
        else if(step==='draw')inspect();
        else if(step==='window'||step==='desk')screen('inside');else leave();
        return
      }
      if(c==='KeyM'){Fh('book');return}
      if(step==='draw')return;
      if(c==='KeyL')$('aLight').click();if(c==='KeyN')$('aQuarter').click();
      if(c==='KeyE'||c==='Space'){if(step==='outside')begin();else if(step==='inside'||step==='window'||step==='desk')draw();else $('aNav').firstElementChild?.click();return}
      if(step==='inside')Wo.add(c)
    },true);
    addEventListener('keyup',e=>{if(step)Wo.delete(e.code)},true);
    addEventListener('blur',()=>{if(step)Wo.clear()})
  }
  return {install,restore,save,frame,height,indoors,blocked,cancel,motion,camera,get active(){return !!step}}
}
function studioLights8(T,root){
  const dusk={value:0},seen=new Set();
  root.traverse(o=>{
    const m=o.material;
    if(!m||seen.has(m)||(!m.isMeshLambertMaterial&&!m.isMeshStandardMaterial))return;
    seen.add(m);
    m.onBeforeCompile=s=>{
      s.uniforms.studioNight=dusk;
      s.vertexShader='varying vec3 vArt;\n'+s.vertexShader.replace('#include <project_vertex>',`
        vec4 local8=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          local8=instanceMatrix*local8;
        #endif
        vArt=((modelMatrix*local8).xyz-vec3(62.57,.083,-86.16))*vec3(-1.,1.,-1.);
        #include <project_vertex>
      `);
      s.fragmentShader='varying vec3 vArt; uniform float studioNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 side8=vec3(abs(vArt.x),vArt.y,vArt.z);
        float d8=distance(side8,vec3(1.05,1.55,-2.78));
        float d9=distance(side8,vec3(3.01,2.89,-2.72));
        float d10=distance(side8,vec3(1.96,2.89,3.81));
        float lamp8=1.5/(.37+4.*d8*d8)+1.45/(.44+2.9*d9*d9)+2.3/(.61+2.7*d10*d10);
        float soft8=1.0-smoothstep(.1,6.2,length(vec3(side8.x,side8.y-1.6,side8.z+.45)));
        float bounce8=(lamp8+.29*soft8)*(.095+.93*studioNight);
        outgoingLight+=diffuseColor.rgb*vec3(1.,.54,.235)*bounce8;
        outgoingLight+=vec3(1.,.44,.112)*pow(lamp8*.55,2.0)*(.032+.092*studioNight);
        #include <opaque_fragment>
      `)
    };
    m.customProgramCacheKey=()=> 'studio8-lighting';
  });
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const g=cv.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'#ffe2a4');r.addColorStop(.22,'#ffaf6697');r.addColorStop(.6,'#ff881a2d');r.addColorStop(1,'#ff811300');
  g.fillStyle=r;g.fillRect(0,0,128,128);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.SpriteMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  for(let side of [-1,1])for(let [x,y,z,s] of [[1.06,1.47,-2.62,1.4],[3.01,2.9,-2.42,1.8],[1.96,2.9,4.14,2.17]]){
    const spr=new T.Sprite(mat);spr.position.set(x*side,y,z);spr.scale.setScalar(s);root.add(spr)
  }
  return v=>{dusk.value=v;mat.opacity=.072+v*.66}
}

const atelier=makeAtelier8(Mr);
