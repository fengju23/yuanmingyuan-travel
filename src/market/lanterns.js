function lanternWorkshop($,state,names,shops,route,leave,festival,persist,location){
  const panel=$('workshop'),body=$('tradeBody'),sales=$('sales');
  const el=(tag,parent,txt,cn='')=>{let a=document.createElement(tag);a.textContent=txt;a.className=cn;parent.appendChild(a);return a};
  function act(label,fn,main=false,parent=sales){
    let b=el('button',parent,label,main?'buy':'');b.onclick=()=>{Xt.play('tap');fn()};return b;
  }
  function head(tag,title,msg){
      panel.dataset.paint13=tag.includes('绸庄')?'silk':tag.includes('茶庄')?'tea':'lamp';
    $('shopTag').textContent=tag+'　 /　钱袋 '+state.money+' 文';
    $('seller').textContent=title;$('lines').textContent=msg;body.replaceChildren();sales.replaceChildren();
    tip('');panel.scrollTop=0;
  }
  function tip(txt){$('feedback').textContent=txt}
  function go(i,label){act(label||('去'+shops[i]),()=>{leave();route(i)},true)}
  function earn(){
    let n=state.orders%4;
    const tea=['龙井','乌龙','白茶','红茶'],bud=['桂花','茉莉','玫瑰','菊花'],treat=['枣糕','杏酥','云片糕','桃酥'];
    const order=[tea[n],bud[(n+1)%4],treat[(n+2)%4]];
    head('松风茶庄　·　备茶','周掌柜','小满想赶在掌灯前挂上新灯。替我给客人备一盘茶，赚五文买灯绢吧。');
    let recipe=el('div',body,'','teaTray'),picked=[],slots=[];
    const req=['茶底','花香','茶点'];
    const line=['一盏龙井，添一点茉莉。再上一碟云片糕。','乌龙配玫瑰，吃的就来一碟桃酥。','白茶要带菊花香，再来一份枣糕。','红茶里搁点桂花，搭一碟杏酥。'][n];
    el('p',recipe,'“'+line+'”');
    let rack=el('div',recipe,'','teaItems');
    let choices=el('div',body,'','teaOptions');
    function choose(){
      rack.replaceChildren();slots=req.map((s,i)=>el('span',rack,picked[i]||s,picked[i]?'picked':''));
      choices.replaceChildren();sales.replaceChildren();
      let k=picked.length;
      if(k<3){
        let pool=[tea,bud,treat][k];
        for(let j=0;j<4;j++){
          const word=pool[(j+n*3+k+1)%4];act(word,()=>{picked.push(word);tip('');choose()},false,choices);
        }
      }else{
        act('奉茶',()=>{
          let wrong=picked.findIndex((v,i)=>order[i]!==v);
          if(wrong>=0){picked.length=wrong;tip(req[wrong]+'好像不对，再听听客人点了什么。');choose();return}
          state.money+=5;state.orders++;persist();Xt.play('stamp');
          head('松风茶庄　·　收下五文','茶香正好','这五文是你的。绸庄的柜台上摆着三色灯绢，看看哪一种合你心意。');
          if(state.ready)go(3,'去找小满');else go(state.cloth<0?1:2);
          act('再备一盘',earn);
        },true)
      }
      if(k)act('重选',()=>{picked=[];tip('');choose()});
    }
    choose();
  }
  function silks(){
    let k=state.cloth>=0?state.cloth:Math.max(0,names.findIndex((_,i)=>!(state.owned&(1<<i))));
    const finished=state.ready;
    head('云锦绸庄　·　挑灯绢','锦娘',finished?'这幅绢面已经裱上灯架了。快去找小满吧。':'一幅灯绢五文。点一匹布看看花样，裱上灯架之前都能换色。');
    if(finished){go(3,'去找小满');return}
    let row=el('div',body,'','dyer'),notes=['红梅映雪','小荷初晴','桂下望月'];
    const colors=['#bd392e','#237e80','#c17b19'];
    function pick(){
      row.replaceChildren();sales.replaceChildren();
      names.forEach((n,i)=>{
        let b=act(n,()=>{k=i;pick()},false,row);b.setAttribute('aria-pressed',k===i);
        b.style.setProperty('--dye',colors[i]);el('small',b,notes[i]);b.dataset.wood13=i;
      });
      tip((state.owned&(1<<k))?'这个花色已收入灯谱。':'这个花色还没有点亮。');
      if(state.money<5&&state.cloth<0)go(0,'去茶庄赚五文');
      else act(state.cloth===k?'带上灯绢':state.cloth<0?'付五文买下':'免费换色',()=>{
        if(state.cloth<0)state.money-=5;
        state.cloth=k;state.tiles=[1+(k%2),2,1];persist();Xt.play('stamp');
        head('云锦绸庄　·　拿到灯绢',names[k],'轻些拿，别折了绢面。再往东走一家，沈师傅正等着裱灯呢。');
        go(2);act('再挑一挑',silks);
      },true);
    }
    pick();
  }
  function painting(k){
    const c=document.createElement('canvas');c.width=600;c.height=450;
    const p=c.getContext('2d'),g=p.createLinearGradient(0,0,0,450);
    if(texture13(p,k,0,0,600,450)){
      p.strokeStyle='#552818';p.lineWidth=16;p.strokeRect(10,10,580,430);
      p.strokeStyle='#ffde88';p.lineWidth=4;p.strokeRect(21,21,558,408);
      return c
    }
    g.addColorStop(0,['#ef7951','#6cc6bc','#efa241'][k]);g.addColorStop(.76,['#ffceb1','#d4f2d8','#ffeda4'][k]);g.addColorStop(1,['#e76e46','#72b9a1','#e59b42'][k]);p.fillStyle=g;p.fillRect(0,0,600,450);
    const oval=(x,y,a,b,r,col)=>{p.fillStyle=col;p.beginPath();p.ellipse(x,y,a,b,r,0,6.284);p.fill()};
    const stroke=(path,w,col)=>{p.lineCap='round';p.strokeStyle=col;p.lineWidth=w;p.stroke(new Path2D(path))};
    for(let i=0;i<600;i+=4){p.fillStyle='#59271312';p.fillRect(i,0,1,450)}
    oval(405,139,83,83,0,'#fff7cb');
    for(let i=0;i<3;i++){
      p.fillStyle=['#774d3923','#56342e33','#2b343749'][i];p.beginPath();p.moveTo(0,450);
      for(let x=0;x<603;x+=3)p.lineTo(x,278+i*54+Math.sin(x*.014+i*3)*48+Math.sin(x*.04+i)*14+Math.cos(x*.069+i*44)*6);
      p.lineTo(600,450);p.fill();
    }
    if(k===1){
      for(let [x,y,s]of [[125,287,.8],[290,188,1],[460,298,.65]]){
        stroke('M'+x+' '+y+'q-30 140 27 311',6,'#275e4a');
        for(let j=-3;j<4;j++){let a=j*.45;oval(x+Math.sin(a)*46*s,y-Math.cos(a)*42*s,20*s,63*s,a,j%2?'#ce5f55':'#fc9789')}
        oval(x,y-6,24,12,0,'#ffd777');
      }
      for(let i=0;i<8;i++)oval(i*90,355+52*Math.sin(i*11),91,27,.2*Math.cos(i),i%2?'#225953':'#468464');
    }else{
      const ink='#462a27';
      stroke('M38 490 Q45 330 196 258 T296 115 L355 -10',23,ink);
      stroke('M102 333 Q175 229 110 107 L142 55 M160 274 L255 244 305 190 456 184 544 104 M259 210 L217 92 178 61 M433 184 L518 243 621 237',8,ink);
      for(let i=0;i<49;i++){
        let [a,b]=[[122,97],[218,118],[303,166],[124,260],[352,190],[519,225],[506,136],[316,60]][i%8],x=a+43*Math.cos(i*19.7),y=b+35*Math.sin(i*9.3),s=5+i%7;
        for(let n=0;n<5;n++){let j=n*1.257;oval(x+s*Math.sin(j),y+s*Math.cos(j),s,s+.5,j,k===2?i%2?'#ffed87':'#ffad16':i%2?'#c32c2a':'#ffe6ce')}
        oval(x,y,s*.39,s*.39,0,'#9f4929');
      }
    }
    for(let j=0;j<3;j++)stroke('M'+(340+j*38)+' '+(243+j%2*14)+'q10 -4 16 6 q5 -12 17 -12',3,'#42312b');
    p.strokeStyle='#6a341e';p.lineWidth=15;p.strokeRect(13,11,574,428);p.lineWidth=3;p.strokeRect(28,26,544,398);
    return c;
  }
  function assemble(){
    const k=state.cloth;
    if(k<0||state.ready){
      head('瑞彩灯坊　·　裱灯','沈师傅',state.ready?'灯做好了，快拿给小满瞧瞧。':'竹骨扎好了，就差一幅灯绢。去绸庄挑个喜欢的颜色吧。');
      if(state.ready)go(3,'去找小满');else if(state.money<5)go(0,'去茶庄赚五文');else go(1);return;
    }
    head('瑞彩灯坊　·　'+names[k],'把灯画拼完整','点上、中、下三片灯绢转动画面。把画框移回两侧，让画接起来。');
    const paper=painting(k),box=el('div',body,'','inkLamp'),bands=[];
    let solved=false;
    for(let i=0;i<3;i++){
      let row=act('',()=>{if(solved)return;state.tiles[i]=(state.tiles[i]+1)%3;persist();draw()},false,box);row.setAttribute('aria-label','转动'+'上中下'[i]+'段');
      const c=el('canvas',row,'');c.width=600;c.height=150;bands.push(c.getContext('2d'));
    }
    function draw(){
      let ok=0;
      bands.forEach((p,i)=>{
        let x=state.tiles[i]*200;if(!x)ok++;
        for(let a of [x,x-600])p.drawImage(paper,0,150*i,600,150,a,0,600,150);
      });
      tip('对齐灯面　'+ok+' / 3');
      if(ok===3){
        solved=true;state.ready=true;persist();Xt.play('finish');tip('绢面合拢了，带上这盏'+names[k]+'花灯吧。');go(3,'去找小满');
      }
    }
    draw();
  }
  function child(){
    if(state.ready){
      head('街心花摊　·　交灯','小满','是给我的吗？我数到三，你把灯举高一点，咱们一起把整条街点亮！');
      act('一起点灯',()=>{state.owned|=1<<state.cloth;state.wear=state.cloth;state.cloth=-1;state.ready=false;persist();leave();gf(6);festival()},true);
    }else{
      head('街心花摊　·　小满','小满',state.owned?'你看，咱们的花灯照亮了整条街！再去挑一种别的颜色吗？':'我想给灯市添一盏新灯。周掌柜正忙着呢，帮他备茶能挣五文钱，刚好够买灯绢！');
      if(state.owned)act('再看一次灯会',()=>{leave();festival()},true);
      go(state.cloth>=0?2:state.money>=5?1:0);
    }
  }
  function ledger(){
    const count=names.filter((_,i)=>state.owned&(1<<i)).length;
    head('买卖街　·　灯谱 '+count+' / 3','灯市奇缘','替小满做一盏花灯。备茶得五文，买绢后去裱灯，最后到花摊找她。每种花色都能留下作纪念。');
    let row=el('div',body,'','townLog');
    ['茶庄备茶','绸庄选绢','灯坊拼画','陪小满点灯'].forEach((s,i)=>{
      const a=act(s,()=>{leave();route(i)},false,row);a.classList.toggle('step',i===location());
    });
    if(count){
      let picks=el('div',body,'','lampPick');
      for(let i=0;i<3;i++)if(state.owned&(1<<i)){
        act(state.wear===i?'收起'+names[i]:'挂上'+names[i],()=>{state.wear=state.wear===i?-1:i;persist();ledger()},false,picks);picks.lastElementChild.dataset.wood13=i;
      }
      act(Tr===6?'换回湖青':'穿上绯灯',()=>{gf(Tr===6?0:6);ledger()});
      act('重看灯会',()=>{leave();festival()},true);
    }else go(location());
    tip('已奉茶 '+state.orders+' 次　·　'+(state.cloth<0?'暂未带灯绢':names[state.cloth]+(state.ready?'花灯':'灯绢')));
  }
  const render=i=>[earn,silks,assemble,child,ledger][i]();render.art=painting;return render;
}
