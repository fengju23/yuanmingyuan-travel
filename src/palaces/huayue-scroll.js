// The drawing is an original interpretation, never a crop of the reference plate.
function huayueScroll(){
  const sheet=document.createElement('section');
  sheet.id='huayueDesk';sheet.hidden=true;sheet.setAttribute('aria-label','花月长卷');
  sheet.innerHTML=`<header><strong>花月长卷</strong><span>镂月开云　·　游园拟绘</span>
    <button type="button" aria-label="合卷">合卷</button></header>
    <div class="hySilk"><img draggable="false" alt="花月长卷，月下朱桥、松荫花厅与隔水月门"></div>
    <footer><strong></strong><span></span><small>拖动画卷或滚轮展阅</small></footer>
    <div class="hyTrack"><i></i></div>`;
  document.body.append(sheet);
  const image=sheet.querySelector('img'),silk=sheet.querySelector('.hySilk');
  const track=sheet.querySelector('i'),title=sheet.querySelector('footer strong'),line=sheet.querySelector('footer span');
  const parts=[['朱桥待月','桥上两人停了步。水里的月亮，碎成了一道金光。'],
    ['松下看花','灯火照着楠木，檐角挑起一弯蓝。石阶前，牡丹开到路边。'],
    ['一窗湖山','隔着竹叶回望，远处一座水榭，正好落在门心。']];
  const storage='YuanMing.huayue.1';
  let offset=0,drag=null,done=null,visited=0;
  try{visited=(Number(localStorage.getItem(storage))|0)&7}catch{}
  image.src='assets/images/huayue.jpg';
  function turn(next){
    offset=Math.max(0,Math.min(1,next));
    image.style.transform='translateX('+((offset-1)*50)+'%)';
    track.style.right=offset*50+'%';
    const i=Math.round(2*offset);
    if(!(visited&(1<<i))){
      visited|=1<<i;
      try{localStorage.setItem(storage,String(visited))}catch{}
    }
    sheet.dataset.part=String(i);
    title.textContent=parts[i][0];line.textContent=parts[i][1];
    sheet.querySelector('small').textContent=visited===7?'三景已赏　·　步离合卷':'拖动画卷或滚轮展阅';
  }
  function close(){
    if(sheet.hidden)return;
    sheet.hidden=true;drag=null;const callback=done;done=null;callback?.();
  }
  sheet.querySelector('button').onclick=close;
  for(const event of ['pointerdown','pointermove','pointerup','mousedown','mouseup','click','dblclick'])
    sheet.addEventListener(event,e=>e.stopPropagation());
  silk.onpointerdown=e=>{
    if(e.button!==0)return;
    drag={x:e.clientX,start:offset};silk.setPointerCapture(e.pointerId);
  };
  silk.onpointermove=e=>{if(drag)turn(drag.start+(e.clientX-drag.x)/silk.clientWidth)};
  silk.onlostpointercapture=silk.onpointercancel=silk.onpointerup=()=>{drag=null};
  sheet.addEventListener('wheel',e=>{
    e.preventDefault();e.stopPropagation();
    turn(offset+Math.sign(e.deltaY||-e.deltaX)*.094);
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(sheet.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  return {image,close,visible:()=>!sheet.hidden,open(i,callback){
    done=callback;sheet.hidden=false;turn(offset);
  }};
}
