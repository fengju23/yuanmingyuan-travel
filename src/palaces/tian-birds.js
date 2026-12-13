// Each painted bay can be visited independently of the three photographic views.
function createTianBirds(T){
  const paper=document.createElement('aside'),image=new Image();
  image.src='assets/images/tian-seasons.jpg';
  paper.id='tianBirds';paper.hidden=true;paper.setAttribute('aria-label','西楼四时');
  paper.innerHTML=`<div class="birdSilk"></div>
    <section><button type="button" aria-label="收画">×</button>
    <small>天然图画　/　西楼四时</small><h2></h2><p></p>
    <div class="birdMarks"></div><small class="birdStatus"></small>
    <a download="圆明游记·西楼四时.jpg" hidden>保存四屏</a></section>`;
  document.body.append(paper);
  const parts=[
    ['杏岸双燕','春水新涨，两只燕子从柳丝间掠过。对岸的楼廊，也在水里多了一层。'],
    ['荷梗栖翠','一根枯荷梗，托住翠鸟小小的身子。远处舟子撑篙，荷叶间的水纹才慢慢散开。'],
    ['枫汀晚照','一双鸳鸯游到枫树下，把落日的倒影拨成了两半。'],
    ['雪里闻鹤','松枝积雪，红梅初开。白鹤立在浅滩上，隔水望着远山。']
  ];
  const storage='YuanMing.xilou.1',marks=paper.querySelector('.birdMarks');
  const silk=paper.querySelector('.birdSilk'),save=paper.querySelector('a');
  save.href=image.src;
  for(const s of '春夏秋冬'){
    const mark=document.createElement('span');mark.textContent=s;marks.append(mark);
  }
  let seen=0,done=null,target=-1;
  try{seen=Number(localStorage.getItem(storage))&15}catch{}
  function close(){
    if(paper.hidden)return;
    paper.hidden=true;const callback=done;done=null;callback?.();
  }
  function open(i,callback){
    done=callback;paper.hidden=false;
    silk.style.backgroundPosition=(i*100/3)+'% center';
    paper.querySelector('h2').textContent=parts[i][0];
    paper.querySelector('p').textContent=parts[i][1];
    seen|=1<<i;
    try{localStorage.setItem(storage,String(seen))}catch{}
    let n=0;
    for(let j=0;j<4;j++){
      const read=!!(seen&(1<<j));
      marks.children[j].classList.toggle('seen',read);
      if(read)n++;
    }
    paper.querySelector('.birdStatus').textContent=n===4?'四时齐集':'已赏 '+n+' / 4';
    save.hidden=n!==4;
  }
  for(const event of ['pointerdown','mousedown','click','dblclick','wheel'])
    paper.addEventListener(event,e=>e.stopPropagation());
  paper.querySelector('button').onclick=close;
  window.addEventListener('keydown',e=>{
    if(paper.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  function bay(x,z){
    const a=x-tianWest.x;
    return we.y>3.58&&a>.14&&a<1.61?tianWest.pictures.findIndex(p=>Math.abs(p-z)<1.045):-1;
  }
  const desk=createNearbyDesk({open,close},()=>target>=0);
  function stop(){target=-1;desk.hide()}
  function update(x,z){
    const i=bay(x,z);
    if(i!==target)desk.hide();
    target=i;
    if(!gardenGuides())desk.update(i);
    else if(i<0||Xn||Ji||Vo!=='play')desk.hide();
    if(i>=0)return '西楼 · '+parts[i][0];
    if(Math.abs(x-tianWest.x)<2.07){
      if(Math.abs(z)<=tianWest.end)return we.y>2.5?'西楼画廊':'临水下廊';
      if(z>tianWest.end&&z<18.08)return '西楼长阶';
    }
    if(z>=19&&z<=31.7)return Math.abs(x)<1.26&&z>21?'汀桥':'南汀';
    return '';
  }
  function action(x,z){
    const i=bay(x,z);
    if(i<0||Ji||Xn||Vo!=='play')return false;
    target=i;
    if(!paper.hidden)close();else desk.open(i);
    return true;
  }
  return {image,stop,update,action,ready:()=>target>=0&&paper.hidden};
}
