// The west desk in each room offers a different, independent part of the book.
// Leaving the desk preserves unfinished strokes for the current visit.
function createBitongBook(image){
  const art=bitongPaper(image),root=document.createElement('section');
  const key='YuanMing.bitong.1',fields=['poem','ink','binding'];
  const labels=['摘句','拓叶','装订'],rooms=['碧桐书院','听雨堂','藏书斋'];
  const palettes=[['桐影','雨声','书香'],['石绿','朱砂','花青'],['松绿','靛蓝','绛红']];
  const choices=[0,0,0],steps=[0,0,0],orders=[[2,0,3,1],[1,3,0,2],[3,2,1,0]];
  const state={poem:-1,ink:-1,binding:-1};
  let here=-1,finish=null,view=false,pen=null,previous;
  root.id='bitongDesk';root.hidden=true;root.setAttribute('role','region');root.setAttribute('aria-label','桐叶诗册');
  root.innerHTML=`<div class="btTitle"><strong></strong><span></span>
    <button class="btFold" type="button" aria-label="收起书案">收起</button></div>
    <div class="btWork"><canvas width="1440" height="864"></canvas>
    <div class="btTools"><div class="btChoice"></div><p role="status"></p>
    <div class="btSlips"></div><div class="btMore">
    <button class="btAgain">重做</button><button class="btView">翻看诗册</button></div></div></div>`;
  document.body.append(root);
  const $=s=>root.querySelector(s),panel=$('canvas'),hint=$('p');
  const mask=art.canvas(440,440),m=mask.getContext('2d'),samples=[];
  for(let y=28;y<368;y+=12)for(let x=20;x<422;x+=12){
    if(m.isPointInPath(art.outline,x-220,y-220))samples.push([x,y]);
  }
  const done=i=>state[fields[i]]>=0,count=()=>fields.filter(f=>state[f]>=0).length;
  const save=()=>({...state});
  let volatile=false;
  function store(){
    try{localStorage.setItem(key,JSON.stringify(save()));volatile=false}catch{volatile=true}
  }
  function restore(data){
    if(!data||fields.some(k=>!Number.isInteger(data[k])||data[k]<-1||data[k]>2))return;
    for(const [i,k] of fields.entries()){
      state[k]=data[k];choices[i]=Math.max(data[k],0);
      steps[i]=data[k]===-1?0:i===1?100:4;
    }
    m.clearRect(0,0,440,440);for(const p of samples)p[2]=false;store();
  }
  try{const data=JSON.parse(localStorage.getItem(key));if(data)restore(data)}catch{}
  function button(parent,name,fn,id){
    const el=document.createElement('button');el.type='button';
    el.textContent=name;el.onclick=fn;el.dataset.item=String(id);parent.append(el);return el;
  }
  function close(){
    if(here<0)return;
    here=-1;root.hidden=true;pen=null;
    const callback=finish;finish=null;callback?.();
  }
  function render(){
    if(here<0)return;
    if(view)art.spread(panel,state);
    else if(here===0)art.poemPage(panel,choices[0],steps[0]);
    else if(here===1)art.rubPage(panel,choices[1],steps[1]===100?null:mask);
    else art.cover(panel,choices[2],steps[2]);
  }
  const complete=i=>steps[i]===(i===1?100:4);
  function next(){
    const todo=fields.findIndex((_,i)=>!done(i));
    return todo<0?'三页已齐，翻开看看吧。':'还可到'+rooms[todo]+'西案'+labels[todo]+'。';
  }
  function choose(index){
    if(choices[here]===index)return;
    choices[here]=index;
    if(here===0)steps[0]=0;
    if(complete(here)){state[fields[here]]=index;store()}
    Xt.play('tap');draw();
  }
  function commit(){
    state[fields[here]]=choices[here];store();Xt.play('stamp');draw();
  }
  function pick(n){
    if(n!==steps[0]){
      hint.textContent='再看淡墨，下一段是「'+art.poems[choices[0]][steps[0]]+'」。';
      return;
    }
    steps[0]++;
    if(steps[0]===4)commit();
    else{Xt.play('tap');draw()}
  }
  function stitch(){
    if(here!==2||steps[2]>=4||view)return;
    steps[2]++;
    if(steps[2]===4)commit();
    else{Xt.play('tap');draw()}
  }
  function draw(){
    if(here<0)return;
    const i=here,ready=complete(i),slips=$('.btSlips'),options=$('.btChoice');
    root.dataset.task=view?'album':fields[i];
    $('.btTitle strong').textContent=view?'桐叶诗册':rooms[i]+' · '+labels[i];
    $('.btTitle span').textContent='已成 '+count()+' / 3';
    panel.setAttribute('aria-label',view?'桐叶诗册跨页':[
      '按淡墨字迹的顺序点选四枚诗简','在梧桐叶轮廓中来回擦拓','从上到下点亮四个针孔'][i]);
    slips.replaceChildren();options.replaceChildren();options.hidden=view;
    $('.btAgain').hidden=view||steps[i]===0;
    $('.btView').hidden=count()!==3;
    $('.btView').textContent=view?'回到书案':'翻看诗册';
    root.classList.toggle('working',!ready&&!view&&i>0);
    if(view){
      hint.textContent='这两句诗、桐叶和装帧都是你选的。';
      button(slips,'保存跨页图',download,'save');
    }else{
      palettes[i].forEach((name,n)=>{
        const b=button(options,name,()=>choose(n),n);
        b.setAttribute('aria-pressed',String(choices[i]===n));
      });
      if(ready){
        hint.textContent=labels[i]+'已成。'+(volatile?'请导出手记保存进度。':next());
      }else if(i===0){
        hint.textContent='从右往左读，按淡墨依次点选诗简。';
        for(const j of orders[choices[0]]){
          const b=button(slips,art.poems[choices[0]][j],()=>pick(j),j);
          b.disabled=j<steps[0];
        }
      }else if(i===1){
        hint.textContent='在叶面来回擦拓，或轻点还空着的地方。已拓 '+steps[1]+'%';
        button(slips,'补拓一处',()=>{
          const remaining=samples.filter(p=>!p[2]);
          const p=remaining[Math.floor(remaining.length/2)];
          if(p){previous=null;rub(p[0],p[1])}
        },'dab');
      }else{
        hint.textContent='沿金圈由上到下穿过四孔，可点按或滑动。已穿 '+steps[2]+' / 4';
        button(slips,'穿第'+'一二三四'[steps[2]]+'孔',stitch,'sew');
      }
      if(done(i)&&!ready)hint.textContent+=' 完成后才替换旧页。';
    }
    render();
  }
  // The traced path is shared by mouse, pen and touch. Sample only the leaf
  // silhouette, so rubbing the margins never completes the print.
  function rub(x,y){
    if(steps[1]===100)return;
    const [a,b]=previous||[x,y],dx=x-a,dy=y-b;
    m.strokeStyle='#fff';m.lineWidth=108;m.lineCap='round';m.beginPath();
    m.moveTo(a,b);m.lineTo(x+.01,y);m.stroke();
    previous=[x,y];
    let covered=0;
    for(const p of samples){
      const u=p[0]-a,v=p[1]-b;
      const k=Math.min(1,Math.max(0,(u*dx+v*dy)/(dx*dx+dy*dy||1)));
      if(!p[2]&&(u-k*dx)**2+(v-k*dy)**2<54**2)p[2]=true;
      if(p[2])covered++;
    }
    const percent=Math.round(100*covered/samples.length);
    if(percent>=87){steps[1]=100;commit();return}
    steps[1]=percent;
    hint.textContent='已拓 '+percent+'%　·　沿着叶脉擦到边缘。';
    $('.btAgain').hidden=!percent;render();
  }
  function trace(e){
    if(pen!==e.pointerId||view||here<1||complete(here))return;
    const r=panel.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*576/r.height;
    if(here===1)rub(x-379,y-67);
    else{
      const [u,v]=art.holes[steps[2]];
      if(Math.abs(x-u)<63&&Math.abs(y-v)<58)stitch();
    }
  }
  panel.onpointerdown=e=>{
    if(view||here<1||complete(here)||pen!==null)return;
    pen=e.pointerId;previous=null;panel.setPointerCapture(pen);trace(e);
  };
  panel.onpointermove=trace;
  panel.onlostpointercapture=e=>{if(e.pointerId===pen)pen=null};
  function download(){
    if(count()!==3||!image.naturalWidth){hint.textContent='画页尚在载入，请稍后再试。';return}
    const out=art.canvas(1920,1152);art.spread(out,state);
    out.toBlob(blob=>{
      if(!blob){hint.textContent='未能保存，请重试。';return}
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);
      a.download='圆明游记_桐叶诗册.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),6000);
    });
  }
  function open(i,callback){
    here=i;finish=callback;view=false;root.hidden=false;draw();
  }
  $('.btFold').onclick=close;
  $('.btAgain').onclick=()=>{
    if(here===1){m.clearRect(0,0,440,440);for(const p of samples)p[2]=false}
    steps[here]=0;draw();
  };
  $('.btView').onclick=()=>{view=!view;draw()};
  image.addEventListener('load',render);
  addEventListener('keydown',e=>{
    if(here<0)return;
    if(e.code==='Escape'||e.code==='KeyE'){
      e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)close();
    }
  },true);
  return {open,close,done,count,save,restore,visible:()=>here>=0};
}
