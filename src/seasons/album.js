function createPoet(T){
  const $=name=>document.getElementById(name),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const sites=[
    {name:'桃岸春晓',place:'万方安和',site:2,k:0,h:0,w:false,eye:[-914.15,2.04,-197.58],aim:[-944,2.15,-219.4],poem:'桃花临水，红桥过春。'},
    {name:'荷亭听雨',place:'曲院风荷',site:3,k:1,h:1,w:true,eye:[-347.2,1.46,-68.3],aim:[-337,1.59,-80.6],poem:'细雨入荷，白鹭低飞。'},
    {name:'金汀落照',place:'方壶胜境',site:5,k:2,h:2,w:false,eye:[363.6,2.48,-685.6],aim:[327,3.35,-697],poem:'落日铺金，秋声满岸。'},
    {name:'琼楼初雪',place:'海岳开襟',site:6,k:3,h:1,w:true,eye:[647.5,3.38,-319],aim:[637,1.35,-402],poem:'千山渐白，楼影浮青。'},
    {name:'长桥映月',place:'九孔桥',site:3,k:1,h:3,w:false,eye:[-395,1.45,-72.36],aim:[-348,5.32,-55],poem:'一桥横水，月落九环。'}
  ];
  const hourNames=['清晨','午后','晚霞','月夜'],hours=[8.67,14.88,17.45,18.94],labels='春夏秋冬';
  const bookKey='YuanMing.folio.1.',plate=new Array(4).fill(null),sum=()=>plate.filter(Boolean).length;
  let enabled=false,scene=0,hour=0,wet=false,parkRain=false,queued=false,snapDelay=0,drag=null,aim=0,tilt=0,zoom=1;
  let nature,storedFov=57,lastRain='',fresh='',current='',fallback=false,loading=0;
  const printing=()=>!$('poemViewer').hidden;
  function saved(){
    for(let i=0;i<4;i++)try{
      const url=localStorage.getItem(bookKey+i);
      if(url&&url.length<900000&&url.startsWith('data:image/jpeg;base64,'))plate[i]=url;
    }catch{}
  }
  const weatherText=(k,w)=>w?(k===3?'雪':'雨'):'晴';
  const desc=(k,h,w)=>labels[k]+'日　'+hourNames[h]+'　'+weatherText(k,w);
  const count=()=>sum()===4?5:4;
  const match=()=>{const a=sites[scene];return garden.season.value===a.k&&hour===a.h&&a.w===wet};
  function controls(){
    const a=sites[scene],k=garden.season.value;
    $('folioNo').textContent=(scene===4?'藏景':('第'+'一二三四'[scene]+'景'))+'　/　'+a.place;
    $('verseName').textContent=a.name;
    $('verseBrief').textContent=scene===4?'四季集齐，赠你一轮明月。':(plate[scene]?'已入册　':match()?'可以入册　':'入册条件　')+desc(a.k,a.h,a.w);
    $('verseBrief').className=match()?'matched':'';
    $('folioOpen').innerHTML='画册<small>'+sum()+' / 4</small>';
    $('lensWeather').lastElementChild.textContent=k===3?'雪':'雨';
    for(let [id,which] of [['lensQuarter',k],['sunTime',hour],['lensWeather',+wet]]){
      [...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===which)));
    }
    $('frameCoach').textContent=match()?(matchMedia('(pointer:coarse)').matches?'拖动取景　·　点拍照留住这一刻':'拖动取景　·　滚轮缩放　·　空格拍照'):'调好季节、时间和天气，即可收入画册';
  }
  function reset(){drag=null;aim=tilt=0;zoom=1}
  function choose(i,correct=false){
    scene=(i+count())%count();const a=sites[scene];reset();
    hour=correct||scene===0||scene===4?a.h:1;wet=correct&&a.w;gn=hours[hour];
    garden.change(a.k);df(a.eye[0],a.eye[2],0);
    rainLevel.value=wet?1:0;queued=false;current='';snapDelay=.07;
    pt.root.visible=false;Nn.visible=false;
    $('poemViewer').hidden=true;$('poemNotice').textContent='';$('pressFilm').disabled=false;
    Xt.play('warp');controls();
  }
  function enter(){
    document.exitPointerLock?.();dc=false;west.cancel();lake.cancel();market.cancel();palace.hide();
    storedFov=Kn.fov;enabled=true;
    document.body.classList.add('inPoem');$('poetry').hidden=false;
    choose(Math.max(0,plate.findIndex(v=>!v)));$i();
  }
  function leave(){
    enabled=false;queued=false;drag=null;wet=false;parkRain=false;rainLevel.value=0;
    $('poemViewer').hidden=true;$('poetry').hidden=true;document.body.classList.remove('inPoem');
    Kn.fov=storedFov;Kn.updateProjectionMatrix();
    const a=sites[scene];xc(a.site);mi();$i();
    if(scene===0){df(-914.26,-197.64,-.95);wn=.01}
    if(scene===1){df(-330.5,-67.1,-.261);wn=.115}
    if(scene===4){df(-366.55,-56.43,1.51);wn=.056}
    yt('打开舆图可回到「四时入画」。');
  }
  function camera(){
    if(!enabled)return false;
    const a=sites[scene],v=Kn.position;v.set(...a.eye);
    const [x,y,z]=a.aim,azimuth=Math.atan2(x-v.x,v.z-z)+aim,ratio=clamp((1.2-Kn.aspect)*1.3,0,1);
    const az=azimuth+[.153,.02,-.13,.032,.01][scene]*ratio;
    const pitch=Math.atan2(y-v.y,Math.hypot(x-v.x,z-v.z))+tilt;
    const fov=(57+ratio*15)/zoom;
    if(Kn.fov!==fov){Kn.fov=fov;Kn.updateProjectionMatrix()}
    Kn.lookAt(v.x+Math.sin(az),v.y+Math.tan(pitch),v.z-Math.cos(az));
    pt.root.visible=false;return true;
  }
  function tick(dt){
    if(!enabled&&document.body.classList.contains('byLake'))parkRain=false;
    if(kite.active||atelier.active)parkRain=false;const w=tea13.active||moon.active||life.active||cruise.active?false:wild.active?wild.wet:enabled?wet:parkRain;
    rainLevel.value+=((w?1:0)-rainLevel.value)*(1-Math.exp(-dt*6.7));
    if(rainLevel.value<.001)rainLevel.value=0;
    const text=garden.season.value===3?(w?'停雪':'落雪'):(w?'停雨':'落雨');
    if(text!==lastRain){lastRain=text;$('fieldSky').textContent=text}
    snapDelay=Math.max(0,snapDelay-dt);
  }
  function frame(dt){
    nature(dt);
    if(!enabled)return;
    As.visible=false;Nn.visible=false;
    for(const o of kh)o.visible=false;
  }
  function setWet(v){
    wet=v;rainLevel.value=v?1:0;snapDelay=.09;Xt.play('splash');controls();
  }
  function runFilm(){
    if(queued||printing())return;
    $('pressFilm').disabled=true;queued=true;
  }
  function record(){
    if(!enabled||!queued||snapDelay>0)return;
    queued=false;$('pressFilm').disabled=false;Xt.play('stamp');
    const canvas=$('gl'),thumb=document.createElement('canvas');
    try{
      const scale=Math.min(1,1080/Math.max(canvas.width,canvas.height));
      thumb.width=Math.round(canvas.width*scale);thumb.height=Math.round(canvas.height*scale);
      thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);
      fresh=canvas.toDataURL('image/jpeg',.957);current=thumb.toDataURL('image/jpeg',.89);
      print();
    }catch{ $('poemNotice').textContent='浏览器未能保存画面，请重新拍照。' }
  }
  function link(data,name){
    const a=document.createElement('a');a.download='圆明游记·'+name+'.jpg';a.href=data;
    document.body.appendChild(a);a.click();a.remove();
  }
  function option(txt,fn,style=''){
    const b=document.createElement('button');b.textContent=txt;b.className=style;
    b.onclick=()=>{Xt.play('tap');fn()};$('printButtons').appendChild(b);return b;
  }
  function display(book,top,title,status){
    ++loading;drag=null;$('poemViewer').hidden=false;
    $('finePrint').hidden=book;$('seasonPlates').hidden=!book;$('seasonPlates').replaceChildren();
    $('printDetails').textContent=top;$('printName').textContent=title;$('printStatus').textContent=status;
    $('printButtons').replaceChildren();$('printSheet').scrollTop=0;
  }
  function back(){loading++;$('poemViewer').hidden=true;controls()}
  function print(){
    const a=sites[scene],ok=match()&&scene<4;
    let first=false;
    if(ok&&!plate[scene]){savePicture();first=true}
    const cue=first?(sum()===4?'四景合卷，解锁「长桥映月」。':a.poem+'　已收入画册。'):scene===4?a.poem:ok?'可以替换画册中的同一景。':'此刻可单独保存。入册需要'+desc(a.k,a.h,a.w)+'。';
    display(false,a.place+'　·　'+desc(garden.season.value,hour,wet),a.name,cue+(fallback?' 浏览器存储已满，请在离开前导出。':''));
    $('finePrint').src=fresh;
    option('保存照片',()=>link(fresh,a.place+'·'+labels[garden.season.value]+hourNames[hour]));
    if(ok&&!first)option('替换入册',()=>{savePicture();album()});
    if(scene===4||sum()===4)option('查看画册',album,'gold');
    else if(ok)option('下一景',()=>choose(plate.findIndex(v=>!v)),'gold');
    else option('调到题景',()=>choose(scene,true),'gold');
  }
  function savePicture(){
    plate[scene]=current;
    try{localStorage.setItem(bookKey+scene,current)}catch{fallback=true}
    controls();
  }
  function album(){
    const done=sum()===4;
    display(true,'圆明游记　/　'+sum()+' 景入册','四时入画',done?'四景已齐，可保存整张四季图。':('点空白页去取景，集齐四季可解锁「长桥映月」。'));
    plate.forEach((v,i)=>{
      const b=document.createElement('button');b.onclick=()=>{
        if(!v){choose(i);return}
        display(false,sites[i].place+'　·　画册',sites[i].name,sites[i].poem);
        $('finePrint').src=v;
        option('画册',album);option('保存此页',()=>link(v,sites[i].name));option('重拍',()=>choose(i,true),'gold');
      };
      if(v){const img=document.createElement('img');img.src=v;img.alt=sites[i].name;b.appendChild(img)}
      else{const span=document.createElement('strong');span.textContent=labels[i];b.appendChild(span)}
      const t=document.createElement('span');t.textContent=sites[i].name+(v?'　✓':'　↗');b.appendChild(t);
      $('seasonPlates').appendChild(b);
    });
    if(done){option('长桥映月',()=>choose(4));option('导出四季图',spread,'gold')}
    else option('去下一景',()=>choose(plate.findIndex(v=>!v)),'gold');
  }
  async function spread(){
    const token=loading;
    try{
      const cards=await Promise.all(plate.map(async url=>{const im=new Image();im.src=url;await im.decode();return im}));
      const ratio=cards.map(p=>p.width/p.height);
      const heights=[0,2].map(i=>Math.round(1732/(ratio[i]+ratio[i+1])));
      const cv=document.createElement('canvas');cv.width=1920;cv.height=442+heights[0]+heights[1];
      const ink=cv.getContext('2d');
      ink.fillStyle='#f8efd9';ink.fillRect(0,0,1920,cv.height);
      ink.strokeStyle='#b48d4e';ink.lineWidth=2;ink.strokeRect(28,28,1864,cv.height-56);
      ink.fillStyle='#143c39';ink.font='66px brush,KaiTi,serif';ink.fillText('四 时 入 画',77,123);
      ink.fillStyle='#98703f';ink.font='33px KaiTi,serif';ink.textAlign='right';ink.fillText('圆 明 游 记　 ·　 御 苑 风 物',1840,119);
      for(let i=0;i<4;i++){
        const a=sites[i],pic=cards[i],height=heights[i>>1],width=Math.round(height*ratio[i]);
        const x=i%2?1844-width:76,start=i>1?282+heights[0]:173,y=start+height-535;
        ink.drawImage(pic,x,start,width,height);
        ink.fillStyle='#ab4033';ink.fillRect(x,y+553,52,52);
        ink.textAlign='center';ink.font='35px brush,KaiTi,serif';ink.fillStyle='#fff5d6';ink.fillText(labels[i],x+26,y+591);
        ink.fillStyle='#173b30';ink.textAlign='left';ink.font='41px brush,KaiTi,serif';ink.fillText(a.name,x+71,y+594,Math.min(width-78,198));
        ink.textAlign='right';ink.font='30px KaiTi,serif';if(width>420)ink.fillText(a.place,x+width-3,y+591);
      }
      if(token!==loading)return;
      const url=cv.toDataURL('image/jpeg',.956);
      display(false,'圆明游记　·　合卷','四季图','点击保存，手机也可长按图片。');$('finePrint').src=url;
      option('查看画册',album);option('保存四季图',()=>link(url,'四时入画'),'gold');
    }catch{$('printStatus').textContent='合卷失败，请重新拍摄缺失的画页。'}
  }

  function install(unlock){
    nature=initNature(T);saved();
    $('poetGo').hidden=false;$('poetGo').onclick=()=>{unlock();enter()};$('poetMap').onclick=enter;
    $('fieldSky').onclick=()=>{parkRain=!parkRain;Xt.play('splash')};
    $('vistaBack').onclick=()=>choose(scene-1);$('vistaNext').onclick=()=>choose(scene+1);
    $('goForWalk').onclick=leave;
    $('pressFilm').onclick=runFilm;$('backStudio').onclick=back;$('folioOpen').onclick=album;
    $('lensUp').onclick=()=>zoom=clamp(zoom*1.15,.73,2.85);
    $('lensDown').onclick=()=>zoom=clamp(zoom/1.15,.73,2.85);
    $('lensReset').onclick=reset;
    for(const [id,fn] of [['lensQuarter',i=>garden.change(i)],['sunTime',i=>{hour=i;gn=hours[i]}],['lensWeather',i=>setWet(!!i)]]){
      [...$(id).children].forEach((b,i)=>b.onclick=()=>{fn(i);snapDelay=.085;controls()});
    }
    const plane=$('framePad');
    plane.onpointerdown=e=>{plane.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,aim,tilt,e.pointerId]};
    plane.onpointermove=e=>{
      if(!drag||e.pointerId!==drag[4])return;
      const r=1/(innerHeight*zoom);
      aim=clamp(drag[2]-(e.clientX-drag[0])*r,-1.44,1.44);
      tilt=clamp(drag[3]+(e.clientY-drag[1])*r,-.69,.86);
    };
    plane.onlostpointercapture=()=>drag=null;
    plane.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0011),.73,2.85)};
    window.addEventListener('keydown',e=>{
      if(!enabled)return;
      const key=e.code;e.stopImmediatePropagation();
      if(e.ctrlKey||e.altKey||e.metaKey||key==='Tab'||key==='Enter')return;
      e.preventDefault();
      if(e.repeat)return;
      if(printing()){if(key==='Escape')back();return}
      switch(key){
        case 'Escape':leave();break;
        case 'KeyK':case 'Space':runFilm();break;
        case 'ArrowLeft':choose(scene-1);break;
        case 'ArrowRight':choose(scene+1);break;
        case 'KeyN':garden.advance();controls();break;
        case 'KeyL':$('sunTime').children[(hour+1)%4].click();break;
        case 'KeyV':nm();break;
        case 'KeyM':album();break;
      }
    },true);
  }
  return {install,tick,camera,frame,record,get active(){return enabled}};
}

const rainLevel={value:0},stillWater=createStillWater(Mr),worldPoet=createPoet(Mr);
