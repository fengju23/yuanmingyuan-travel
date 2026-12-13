// Each end room shows one quarter of a single four-panel original.
function wanAlbum(){
  const key='YuanMing.wan.birds.1',art=document.createElement('aside');
  art.id='wanAlbum';art.hidden=true;
  art.innerHTML='<button type="button" class="wanSilk" aria-label="在画中找到鸟"><i>赏</i></button>'+
    '<section><header>万方安和　/　四时花窗<button type="button" aria-label="收起画屏">收起</button></header>'+
    '<small></small><h2></h2><p></p><div></div><footer aria-live="polite"></footer>'+
    '<a hidden download="万方安和·四时花窗.jpg">保存四联画</a></section>';
  document.body.appendChild(art);
  const q=s=>art.querySelector(s),silk=q('.wanSilk'),status=q('footer'),link=q('a');
  const season=['春','夏','秋','冬'],bird=['飞燕','翠鸟','白鹭','麻雀'];
  const labels=['柳丝拂过水面，桃枝上掠过一双燕子。','荷梗轻摇，一点翠色落在莲蓬上。','隔岸红枫映着月色，浅滩上白鹭独立。','湖上落雪，梅枝上的小雀挨在一起。'];
  // Normalized within each mounted strip, including both birds in paired scenes.
  const marks=[[[.666,.245,.234,.079],[.518,.345,.208,.08]],[[.622,.468,.198,.089]],
    [[.634,.656,.194,.151]],[[.429,.491,.188,.084],[.735,.559,.156,.076]]];
  const leaves=season.map((label,i)=>{
    const node=document.createElement('span');
    node.style.setProperty('--strip',i*100/3+'%');node.textContent=label;
    q('div').appendChild(node);return node;
  });
  let slot=0,done,seen=0;
  try{seen=Number(localStorage.getItem(key))&15}catch{}
  function show(){
    const found=!!(seen&(1<<slot));
    silk.style.setProperty('--strip',slot*100/3+'%');
    silk.classList.toggle('wanFound',found);
    q('h2').textContent=wanTitles[slot];q('small').textContent=wanArms[slot]+'翼　·　'+season[slot]+'景';
    q('p').textContent=found?labels[slot]:'点一点画里的'+bird[slot]+'，收入四时画册。';
    leaves.forEach((n,i)=>{
      const got=!!(seen&(1<<i));
      n.classList.toggle('wanGot',got);
      n.title=wanArms[i]+'翼 · '+(got?wanTitles[i]:'未收录');
    });
    const count=leaves.filter((n,i)=>seen&(1<<i)).length;
    status.textContent=count===4?'四景齐聚，春夏秋冬尽在一窗。':'画册已收 '+count+' / 4　·　四翼尽头，各藏一景';
    link.hidden=count!==4;
    if(count===4)link.href='assets/images/wan.jpg';
  }
  silk.onclick=e=>{
    if(seen&(1<<slot))return;
    const b=silk.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    if(e.detail&&!marks[slot].some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<=1)){
      status.textContent=['再看一眼柳梢下的天空。','看看莲蓬上停着什么。','芦苇间有一道白影。','看那根积了雪的梅枝。'][slot];return;
    }
    seen|=1<<slot;
    try{localStorage.setItem(key,String(seen))}catch{}
    show();Xt.play('stamp');
  };
  function close(){
    art.hidden=true;
    const cb=done;done=null;cb?.();
  }
  q('header button').onclick=close;
  for(const kind of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    art.addEventListener(kind,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(art.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  return {close,visible:()=>!art.hidden,open(i,cb){slot=i;done=cb;show();art.hidden=false}};
}
