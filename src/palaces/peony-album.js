// A painted album leaf, a five-petal incense tracing and a keepsake folding fan.
function createPeonyAlbum(image){
  const dialog=document.createElement('dialog');
  dialog.id='peonyBook';dialog.setAttribute('aria-labelledby','peonyHeading');
  dialog.innerHTML=[
    '<header><h2 id="peonyHeading"></h2><span id="peonyPage"></span><button id="peonyClose">离席　×</button></header>',
    '<div class="peTable"><div class="peMat">',
    '<canvas id="peonyPainting" width="1536" height="1024" aria-label="湖山牡丹图，按题意点选画中景物"></canvas>',
    '<canvas id="peonyPattern" width="1024" height="768" aria-label="从上方顺时针，沿金线描摹五瓣香篆"></canvas>',
    '<canvas id="peonyFan" width="1600" height="1066" aria-label="镂月寻芳纪念扇面"></canvas></div>',
    '<section><div id="peonyMarks"></div><h3 id="peonyTitle"></h3>',
    '<p id="peonyClue" aria-live="polite"></p><div class="peTools">',
    '<button id="peonyAid"></button><button id="peonyAgain">重新描香</button>',
    '<button id="peonyDone" class="peRed"></button></div></section></div>'
  ].join('');
  document.body.append(dialog);
  const $=id=>dialog.querySelector('#peony'+id),painting=$('Painting'),pattern=$('Pattern'),fan=$('Fan');
  const key='YuanMing.louyue.1';
  let found=0,finished=false,mode=-1,closeCallback,guide=false,attempts=0;
  // Locations are measured on the original handscroll. The halo is deliberately generous on a phone.
  const details=[
    [423,639,222,158,'一枝凝露','哪一朵牡丹最白，花心却藏了一点胭脂色？','画面左下，红紫之间。'],
    [619,462,82,94,'花间来客','有一位黄衣客，停在白牡丹上方。找找它的翅膀。','两朵花之间，水面上方。'],
    [371,284,114,59,'隔水相逢','不乘舟，也能到对岸。请点柳树旁的石拱桥。','左侧水面，桥下有倒影。'],
    [432,57,80,58,'云开见月','最后抬头看，哪一轮月亮快要藏进松梢？','松树右上方，远山上空。']
  ];
  function save(){return {found,finished}}
  function persist(){try{localStorage.setItem(key,JSON.stringify(save()))}catch{}}
  function restore(data){
    if(!data||!Number.isInteger(data.found)||data.found<0||data.found>details.length)return;
    found=data.found;finished=data.finished===true;persist();
  }
  try{restore(JSON.parse(localStorage.getItem(key)))}catch{}
  function marks(n,total){
    $('Marks').textContent=Array.from({length:total},(_,i)=>i<n?'◆':'◇').join(' ');
    $('Page').textContent=mode===0?'画中寻芳　'+n+' / '+total:mode===1?'梅花香篆　'+n+' / '+total:'花笺留念';
  }
  function draw(){
    const g=painting.getContext('2d');if(!image.naturalWidth)return;
    g.drawImage(image,0,0,painting.width,painting.height);
    for(let i=0;i<details.length;i++){
      const [x,y,r,h]=details[i];
      if(i===found&&guide){
        g.save();g.lineWidth=10;g.strokeStyle='#fff3b7';g.shadowBlur=15;g.shadowColor='#321800';
        g.beginPath();g.ellipse(x,y,r*.83,h*.84,0,0,Math.PI*2);g.stroke();g.restore();
      }
      if(i<found){
        const a=x+r*.65,b=Math.max(43,y-h*.7);
        g.fillStyle='#9a3924';g.strokeStyle='#fff4c7';g.lineWidth=4;
        g.beginPath();g.arc(a,b,32,0,Math.PI*2);g.fill();g.stroke();
        g.font='bold 38px KaiTi,serif';g.fillStyle='#ffefd1';g.textAlign='center';g.textBaseline='middle';
        g.fillText('壹贰叁肆'[i],a,b+1);
      }
    }
  }
  function riddle(){
    marks(found,details.length);draw();
    const target=details[found];
    $('Title').textContent=target?target[4]:'花月相宜';
    $('Clue').textContent=!image.naturalWidth?'画卷正在展开…':target?(guide?target[6]:target[5]):
      finished?'花月相宜，五瓣成篆。画中四景都找到了。':'出正门往西，到听香斋的香炉旁描一枚花篆。';
    $('Aid').hidden=!target;$('Aid').textContent=guide?'收起提示':'指点一二';
    $('Again').hidden=true;$('Done').hidden=!!target||(!gardenGuides()&&!finished);
    $('Done').textContent=finished?'展开折扇':'收画离席';
  }
  painting.onclick=e=>{
    if(mode!==0||!details[found]||!image.naturalWidth)return;
    const b=painting.getBoundingClientRect(),[x,y,r,h]=details[found];
    if(Math.hypot(((e.clientX-b.x)*1536/b.width-x)/r,((e.clientY-b.y)*1024/b.height-y)/h)>1){
      attempts++;if(attempts>=2){guide=true;riddle()}else $('Clue').textContent='再看一眼。'+details[found][5];
      return;
    }
    found++;guide=false;attempts=0;persist();riddle();
  };
  const tracer=createIncensePattern(pattern,(n,total)=>{
    if(mode!==1)return;
    const done=n===total;
    marks(n,total);
    if(done&&!finished){finished=true;persist()}
    $('Title').textContent=done?'香篆已成':'引香成梅';
    $('Clue').textContent=done?(found===details.length?'五瓣合拢，一缕香烟升起。展开折扇，收下今日的花月。':'五瓣合拢。正殿里还藏着一幅花月图，寻齐四景即可得扇。'):'从金色光点起，沿亮纹描香。也能从上方起，顺时针点亮五瓣。';
    $('Aid').hidden=done;$('Aid').textContent='代描一瓣';$('Again').hidden=false;
    $('Done').hidden=!done||found!==details.length;$('Done').textContent='展开折扇';
  });
  function souvenir(){
    if(!image.naturalWidth)return;
    const g=fan.getContext('2d'),tau=Math.PI*2;
    const bg=g.createLinearGradient(0,0,0,1066);bg.addColorStop(0,'#234a44');bg.addColorStop(1,'#102923');
    g.fillStyle=bg;g.fillRect(0,0,1600,1066);
    // Radial bamboo ribs and a painted, scalloped silk leaf.
    const angle=i=>-Math.PI/2+(i/24-.5)*1.99;
    function line(i,r1,r2,color,width){
      const a=angle(i);g.beginPath();g.moveTo(800+Math.cos(a)*r1,945+Math.sin(a)*r1);
      g.lineTo(800+Math.cos(a)*r2,945+Math.sin(a)*r2);g.strokeStyle=color;g.lineWidth=width;g.stroke();
    }
    g.lineCap='round';
    for(let i=0;i<=24;i++){line(i,0,383,'#5c311b',16);line(i,0,383,'#e4ba74',10);line(i,42,381,'#b38044',3)}
    g.save();g.beginPath();g.arc(800,945,855,angle(0),angle(24));g.arc(800,945,353,angle(24),angle(0),true);g.closePath();
    g.save();g.clip();g.drawImage(image,65,68,1470,772);
    for(let i=0;i<24;i++){
      g.beginPath();g.moveTo(800,945);g.arc(800,945,880,angle(i),angle(i+1));g.closePath();
      g.fillStyle=i%2?'#fff6da25':'#36241223';g.fill();
    }
    g.restore();g.strokeStyle='#e4c484';g.lineWidth=10;g.stroke();g.restore();
    for(const i of [0,24]){line(i,-22,862,'#562b1a',26);line(i,-22,862,'#b47738',13);line(i,-19,860,'#e3c078',3)}
    g.beginPath();g.arc(800,945,23,0,tau);g.fillStyle='#e1ba7d';g.fill();g.lineWidth=6;g.strokeStyle='#805025';g.stroke();
    g.fillStyle='#fff1bc';g.font='60px brush,KaiTi,serif';g.fillText('镂月寻芳',94,916);
    g.font='31px KaiTi,serif';g.fillText('圆明游记　·　后湖九洲',97,976);
    g.fillStyle='#a54431';g.fillRect(1390,857,103,107);g.fillStyle='#ffe8be';g.font='42px KaiTi,serif';
    g.fillText('花月',1399,901);g.fillText('清赏',1399,948);
  }
  function page(i){
    tracer.stop();mode=i;guide=false;attempts=0;
    dialog.dataset.page=i;
    $('Heading').textContent=['镂月开云','听香斋','镂月寻芳'][i];
    [painting,pattern,fan].forEach((v,n)=>v.hidden=i!==n);
    if(i===0)riddle();
    if(i===1)tracer.reset(finished);
    if(i===2){
      marks(2,2);souvenir();$('Title').textContent='花月入扇';
      $('Clue').textContent='出正殿北门，沿折廊走到尽头。倚栏望去，湖边也有画中的垂柳。';
      $('Aid').hidden=true;$('Again').hidden=true;$('Done').hidden=false;$('Done').textContent='保存扇面 PNG';
    }
  }
  $('Aid').onclick=()=>{if(mode===0){guide=!guide;riddle()}else if(mode===1)tracer.step()};
  $('Again').onclick=()=>tracer.reset(false);
  $('Done').onclick=()=>{
    if(mode===2){
      if(!image.naturalWidth)return;
      const a=document.createElement('a');a.href=fan.toDataURL('image/png');a.download='圆明游记·镂月寻芳.png';a.click();
    }else if(finished)page(2);else close();
  };
  function close(){
    if(!dialog.open)return;
    tracer.stop();dialog.close();mode=-1;const fn=closeCallback;closeCallback=null;fn?.();
  }
  $('Close').onclick=close;dialog.oncancel=e=>{e.preventDefault();close()};
  addEventListener('keydown',e=>{
    if(!dialog.open)return;
    if(!gardenGuides()&&e.code!=='Escape'&&e.code!=='KeyE')return;
    e.stopImmediatePropagation();
    if(e.key==='Escape'){e.preventDefault();close()}
  },true);
  image.addEventListener('load',()=>{if(mode===0)riddle();if(mode===2)souvenir()});
  return {save,restore,close,get stage(){return found===details.length?(finished?2:1):0},
    open(i,fn,near=false){
      closeCallback=fn;
      $('Close').textContent=near?'收起　×':'离席　×';
      page(i);
      if(near)dialog.show();else dialog.showModal();
      dialog.scrollTop=0;
    }
  };
}
