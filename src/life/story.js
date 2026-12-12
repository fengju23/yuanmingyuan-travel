function makeLife11(T){
  const $=k=>document.getElementById(k),V=(...p)=>new T.Vector3(...p),{sin,cos,PI,max,min,abs,hypot,atan2,exp}=Math;
  const clamp=(v,l=0,h=1)=>min(h,max(l,v)),ease=t=>clamp(t)**2*(3-2*clamp(t));
  const names=['阿棠','阿蘅','祝伯'],roles=['放鸢人','花匠','摆渡人'],hours=[8.15,13.6,17.34,19.31],times=['清晨','午后','黄昏','灯下'];
  const labels=[['湖边理鸢','摊前分花','岸边验篙'],['给姐姐帮忙','溪边采花','堤上巡岸'],['廊外候信','收拾花摊','渡口系船'],['望灯寻人','廊前赏花','水边听铃']];
  const bases=[[[103,-97.16],[95,-96.27],[124,-97.63]],[[97.32,-94.69],[102.16,-96.84],[118.88,-95.28]],[[109.33,-95.67],[95,-96.27],[124,-97.63]],[[119.06,-95.76],[108.6,-94.9],[124.7,-96]]];
  const steps=['和阿棠说说话','为阿蘅配花','学祝伯的船铃','去紫藤架下赴约','留一张团圆照','花下团圆'];
  const key='YuanMing.life.1',empty=()=>({bits:0,friend:[0,0,0],gifts:[0,0,0],met:0,done:0,cycle:0,hour:0,seed:Math.floor(Math.random()*168),kind:0});
  let st=empty(),mode='',world,who=-1,gesture=0,began=0,original,near=-1,pause=false,route=-1,pass=0,elapsed=0,delay=0,tip='',drag,pan=0,tilt=0;
  let pieces=[],need=[],beat=-1,next=0,clue='',vision=0,photo=false,pose=0,lastUI='',random=-1,ac,stored=false;
  const keys=new Set(),touch=new Map(),vector=V(),ground=(x,z)=>V(x,mt.ground(x,z),z);
  const face=[0,0,0],plan=[[],[],[]],moving=[0,0,0],clock=[0,2.4,4.7],count=n=>n.toString(2).split('1').length-1;
  const has=k=>(st.bits&1<<k)!==0;
  const bonded=()=>st.friend.every(n=>n>=4);
  const step=()=>!has(0)?0:st.kind&&!has(2)?2:!has(1)?1:!has(2)?2:!has(3)?3:!has(4)?4:5;
  const ready=()=>world||(world=lifeScene11(T));
  const save=()=>({...st,friend:st.friend.slice(),gifts:st.gifts.slice()});
  function store(){try{localStorage.setItem(key,JSON.stringify(st));stored=true}catch{stored=false}}
  function restore(d){
    if(!d||typeof d!=='object')return;
    const ok=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m;
    if(!['bits','met','done','cycle','hour','seed','kind'].every((k,i)=>ok(d[k],[31,4095,63,99999,3,167,1][i])))return;
    if(!['friend','gifts'].every((k,i)=>Array.isArray(d[k])&&d[k].length===3&&d[k].every(n=>ok(n,i?3:5))))return;
    if((d.bits&6)&&!(d.bits&1)||(d.bits&8)&&(d.bits&7)!==7||(d.bits&16)&&!(d.bits&8))return;
    st={...empty(),...Object.fromEntries(Object.keys(empty()).map(k=>[k,d[k]]))};store()
  }
  function friend(i){st.friend[i]=min(5,st.friend[i]+1);store()}
  function mark(i){if(has(i))return;st.bits|=1<<i;if(i<3)friend(i);store();Xt.play('stamp')}
  function press(parent,txt,fn,gold=false){
    const b=document.createElement('button');b.textContent=txt;
    if(gold)b.className='lifeGold';b.onclick=()=>{Xt.play('tap');fn()};$(parent).append(b);return b
  }
  const opt=(...a)=>press('lifeChoices',...a),tool=(...a)=>press('lifePicks',...a),foot=(...a)=>press('lifeFoot',...a);
  function release(){keys.clear();touch.clear();drag=null;for(const b of $('lifeWheel').children)b.classList.remove('hold')}
  function header(){
    $('lifeGoal').textContent=steps[step()];
    $('lifeClock').textContent=times[st.hour]+' · 换时';
    $('lifeClock').hidden=['gather','flower','bell'].includes(mode);
    $('lifeLeave').textContent=mode==='road'?'游园':'散步';
    $('lifeNear').hidden=true
  }
  function switchTo(m){
    release();mode=m;who=-1;gesture=0;route=-1;pause=photo=false;next=0;began=Kt;beat=-1;pieces=[];pan=tilt=0;lastUI='';tip='';delay=0;
    $('lifeSheet').hidden=true;$('lifeChat').hidden=m!=='talk';$('lifeRoad').hidden=m!=='road';
    $('lifeStage').hidden=!['flower','bell','group','gather'].includes(m);
    $('lifePicks').replaceChildren();$('lifeChoices').replaceChildren();
    Er=0;on.set(0,0,0);Wo.clear();dc=false;pt.root.visible=m==='road';header()
  }
  function enter(at=-1){
    document.exitPointerLock?.();dc=false;Wo.clear();cruise.cancel();wild.cancel();atelier.cancel();kite.cancel();west.cancel();lake.cancel();market.cancel();palace.hide();
    original=[Kn.fov,gn];ready().root.visible=true;document.body.classList.add('inLife');$('lifeUI').hidden=false;
    st.hour=step()===4?2:st.hour;gn=hours[st.hour];rainLevel.value=0;df(103,-93,0);
    elapsed=0;pass=0;random=-1;near=-1;setPeople(true);$i();
    if(at>=0)meet(at);else if(step()===0)meet(0);else if(step()===4)group(true);else{road();book()}
  }
  function cancel(){
    near=-1;$('lifeUI').hidden=$('lifeNear').hidden=true;
    if(!mode)return;
    release();mode='';photo=pause=false;document.body.classList.remove('inLife');
    Kn.fov=original[0];Kn.updateProjectionMatrix();gn=original[1];pt.root.visible=true;dc=false;
    const x=clamp(we.x,91,127);df(x,-92.26,0);world.root.visible=false;setPeople(true)
  }
  function exit(){cancel();yt('沿福海南岸散步，走近故人可以叙旧。')}
  function place(i){return world.family[i].root.position}
  function setPeople(now){
    for(let i=0;i<3;i++){
      const a=bases[st.hour][i],p=place(i);
      moving[i]=0;face[i]=0;
      if(now){p.copy(ground(...a));plan[i]=[];world.family[i].root.rotation.y=0}
      else if(hypot(p.x-a[0],p.z-a[1])>.11){
        const line=-93.37+i*.55;
        plan[i]=[[p.x,line],[a[0],line],a]
      }else plan[i]=[]
    }
  }
  function cycle(){
    if(pause||!['road','talk','group'].includes(mode))return;
    if(mode==='group'){
      st.hour=(st.hour+1)%4;gn=hours[st.hour];header();groupText();store();return
    }
    road();st.hour=(st.hour+1)%4;gn=hours[st.hour];elapsed=0;setPeople(false);store();header();
    notify(times[st.hour]+'到了，大家正去忙各自的事。')
  }
  function notify(s,d=2.9){tip=s;delay=d}
  function road(){
    const px=we.x,from=mode;
    switchTo('road');
    if(from==='group'||from==='gather'){setPeople(true);we.copy(ground(114,-92.6))}
    else if(from!=='road')we.copy(ground(clamp(px,91,127),-92.41));
    pi=0;header()
  }
  function go(i){road();route=i;pass=0;tip='';delay=0}
  function meet(i){
    if(i===3){gather();return}
    if(i<0||i>2)return;
    if(moving[i]>.05||plan[i].length){plan[i]=[];place(i).copy(ground(...bases[st.hour][i]));moving[i]=0}
    const p=place(i);we.copy(ground(p.x,p.z+2.2));face[i]=.018;world.family[i].root.rotation.y=.018;
    if(i===0&&!has(0)){greet();return}
    if(i===1&&has(0)&&!has(1)){flowerIntro();return}
    if(i===2&&has(0)&&!has(2)){bellIntro();return}
    if(i===0&&step()>=3&&step()<5){dialog(0,'船铃响过了，花也齐了。咱们三个上回在藤架下吃饭，还是前年。去吧，别让爹又等到茶凉。',1);opt('去藤架下',()=>go(3),true);opt('先聊聊',()=>chat(i));return}
    chat(i)
  }
  function dialog(i,text,g=0,sub=''){
    switchTo('talk');who=i;gesture=g;began=Kt;const p=place(i);we.copy(ground(p.x,p.z+2.2));
    $('lifeArt14').dataset.print14=i;$('lifeName').textContent=names[i];$('lifeRole').textContent=roles[i];$('lifeText').textContent=text;
    $('lifeAffinity').textContent='♥'.repeat(st.friend[i])+'♡'.repeat(5-st.friend[i]);
    $('lifeTag').textContent=sub||times[st.hour]+'　／　'+labels[st.hour][i];
  }
  function greet(){
    const ink=kite.save().owned?'上回咱们放的纸鸢，姐姐真瞧见了！':'去年我放了三天纸鸢，姐姐才在对岸瞧见。';
    dialog(0,ink+' 今天她来卖花，爹还守着渡口。能帮我把他们都请到紫藤架下，吃顿团圆饭吗？',3,'福海南岸　／　花下团圆');
    opt('先去找姐姐',()=>accept(1),true);opt('先去找爹',()=>accept(2));opt('为何错过了？',()=>{
      dialog(0,'那晚爹说，再渡最后一船。姐姐在北岸等爹，爹在南岸等她。我守着一壶茶，等到茶都凉了。',0);
      opt('今年一起吃',()=>accept(1),true);opt('再想想',greet)
    })
  }
  function accept(i){
    mark(0);st.kind=i===2?1:0;store();
    dialog(0,i===1?'姐姐叫阿蘅，在西边花摊。她说要给爹配束花，总嫌自己挑的颜色太素。':'我爹是祝伯。去东边找他，问他还记不记得我俩小时候叫他回家的船铃。',1);
    onward(i)
  }
  function onward(i){
    const dest=i===3?'藤架下':names[i]+'那里';
    opt('走到'+dest,()=>go(i),true);opt('直接到达',()=>meet(i));opt('自己走走',road)
  }
  function flowerIntro(){
    dialog(1,'阿棠请你来的吧？爹总说，傍晚的福海有三样颜色，夕阳红、浮云白、远山紫。帮我照着这些颜色配一束吧。',2,'花间小筑　／　采花入束');
    opt('帮她配花',()=>game(1),true);opt('说说家里',()=>chat(1));opt('稍后再来',road)
  }
  function bellIntro(){
    dialog(2,'那两个丫头小时候，隔着水喊我，我哪听得清？后来约好，敲三下船铃，我就收篙。你也来试一试。',2,'福海渡口　／　三声归家');
    opt('听船铃',()=>game(2),true);opt('说说家里',()=>chat(2));opt('稍后再来',road)
  }
  const chats=[
    ['今年第一只燕子，落在我的纸燕子旁边。它歪了歪头，就又飞走了。','姐姐教我分花，我给她编了个花结。你瞧我手上，还沾着一层花粉。','爹总说我没耐心。这盏茶凉了一回，我又换了一回。','隔着水看灯，就像有人把星星撒在湖里。'],
    ['清早摘花，要等露水将干。太早容易伤瓣，太迟又晒蔫了。','阿棠小时候把每朵花都取了名字。今天在水边，她还认出了当年的那一丛。','我给客人包了这么多花，送到家里的却很少。','廊下的灯照着花，紫藤的影子能从我这儿一直爬到对岸。'],
    ['这根竹篙陪我走了十多年。你听，轻轻一敲，里头也有回声。','在岸上走走才知道，平时从船上看过的路，原来这么长。','今儿不开最后一趟了。我要把船系稳，早些回去吃饭。','回家那段水路闭着眼也认得。灯亮的地方，会有人等。']
  ];
  const extras=['我想再扎一只大燕子。等你回来，咱们一人牵一根线。','明年第一枝紫藤，我替你留着。','往后你来渡口，三声铃响，我就知道是你。'];
  function chat(i){
    const n=1<<(i*4+st.hour);
    if(!(st.met&n)){st.met|=n;friend(i)}
    const line=chats[i][st.hour]+(st.friend[i]>=4?' '+extras[i]:'');
    dialog(i,line,i===0?1:2,st.friend[i]>=4?'故人　／　知心话':'湖畔闲谈　／　'+times[st.hour]);
    if(st.gifts[i]!==3)opt('顺手帮忙',()=>event(i),true);
    if(!has(0)||(!has(i)&&i>0))opt('说回团圆饭',()=>meet(has(0)?i:0));
    else if(step()<=4)opt('去赴约',()=>go(min(step(),3)));
    else opt('再拍一张',()=>group(true));
    opt('道别',road)
  }
  const chance=[
    ['燕尾上打了个死结。线细得很，一用力就要断。','帮她松开线结','纸燕尾巴抖了一抖，又迎着风飞起来了。'],
    ['风起了，纸鸢还在地上。我得往哪边跑？','帮她举起纸鸢','一阵风托起纸燕。阿棠笑着朝你挥手。'],
    ['一只迷路的蝶落在花篮里，怎么也不肯走。','把花篮挪到花圃','它认出了一朵熟悉的花，停在花心不动了。'],
    ['花摊的白绢带用完了，篮底还剩几段短的。','编成一个花结','阿蘅把花结系在篮上，特意给你留了一截。'],
    ['这条绳子被水泡透了，明早还要拿它系船。','搭在栏上晾干','晚风吹过绳圈，水珠一粒一粒落回了湖里。'],
    ['这枚铜钱掉在船板缝里，方才那位客人一定着急了。','一起找回铜钱','祝伯把钱收进小袋，等客人下一趟过来。']
  ];
  function event(i){
    if(st.gifts[i]===3){chat(i);return}
    if(plan[i].length){place(i).copy(ground(...bases[st.hour][i]));plan[i]=[]}
    const k=st.gifts[i]===1?1:st.gifts[i]===2?0:Math.random()>.5?1:0;
    const e=i*2+k,a=chance[e];random=-1;
    dialog(i,a[0],0,'沿岸偶遇　／　'+(count(st.done)+1)+' · 6');
    opt(a[1],()=>{
      st.gifts[i]|=1<<k;st.done|=1<<e;friend(i);Xt.play('stamp');
      dialog(i,a[2],1,'偶遇已记下　／　情谊渐深');
      opt('继续散步',road,true);opt('再说几句',()=>meet(i))
    },true);
    opt('下次再来',road)
  }
  const colors=['霞红','云白','山紫'],tones=['低铃','中铃','高铃'];
  function strike(k){
    world.ping[k]=Kt;
    if(mode!=='bell'){Xt.play('tap');return}
    if(!gc)return;
    try{
      if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended')ac.resume();
      const t=ac.currentTime;
      for(const [mul,gain,sec]of [[1,.116,1.56],[2.13,.045,.8],[3.17,.024,.51]]){
        const o=ac.createOscillator(),a=ac.createGain();
        o.frequency.value=[392,523.25,659.26][k]*mul;
        a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(gain,t+.005);a.gain.exponentialRampToValueAtTime(.0001,t+sec);
        o.connect(a);a.connect(ac.destination);o.start();o.stop(t+sec+.02)
      }
    }catch{Xt.play('tap')}
  }
  function game(i){
    switchTo(i===1?'flower':'bell');who=i;gesture=2;
    const seq=[[0,1,2],[2,0,1],[1,2,0],[1,0,2],[0,2,1],[2,1,0]];
    need=seq[(st.seed+(i===2?3:0))%6];
    (i===1?colors:tones).forEach((a,k)=>tool(a,()=>choose(k)));
    tool(i===1?'重选':'再听',playback,true);tool('返回',()=>meet(i));playback()
  }
  function playback(){pieces=[];clue='';beat=mode==='bell'?0:-1;next=.23;setClue()}
  function setClue(){
    const words=mode==='bell'?tones:colors;
    const prefix=mode==='flower'?'依次选花':beat>=0?'听铃看顺序':'照着敲三声';
    $('lifeStep').textContent=clue||prefix+'　'+need.map((n,j)=>(j<pieces.length?'✓':j===pieces.length&&beat<0?'·':'')+words[n]).join('　');
    Array.from($('lifePicks').children).forEach((b,i)=>b.classList.toggle('hold',beat>0&&need[beat-1]===i))
  }
  function choose(k){
    if(mode!=='flower'&&mode!=='bell')return;
    if(beat>=0){beat=-1;next=0}
    strike(k);
    if(k!==need[pieces.length]){pieces=[];clue='顺序差了一点，再试试';next=.92;setClue();return}
    pieces.push(k);clue='';setClue();
    if(pieces.length<3)return;
    const i=who;mark(i);const j=i===1?2:1;
    dialog(i,i===1?'你看，这一束正好把晚霞装进篮子里。跟阿棠说，姐姐今天一定到。':'就是这个调子！这回我把船系好，谁来叫也不走了。',1,'应邀　／　'+(has(j)?'一家齐了':'还差一人'));
    onward(has(j)?3:j)
  }

  const seats=[[114,-96.99],[112.88,-96.99],[115.12,-96.99]];
  function gather(){
    if(step()<3){book();return}
    switchTo('gather');st.hour=2;gn=hours[2];we.copy(ground(114,-92.4));header();store();
    for(let i=0;i<3;i++){
      const p=place(i),[x,z]=seats[i],side=i===2?1:-1;
      plan[i]=[[p.x,-93.2+i*.4],[114+side*4.36,-93.2+i*.4],[114+side*4.36,-97.01],[x,z]]
    }
    $('lifeStep').textContent='夕阳落在藤架上，等大家入席';tool('直接入席',()=>group(true),true)
  }
  function group(fast){
    if(fast)seats.forEach(([x,z],i)=>{place(i).copy(ground(x,z));plan[i]=[];moving[i]=0;world.family[i].root.rotation.y=0});
    switchTo('group');mark(3);pose=bonded()?3:0;vision=0;we.copy(ground(114,-92.4));groupText();
    tool('换个姿势',()=>{pose=(pose+1)%(bonded()?4:3);began=Kt;groupText()});
    tool('拍团圆照',()=>{photo=true},true);tool('换个角度',()=>{vision=(vision+1)%3})
  }
  function groupText(){
    header();$('lifeStep').textContent=['阿棠说，今年的茶，咱们能一起趁热喝啦。','一家人向你挥手。','阿棠把纸燕带来了。','三鸢同飞　·　往后每年，咱们都来这儿相聚。'][pose]
  }
  function sheet(title,note){
    release();pause=true;photo=false;
    $('lifeSheet').hidden=false;$('lifeTitle').textContent=title;$('lifeNote').textContent=note;
    $('lifeBody').replaceChildren();$('lifeFoot').replaceChildren();$('lifeSheet').querySelector('article').scrollTop=0
  }
  function back(){pause=false;$('lifeSheet').hidden=true;$('lifeBody').replaceChildren()}
  function book(){
    const n=step(),s=stored?'':'当前浏览器无法保存手札。';
    sheet('御苑人生',s+(n===5?'点名字叙旧。换时辰或帮小忙可增进情谊。':'下一步，'+steps[n]+'。点名字直接去找人，也可沿湖步行。')+'　偶遇 '+count(st.done)+'/6。'+(bonded()?'已解锁「三鸢同飞」合影。':'三人都攒满四颗心可解锁合影彩蛋。'));
    for(let i=0;i<3;i++){
      const b=press('lifeBody','',()=>{back();if(mode==='group'||mode==='gather')setPeople(true);meet(i)});
      b.innerHTML='<b>'+names[i]+'　'+roles[i]+'</b><em>'+'♥'.repeat(st.friend[i])+'♡'.repeat(5-st.friend[i])+'</em><span>'+times[st.hour]+' · '+labels[st.hour][i]+'　／　'+(st.friend[i]>=4?'知心':st.friend[i]>=2?'熟识':st.friend[i]?'初识':'未见')+'　'+(has(i)?'已应约':'待邀')+'</span>'
    }
    if(n<4)foot('继续赴约',()=>{back();if(n===0)meet(0);else go(n)},true);
    else foot('再去合影',()=>{back();group(true)},true);
    if(n===5)foot('再过一天',()=>{
      st.cycle=min(99999,st.cycle+1);st.seed=(st.seed+7)%168;st.bits=0;st.hour=0;st.met=0;store();
      gn=hours[0];elapsed=0;setPeople(true);back();meet(0)
    });
    foot('三园舆图',()=>Fh('book'));
  }
  function record(){
    if(!photo||pause||mode!=='group')return;
    photo=false;const raw=di.domElement,ratio=raw.width/raw.height;
    const w=clamp(Math.round(raw.width),840,1920),h=Math.round(w/ratio),r=Math.round(w*.023);
    const c=document.createElement('canvas');c.width=w+2*r;c.height=h+Math.round(w*.159)+r;
    const g=c.getContext('2d');g.fillStyle='#fff3da';g.fillRect(0,0,c.width,c.height);
    g.drawImage(raw,r,r,w,h);g.strokeStyle='#a17942';g.lineWidth=w*.0019;g.strokeRect(r-3,r-3,w+6,h+6);
    g.fillStyle='#572736';g.font=Math.round(w*.047)+'px KaiTi, STKaiti,serif';g.fillText('花 下 团 圆',r,h+r+w*.067);
    g.font=Math.round(w*.022)+'px KaiTi, STKaiti,serif';g.fillStyle='#775237';
    g.fillText('圆明游记　·　福海　／　'+times[st.hour]+'　　阿蘅　阿棠　祝伯',r,h+r+w*.113);
    g.textAlign='right';g.fillStyle='#752c36';g.font=Math.round(w*.032)+'px KaiTi, STKaiti,serif';
    g.fillText(pose===3?'三鸢同飞，岁岁相逢。':st.kind?'三声铃响，一家归来。':'花开有时，归来有约。',w+r,h+r+w*.085);
    const src=c.toDataURL('image/jpeg',.948);
    mark(4);header();sheet('花下团圆',st.kind?'祝伯说，下次再听到这三声铃，就知道是谁来赴约了。':'阿蘅把三色花束分了分，每人一枝，也给你留了一枝。');
    const img=new Image();img.alt='福海 · 花下团圆';img.src=src;$('lifeBody').appendChild(img);
    foot('保存照片',()=>{const a=document.createElement('a');a.href=src;a.download='圆明游记·花下团圆·'+times[st.hour]+'.jpg';document.body.append(a);a.click();a.remove()},true);
    foot('看手札',book);foot('去夜航',()=>{cancel();$('sailMap').click()})
  }
  function blocked(x,z){
    if(x<90||x>129||z< -101||z> -93.75)return false;
    return abs(x-95)<3.58&&abs(z+97.8)<1.75||abs(x-114)<3.85&&abs(z+97.23)<2.14||
    abs(x-124)<3.38&&abs(z+98.36)<.63
  }
  function movePeople(dt){
    for(let i=0;i<3;i++){
      const person=world.family[i],p=person.root.position,paths=plan[i],a=paths[0];
      if(a&&mode!=='group'){
        const dx=a[0]-p.x,dz=a[1]-p.z,d=hypot(dx,dz),v=min(d,2.25*dt);
        if(d>.0001){p.x+=dx/d*v;p.z+=dz/d*v;p.y=mt.ground(p.x,p.z);face[i]=atan2(dx,dz)}
        if(d<=v+.002)paths.shift()
      }
      moving[i]+=((paths.length?1:0)-moving[i])*(1-exp(-dt*17));
      if(!paths.length)face[i]=mode==='group'?-.12*(i===1?-1:i===2?1:0):who===i?.04:mode==='road'&&hypot(we.x-p.x,we.z-p.z)<4?atan2(we.x-p.x,we.z-p.z):.12*sin(Kt*.57+i);
      const rot=person.root.rotation,ang=face[i]-rot.y;
      rot.y+=atan2(sin(ang),cos(ang))*(1-exp(-dt*9));
    }
    if(mode==='gather'&&plan.every(a=>!a.length))group(true)
  }
  function pingNear(){
    near=-1;let best=3.61;
    for(let i=0;i<3;i++){
      const p=place(i),d=hypot(p.x-we.x,p.z-we.z);if(d<best){best=d;near=i}
    }
    if(step()>=3&&hypot(we.x-114,we.z+94)<2.6)near=3
  }
  function motion(dt){
    if(!mode)return false;
    if(pause)return true;
    gn=hours[st.hour];movePeople(dt);
    if(mode==='flower'||mode==='bell'){
      next-=dt;
      if(next<0&&beat>=0){
        if(beat===3)beat=-1;else{strike(need[beat++]);next=.76}
        setClue()
      }else if(next<0&&clue){clue='';setClue()}
    }
    if(mode!=='road')return true;
    elapsed+=dt;delay-=dt;pass+=dt;
    const down=k=>keys.has(k)||[...touch.values()].includes(k);
    let x=+(down('KeyD')||down('ArrowRight'))- +(down('KeyA')||down('ArrowLeft')),z=+(down('KeyS')||down('ArrowDown'))- +(down('KeyW')||down('ArrowUp'));
    if(x||z){route=-1;delay=0}
    if(route>=0){
      const pos=route===3?V(114,0,-95.56):place(route);
      const target=route===3?-93.7:clamp(pos.z+2.15,-94.32,-91.34);
      x=pos.x-we.x;z=(abs(x)>1.23?-92.06:target)-we.z;
      if(hypot(x,z)<.16&&(!plan[route]?.length||route===3)){
        const id=route;route=-1;meet(id);return true
      }
    }
    const d=hypot(x,z),speed=route>=0?4.86:3.96,f=dt*speed/max(1e-6,d);
    const dx=x*min(1,f),dz=z*min(1,f);
    if(d>.003){
      we.x=clamp(we.x+dx,90.8,127);we.z=clamp(we.z+dz,-94.62,-89.96);
      if(blocked(we.x,we.z))we.z=-94.26;
      const a=atan2(dx,-dz)-pi;pi+=atan2(sin(a),cos(a))*(1-exp(-dt*15));we.y=mt.ground(we.x,we.z)
    }
    Er=d>.035?speed:0;pingNear();
    if(elapsed>66&&route<0&&!plan.some(a=>a.length)){cycle();return true}
    if(pass>8&&random===-1&&st.done!==63&&route<0&&!plan.some(a=>a.length)){
      const eligible=[0,1,2].filter(i=>st.gifts[i]!==3);
      random=eligible[Math.floor(Math.random()*eligible.length)];pass=0;notify(names[random]+'有件小事想请你帮忙',4.2)
    }
    return true
  }
  const tall=()=>Kn.aspect<=1.1;
  function camera(){
    if(!mode)return false;
    let fov=48,p=who>=0?place(who):we,ratio=Kn.aspect,v=tall();
    if(mode==='talk'){
      const d=v?1.84:2.04,off=v?0:clamp(ratio,1.12,2.1)*.308;
      fov=v?clamp(39/ratio,56,76):38;
      Kn.position.set(p.x+.136,p.y+1.52,p.z+d);
      Kn.lookAt(p.x+off,p.y+(v?1.39-d*Math.tan(fov*PI/360)*.389:1.355),p.z)
    }else if(mode==='road'){
      fov=v?70:55;
      const d=v?6.48:5.28;
      Kn.position.set(we.x-sin(pan)*d,3.07+tilt,clamp(we.z+cos(pan)*d,-91.5,-86.96));
      Kn.lookAt(we.x+sin(pan)*1.98,1.261,we.z-2.06)
    }else if(mode==='gather'||mode==='group'){
      const g=mode==='group',d=g?(v?max(6.46,3.7/ratio):vision===2?5.45:6.68):(v?10.2:10.6);
      fov=g?(v?61:37):(v?73:53);
      const a=(vision===1&&g?.259:0)+pan*.38;
      Kn.position.set(114+sin(a)*d,(g?1.57:2.91)+tilt*.51,-96.99+cos(a)*d);
      Kn.lookAt(114,g?1.46:1.12,-96.97)
    }else{
      const d=v?max(3.33,1.04+1.73/ratio):3.38;
      fov=v?62:39;
      Kn.position.set(p.x,p.y+(mode==='bell'?2.68:1.98),p.z+d);
      Kn.lookAt(p.x,p.y+(v?1.12:1.306),p.z+.49)
    }
    pt.root.visible=mode==='road';if(fov!==Kn.fov){Kn.fov=fov;Kn.updateProjectionMatrix()}return true
  }
  function renderRoad(){
    const n=min(step(),3),whoTo=route>=0?route:n;
    const dest=whoTo===3?'紫藤架':names[whoTo],p=whoTo===3?V(114,0,-94):place(whoTo);
    const d=Math.round(hypot(p.x-we.x,p.z-we.z)),line=delay>0?tip:(route>=0?'正在走向':'沿岸走访　')+dest+'　'+d+' 米';
    const sub=near>=0?near===3?'赴约':'找'+names[near]:random>=0?'偶遇 · '+names[random]:'访友';
    const sign=route>=0?'直接到达':whoTo===3?'去紫藤架':'去找'+dest;
    if(line+sub+sign!==lastUI){
      lastUI=line+sub+sign;$('lifeAuto').textContent=sign;$('lifeDist').textContent=line;$('lifeSpeak').textContent=sub
    }
    Kn.updateMatrixWorld();
    Array.from($('lifeLabels').children).forEach((b,i)=>{
      vector.copy(place(i));vector.y+=2.05;vector.project(Kn);
      b.hidden=abs(vector.x)>.841||vector.y>.58||vector.z>1||vector.z<0;
      if(!b.hidden){
        b.style.left=(50+vector.x*50)+'%';b.style.top=(50-vector.y*50)+'%';
        b.textContent=(random===i?'！':'')+names[i];b.classList.toggle('lifeGold',i===n||random===i)
      }
    })
  }
  function frame(dt){
    if(!mode){
      const clear=!Xn&&Vo==='play'&&!Nt&&!At&&!Ji&&!ft&&!_t&&Pt<0&&!cruise.active&&!wild.active&&!kite.active&&!worldPoet.active&&!atelier.active&&!garden.active;
      if(!clear||abs(we.x-109)>38||abs(we.z+95)>24){
        if(world)world.root.visible=false;
        near=-1;$('lifeUI').hidden=true;return
      }
      if(!world){ready();setPeople(true)}
      world.root.visible=true;pingNear();
      $('lifeUI').hidden=$('lifeNear').hidden=near<0;
      if(near>=0)$('lifeNear').textContent=(near===3?'赴约':'找'+names[near])+'　E';
    }else{
      Nn.visible=false;As.visible=mode==='road';for(const m of kh)m.visible=false;
      if(mode==='road')renderRoad()
    }
    const night=clamp(.52-sin((gn-6)*PI/12)*3.5);
    for(let i=0;i<3;i++){
      const h=world.family[i],seen=h.root.position.distanceToSquared(Kn.position)<21**2;
      h.root.visible=seen;
      if(!seen)continue;
      const talk=who===i&&mode==='talk',idle=(Kt+i*5.47)%11,walking=moving[i]>.04;
      const a=mode==='group'?pose===1||pose===3?1:pose===2&&i===0?3:0:who===i?gesture:walking?0:near===i?1:idle<4.6?(i===0?1:2):0;
      h.update(Kt+clock[i],moving[i],talk?clamp((5.38-Kt+began)*2):0,mode==='group'||talk?.93:.34,a)
    }
    world.update(Kt,mode,mode==='group'?0:who,mode==='group'&&pose===2?3:gesture,pieces,night,mode==='group'&&pose===3)
  }

  function contact(i){
    if(i===random&&i>=0&&i!==step()){if(plan[i].length){place(i).copy(ground(...bases[st.hour][i]));plan[i]=[]}event(i)}
    else if(i>=0)meet(i);
    else if(random>=0)contact(random);
    else book()
  }
  function selectAt(e){
    if(mode!=='flower'&&mode!=='bell')return;
    const p=place(who),f=mode==='flower';
    Kn.updateMatrixWorld();
    let which=-1,dist=min(innerWidth*.227,innerHeight*.21);
    for(let i=0;i<3;i++){
      vector.set(p.x+(i-1)*(f?.61:.552),p.y+(f?1.247:1.074),p.z+.92).project(Kn);
      const d=hypot(e.clientX-(1+vector.x)*innerWidth/2,e.clientY-(1-vector.y)*innerHeight/2);
      if(d<dist){dist=d;which=i}
    }
    if(which>=0)choose(which)
  }
  function install(unlock){
    try{const a=localStorage.getItem(key);if(a)restore(JSON.parse(a));else store()}catch{}
    $('lifeGo').hidden=false;$('lifeGo').onclick=()=>{unlock();enter()};$('lifeMap').onclick=()=>enter();
    $('lifeNear').onclick=()=>enter(near);
    $('lifeLeave').onclick=()=>mode==='road'?exit():road();
    $('lifeBook').onclick=book;$('lifeBack').onclick=back;$('lifeClock').onclick=cycle;
    $('lifeAuto').onclick=()=>route>=0?meet(route):go(min(step(),3));
    $('lifeSpeak').onclick=()=>contact(near);
    names.forEach((n,i)=>press('lifeLabels',n,()=>contact(i)));
    for(const b of $('lifeWheel').children){
      b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.classList.add('hold');touch.set(e.pointerId,b.dataset.key)};
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{touch.delete(e.pointerId);b.classList.remove('hold')}
    }
    const look=$('lifeLook');
    look.onpointerdown=e=>{look.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,pan,tilt]};
    look.onpointermove=e=>{
      if(e.pointerId!==drag?.[0])return;
      pan=clamp(drag[3]+(drag[1]-e.clientX)*2.5/innerHeight,-.8,.8);
      tilt=clamp(drag[4]+(drag[2]-e.clientY)*4/innerHeight,-1.16,2.4)
    };
    look.onpointerup=e=>{if(e.pointerId===drag?.[0]&&hypot(drag[1]-e.clientX,drag[2]-e.clientY)<8)selectAt(e)};
    look.onlostpointercapture=()=>drag=null;
    addEventListener('blur',release);
    addEventListener('keyup',e=>keys.delete(e.code),true);
    addEventListener('keydown',e=>{
      if(Xn||Vo!=='play'||garden.active||worldPoet.active||wild.active||kite.active||atelier.active||cruise.active)return;
      const k=e.code;
      if(!mode){
        if(near>=0&&k==='KeyE'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();enter(near)}
        return
      }
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.altKey||e.metaKey||k==='Tab'||k==='Enter')return;
      e.preventDefault();if(e.repeat)return;
      if(k==='Escape'){if(pause)back();else if(mode==='road')exit();else road();return}
      if(k==='KeyH'){if(pause)back();else book();return}
      if(k==='KeyM'){Fh('book');return}
      if(pause)return;
      if(k==='KeyN')cycle();
      if(mode==='road'){
        if(k==='KeyE')contact(near);else if(k==='Space')$('lifeAuto').click();else keys.add(k)
      }else if(mode==='talk'&&/^Digit[1234]$/.test(k))$('lifeChoices').children[+k.slice(-1)-1]?.click();
      else if((mode==='flower'||mode==='bell')&&/^Digit[123]$/.test(k))choose(+k.slice(-1)-1);
      else if((k==='KeyE'||k==='Space')&&mode==='group')photo=true
    },true)
  }
  return {frame,record,install,motion,camera,restore,save,blocked,cancel,get active(){return !!mode}}
}

const life=makeLife11(Mr);
