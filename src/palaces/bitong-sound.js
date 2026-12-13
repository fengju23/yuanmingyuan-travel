// Local rain soundscape. All three voices are synthesized on this computer.
function tongRainSound(){
  const image=new Image(),panel=document.createElement('aside');
  panel.id='tongRain';panel.hidden=true;panel.setAttribute('aria-label','桐院听雨');
  panel.innerHTML=`<header><strong>桐院听雨</strong><span>碧桐书院　·　听桐轩</span>
    <button type="button" class="tongClose" aria-label="收起听雨画">收起</button></header>
    <div class="tongSilk"></div><div class="tongMix"></div><p aria-live="polite"></p>`;
  image.src='assets/images/tongyu.jpg';image.alt='桐树下的书院，青瓷盂里漾起水纹';
  panel.querySelector('.tongSilk').append(image);
  document.body.append(panel);
  const status=panel.querySelector('p'),mix=panel.querySelector('.tongMix');
  const storage='YuanMing.tongyu.1',names=['雨打桐叶','檐下连珠','青瓷滴水'];
  let levels=[0,0,0],audio,wind,bus,master,timer,done,blocked=false;
  try{
    const saved=JSON.parse(localStorage.getItem(storage));
    if(Array.isArray(saved)&&saved.length===3&&saved.every(n=>[0,1,2].includes(n)))levels=saved;
  }catch{}
  const enabled=()=>!panel.hidden&&!document.hidden&&gc;
  function init(){
    if(audio||!window.AudioContext)return;
    audio=new AudioContext();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
    bus=levels.map(()=>{const g=audio.createGain();g.gain.value=0;g.connect(master);return g});
    const data=audio.createBuffer(1,Math.floor(audio.sampleRate*2.6),audio.sampleRate);
    const noise=data.getChannelData(0);
    for(let i=0;i<noise.length;i++)noise[i]=2*Math.random()-1;
    wind=audio.createBufferSource();wind.buffer=data;wind.loop=true;
    const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1700;filter.Q.value=.63;
    wind.connect(filter);filter.connect(bus[0]);wind.start();
  }
  function chime(track,frequency,length,gain){
    const t=audio.currentTime,node=audio.createOscillator(),env=audio.createGain();
    node.frequency.setValueAtTime(frequency,t);
    if(track===1)node.frequency.exponentialRampToValueAtTime(frequency*1.54,t+.029);
    env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(gain,t+.006);
    env.gain.exponentialRampToValueAtTime(.0001,t+length);
    node.connect(env);env.connect(bus[track]);node.start(t);node.stop(t+length+.012);
  }
  function tick(){
    if(!audio)return;
    const active=enabled()&&levels.some(Boolean),t=audio.currentTime;
    master.gain.setTargetAtTime(active?.58:0,t,.03);
    if(!active||audio.state!=='running')return;
    if(levels[1]&&Math.random()<.55)chime(1,390+Math.random()*580,.119,.186);
    if(levels[2]&&Math.random()<.125){
      const base=[523.25,587.33,659.26,783.99][Math.floor(Math.random()*4)];
      chime(2,base,.689,.24);chime(2,base*2.049,.329,.064);
    }
  }
  function render(){
    levels.forEach((v,i)=>{
      const button=mix.children[i];
      button.textContent=names[i]+'　'+['静','轻','浓'][v];button.dataset.gain=v;
    });
    const msg=!window.AudioContext?'浏览器没有音频功能，可先赏画。':!gc?'园中声音已关，请在手记中开启。':
      blocked?'点击任一声部唤醒声音。':'点选声部，在静、轻、浓之间切换。离案即止。';
    if(status.textContent!==msg)status.textContent=msg;
  }
  function play(){
    if(!enabled()||!levels.some(Boolean)){tick();return}
    try{
      init();
      if(!audio)return;
      audio.resume().then(()=>{blocked=false;render()}).catch(()=>{blocked=true;render()});
      levels.forEach((v,i)=>bus[i].gain.setTargetAtTime([0,.28,.65][v],audio.currentTime,.046));
      tick();
      if(!timer)timer=setInterval(tick,145);
    }catch{blocked=true}
  }
  names.forEach((name,i)=>{
    const button=document.createElement('button');button.type='button';mix.append(button);
    button.onclick=()=>{
      levels[i]=(levels[i]+1)%3;
      try{localStorage.setItem(storage,JSON.stringify(levels))}catch{}
      play();render();
      if(i&&levels[i]&&audio&&enabled())chime(i,i===1?473:659,i===1?.163:.67,.22);
    };
  });
  function close(){
    if(panel.hidden)return;
    panel.hidden=true;clearInterval(timer);timer=null;tick();
    if(audio){
      const previous=audio;
      wind.stop(previous.currentTime+.145);
      setTimeout(()=>previous.close().catch(()=>{}),180);
      audio=wind=master=bus=null;
    }
    const cb=done;done=null;cb?.();
  }
  panel.querySelector('.tongClose').onclick=close;
  for(const event of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(event,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  document.addEventListener('visibilitychange',()=>{if(!panel.hidden)tick()});
  return {image,visible:()=>!panel.hidden,close,open(i,callback){
    done=callback;panel.hidden=false;render();play();
  }};
}
