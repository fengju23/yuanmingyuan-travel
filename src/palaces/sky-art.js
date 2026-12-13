// The targets are regions of the original silk, independent of display size.
function skyArtwork(){
  const panel=document.createElement('aside'),image=new Image();
  panel.id='skyScroll';panel.hidden=true;panel.setAttribute('aria-label','天光寻影');
  panel.innerHTML='<header><strong>天光寻影</strong><span></span><button type="button">收卷</button></header><div class="skySilk"></div><footer></footer>';
  const silk=panel.querySelector('.skySilk'),caption=panel.querySelector('header span'),foot=panel.querySelector('footer');
  image.src='assets/images/tianguang.jpg';image.alt='上下天光，波心楼影与隔岸青山';image.draggable=false;
  silk.append(image);document.body.append(panel);
  const spots=[
    ['一叶画舫',.16,.818,.068,.074],['三只白鹭',.799,.239,.078,.088],
    ['水中楼脊',.502,.811,.165,.084],['一池粉荷',.917,.885,.126,.096]
  ];
  let mask=0,done;
  const key='YuanMing.skyScroll.1';
  try{mask=Number(localStorage.getItem(key))&15}catch{}
  function render(){
    const count=spots.filter((_,i)=>mask&(1<<i)).length;
    caption.textContent=count===4?'水天一色，四景俱全':'在画中点出四处小景　'+count+' / 4';
    foot.replaceChildren();
    spots.forEach(([text],i)=>{
      const label=document.createElement('span');
      label.textContent=text;label.classList.toggle('found',!!(mask&(1<<i)));foot.append(label);
    });
    if(count===4){
      const link=document.createElement('a');link.href=image.src;link.download='上下天光·天光寻影.jpg';link.textContent='保存画卷';foot.append(link);
    }
  }
  const lens=document.createElement('div');lens.className='skyLens';silk.append(lens);
  lens.style.backgroundImage='url("'+image.src+'")';
  function locate(e){
    const r=silk.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
  }
  silk.onpointermove=e=>{
    const [x,y]=locate(e);
    lens.style.left=x*100+'%';lens.style.top=y*100+'%';
    lens.style.backgroundSize=silk.clientWidth*2+'px auto';
    lens.style.backgroundPosition=(lens.clientWidth/2-x*silk.clientWidth*2)+'px '+(lens.clientHeight/2-y*silk.clientHeight*2)+'px';
    lens.style.visibility='visible';
  };
  silk.onpointerleave=()=>lens.style.visibility='hidden';
  silk.onclick=e=>{
    const [x,y]=locate(e);
    const i=spots.findIndex(([,u,v,w,h])=>Math.abs(x-u)<w&&Math.abs(y-v)<h);
    if(i===-1){caption.textContent='再看看画卷下方的题签';return}
    mask|=1<<i;
    try{localStorage.setItem(key,String(mask))}catch{}
    render();
    foot.children[i].animate([{transform:'translateY(-5px)'},{transform:'none'}],{duration:350});
  };
  function close(){
    if(panel.hidden)return;
    panel.hidden=true;lens.style.visibility='hidden';const cb=done;done=null;cb?.();
  }
  panel.querySelector('button').onclick=close;
  for(const type of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(type,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  return {image,visible:()=>!panel.hidden,close,open(i,cb){done=cb;panel.hidden=false;render()}};
}
