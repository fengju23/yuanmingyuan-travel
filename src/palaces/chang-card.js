// Compose the visitor's version locally. The desk and downloaded card use the same canvas.
function createChangCard(){
  const key='YuanMing.songhe.1',art=new Image(),panel=document.createElement('aside');
  const titles=['松鹤长春','安康长乐','岁岁平安','山静日长'],seals=['长春','清嘉','如意'];
  panel.id='changCard';panel.hidden=true;panel.setAttribute('aria-label','长春仙馆 · 松鹤题笺');
  panel.innerHTML=`<header>松鹤题笺 <small>长春仙馆</small><button type="button">收起</button></header>
    <section><canvas width="1536" height="1024" role="button" tabindex="0" aria-label="在图中落印，方向键移动印章，回车确认"></canvas>
    <div><h3>题字</h3><nav></nav><h3>印文</h3><nav></nav><h3>印色</h3><nav></nav>
    <p role="status"></p><a download="长春仙馆·松鹤题笺.png" hidden>保存画笺</a></div></section>`;
  document.body.append(panel);
  const find=s=>panel.querySelector(s),canvas=find('canvas'),ctx=canvas.getContext('2d'),link=find('a');
  const choices=[titles,seals,['朱砂','胭脂']],fields=['title','seal','color'];
  let data={title:0,seal:0,color:0,x:146,y:614,placed:false},done=null,texture=null;
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&fields.every((k,i)=>Number.isInteger(saved[k])&&choices[i][saved[k]])&&
      Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&typeof saved.placed==='boolean')data=saved;
  }catch{}
  function paint(){
    if(!art.naturalWidth)return;
    const {title,seal,color,placed}=data;
    data.x=Math.round(Math.max(58,Math.min(canvas.width-58,data.x)));
    data.y=Math.round(Math.max(58,Math.min(canvas.height-58,data.y)));
    ctx.drawImage(art,0,0,canvas.width,canvas.height);
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#35291f';
    ctx.font='94px brush, KaiTi, STKaiti, serif';
    [...titles[title]].forEach((v,i)=>ctx.fillText(v,237,162+i*112,106));
    ctx.font='36px KaiTi, STKaiti, serif';
    [...'长春仙馆'].forEach((v,i)=>ctx.fillText(v,141,354+i*46));
    if(placed){
      ctx.save();ctx.translate(data.x,data.y);ctx.rotate(-.035);
      ctx.fillStyle=color?'#8e2340':'#aa341e';ctx.globalAlpha=.93;ctx.fillRect(-32,-51,64,102);
      ctx.strokeStyle=ctx.fillStyle='#ffe2ae';ctx.lineWidth=2;ctx.strokeRect(-28,-47,56,94);
      ctx.font='bold 41px KaiTi, STKaiti, serif';
      [...seals[seal]].forEach((v,i)=>ctx.fillText(v,0,-21+i*44,46));ctx.restore();
    }
    if(texture)texture.needsUpdate=true;
    link.hidden=!placed;
    find('p').textContent=placed?'已落印。点画面其他位置可移印。':'轻点画面，在喜欢的位置落印。';
    panel.querySelectorAll('nav').forEach((nav,i)=>[...nav.children].forEach((b,j)=>
      b.setAttribute('aria-pressed',String(data[fields[i]]===j))));
  }
  function save(){
    paint();
    try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  }
  panel.querySelectorAll('nav').forEach((nav,i)=>choices[i].forEach((label,j)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.onclick=()=>{data[fields[i]]=j;save()};nav.append(b);
  }));
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    data.x=(e.clientX-r.left)*canvas.width/r.width;
    data.y=(e.clientY-r.top)*canvas.height/r.height;
    data.placed=true;save();
  };
  canvas.onkeydown=e=>{
    const v={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-12,0],ArrowRight:[12,0],Enter:[0,0]}[e.key];
    if(!v)return;
    e.stopPropagation();e.preventDefault();data.x+=v[0];data.y+=v[1];data.placed=true;save();
  };
  link.onclick=()=>{link.href=canvas.toDataURL('image/png')};
  art.onload=paint;art.src='assets/images/songhe.jpg';
  document.fonts.ready.then(paint);
  function close(){
    panel.hidden=true;link.removeAttribute('href');
    const cb=done;done=null;cb?.();
  }
  find('header button').onclick=close;
  for(const type of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(type,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  return {visible:()=>!panel.hidden,close,open(i,cb){done=cb;panel.hidden=false;paint()},
    material(T){
      texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
      return new T.MeshBasicMaterial({map:texture});
    }};
}
