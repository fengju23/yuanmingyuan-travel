function createEnsemble(T) {
  const $=id=>document.getElementById(id);
  const dialog=$('concert'), notes=$('musicNotes'), line=$('musicPhrase');
  const score=[[0,2,1],[1,3,2,0],[2,0,1,3,2]];
  const titles=['初闻','和风','归舟'];
  const labels=[['宫','商','角','徵'],['一','二','三','四','五','六','七'],['鼓心','鼓边','鼓框']];
  const scale=[[261.63,293.66,329.63,392],[130.81,146.83,174.61,196,220,261.63,293.66],[90,162,295]];
  const key='YuanMing.ensemble.1';
  let ctx,room,instrument,closed,learned=0,song=0,cursor=0,index=-1,interval=0,mode='free';
  const save=()=>({learned});
  function restore(value){
    if(!Number.isInteger(value?.learned)||value.learned<0||value.learned>3)return;
    learned=value.learned;
    try{localStorage.setItem(key,JSON.stringify(save()))}catch{}
  }
  try{restore(JSON.parse(localStorage.getItem(key)))}catch{}
  function audio(){
    if(!gc)return;
    try{
      ctx??=new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function strike(n){
    if(!instrument)room.studio.strike(n);
    const button=notes.children[n];
    button.classList.add('sounding');
    clearTimeout(button.timer);
    button.timer=setTimeout(()=>button.classList.remove('sounding'),315);
    if(!ctx||!gc)return;
    const now=ctx.currentTime, base=scale[instrument][n];
    // Inharmonic bell partials, plucked strings and a pitch drop for the drum skin.
    const harmonics=[[1,1.006,2.38,3.54,4.83],[1,2,3,4,5],[1,1.51,3.03]][instrument];
    harmonics.forEach((ratio,k)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      const len=[2.45,1.8,.58][instrument]/(1+k*.44);
      o.frequency.value=ratio*base;
      if(instrument===2)o.frequency.exponentialRampToValueAtTime(ratio*base*.63,now+.12);
      g.gain.setValueAtTime(.0001,now);
      g.gain.exponentialRampToValueAtTime((instrument===2?.24:.126)/(k+1),now+.008);
      g.gain.exponentialRampToValueAtTime(.0001,now+len);
      o.connect(g).connect(ctx.destination);o.start(now);o.stop(now+len+.01);
    });
  }
  function prompt(text){
    line.textContent=text+(gc?'':'　·　已静音');
  }
  function free(){
    mode='free';cursor=0;
    $('musicNext').hidden=true;
    $('musicExample').disabled=false;
    prompt(['点钟或按 1 至 4 自由演奏','轻点琴弦或弦序，试弹一曲','试试鼓面不同位置的音色'][instrument]);
  }
  function listen(){
    audio();mode='listen';index=0;interval=.08;cursor=0;
    $('musicNext').hidden=true;
    $('musicExample').disabled=true;
    prompt(titles[song]+'　·　留意钟声和亮起的音');
  }
  function press(n){
    if(mode==='listen')return;
    audio();strike(n);
    if(mode!=='echo')return;
    const melody=score[song];
    if(melody[cursor]!==n){cursor=0;prompt('从第一声重试，也可再听一遍');return}
    if(++cursor===melody.length){
      restore({learned:Math.max(learned,song+1)});mode='won';
      prompt('《'+titles[song]+'》已奏完　·　'+learned+' / 3');
      $('musicNext').hidden=false;
      $('musicNext').textContent=song===2?'从头再奏':'下一曲';
    }else prompt('接着奏　'+melody.slice(0,cursor).map(i=>labels[0][i]).join('　')+'　·　'+cursor+' / '+melody.length);
  }
  function frame(dt){
    if(mode==='listen'){
      interval-=dt;
      if(interval<=0){
        if(index<score[song].length){strike(score[song][index++]);interval=.68}
        else{mode='echo';$('musicExample').disabled=false;prompt('轮到你了　·　按顺序敲 '+score[song].length+' 声')}
      }
    }
  }
  function close(){
    if(!dialog.open)return;
    dialog.close();document.body.classList.remove('inConcert');
    room=null;mode='free';closed();
  }
  function open(h,i,done,atDesk=false){
    room=h;instrument=i;closed=done;
    if(!atDesk)audio();
    song=Math.min(2,learned);
    $('musicName').textContent=['编钟回响','七弦清音','堂鼓试声'][i];
    $('musicExample').hidden=$('musicFree').hidden=i!==0;
    notes.replaceChildren();
    labels[i].forEach((label,n)=>{
      const button=document.createElement('button');button.textContent=label;button.onclick=()=>press(n);
      button.setAttribute('aria-label',label+'，数字键 '+(n+1));
      notes.append(button);
    });
    free();document.body.classList.toggle('inConcert',!atDesk);
    dialog.classList.toggle('atDesk',atDesk);
    if(atDesk)dialog.show();else dialog.showModal();
  }
  function camera(){
    // Keep the actual hall visible behind the controls. Frame the instrument in the upper half.
    const x=[0,-7,7][instrument], z=[-3.2,0,0][instrument],y=[1.75,.96,1.36][instrument];
    const aspect=Kn.aspect, factor=Math.tan(Kn.fov*Math.PI/360);
    const width=[6.92,3.7,3.08][instrument];
    const depth=Math.min(instrument?4.67:8,Math.max([2.8,1.1,1.9][instrument],width/(2*aspect))/factor);
    const cx=room.x+x*room.scale,cz=room.z+z*room.sz;
    const high=instrument===1?depth*.92:instrument===2?depth*.35:.4;
    const dz=instrument===1?depth*.71:depth;
    Kn.position.set(cx,room.base+(y+high)*room.sy,cz+dz*room.sz);
    Kn.lookAt(cx,room.base+(y-depth*factor*(aspect>1.65?.28:.18))*room.sy,cz);
  }
  function playHere(e){
    // Intersect the player's ray with the drum skin or the plane of the strings.
    if(instrument||dialog.classList.contains('atDesk')){
      const ray=new T.Raycaster();
      ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),Kn);
      const local=ray.ray.applyMatrix4(room.root.matrixWorld.clone().invert()),hit=new T.Vector3();
      if(instrument===2){
        if(!local.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.513),hit))return;
        const r=Math.hypot(hit.x-7,hit.y-1.575);
        if(r<.76)press(r<.25?0:r<.524?1:2);
      }else if(instrument===1){
        if(!local.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-1.122),hit))return;
        if(Math.abs(hit.x+7)<1.12&&Math.abs(hit.z)<.26){
          const spacing=.029*(.86+.14*(hit.x+7));
          press(Math.max(0,Math.min(6,Math.round(hit.z/spacing)+3)));
        }
      }else{
        if(!local.intersectPlane(new T.Plane(new T.Vector3(0,0,1),3.2),hit))return;
        const n=Math.round((hit.x+2.04)/1.36);
        if(n>=0&&n<4&&Math.abs(hit.y-1.5)<.9)press(n);
      }
      return;
    }
    const points=[-2.04,-.68,.68,2.04].map(x=>
      new T.Vector3(room.x+x*room.scale,room.base+1.5*room.sy,room.z-3.2*room.sz).project(Kn));
    const px=points.map(p=>(p.x+1)*innerWidth/2);
    const n=Math.round((e.clientX-px[0])/(px[1]-px[0]));
    if(n>=0&&n<4)press(n);
  }
  $('musicTouch').onclick=playHere;
  // In a free walk the garden canvas still owns drags, so riding the view never strikes a note.
  let down=null;
  $('gl').addEventListener('pointerdown',e=>{
    down=dialog.open&&dialog.classList.contains('atDesk')?[e.clientX,e.clientY]:null;
  },true);
  $('gl').addEventListener('click',e=>{
    if(down&&dialog.open&&dialog.classList.contains('atDesk')&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)playHere(e);
    down=null;
  });
  $('musicNext').onclick=()=>{song=(song+1)%3;listen()};
  $('musicFree').onclick=free;
  $('musicExample').onclick=listen;
  $('musicExit').onclick=close;
  dialog.oncancel=e=>{e.preventDefault();close()};
  window.addEventListener('keydown',e=>{
    if(!dialog.open)return;
    if(dialog.classList.contains('atDesk')&&!/^(Escape|KeyV|(?:Digit|Numpad)[1-7])$/.test(e.code))return;
    e.stopImmediatePropagation();
    if(e.repeat)return;
    if(e.code==='Escape'){e.preventDefault();close()}
    if(e.code==='KeyV'){nm();audio();prompt(gc?'声音已开启':'乐堂')}
    const n=Number(e.code.replace(/^(Digit|Numpad)/,''))-1;
    if(n>=0&&n<notes.children.length)press(n);
  },true);
  return {open,close,frame,camera,save,restore,count:()=>learned,get active(){return dialog.open}};
}
