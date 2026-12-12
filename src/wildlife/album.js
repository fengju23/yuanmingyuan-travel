function makeWild9(T){
  const $=id=>document.getElementById(id),V=(...v)=>new T.Vector3(...v),{sin,cos,PI,max,min,hypot,exp}=Math;
  const clamp=(t,l=0,h=1)=>max(l,min(h,t)),mix=(a,b,v)=>a+(b-a)*v;
  const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
  const spots=[
    {x:-83,z:-86,home:[-83,-81.96],name:'鹿鸣春岸',who:'梅花鹿',stamp:'回眸',task:'等鹿回眸',season:0,h:0,tip:'蹲下，静静等待小鹿靠近',note:'鹿群从桃树下踱过，耳尖一转，它望向了你。'},
    {x:-42,z:-86,home:[-42,-83.69],name:'花间寻蝶',who:'蝴蝶',stamp:'栖花',task:'三蝶栖花',season:0,h:1,tip:'依次轻点三朵大花，让蝴蝶落下',note:'看翅上细密的花纹。三只蝴蝶各自选中了一朵花。'},
    {x:-10,z:-129,home:[-10,-121.42],name:'荷下锦鳞',who:'锦鲤',stamp:'聚游',task:'群鲤聚游',season:1,h:1,tip:'轻点水面撒下鱼食，等鱼群游来',note:'水纹从落点一圈圈散开，金色、红白和三色锦鲤聚在了一起。'},
    {x:34,z:-108.08,home:[34,-101.31],name:'白鹭横秋',who:'白鹭',stamp:'展翅',task:'白鹭展翅',season:2,h:2,tip:'静候白鹭起飞，在空中拍下它',note:'白鹭收起长颈，伸直双腿，贴着金色的水面飞过。'}
  ];
  const times=[8.64,14.38,16.97,18.71],hours=['清晨','午后','晚霞','月夜'],seasons='春夏秋冬';
  const albumKey='YuanMing.wild.1.',journal=spots.map(()=>null),fields=[];
  const vector=V(),focus=V(),eye=V(),ray=new T.Raycaster();
  let enabled=false,id=0,hour=0,weather=0,zoom=1,yaw=0,tilt=0,drag=null,stored=57,near=-1,scene=null,queued=false,frozen=false;
  let snap='',capture='',volatile=false,cue='',last='',auto=0,waitFilm=0;
  const seen=i=>!!journal[i],count=()=>journal.filter(Boolean).length;
  function good(s){return typeof s==='string'&&s.length<390000&&s.startsWith('data:image/jpeg;base64,')&&/^[a-zA-Z0-9+/=]+$/.test(s.slice(23))}
  function save(){return journal.slice()}
  function restore(list){
    if(!Array.isArray(list)||list.length!==4||list.some(s=>s!==null&&!good(s)))return;
    list.forEach((s,i)=>{journal[i]=s;try{if(s)localStorage.setItem(albumKey+i,s);else localStorage.removeItem(albumKey+i)}catch{volatile=true}});
  }
  const wet=()=>weather===0?ease((auto%39-10)/5)*(1-ease((auto%39-24)/5)):weather===2?1:0;
  function label(){
    const a=spots[id],q=garden.season.value,w=q===3?'雪':'雨';
    $('wildSeason').textContent=seasons[q]+' · 换季';
    $('wildSky').textContent=weather===0?(wet()>.34?'自动'+w:'自动'):weather===1?'晴天':q===3?'落雪':'细雨';
    $('wildSky').title='轮换天气　自动、晴天、'+w+'天';
    $('wildLight').textContent=hours[hour];$('wildLand').textContent='福 海　／　'+a.who;
    $('wildTitle').textContent=a.name;
    $('wildBook').textContent='图鉴 '+count()+'/4';
    Array.from($('wildTabs').children).forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===id));b.classList.toggle('seen',seen(i))});
  }
  function reset(){yaw=tilt=0;zoom=1;drag=null}
  function select(i){
    id=(i+4)%4;reset();last=cue='';waitFilm=.17;
    scene={t:0,elapsed:-1,x:0,z:0,land:[1e8,1e8,1e8],n:0};
    const a=spots[id];hour=a.h;weather=0;auto=0;gn=times[hour];rainLevel.value=0;
    garden.change(a.season);df(...a.home,0);pt.root.visible=false;Nn.visible=false;
    frozen=false;queued=false;$('wildReview').hidden=true;$('wildMark').style.opacity=0;
    label();tips();Xt.play('warp')
  }
  function enter(i){
    document.exitPointerLock?.();dc=false;Wo.clear();atelier.cancel();kite.cancel();west.cancel();lake.cancel();market.cancel();palace.hide();
    stored=Kn.fov;enabled=true;document.body.classList.add('inWild');$('wildUI').hidden=false;$('wildNear').hidden=true;
    select(i>=0?i:max(0,journal.findIndex(s=>!s)));$i()
  }
  function cancel(){
    near=-1;$('wildUI').hidden=true;
    if(!enabled)return;
    enabled=false;queued=frozen=false;scene=drag=null;Wo.clear();dc=false;
    rainLevel.value=0;pt.root.visible=true;Kn.fov=stored;Kn.updateProjectionMatrix();
    $('wildReview').hidden=true;document.body.classList.remove('inWild')
  }
  function leave(){
    cancel();df(...spots[id].home,0);wn=.1;yt('沿岸寻找生灵，靠近后可重新观察。')
  }
  function motion(dt){
    if(!enabled)return false;
    if(frozen)return true;
    scene.t+=dt;auto+=dt;waitFilm=max(0,waitFilm-dt);
    if(scene.elapsed>=0)scene.elapsed+=dt;
    const t=scene.elapsed;
    if(id===3&&t>11.3){scene.elapsed=-1;last=''}
    if(id===2&&t>11){scene.elapsed=-1;last=''}
    return true
  }
  function ready(){
    const e=scene.elapsed;
    return [e>2.94,scene.n===3&&e>1.05,e>=2.12&&e<8.24,e>=1.24&&e<=9.8][id]
  }
  function tips(){
    const e=scene.elapsed,n=scene.n,ok=ready(),a=spots[id];
    let hint=a.tip,act=['蹲下等候','引蝶入花','撒下鱼食','等它起飞'][id];
    if(id===0&&e>=0)hint='保持安静，鹿群正向你走来';
    if(id===1&&n>0){hint=n===3?'蝴蝶正在收翅':'再引来 '+(3-n)+' 只蝴蝶';act='继续引蝶'}
    if(id===2&&e>=0)hint=e<8.24?'鱼群正在靠近，留意水纹':'鱼群散开了，再撒一次鱼食吧';
    if(id===3&&e>=0)hint=e<1.25?'它开始展翅了':'白鹭正在落水，稍后可再试';
    if(ok){act='拍下'+a.stamp;hint=seen(id)?'已经入册，拍一张新照片也可以':'时机正好！拍下这一刻收入图鉴'}
    if(cue&&scene.t<scene.until)hint=cue;
    const status=act+hint+String(ok);
    if(status!==last){
      $('wildAction').textContent=act;$('wildHint').textContent=hint;
      $('wildShot').classList.toggle('ready',ok);last=status
    }
    const running=id===3&&e>1.24&&e<9.8;
    $('wildCount').hidden=!running;
    if(running)$('wildCount').textContent='跟拍中　'+(9.8-e).toFixed(1)+' 秒';
  }
  function announce(text){cue=text;scene.until=scene.t+2.2;last='';tips()}
  function action(which=-1,x=0,z=0){
    if(frozen||!enabled)return;
    if(ready()&&which===-1){photo();return}
    const s=scene;
    if(id===1){
      if(s.n>=3)return;
      const k=which>=0&&which<3?which:s.land.findIndex(v=>v>s.t);
      if(k<0||s.land[k]<1e7){announce('这朵花已经有蝴蝶了');return}
      s.land[k]=s.t;s.n++;s.elapsed=0;
    }else if(id===2){s.x=clamp(x,-1.16,1.16);s.z=clamp(z,-.97,.97);s.elapsed=0}
    else if(s.elapsed<0){s.elapsed=0;reset()}
    else return;
    cue='';last='';Xt.play(id===2?'splash':'tap');tips()
  }
  function camera(){
    if(!enabled)return false;
    const a=spots[id],e=scene.elapsed,ratio=clamp((1.26-Kn.aspect)*1.2);
    let angle=46;
    if(id===0){
      const c=ease((e-.17)/2.71);
      eye.set(-.02,1.39-.28*c+.26*ratio,4.46+ratio*.85+.67*c);
      focus.set(-.11+.1*c,.937+.086*c,.11+c*1.33);angle=43+ratio*12+3*c;
    }else if(id===1){
      eye.set(.01,1.84,1.71+ratio*.97);focus.set(0,1.04,-.06);angle=42+ratio*20;
    }else if(id===2){
      eye.set(.14,3.18+ratio*1.27,2.16);focus.set(0,-.74,0);angle=48+ratio*14;
    }else{
      const q=clamp((e-.63)/9.8),f=ease((e-.29)/1.42)*(1-ease((e-9.68)/1.03));
      const x=-.31+sin(q*2*PI)*3.12,z=(cos(q*2*PI)-1)*1.86;
      const y=-.34+f*(.33+1.43*sin(q*PI));
      focus.set(x*.92,y+.047,z*.94);
      eye.set(x*.89-.18-.31*f,.21+f*.76,2.18+.81*ratio+z*.94+.38*f);
      angle=42+ratio*12;
    }
    focus.add(V(a.x,0,a.z));eye.add(V(a.x,0,a.z));
    const distance=eye.distanceTo(focus),d=Kn.position.copy(eye);
    const pitch=clamp(Math.asin((eye.y-focus.y)/distance)+tilt,-.4,1.49);
    const az=Math.atan2(eye.x-focus.x,eye.z-focus.z)+yaw;
    d.set(focus.x+sin(az)*cos(pitch)*distance,max(-.493,focus.y+sin(pitch)*distance),focus.z+cos(az)*cos(pitch)*distance);
    const fov=angle/zoom;
    if(Kn.fov!==fov){Kn.fov=fov;Kn.updateProjectionMatrix()}
    Kn.lookAt(focus);pt.root.visible=false;return true
  }
  function hit(e){
    const x=e.clientX,y=e.clientY,a=spots[id];
    if(id===1){
      Kn.updateMatrixWorld();let k=-1,best=Infinity;
      [[-.52,.85,.02],[.013,.99,-.27],[.54,.82,.025]].forEach(([px,py,pz],j)=>{
        vector.set(a.x+px,py,a.z+pz).project(Kn);
        const d=hypot((1+vector.x)*innerWidth/2-x,(1-vector.y)*innerHeight/2-y);
        if(d<best){best=d;k=j}
      });
      if(best<min(innerWidth,innerHeight)*.22)action(k);
      else announce('点花心，或按下方的引蝶按钮')
    }else if(id===2){
      Kn.updateMatrixWorld();ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},Kn);
      if(ray.ray.intersectPlane(new T.Plane(V(0,1,0),.65),vector))action(3,vector.x-a.x,vector.z-a.z)
    }
  }
  function frame(dt){
    let d=8.25,pick=-1;
    for(let i=0;i<spots.length;i++){
      const a=spots[i],distance=hypot(a.x-we.x,a.z-we.z),delta=hypot(a.home[0]-we.x,a.home[1]-we.z);
      if(delta<d){d=delta;pick=i}
      const close=enabled?id===i:distance<(i===2?25:31)&&!garden.active&&!worldPoet.active&&!kite.active&&!atelier.active;
      let group=fields[i];
      if(!close){if(group)group.root.visible=false;continue}
      if(!group)fields[i]=group=createField9(T,i,a);
      group.root.visible=true;
      if(!frozen)group.run(Kt,dt,enabled?scene:null)
    }
    if(enabled){
      Nn.visible=As.visible=false;for(const o of kh)o.visible=false;
      if(frozen)return;
      tips();const str=weather===0?(wet()>.34?(garden.season.value===3?'自动雪':'自动雨'):'自动'):'';
      if(str&&str!==$('wildSky').textContent)label();
      return
    }
    if(Xn||Vo!=='play'||garden.active||worldPoet.active||atelier.active||kite.active||Ji||Nt||At||ft||_t||Pt>=0)pick=-1;
    if(pick!==near||!$('wildUI').hidden&&pick<0){
      near=pick;$('wildUI').hidden=$('wildNear').hidden=near<0;
      if(near>=0)$('wildNear').textContent='观察'+spots[near].who+'　E'
    }
  }
  function photo(){
    if(!enabled||frozen||queued)return;
    queued=true
  }
  function record(){
    if(!enabled||!queued||frozen||waitFilm>0)return;
    queued=false;
    const cv=$('gl'),a=spots[id];
    try{
      snap=cv.toDataURL('image/jpeg',.947);capture='';
      const ok=ready();
      if(ok){
        const small=document.createElement('canvas'),s=min(1,680/max(cv.width,cv.height));
        small.width=Math.round(cv.width*s);small.height=Math.round(cv.height*s);
        small.getContext('2d').drawImage(cv,0,0,small.width,small.height);
        capture=small.toDataURL('image/jpeg',.84);journal[id]=capture;
        try{localStorage.setItem(albumKey+id,capture)}catch{volatile=true}
      }
      Xt.play(ok?'stamp':'tap');label();
      review(snap,a.name,ok?'已入图鉴　／　'+a.task:'随手拍　／　'+a.who,
        ok?a.note+(volatile?' 存储空间不足，可导出游戏存档。':''):'这张可以单独保存。'+a.tip+'，等到拍摄提示出现再按快门。');
      option('保存照片',()=>download(snap,a.name));
      if(ok)option(count()===4?'查看全册':'下一处',()=>count()===4?book():select(journal.findIndex(v=>!v)),true);
      else option('继续观察',back,true)
    }catch{announce('照片暂时无法保存，再试一次')}
  }
  function download(url,title){
    const a=document.createElement('a');a.href=url;a.download='圆明游记·'+title+'.jpg';
    document.body.appendChild(a);a.click();a.remove()
  }
  function back(){
    $('wildReview').hidden=true;$('wildPhoto').removeAttribute('src');frozen=false;drag=null;queued=false;waitFilm=.1;label()
  }
  function option(title,fn,gold=false){
    const b=document.createElement('button');b.textContent=title;b.onclick=fn;if(gold)b.className='butter';$('wildOptions').appendChild(b)
  }
  function review(url,title,tag,note){
    drag=null;frozen=true;queued=false;
    $('wildReview').hidden=false;$('wildName').textContent=title;$('wildTag').textContent=tag;$('wildNote').textContent=note;
    $('wildOptions').replaceChildren();$('wildShelf').hidden=!!url;$('wildPhoto').hidden=!url;
    if(url)$('wildPhoto').src=url;$('wildPage').scrollTop=0
  }
  function book(){
    review('','御苑生灵','福海图鉴　／　'+count()+' · 4',count()===4?'四景齐了。点开一幅照片重访，或把整册存成一张长图。':'选一处去观察，拍到指定动作即可入册。');
    $('wildShelf').replaceChildren();
    spots.forEach((a,i)=>{
      const b=document.createElement('button');
      if(seen(i)){
        const img=document.createElement('img');img.src=journal[i];img.alt=a.name;b.appendChild(img)
      }
      const title=document.createElement('b');title.innerHTML=a.name+'<small>'+(seen(i)?'已收录 · ':'待拍 · ')+a.task+'</small>';b.appendChild(title);
      b.onclick=()=>{
        if(!seen(i)){select(i);return}
        review(journal[i],a.name,'御苑生灵　／　'+a.task,a.note);
        option('返回图鉴',book);option('保存照片',()=>download(journal[i],a.name));option('再去看看',()=>select(i),true)
      };
      $('wildShelf').appendChild(b)
    });
    option('继续观察',back);
    if(count()===4)option('合成纪念册',collage,true);
    else option('去下一处',()=>select(journal.findIndex(v=>!v)),true)
  }
  async function collage(){
    const pics=journal.map(url=>{const img=new Image();img.src=url;return img});
    try{
      await Promise.all(pics.map(p=>p.decode()));
      if(!enabled||!frozen||$('wildShelf').hidden)return;
      const data=layoutFolio9(pics,spots);
      review(data,'福海四景','御苑生灵　／　四景齐集','长按图片或选择保存纪念册。');
      option('返回图鉴',book);option('保存纪念册',()=>download(data,'御苑生灵图鉴'),true)
    }catch{$('wildNote').textContent='有一张照片没能读出，请重新拍摄。'}
  }
  function install(unlock){
    for(let i=0;i<4;i++)try{const data=localStorage.getItem(albumKey+i);if(good(data))journal[i]=data}catch{}
    $('wildGo').hidden=false;$('wildGo').onclick=()=>{unlock();enter(-1)};$('wildMap').onclick=()=>enter(-1);
    $('wildNear').onclick=()=>{if(near>=0)enter(near)};
    Array.from($('wildTabs').children).forEach((b,i)=>b.onclick=()=>select(i));
    $('wildSeason').onclick=()=>{garden.advance();label()};
    $('wildSky').onclick=()=>{weather=(weather+1)%3;auto=0;label();announce(weather===0?'天气会自动变化':weather===1?'晴天':garden.season.value===3?'落雪':'细雨')};
    $('wildLight').onclick=()=>{hour=(hour+1)%4;gn=times[hour];label()};
    $('wildAction').onclick=()=>action();$('wildShot').onclick=photo;$('wildExit').onclick=leave;
    $('wildReset').onclick=()=>{reset();scene.elapsed=-1;scene.land=[1e8,1e8,1e8];scene.n=0;cue='';tips()};
    $('wildBook').onclick=book;$('wildBack').onclick=back;
    $('wildIn').onclick=()=>{zoom=clamp(zoom*1.16,.78,1.64)};
    $('wildOut').onclick=()=>{zoom=clamp(zoom/1.16,.78,1.64)};
    const view=$('wildLook');
    view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt,e.pointerId]};
    view.onpointermove=e=>{
      if(!drag||e.pointerId!==drag[4])return;
      const maxSpin=id===2?1.48:.62;
      yaw=clamp(drag[2]+(drag[0]-e.clientX)*2.15/innerHeight,-maxSpin,maxSpin);
      tilt=clamp(drag[3]+(e.clientY-drag[1])*1.1/innerHeight,-.23,.33)
    };
    view.onpointerup=e=>{if(drag&&e.pointerId===drag[4]&&hypot(e.clientX-drag[0],e.clientY-drag[1])<9)hit(e)};
    view.onlostpointercapture=()=>drag=null;
    view.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*exp(-e.deltaY*.001),.78,1.59)};
    addEventListener('keydown',e=>{
      if(cruise.active||Xn||Vo!=='play'||garden.active||worldPoet.active||kite.active||atelier.active)return;
      const k=e.code;
      if(!enabled){
        if(near>=0&&k==='KeyE'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();enter(near)}
        return
      }
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.altKey||e.metaKey||k==='Tab'||k==='Enter')return;
      e.preventDefault();if(e.repeat)return;
      if(frozen){if(k==='Escape')back();return}
      if(k==='Escape')leave();
      if(k==='KeyN')$('wildSeason').click();
      if(k==='KeyL')$('wildLight').click();
      if(k==='KeyM')Fh('book');
      if(k==='ArrowLeft')select(id-1);
      if(k==='ArrowRight')select(id+1);
      if(k==='KeyE')action();
      if(k==='KeyK'||k==='Space')photo();
    },true)
  }
  return {install,save,restore,frame,record,motion,camera,cancel,get active(){return enabled},get wet(){return wet()}}
}

const wild=makeWild9(Mr);
