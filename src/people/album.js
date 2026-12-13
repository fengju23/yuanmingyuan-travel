function makeFolio14(source){
 const studio15=makeStudio15(Mr);
  const $=id=>document.getElementById(id),book=$('portraits14');
  const people=[
    ['阿棠','放鸢人','“姐姐和我各有一只纸燕。她在北岸放，我在南岸放。哪天两只燕子碰了头，我们就知道，该回家吃饭了。”',3,'随她去听雪'],
    ['阿蘅','花匠','“茉莉得在花苞将开时采。傍晚把它放在茶叶里，等到明早，花就把香气留在茶里了。”',0,'随她赏春梅'],
    ['祝伯','摆渡人','“风大的日子，岸上喊什么都听不见。可只要船铃响三声，我就知道，两个丫头来接我了。”',1,'随他看夏荷'],
    ['围炉','一家人','姐姐挪开花篮，妹妹收起纸鸢。祝伯把茶盏捧在手里，这回，谁也不用隔着湖喊了。',2,'去听雪茶舍']
  ];
  const original=new Image();original.src=source;
  document.documentElement.style.setProperty('--paper14','url("'+original.src+'")');
  let n=0,startX=null,origin='';
  function show(i){
    n=(i+4)%4;studio15.change(n);
    const [name,who,note,season,text]=people[n];
    $('plate14').dataset.print14=n;$('plate14').setAttribute('aria-label',name+' · '+who);
    $('fullName14').textContent=name;$('calling14').textContent=who;$('note14').textContent=note;
    $('visit14').textContent=(origin==='home'?text:'回到'+(origin==='tea'?'茶舍':'对话'))+'　↗';
    [...$('roster14').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===n)))
  }
  function open(i,from){
    origin=from;show(i);
    if(!book.open)book.showModal();
    book.scrollTop=0
  }
  function collect(){
    if(!original.naturalWidth){original.decode().then(collect).catch(()=>{$('save14').textContent='暂时无法保存'});return}
    const w=original.naturalWidth/2,h=original.naturalHeight/2,c=document.createElement('canvas');
    c.width=1024;c.height=1192;
    const g=c.getContext('2d');g.fillStyle='#fff4dd';g.fillRect(0,0,c.width,c.height);
    g.drawImage(original,(n%2)*w+2,Math.floor(n/2)*h+2,w-4,h-4,42,42,940,940);
    g.strokeStyle='#986c3b';g.lineWidth=2;g.strokeRect(34,34,956,956);
    g.textAlign='left';g.fillStyle='#243d35';g.font='78px KaiTi,STKaiti,serif';g.fillText(people[n][0],44,1103);
    g.fillStyle='#973d31';g.font='33px KaiTi,STKaiti,serif';g.fillText(people[n][1],226,1096);
    g.fillStyle='#795634';g.textAlign='right';g.font='32px KaiTi,STKaiti,serif';g.fillText('圆 明 游 记　·　福 海 人 物 笺',980,1100);
    const l=document.createElement('a');l.href=c.toDataURL('image/jpeg',.96);l.download='福海人物笺·'+people[n][0]+'.jpg';
    book.append(l);l.click();l.remove()
  }
  function install(){
    studio15.install(()=>n);$('castGo14').hidden=false;$('castGo14').onclick=()=>open(0,'home');
    $('save14').onclick=collect;$('fold14').onclick=()=>book.close();
    $('visit14').onclick=()=>{
      book.close();
      if(origin==='home'){
        $('teaGo').click();
        if(gardenGuides()){
          $('teaMonths').children[people[n][3]].click();$('teaIn').click();$('teaIn').click()
        }else garden.change(people[n][3])
      }
    };
    [...$('roster14').children].forEach((b,k)=>b.onclick=()=>show(k));
    for(let [id,from] of [['teaArt14','tea'],['lifeArt14','life'],['kiteArt14','kite']]){
      $(id).onclick=()=>open(+$(id).dataset.print14,from)
    }
    const painting=$('plate14');
    painting.onpointerdown=e=>{painting.setPointerCapture(e.pointerId);startX=e.clientX};
    painting.onpointerup=e=>{if(startX!==null&&Math.abs(startX-e.clientX)>42)show(n+Math.sign(startX-e.clientX));startX=null};
    painting.onpointercancel=()=>startX=null;
    book.addEventListener('click',e=>{if(e.target===book){let box=book.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)book.close()}})
  }
  addEventListener('keydown',e=>{
    if(!book.open)return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();book.close()}
    else if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();show(n+(e.code==='ArrowRight'?1:-1))}
  },true);
  return {install}
}
