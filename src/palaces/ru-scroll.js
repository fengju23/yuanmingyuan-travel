// Keep the order of the five pieces even if the reader walks away mid-repair.
function createRuScroll(){
  const key='YuanMing.ruScroll.1',image=new Image(),panel=document.createElement('aside');
  panel.hidden=true;panel.id='ruScroll';panel.setAttribute('aria-label','茹古涵今 · 书阁缀卷');
  panel.innerHTML=`<header>书阁缀卷 <small>茹古涵今 · 楼上书案</small><button type="button">收起</button></header>
    <section></section><footer><span role="status"></span><button type="button">重排</button>
    <a download="茹古涵今·书阁缀卷.jpg">保存画卷</a></footer>`;
  document.body.append(panel);
  const find=s=>panel.querySelector(s),row=find('section'),message=find('footer span'),link=find('a');
  const names=['松瀑','花廊','书阁','朱桥','柳舟'],start=[2,4,0,1,3];
  let order=start.slice(),picked=-1,done=null,earned=false;
  try{
    const stored=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(stored?.order)&&stored.order.slice().sort().join(',')==='0,1,2,3,4'&&
        stored.order.every(Number.isInteger)){
      order=stored.order;earned=stored.earned===true;
    }
  }catch{}
  image.src='assets/images/rugu.jpg';image.alt='松瀑花廊，重檐书阁，柳岸朱桥';link.href=image.src;
  function save(){
    if(order.every((v,i)=>v===i))earned=true;
    try{localStorage.setItem(key,JSON.stringify({order,earned}))}catch{}
    render();
  }
  function render(){
    const joined=order.every((v,i)=>v===i);
    link.hidden=!earned;
    row.classList.toggle('joined',joined);
    message.textContent=joined?'水岸相连，长卷复原。':picked<0?'选两段交换位置。松瀑在左，柳舟在右，沿山脊和水岸接画。':
      '已选「'+names[order[picked]]+'」，再选一段与它交换。';
    order.forEach((v,i)=>{
      const b=row.children[i];b.setAttribute('aria-label','第'+(i+1)+'段 · '+names[v]);
      b.setAttribute('aria-pressed',String(i===picked));b.disabled=joined;
      b.firstElementChild.style.left=(-v*100)+'%';
    });
  }
  for(let i=0;i<5;i++){
    const b=document.createElement('button');b.type='button';
    const art=image.cloneNode();art.draggable=false;art.alt='';b.append(art);row.append(b);
    b.onclick=()=>{
      if(picked<0){picked=i;render();return}
      [order[picked],order[i]]=[order[i],order[picked]];picked=-1;save();
    };
  }
  find('footer button').onclick=()=>{order=start.slice();picked=-1;save()};
  function close(){panel.hidden=true;picked=-1;const cb=done;done=null;cb?.()}
  find('header button').onclick=close;
  for(const type of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(type,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  return {image,visible:()=>!panel.hidden,close,open(i,cb){done=cb;panel.hidden=false;render()}};
}
