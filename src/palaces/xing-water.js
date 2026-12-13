// Connect the west inlet to the three east outlets. Bits run clockwise from north.
function xingFlow(tiles){
  const active=new Set(),todo=tiles[3]&8?[3]:[];
  while(todo.length){
    const i=todo.pop();
    if(active.has(i))continue;
    active.add(i);
    const next=[i-3,i%3===2?-1:i+1,i+3,i%3?i-1:-1];
    next.forEach((j,k)=>{
      if((tiles[i]&(1<<k))&&(tiles[j]&(1<<((k+2)%4))))todo.push(j);
    });
  }
  let wet=0;
  for(let row=0;row<3;row++){
    const i=3*row+2;
    if(active.has(i)&&(tiles[i]&2))wet|=1<<row;
  }
  return {active,wet,tiles};
}

function createXingWater(){
  const image=new Image(),panel=document.createElement('aside');
  panel.id='xingWater';panel.hidden=true;panel.setAttribute('aria-label','杏畦引水');
  panel.innerHTML=`<header><strong></strong><span></span><button type="button">收起</button></header>
    <section><div class="xingSilk"></div><div class="xingPlay">
    <p>点木片转动水渠，把左边的泉水引到右边三畦。</p>
    <div class="xingMap"><div class="xingIn">泉</div><div class="xingTiles"></div>
    <div class="xingOut"><span>北畦</span><span>中畦</span><span>南畦</span></div></div></div></section>
    <footer><span role="status"></span><button type="button">重新布渠</button><a download="杏花春馆·杏畦引水.jpg">保存画卷</a></footer>`;
  document.body.append(panel);
  const find=s=>panel.querySelector(s),key='YuanMing.apricot.1';
  const status=find('footer span'),reset=find('footer button'),link=find('a'),board=find('.xingTiles');
  const seeds=[12,13,5,11,12,5,6,5,10],rotate=v=>((v<<1)&15)|(v>>3);
  let tiles=seeds.slice(),earned=false,mode=0,done;
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(data?.tiles)&&data.tiles.length===9&&data.tiles.every((v,i)=>{
      const s=seeds[i];return [s,rotate(s),rotate(rotate(s)),rotate(rotate(rotate(s)))].includes(v);
    })){tiles=data.tiles;earned=data.earned===true}
  }catch{}
  image.src='assets/images/xingqi.jpg';image.alt='杏花绕屋，石渠穿行菜畦之间';image.draggable=false;
  link.href=image.src;find('.xingSilk').append(image);
  let water=xingFlow(tiles);
  function render(){
    const count=[1,2,4].filter(r=>r&water.wet).length;
    panel.classList.toggle('xingView',!!mode);
    find('strong').textContent=mode?'杏村小景':'杏畦引水';
    find('header span').textContent=mode?'杏花春馆　·　春耕图':'分水斋　·　已灌 '+count+' / 3';
    link.hidden=!earned;reset.hidden=!!mode;
    status.textContent=mode?(earned?'三畦已润，画卷可以带走了。':'到西厢的分水案接通三畦，可以收藏这幅画。'):
      count===3?'三畦已润。到院里看看流水，或到春馆看整幅画。':'接通的水渠会变蓝，走开后保留进度。';
    Array.from(find('.xingOut').children).forEach((label,r)=>label.classList.toggle('wet',!!(water.wet&(1<<r))));
    tiles.forEach((v,i)=>{
      const btn=board.children[i],active=water.active.has(i);
      btn.classList.toggle('wet',active);
      const directions=['上','右','下','左'].filter((d,j)=>v&(1<<j)).join('、');
      btn.setAttribute('aria-label','第'+(1+Math.floor(i/3))+'行第'+(1+i%3)+'列，水渠通'+directions+(active?'，有水':''));
      const paths=['M50,50 V0','M50,50 H100','M50,50 V100','M50,50 H0'].filter((d,k)=>v&(1<<k)).join(' ');
      btn.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+paths+'" stroke="#634129" stroke-width="29" stroke-linecap="round"/><path d="'+paths+'" stroke="currentColor" stroke-width="19" stroke-linecap="round"/></svg>';
    });
  }
  function change(){
    water=xingFlow(tiles);if(water.wet===7)earned=true;
    try{localStorage.setItem(key,JSON.stringify({tiles,earned}))}catch{}
    render();
  }
  seeds.forEach((v,i)=>{
    const btn=document.createElement('button');btn.type='button';board.append(btn);
    btn.onclick=()=>{tiles[i]=rotate(tiles[i]);change()};
  });
  reset.onclick=()=>{tiles=seeds.slice();change()};
  function close(){
    if(panel.hidden)return;
    panel.hidden=true;const cb=done;done=null;cb?.();
  }
  find('header button').onclick=close;
  for(const event of ['pointerdown','pointermove','mousedown','click','wheel','dblclick'])
    panel.addEventListener(event,e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{
    if(panel.hidden||e.code!=='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();close();
  },true);
  return {image,layout:()=>water,visible:()=>!panel.hidden,close,open(i,cb){mode=i;done=cb;panel.hidden=false;render()}};
}
