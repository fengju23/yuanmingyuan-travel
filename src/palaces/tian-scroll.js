// Keep three small, replaceable crops on this device. They are photographs,
// independent of the portable progress JSON and its size limit.
function createTianScroll(){
  const title=['月门映水','松窗清音','竹影摇风'],order=[1,0,2];
  const key='YuanMing.tianViews.1.',season=['春','夏','秋','冬'];
  const sheet=document.createElement('section'),$=s=>sheet.querySelector(s);
  sheet.id='tianScroll';sheet.hidden=true;sheet.setAttribute('aria-label','天然图画 · 借景成卷');
  sheet.innerHTML=`<div class="tianHead"><strong>天然图画</strong><span aria-live="polite"></span>
    <button type="button" aria-label="收起画卷" class="tianFold">收起</button></div>
    <canvas width="1800" height="772" aria-label="听松轩、天然图画和映竹斋三处取景"></canvas>
    <div class="tianFoot"><span></span><button id="tianUndo" hidden>留原景</button><button id="tianSave">保存此景</button>
      <button id="tianAll">保存长卷</button></div>`;
  document.body.append(sheet);
  const canvas=$('canvas'),shots=[null,null,null];
  let current=-1,loaded=false,previous=null;
  const count=()=>shots.filter(Boolean).length;
  function restore(){
    if(loaded)return;
    loaded=true;
    for(let i=0;i<3;i++){
      try{
        const data=JSON.parse(localStorage.getItem(key+i));
        if(!data||!season[data.s]||!data.jpg?.startsWith('data:image/jpeg;base64,'))continue;
        const image=new Image();
        image.onload=()=>{
          if(!shots[i]&&image.width===720&&image.height===720){
            shots[i]={image,s:data.s};if(current>=0)refresh();
          }
        };
        image.src=data.jpg;
      }catch{}
    }
  }
  // A silk mount, a narrow double key line and a red studio chop.
  function paint(out,ids){
    const g=out.getContext('2d'),w=ids.length*558+126;
    out.width=w;out.height=772;
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#28554d';g.fillRect(0,0,w,772);
    g.strokeStyle='#91a17e50';g.lineWidth=1;
    g.beginPath();
    for(let x=-780;x<w+780;x+=14){
      g.moveTo(x,0);g.lineTo(x+772,772);g.moveTo(x,0);g.lineTo(x-772,772);
    }
    g.stroke();
    const silk=g.createLinearGradient(0,0,0,772);
    silk.addColorStop(0,'#d4bb86');silk.addColorStop(.2,'#faf0d3');
    silk.addColorStop(.8,'#fcf4dc');silk.addColorStop(1,'#e3d1a6');
    g.fillStyle=silk;g.fillRect(52,24,w-104,724);
    for(const k of [31,39]){
      g.strokeStyle=k===31?'#9c7440':'#ac875b';g.lineWidth=k===31?3:1;
      g.strokeRect(k+28,k,w-k*2-56,772-k*2);
    }
    for(const x of [10,w-40]){
      const rod=g.createLinearGradient(x,0,x+30,0);
      for(const [p,c] of [[0,'#361c14'],[.45,'#a56939'],[1,'#452317']])rod.addColorStop(p,c);
      g.fillStyle=rod;g.fillRect(x,0,30,772);
      g.fillStyle='#cba660';for(const y of [12,28,741,757])g.fillRect(x,y,30,4);
    }
    for(const [n,id] of ids.entries()){
      const x=342+n*558,shot=shots[id];
      const band=g.createLinearGradient(x-274,0,x+274,0);
      band.addColorStop(0,'#cdb88844');band.addColorStop(.18,'#fff8dc42');band.addColorStop(1,'#b6a17640');
      g.fillStyle=band;g.fillRect(x-272,42,544,688);
      g.strokeStyle='#796348';g.lineWidth=2;g.strokeRect(x-254,76,508,508);
      g.strokeStyle='#b59c64';g.lineWidth=1;g.strokeRect(x-261,69,522,522);
      if(shot){
        g.drawImage(shot.image,x-252,78,504,504);
      }else{
        g.strokeStyle='#b1a67f';g.beginPath();g.arc(x,330,157,0,Math.PI*2);g.stroke();
        g.font='38px brush,KaiTi,serif';g.fillStyle='#736b51';
        g.fillText(['正殿','听松轩','映竹斋'][id],x,326);
      }
      g.fillStyle='#253f38';g.font='48px brush,KaiTi,serif';
      const name=title[id];
      g.fillText(Array.from(name).join(' '),x,650);
      if(shot){
        g.fillStyle='#a43423';g.fillRect(x+154,628,45,45);
        g.font='33px brush,KaiTi,serif';g.fillStyle='#fff2da';g.fillText(season[shot.s],x+176,651);
      }
      g.fillStyle='#876c47';g.font='21px brush,KaiTi,serif';g.fillText('圓 明 園　·　天 然 圖 畫',x,703);
    }
  }
  function refresh(){
    paint(canvas,order);
    $('.tianHead span').textContent='已收 '+count()+' / 3';
    $('#tianAll').hidden=count()!==3;
    $('.tianFoot span').textContent=count()===3?'三景齐了，轻点画幅可选景。':'走动收起，再拍可替换此景。';
    $('#tianSave').textContent='保存'+title[current].slice(0,2);
  }
  function close(){
    if(current<0)return;
    previous=null;current=-1;sheet.hidden=true;document.body.classList.remove('tianViewing');
  }
  function capture(i){
    restore();
    const frame=document.createElement('canvas');frame.width=frame.height=720;
    const gl=di.domElement,edge=Math.min(gl.width,gl.height);
    const restoreMarks=palace.cleanShot();
    const hidden=[Nn,As,...kh].filter(o=>o.visible);
    try{
      for(const object of hidden)object.visible=false;
      di.render(an,Kn);
      const g=frame.getContext('2d');
      g.drawImage(gl,(gl.width-edge)/2,(gl.height-edge)/2,edge,edge,0,0,720,720);
    }finally{
      restoreMarks();for(const object of hidden)object.visible=true;
    }
    document.exitPointerLock?.();dc=false;current=i;
    previous=shots[i]&&{index:i,shot:shots[i]};
    $('#tianUndo').hidden=!previous;
    shots[i]={image:frame,s:garden.season.value};
    sheet.hidden=false;document.body.classList.add('tianViewing');
    refresh();Xt.play('stamp');
    persist(i);
  }
  function persist(i){
    const {image,s}=shots[i];
    try{
      const jpg=image instanceof HTMLImageElement?image.src:image.toDataURL('image/jpeg',.89);
      localStorage.setItem(key+i,JSON.stringify({jpg,s}));
    }catch{$('.tianFoot span').textContent='本次可用，请及时保存。'}
  }
  function save(ids){
    const out=document.createElement('canvas');paint(out,ids);
    out.toBlob(blob=>{
      if(!blob){yt('没有生成图片，请再试一次。');return}
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);
      a.download='圆明游记_天然图画_'+(ids.length===3?'三景长卷':title[ids[0]])+'.png';
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000);
    });
  }
  $('.tianFold').onclick=close;
  $('#tianUndo').onclick=()=>{
    if(!previous)return;
    current=previous.index;shots[current]=previous.shot;
    previous=null;$('#tianUndo').hidden=true;refresh();persist(current);
  };
  $('#tianSave').onclick=()=>{if(current>=0)save([current])};
  $('#tianAll').onclick=()=>{if(count()===3)save(order)};
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect(),n=Math.floor(((e.clientX-rect.left)*1800/rect.width-63)/558);
    if(shots[order[n]]){current=order[n];refresh()}
  };
  addEventListener('keydown',e=>{
    if(current>=0&&e.code==='Escape'){
      e.preventDefault();e.stopImmediatePropagation();close();
    }
  },true);
  return {count,capture,close,restore,visible:()=>current>=0};
}
