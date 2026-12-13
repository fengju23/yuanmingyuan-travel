// Six leaves of one continuous view. Match the river and distant ridges.
function gaoScroll(){
  const key='YuanMing.gao.panels.1',panel=document.createElement('aside');
  panel.id='gaoScroll';panel.hidden=true;
  panel.innerHTML='<header>山高水长　·　平川叠翠<button>收起</button></header>'+
    '<div role="group" aria-label="山水六扇"></div>'+
    '<footer><span aria-live="polite"></span><button hidden>再拼一次</button><a hidden download="山高水长·平川叠翠.jpg">保存画卷</a></footer>';
  document.body.appendChild(panel);
  const q=s=>panel.querySelector(s),box=q('div'),status=q('span'),link=q('a'),again=q('footer button');
  const img=new Image(),original='043125',order='012345';
  let row=original,selected=-1,finish=null,texture;
  try{const r=localStorage.getItem(key);if(r&&r[0]==='0'&&r[5]==='5'&&[...r].sort().join('')===order)row=r}catch{}
  function paint(){
    const complete=row===order;
    for(const [i,b] of Array.from(box.children).entries()){
      b.style.backgroundPosition=row[i]*20+'% center';
      b.setAttribute('aria-pressed',String(i===selected));b.disabled=complete||i===0||i===5;
    }
    box.classList.toggle('complete',complete);
    link.hidden=again.hidden=!complete;
    if(complete)link.href=img.src;
    status.textContent=complete?'远山与水岸合成一卷。':selected>=0?'已取第'+(selected+1)+'扇。再点一扇交换，点原处放回。':
      '两端固定。看山脊和水岸，依次点选中间两扇交换位置。';
  }
  function pick(i){
    if(row===order||i===0||i===5)return;
    if(selected<0)selected=i;
    else{
      const a=[...row];[a[selected],a[i]]=[a[i],a[selected]];row=a.join('');selected=-1;
      try{localStorage.setItem(key,row)}catch{}
    }
    paint();
  }
  for(let i=0;i<6;i++){
    const b=document.createElement('button');
    b.setAttribute('aria-label','山水第'+(i+1)+'扇');b.onclick=()=>pick(i);box.appendChild(b);
  }
  again.onclick=()=>{
    row=original;selected=-1;
    try{localStorage.removeItem(key)}catch{}
    paint();
  };
  function close(){panel.hidden=true;selected=-1;const cb=finish;finish=null;cb?.()}
  q('header button').onclick=close;
  for(const type of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(type,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden)return;
    if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
    if(panel.contains(e.target)&&['Space','Enter'].includes(e.code))e.stopImmediatePropagation();
  },true);
  img.onload=()=>{if(texture)texture.needsUpdate=true};
  img.src='assets/images/gao.jpg';
  box.style.setProperty('--gao-picture','url("'+img.src+'")');
  return {close,visible:()=>!panel.hidden,open(i,cb){finish=cb;panel.hidden=false;paint()},
    material(T){
      texture=new T.Texture(img);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
      if(img.complete&&img.naturalWidth)texture.needsUpdate=true;
      return new T.MeshBasicMaterial({map:texture});
    }};
}
