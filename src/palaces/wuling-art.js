// Wipe away the mist on the original silk. The underlying image stays
// intact, and only the three discoveries are kept in the local journal.
function wulingMist(){
  const key='YuanMing.wuling.mist.1',panel=document.createElement('aside');
  panel.id='wulingMist';panel.hidden=true;
  panel.innerHTML='<header>武陵春色　·　桃溪拂雾<button>收起</button></header>'+
    '<div><img alt="桃溪山居图"><canvas width="1152" height="768" tabindex="0" aria-label="按住鼠标拂去薄雾，或用方向键移动、空格拂雾"></canvas></div>'+
    '<footer><span aria-live="polite"></span><a hidden download="武陵春色·桃溪山居图.jpg">保存画卷</a></footer>';
  document.body.appendChild(panel);
  const q=s=>panel.querySelector(s),img=q('img'),canvas=q('canvas'),link=q('a'),status=q('span');
  const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  const scenes=[[.171,.868,.103,.073,'渔舟'],[.477,.529,.155,.097,'朱桥'],[.837,.202,.139,.141,'山馆']];
  let seen=0,done=null,last=null,texture,anchor=[.5,.5];
  try{seen=Number(localStorage.getItem(key))&7}catch{}
  function report(){
    const found=scenes.filter((_,i)=>seen&(1<<i)).map(row=>row[4]);
    status.textContent=seen===7?'一叶渔舟过朱桥，桃花深处见山馆。':
      found.length?'已见'+found.join('、')+'，再寻'+scenes.filter((_,i)=>!(seen&(1<<i))).map(row=>row[4]).join('、')+'。':
      '按住鼠标拂开薄雾，找一找渔舟、朱桥和山馆。';
    link.hidden=seen!==7;
    if(seen===7){link.href=img.src;g.clearRect(0,0,W,H)}
  }
  function wipe(x,y,r){
    const brush=g.createRadialGradient(x*W,y*H,r*.42,x*W,y*H,r);
    brush.addColorStop(0,'#000');brush.addColorStop(1,'#0000');
    g.fillStyle=brush;g.fillRect(x*W-r,y*H-r,2*r,2*r);
  }
  function reveal(x,y){
    if(seen===7)return;
    const [a,b]=last||[x,y],n=Math.min(45,Math.max(1,Math.ceil(Math.hypot(x-a,y-b)*30)));
    for(let j=1;j<=n;j++)wipe(a+(x-a)*j/n,b+(y-b)*j/n,85);
    last=[x,y];
    scenes.forEach(([u,v,w,h],i)=>{
      if(seen&(1<<i)||((x-u)/w)**2+((y-v)/h)**2>1)return;
      seen|=1<<i;wipe(u,v,240);
      try{localStorage.setItem(key,String(seen))}catch{}
      Xt.play('stamp');report();
    });
  }
  function fog(){
    g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
    const wash=g.createLinearGradient(0,0,0,H);
    for(const [t,color] of [[0,'#faf1d372'],[.26,'#f7f1d6ba'],[.5,'#d9e6dfc4'],[.73,'#faf4dc98'],[1,'#e1e5ddbf']])
      wash.addColorStop(t,color);
    g.fillStyle=wash;g.fillRect(0,0,W,H);
    for(let i=0;i<38;i++){
      const x=(i*.618%1)*W,y=(i*.383%1)*H;
      const puff=g.createRadialGradient(x,y,0,x,y,127);
      puff.addColorStop(0,'#fffcea6f');puff.addColorStop(1,'#fffcef00');
      g.fillStyle=puff;g.fillRect(x-128,y-128,256,256);
    }
    g.globalCompositeOperation='destination-out';
    scenes.forEach(([x,y],i)=>{if(seen&(1<<i))wipe(x,y,240)});
    report();
  }
  function trace(e){
    const r=canvas.getBoundingClientRect();
    reveal((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=null;trace(e)};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))trace(e)};
  canvas.onlostpointercapture=()=>{last=null};
  canvas.onkeydown=e=>{
    const step={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.05],ArrowDown:[0,.05],Space:[0,0]}[e.code];
    if(!step)return;
    e.stopPropagation();e.preventDefault();
    anchor=anchor.map((v,i)=>Math.max(0,Math.min(1,v+step[i])));
    reveal(...anchor);
  };
  function close(){
    panel.hidden=true;last=null;
    const cb=done;done=null;cb?.();
  }
  q('button').onclick=close;
  for(const type of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(type,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  img.onload=()=>{if(texture)texture.needsUpdate=true};
  img.src='assets/images/wuling.jpg';
  return {close,visible:()=>!panel.hidden,open(i,cb){done=cb;panel.hidden=false;anchor=[.5,.5];fog()},
    material(T){
      texture=new T.Texture(img);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
      if(img.complete&&img.naturalWidth)texture.needsUpdate=true;
      return new T.MeshBasicMaterial({map:texture});
    }};
}
