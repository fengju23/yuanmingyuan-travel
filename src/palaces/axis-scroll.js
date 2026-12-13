// The three desks share one painting. A visit edits a draft until the player confirms it.
function createAxisScroll(image) {
  const halls=['圆明园殿','奉三无私殿','九洲清晏'];
  const tasks=['题签','钤印','装裱'];
  const choices=[['九洲春晓','后湖烟柳','三殿晴光'],['朱文','白文','圆印'],['松石青绫','杏黄锦绢','绛红云锦']];
  const fields=['title','seal','silk'], key='YuanMing.axisScroll.1';
  const d=document.createElement('dialog');
  d.id='axisScroll';d.setAttribute('aria-labelledby','axisHeading');
  d.innerHTML=`
    <header><h2 id="axisHeading"></h2>
      <div id="axisProgress" aria-label="画卷进度"><span>题签</span><span>钤印</span><span>装裱</span></div>
      <button id="axisClose">离席　×</button>
    </header>
    <div class="axisDesk">
      <canvas id="axisCanvas" width="1680" height="1120"></canvas>
      <section>
        <h3></h3>
        <div id="axisChoices" role="group" aria-label="可选样式"></div>
        <p id="axisHint" aria-live="polite"></p>
        <button id="axisSuggest">落印于右上角</button>
        <button id="axisConfirm"></button>
        <button id="axisPNG">保存画卷 PNG ↓</button>
      </section>
    </div>`;
  document.body.append(d);
  const $=q=>d.querySelector(q);
  const canvas=$('#axisCanvas'), g=canvas.getContext('2d');
  const confirm=$('#axisConfirm'), hint=$('#axisHint'), options=$('#axisChoices');
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  let committed={stage:0,title:0,seal:0,silk:0,x:null,y:null};
  let index=0,draft=null,resume=null;
  const save=()=>({...committed});
  function persist(){try{localStorage.setItem(key,JSON.stringify(save()))}catch{}}
  function restore(data){
    if (![0,1,2,3].includes(data?.stage) || !fields.every(k=>[0,1,2].includes(data[k])))return;
    const {stage,title,seal,silk}=data;
    if(stage>=2 && (!Number.isFinite(data.x)||!Number.isFinite(data.y)))return;
    committed={stage,title,seal,silk,x:stage>=2?clamp(data.x,70,1466):null,y:stage>=2?clamp(data.y,70,954):null};
    persist();
    if(d.open){draft=save();render()}
  }
  try{restore(JSON.parse(localStorage.getItem(key)))}catch{}

  // The frame, calligraphy and seal share full-resolution canvas coordinates with the PNG.
  const dyes=['#214f50','#ae742c','#88372e'];
  function silk(kind){
    const tile=document.createElement('canvas');tile.width=tile.height=40;
    const t=tile.getContext('2d');
    t.fillStyle=dyes[kind];t.fillRect(0,0,40,40);
    t.strokeStyle='#f8e0a32d';t.lineWidth=1;
    for(let i=0;i<40;i+=4){t.beginPath();t.moveTo(i,0);t.lineTo(i,40);t.stroke()}
    t.strokeStyle='#ffe1a477';t.lineWidth=1.8;t.translate(20,20);t.beginPath();
    if(kind===0){t.rotate(Math.PI/4);t.rect(-14,-14,28,28);t.rect(-7,-7,14,14)}
    if(kind===1){t.arc(0,0,16,0,2*Math.PI);t.rect(-6,-6,12,12)}
    if(kind===2){
      t.moveTo(-20,11);t.lineTo(6,11);t.bezierCurveTo(24,10,18,-8,9,-6);
      t.bezierCurveTo(4,-22,-18,-11,-9,1);t.bezierCurveTo(-3,8,6,3,1,-4);
    }
    t.stroke();return g.createPattern(tile,'repeat');
  }
  const fabrics=dyes.map((_,i)=>silk(i));
  function stamp(){
    const {x,y,seal}=draft, red='#ae2d1c', white='#fff0c9';
    g.save();g.translate(x,y);g.rotate(-.035);
    g.beginPath();
    if(seal===2)g.arc(0,0,58,0,Math.PI*2);else g.rect(-55,-55,110,110);
    g.fillStyle=seal===1?red:'#fff0c9d9';g.fill();
    g.strokeStyle=red;g.lineWidth=7;g.stroke();
    g.strokeStyle=seal===1?white:red;g.lineWidth=2.5;
    g.beginPath();
    if(seal===2)g.arc(0,0,49,0,Math.PI*2);else g.rect(-48,-48,96,96);
    g.stroke();
    g.fillStyle=seal===1?white:red;
    g.font=seal===2?'bold 40px KaiTi,serif':'bold 45px KaiTi,serif';
    const step=seal===2?18:22;
    [...'九洲清赏'].forEach((c,n)=>g.fillText(c,n<2?step:-step,n%2?step:-step,step*1.9));
    g.restore();
  }
  function paint(){
    if(!image.complete || !image.naturalWidth || !draft)return;
    const {stage,title,silk}=draft;
    const mounted=stage===3 || index===2 && stage===2;
    g.fillStyle=mounted?fabrics[silk]:'#e6ce9e';g.fillRect(0,0,1680,1120);
    g.strokeStyle='#ffe1a3';g.lineWidth=3;g.strokeRect(10,10,1660,1100);
    g.fillStyle='#51301e';g.fillRect(56,32,1568,1056);
    g.fillStyle='#ffe7b3';g.fillRect(60,36,1560,1048);
    g.save();g.translate(72,48);g.drawImage(image,0,0,1536,1024);
    g.textBaseline='middle';g.textAlign='center';
    if(stage>0 || index===0){
      g.fillStyle='#302d25';g.font='102px brush, KaiTi, serif';
      [...choices[0][title]].forEach((c,i)=>g.fillText(c,620+i*110,85,105));
    }
    if(draft.x!==null) stamp();
    g.restore();
    canvas.setAttribute('aria-label',index===1 && stage>=1?'点画面落印，再点可移印':choices[0][title]+'画卷预览');
  }
  const loaded=()=>image.complete && !!image.naturalWidth;
  function render(saved=false){
    const {stage}=draft;
    const blocked=index>stage, stamping=index===1 && !blocked;
    const needsStamp=stamping && draft.x===null;
    const dirty=Object.keys(committed).some(k=>committed[k]!==draft[k]);
    d.dataset.index=index;d.dataset.stage=stage;
    $('#axisHeading').textContent=halls[index];
    [...$('#axisProgress').children].forEach((el,i)=>{
      el.textContent=(stage>i?'✓ ':'')+tasks[i];
      el.className=index===i?'here':stage>i?'finished':'';
    });
    $('h3').textContent=blocked?'前殿有约':['为画题签','择印落款','选绫装裱'][index];
    options.hidden=blocked;
    [...options.children].forEach((btn,i)=>{
      btn.lastChild.textContent=choices[index][i];
      btn.setAttribute('aria-pressed',String(i===draft[fields[index]]));
    });
    canvas.classList.toggle('canStamp',stamping);canvas.tabIndex=stamping?0:-1;
    $('#axisSuggest').hidden=!stamping;
    confirm.hidden=blocked;
    confirm.textContent=['确认题签','确认钤印','装裱收藏'][index];
    confirm.disabled=!loaded() || needsStamp;
    $('#axisPNG').hidden=index!==2 || stage!==3 || dirty || !loaded();
    const guide=[
      '选一幅题签，看看哪四个字最配眼前春景。',
      needsStamp?'选好印章，轻点画中留白处落印。':'再点画面可移动印章，满意后确认。',
      '选一种绫绢围边，装裱后即可保存整幅画。'
    ];
    if(!loaded())hint.textContent=image.complete?'画卷未能展开，请离席后刷新重试。':'正在展卷…';
    else if(blocked)hint.textContent='请先离席，前往'+halls[stage]+'完成'+tasks[stage]+'，再来此处。';
    else if((saved || index===2 && !dirty) && stage===3)hint.textContent='画卷已收藏。可在九洲清晏保存成品。';
    else if(saved)hint.textContent=tasks[index]+'已定。请到'+halls[stage]+'继续'+tasks[stage]+'。';
    else hint.textContent=guide[index];
    paint();
  }
  for(let i=0;i<3;i++){
    const btn=document.createElement('button');
    btn.innerHTML='<i aria-hidden="true"></i><span></span>';
    btn.onclick=()=>{draft[fields[index]]=i;render()};
    options.append(btn);
  }
  function place(x,y){
    if(index!==1 || draft.stage<1 || !loaded())return;
    draft.x=Math.round(clamp(x,70,1466));draft.y=Math.round(clamp(y,70,954));
    if(draft.y<201 && draft.x>500 && draft.x<1070)draft.y=201;
    render();
  }
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    place((e.clientX-r.left)*1680/r.width-72,(e.clientY-r.top)*1120/r.height-48);
  };
  $('#axisSuggest').onclick=()=>place(1364,96);
  confirm.onclick=()=>{
    if(index>draft.stage || confirm.disabled)return;
    draft.stage=Math.max(draft.stage,index+1);
    committed={...draft};persist();render(true);
  };
  $('#axisPNG').onclick=()=>{
    if($('#axisPNG').hidden)return;
    const a=document.createElement('a');
    a.download='圆明游记·'+choices[0][committed.title]+'.png';
    a.href=canvas.toDataURL('image/png');a.click();
  };
  function close(){
    if(!d.open)return;
    d.close();draft=null;
    const fn=resume;resume=null;fn?.();
  }
  $('#axisClose').onclick=close;
  d.oncancel=e=>{e.preventDefault();close()};
  window.addEventListener('keydown',e=>{
    if(!d.open)return;
    if(!gardenGuides()&&e.code!=='Escape'&&e.code!=='KeyE')return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'||e.key==='Escape'){e.preventDefault();close()}
    else if(e.target===canvas && ['Space','Enter'].includes(e.code)){
      e.preventDefault();$('#axisSuggest').click();
    }
  },true);
  const refresh=()=>{if(d.open)render()};
  image.addEventListener('load',refresh);image.addEventListener('error',refresh);
  function open(i,onClose,near=false){
    $('#axisClose').textContent=near?'收起　×':'离席　×';
    index=[0,1,2].includes(i)?i:0;
    draft=save();resume=onClose;
    render();
    if(!d.open){if(near)d.show();else d.showModal()}
    d.scrollTop=0;
    document.fonts?.load('102px brush',choices[0].join('')).then(()=>{if(d.open)paint()}).catch(()=>{});
  }
  return {open,save,restore,close,get active(){return d.open},get stage(){return committed.stage}};
}
