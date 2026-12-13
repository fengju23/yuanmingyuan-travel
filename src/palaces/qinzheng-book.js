// Four independent fictional petitions. Keep the live courtyard visible and
// leave movement keys alone, so walking away closes the paper in place.
function createQinBook(){
  const image=new Image();image.src='assets/images/qinzheng.jpg';
  const cases=[
    ['春 · 放粮','仓前的两只斗','村人说，领到的米比往年少。两只量斗大小不同，仓簿上的数却正好相合。该先查什么？',
      ['照簿再核总数','取同一只斗复量'],
      ['总数仍能合上。簿上只记了多少斗，没记每斗究竟能盛多少米。','用同一只斗复量，才看出两户领米有差。仓吏依次补足，又把样斗留在仓前。']],
    ['夏 · 断桥','渡口的空船','山洪刚退，桥面断在河心。对岸有一批急用的药，木料却要三日后才到。',
      ['先请渡户送药','等桥修好再运'],
      ['渡户查过水势，绕到回水湾摆渡。药当天送到，桥匠也能从容勘看桥墩。','三日后只等来了木料。桥匠还要勘看桥墩，药包仍放在河对岸。']],
    ['秋 · 叠石','一石难过月门','园匠报来一块秀石，石车比月门宽了半尺。车旁有株老松，转不过弯。',
      ['拆门直运入园','改从西墙外绕行'],
      ['石头到了，砌门的青砖却碎了好几块。门洞复原前，这段园路都要封住。','沿西山脚卸车，园匠把石立在门外。从院中回望，月门恰好框住了石峰。']],
    ['冬 · 护书','雪压书斋','书斋屋面缺了几片瓦，雪水已经沿梁落下。学舍东屋还空着，瓦匠要等雪停才来。',
      ['移书东屋，雪停补瓦','留在原处，用布遮书'],
      ['书箱移进干燥的东屋。雪停后瓦匠补了漏处，翻检时纸页仍干爽。','布帘接住了水滴，贴墙的几册纸却吸了潮。先生只好把书摊开，逐页晾干。']]
  ];
  const key='YuanMing.qinzheng.1',state=[-1,-1,-1,-1],save=()=>state.slice();
  let here=-1,finish,stored=true;
  function store(){
    try{localStorage.setItem(key,JSON.stringify(save()));stored=true}catch{stored=false}
  }
  function restore(a){
    if(!Array.isArray(a)||a.length!==4||!a.every(v=>[-1,0,1].includes(v)))return;
    a.forEach((v,i)=>state[i]=v);store();
  }
  try{restore(JSON.parse(localStorage.getItem(key)))}catch{}
  const el=document.createElement('section');
  el.hidden=true;el.id='qinDesk';el.setAttribute('role','region');
  el.setAttribute('aria-labelledby','qinTitle');
  el.innerHTML=`<figure><div class="qinPicture"></div><figcaption></figcaption></figure>
    <article><div class="qinHead"><span></span><button type="button" class="qinClose" aria-label="收起奏札">收起　Esc</button></div>
    <h2 id="qinTitle"></h2><p class="qinStory"></p>
    <div class="qinReplies"><button type="button"></button><button type="button"></button></div>
    <p class="qinResult" role="status"></p>
    <footer><span></span><b>已阅</b></footer></article>`;
  document.body.append(el);
  const $=s=>el.querySelector(s);
  const buttons=[...el.querySelectorAll('.qinReplies button')];
  function render(){
    const [season,title,story,options,results]=cases[here],v=state[here];
    const count=state.filter(i=>i>=0).length;
    $('.qinPicture').style.backgroundPosition=(here%2?'100%':'0%')+' '+(here>1?'100%':'0%');
    $('figcaption').textContent=season+'　·　游园故事';
    $('.qinHead span').textContent='勤政四札　／　'+qinNames[here];
    $('#qinTitle').textContent=title;$('.qinStory').textContent=story;
    buttons.forEach((b,i)=>{
      b.textContent=(i+1)+'　'+options[i];b.setAttribute('aria-pressed',i===v?'true':'false');
    });
    $('footer b').hidden=v<0;
    $('footer span').textContent=(count===4?'四札齐备':'已阅 '+count+' / 4')+(stored?'':'　仅本次有效');
    $('.qinResult').textContent=v<0?'按 1 或 2 落批，也可以点选。':results[v];
  }
  function choose(i){if(here<0)return;state[here]=i;store();render();Xt.play('porcelainR')}
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  function close(){
    if(here<0)return;
    here=-1;el.hidden=true;const done=finish;finish=null;done?.();
  }
  function open(i,callback){here=i;finish=callback;el.hidden=false;render()}
  $('.qinClose').onclick=close;
  addEventListener('keydown',e=>{
    if(here<0)return;
    if(e.code==='Escape'||e.code==='KeyE'||/^(Digit|Numpad)[12]$/.test(e.code)){
      e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
      if(e.code==='Escape'||e.code==='KeyE')close();
      else choose(Number(e.code.slice(-1))-1);
    }
  },true);
  return {image,state,open,close,save,restore,visible:()=>here>=0};
}
