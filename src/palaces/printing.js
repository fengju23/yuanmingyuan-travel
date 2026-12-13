// Four original paintings, each printed in three passes. A finished plate survives a visit.
function createWoodprint() {
  const d = document.createElement('dialog');
  d.id = 'woodprint';
  d.setAttribute('aria-labelledby','woodTitle');
  d.innerHTML = `
    <header><h2 id="woodTitle">木版套印</h2><small></small>
      <button id="woodMode"></button><button id="woodClose">离席　×</button>
    </header>
    <div id="woodSeasons" role="group" aria-label="四季画样"></div>
    <div class="woodDesk">
      <div class="woodFrame"><canvas id="woodCanvas" width="764" height="508"></canvas></div>
      <section>
        <h3></h3>
        <div id="woodPlates"><span>墨线</span><span>青绿</span><span>朱彩</span></div>
        <p aria-live="polite"></p>
        <div id="woodAmount" hidden><i></i></div>
        <button id="woodPNG" hidden>保存画笺 ↓</button>
        <button id="woodMain" disabled>展卷中…</button>
      </section>
    </div>`;
  document.body.append(d);
  const $ = q => d.querySelector(q);
  const paper = $('#woodCanvas'), ctx = paper.getContext('2d'), w = paper.width, h = paper.height;
  const main = $('#woodMain'), gallery = $('#woodMode'), hint = $('p'), amount = $('#woodAmount');
  const titles = ['春桥燕影','荷风白鹭','枫岸归舟','雪殿双禽'];
  const plates = ['墨线','青绿','朱彩'], storage = 'YuanMing.woodprint.1';
  const cells = new Uint8Array(24*16);
  let image;
  let idx=0, mode='print', printed=0, steps=[0,0,0,0], done=false, callback=null;
  let loaded=-1, layers=[], pointer=null, last=null, marked=0;
  const has = i => !!(printed & (1<<i));
  const count = () => titles.filter((_,i)=>has(i)).length;
  const save = () => ({printed,plates:steps.slice()});
  function persist() {try {localStorage.setItem(storage,JSON.stringify(save()))} catch {}}
  function restore(data) {
    if (!Number.isInteger(data?.printed) || data.printed<0 || data.printed>15) return;
    printed=data.printed;
    steps=titles.map((_,i)=>[0,1,2].includes(data.plates?.[i]) ? data.plates[i] : 0);
    persist();
    if (d.open) show(idx,mode);
  }
  try {restore(JSON.parse(localStorage.getItem(storage)))} catch {}

  // Derive a dark key plate and a cool-colour pass, leaving warm pigments for the last pass.
  function separate() {
    if (loaded===idx) return;
    const a=image.naturalWidth/2, b=image.naturalHeight/2;
    ctx.drawImage(image,(idx%2)*a+2,(idx>>1)*b+2,a-4,b-4,0,0,w,h);
    const full=ctx.getImageData(0,0,w,h), ink=ctx.createImageData(w,h), green=ctx.createImageData(w,h);
    const src=full.data;
    for (let i=0;i<src.length;i+=4) {
      const r=src[i], g=src[i+1], blue=src[i+2];
      const depth=Math.max(0,1-(.25*r+.6*g+.15*blue)/202)**1.45;
      const cool=Math.min(1,Math.max(0,(Math.max(g,blue)-r+19)/33));
      const line=248-depth*231;
      ink.data[i]=line; ink.data[i+1]=line*.95; ink.data[i+2]=line*.84;
      for (let j=i;j<i+3;j++) green.data[j]=ink.data[j]*(1-cool)+src[j]*cool;
      ink.data[i+3]=green.data[i+3]=255;
    }
    layers=[ink,green,full].map(pixels=>{
      const c=document.createElement('canvas'); c.width=w; c.height=h;
      c.getContext('2d').putImageData(pixels,0,0);
      return c;
    });
    loaded=idx;
  }
  function show(i,view,finished=false) {
    pointer=last=null; cells.fill(0); marked=0;
    idx=i; mode=view; done=finished;
    const collected=has(i), stage=done || (view==='gallery' && collected) ? 3 : steps[i];
    const active=view==='print' && !done, reward=stage===3;
    d.dataset.mode=view; d.dataset.stage=stage;
    $('#woodTitle').textContent=({paper:'四季画样',print:'木版套印',gallery:'四时画册'})[view];
    $('small').textContent='已藏 '+count()+' / 4';
    $('h3').textContent=titles[i];
    gallery.textContent=view==='gallery'?'选画样':'看画册';
    [...$('#woodSeasons').children].forEach((btn,n)=>{
      btn.setAttribute('aria-pressed',String(n===i));
      btn.textContent='春夏秋冬'[n]+(has(n)?'　✓':'');
    });
    [...$('#woodPlates').children].forEach((el,n)=>{
      el.className=n<stage?'inked':active && n===stage?'inking':'';
    });
    $('#woodPlates').hidden=view==='paper';
    amount.hidden=!active; amount.firstChild.style.width='0%';
    $('#woodPNG').hidden=!reward;
    main.textContent=active?'帮我印好'+plates[stage]+'版':reward?'再印一张':steps[i]?'接着套印':'开始套印';
    hint.textContent=active?'在画纸上来回擦印，铺满大半张就能换版。':
      reward?(count()===4?'四季集齐，可选任一季保存。':'已收入画册，可选其他季节再印。'):
      view==='paper'?'选一季画样，用三块色版套印成画。':'这幅画尚未收录。印完三版即可收藏。';
    main.disabled=$('#woodPNG').disabled=!image.naturalWidth;
    if (!image.naturalWidth) {hint.textContent=image.complete?'画样未能加载，请稍后刷新重试。':'正在铺纸…';return}
    separate();
    ctx.fillStyle='#f7ecd0'; ctx.fillRect(0,0,w,h);
    if (view==='paper' || reward) ctx.drawImage(layers[2],0,0);
    else if (active && stage>0) ctx.drawImage(layers[stage-1],0,0);
    else {ctx.globalAlpha=active ? .26 : .62;ctx.drawImage(layers[0],0,0);ctx.globalAlpha=1}
    paper.setAttribute('aria-label',titles[i]+(active?'，在纸面擦印'+plates[stage]+'版':''));
  }
  function complete() {
    if (mode!=='print' || done) {show(idx,'print');return}
    const finished=steps[idx]===2;
    if (finished) printed|=1<<idx;
    steps[idx]=finished?0:steps[idx]+1;
    persist(); show(idx,'print',finished);
  }
  // Brush a continuous band even when a finger moves quickly. Count each cell only once.
  function rub(e) {
    if (pointer!==e.pointerId) return;
    const r=paper.getBoundingClientRect();
    const x=(e.clientX-r.x)*w/r.width, y=(e.clientY-r.y)*h/r.height;
    const [ox,oy]=last||[x,y], dx=x-ox, dy=y-oy, n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/26));
    ctx.save(); ctx.beginPath();
    for (let k=1;k<=n;k++) {
      const u=ox+dx*k/n, v=oy+dy*k/n;
      ctx.moveTo(u+82,v);ctx.arc(u,v,82,0,Math.PI*2);
      for(let j=0;j<cells.length;j++) {
        if (!cells[j] && ((j%24+.5)*w/24-u)**2+((Math.floor(j/24)+.5)*h/16-v)**2<82**2) {
          cells[j]=1;marked++;
        }
      }
    }
    ctx.clip();ctx.drawImage(layers[steps[idx]],0,0);ctx.restore();last=[x,y];
    const fraction=marked/(cells.length*.67);
    amount.firstChild.style.width=Math.min(100,fraction*100)+'%';
    if (fraction>=1) complete();
  }
  paper.onpointerdown=e=>{
    if (mode!=='print' || done || main.disabled || pointer!==null) return;
    paper.setPointerCapture(e.pointerId);pointer=e.pointerId;rub(e);
  };
  paper.onpointermove=rub;
  paper.onlostpointercapture=paper.onpointercancel=paper.onpointerup=e=>{
    if (e.pointerId===pointer) pointer=last=null;
  };
  titles.forEach((title,i)=>{
    const button=document.createElement('button');
    button.title=title; button.onclick=()=>{if(i!==idx)show(i,mode)};
    $('#woodSeasons').append(button);
  });
  main.onclick=complete;
  gallery.onclick=()=>show(idx,mode==='gallery'?'paper':'gallery');
  $('#woodPNG').onclick=()=>{
    if (!has(idx)) return;
    const a=document.createElement('a');
    a.download='圆明游记·'+titles[idx]+'.png';
    a.href=layers[2].toDataURL('image/png');a.click();
  };
  function close() {
    if (!d.open) return;
    pointer=last=null;
    d.close();
    const resume=callback;callback=null;resume?.();
  }
  $('#woodClose').onclick=close;
  d.oncancel=e=>{e.preventDefault();close()};
  window.addEventListener('keydown',e=>{
    if (!d.open) return;
    if (d.classList.contains('atDesk') && e.code!=='Escape' && e.key!=='Escape') return;
    e.stopImmediatePropagation();
    if (e.key==='Escape' || e.code==='Escape') {e.preventDefault();close()}
  },true);
  function open(season,view,onClose,atDesk=false) {
    callback=onClose;
    d.classList.toggle('atDesk',atDesk);
    if (!image) {
      image=hallPrintImage;
      const refresh=()=>{if(d.open)show(idx,mode)};
      image.addEventListener('load',refresh);
      image.addEventListener('error',refresh);
    }
    show([0,1,2,3].includes(season)?season:0,view);
    if (!d.open) atDesk?d.show():d.showModal();
  }
  return {open,close,save,restore,count,get active(){return d.open}};
}
