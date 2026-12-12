function paintScroll(phase){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d');
  const palette=[
    ['#efdbc1','#c9cbb3','#9ead90','#498a81','#2d6964','#d19b91','#eed6ba'],
    ['#f3d9ae','#abc6bc','#78a69c','#317874','#1e504a','#82a55d','#a6c8bb'],
    ['#fae0a9','#d1c2a1','#979c86','#506d67','#314e4a','#be5934','#d3bf90'],
    ['#f4ecda','#c2cdd1','#9faeb9','#627f8f','#384959','#ede9db','#c7d6d8']
  ][phase];
  const [paper,mist,far,jade,ink,flowers,lake]=palette;
  let seed=3213;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function line(color,width,points,fill=false){
    g.beginPath();g.moveTo(...points[0]);
    for(const p of points.slice(1))g.lineTo(...p);
    if(fill){g.closePath();g.fillStyle=color;g.fill()}
    else{g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  }
  function oval(x,y,w,h,color){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
  }
  const sky=g.createLinearGradient(0,0,0,990);
  sky.addColorStop(0,mist);sky.addColorStop(.38,paper);sky.addColorStop(.61,paper);sky.addColorStop(1,lake);
  g.fillStyle=sky;g.fillRect(0,0,1024,1024);
  oval(646,239,76,76,'#cc5738');
  for(let j=0;j<5;j++){
    const edge=[],base=368+j*67;
    const col=[mist,far,jade,ink,jade][j];
    for(let x=-12;x<1040;x+=3){
      const u=x*.012+j*1.4;
      const y=base+(Math.sin(u)*.59+Math.cos(u*1.7)*.17+Math.sin(u*.35+1)*.36)*155
        -28*Math.cos(u*2.7)-10*Math.sin(u*5.7+j)+random()*9;
      edge.push([x,y]);
    }
    const tint=g.createLinearGradient(0,base-122,0,base+118);
    tint.addColorStop(0,col);tint.addColorStop(1,paper);
    line(tint,0,[...edge,[1040,base+122],[-12,base+122]],true);
    line(j===3?'#ab995f':ink+'77',1.65,edge);
    for(const [x,y] of edge){
      g.globalAlpha=.13+random()*.16;
      const length=random()*Math.min(110,Math.max(0,base+100-y));
      line(ink,1+random()*2,[[x,y],[x-6,y+length*.37],[x-5+random()*11,y+length]]);
    }
    g.globalAlpha=1;
    for(let i=0;i<18;i++)oval(random()*1040,base+75+random()*50,random()*130,1.4,paper);
  }
  const horizon=g.createLinearGradient(0,647,0,1030);
  horizon.addColorStop(0,paper);horizon.addColorStop(1,lake);
  g.fillStyle=horizon;g.fillRect(0,646,1024,380);
  for(let i=0;i<360;i++){
    oval(random()*1040,650+random()*380,2+random()*73,.6+random()*1.4,random()>.5?ink+'44':paper);
  }
  function pine(x,y,s,accent){
    g.save();g.translate(x,y);g.scale(s,s);
    line('#453a2b',8,[[0,0],[8,-38],[-4,-72],[6,-125]]);
    for(let k=0;k<7;k++){
      const dir=k%2?1:-1,dy=-43-k*14,dx=dir*(50-4*k);
      line('#503e2d',4,[[0,dy+15],[dx*.57,dy+11],[dx,dy]]);
      for(let n=0;n<43;n++){
        const rx=random()-.5;
        oval(dx+rx*49,dy-11+rx*rx*36+random()*14,3+random()*5,2+random()*3,n%4===0?accent:ink);
      }
    }
    g.restore();
  }
  line(ink,0,[[0,612],[113,545],[210,611],[413,653],[622,712],[0,740]],true);
  for(let i=0;i<25;i++)pine(random()*480,602+random()*72,.47+random()*.6,flowers);
  function pavilion(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    g.fillStyle='#b3452b';g.fillRect(-104,-91,208,91);
    for(let i=-3;i<=3;i++){
      g.fillStyle='#eac58d';g.fillRect(i*29-10,-70,20,47);
      for(let k=-1;k<=1;k++){g.fillStyle='#83513c';g.fillRect(i*29+k*6,-70,1.8,47)}
    }
    for(let i=0;i<8;i++){g.fillStyle='#543d31';g.fillRect(-105+i*29,-82,6,86)}
    g.fillStyle='#d5b176';g.fillRect(-117,-98,234,18);
    line('#193f40',0,[[-144,-109],[-113,-104],[-72,-138],[-63,-152],[63,-152],[72,-138],[113,-104],[144,-109],[111,-89],[-111,-89]],true);
    for(let i=-11;i<=11;i++)line('#87a290',1.7,[[i*5.5,-147],[i*9.6,-100]]);
    line('#b38c49',6,[[-85,-164],[-70,-153],[70,-153],[85,-164]]);
    line('#ecb859',4,[[-143,-110],[-114,-99],[114,-99],[143,-110]]);
    for(let i=0;i<3;i++){g.fillStyle=i===1?'#d2ba8c':'#675e49';g.fillRect(-122-i*6,i*7,244+i*12,7)}
    g.restore();
  }
  pavilion(253,644,.65);pavilion(435,665,1.09);
  for(let j=0;j<22;j++){
    const x=90+random()*480;
    oval(x,694+random()*22,25+random()*50,3+random()*5,j%2?jade:far);
  }
  for(let j=0;j<4;j++){
    g.strokeStyle=j%2?'#bd995d':ink;g.lineWidth=[17,7,5,3][j];g.beginPath();g.arc(697,752,127+6*j,Math.PI,Math.PI*2);g.stroke();
  }
  for(let j=0;j<19;j++){
    const angle=j/18*Math.PI;
    const x=697+144*Math.cos(angle),y=752-144*Math.sin(angle);
    line(ink,4,[[x,y+6],[x,y-15]]);oval(x,y-15,3,3,'#aa472a');
  }
  line(ink,0,[[768,794],[930,649],[1024,486],[1024,1024],[0,1024],[0,981],[133,949],[204,1011],[617,985]],true);
  pine(902,801,2.75,flowers);pine(787,904,1.95,flowers);pine(211,1018,1.8,flowers);
  for(let i=0;i<9;i++){
    const x=320+i*32,y=235+Math.sin(i*.47)*45-i*5;
    line('#4e4737',2.6,[[x-12,y-5],[x-5,y-4],[x,y+3],[x+7,y-5],[x+14,y-8]]);
  }
  for(let j=0;j<32;j++){
    const x=random()*1024,y=728+random()*280;
    oval(x,y,19,5,j%3?jade:ink);
    if(j%3===0)oval(x,y-6,6,5,flowers);
  }
  const paperPixels=g.getImageData(0,0,1024,1024);
  for(let i=0;i<paperPixels.data.length;i+=4){
    const noise=(random()-.5)*15;
    for(let k=0;k<3;k++)paperPixels.data[i+k]+=noise;
  }
  g.putImageData(paperPixels,0,0);
  return canvas;
}

function paintFlower(index) {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 768;
  const g = paper.getContext('2d');
  const {PI,cos,sin} = Math;
  let seed = 1943+index*89;
  const rand = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const washes = [
    ['#f7e9cf','#e0ccaa'],['#f4e6c5','#bdd0bf'],
    ['#f7e8bd','#e5c89b'],['#f2eee2','#c2cfd0']
  ];
  const wash = g.createLinearGradient(190,0,534,768);
  washes[index].forEach((color,i)=>wash.addColorStop(i,color));
  g.fillStyle=wash;g.fillRect(0,0,768,768);
  g.lineJoin='round';g.lineCap='round';
  function oval(x,y,rx,ry,color,r=0) {
    g.beginPath();g.ellipse(x,y,rx,ry,r,0,2*PI);g.fillStyle=color;g.fill();
  }
  function ink(d,color,w=1,fill=null) {
    const path=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(path)}
    if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke(path)}
  }
  function at(x,y,rotation,scale,paint){
    g.save();g.translate(x,y);g.rotate(rotation);g.scale(scale,scale);paint();g.restore();
  }
  function stroke(x,y,X,Y,color,w){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.stroke();
  }
  for(let j=0;j<4500;j++){
    const x=rand()*768,y=rand()*768;
    stroke(x,y,x+rand()*3,y+rand()*2,'#775a2a13',rand()*1.6+.15);
  }
  const bark='#594236', twig='#65503d';
  function branch(path,size){
    ink(path,bark,size);
    ink(path,'#94725b',size*.46);
    ink(path,'#4e4136',size*.17);
  }
  function leaf(x,y,a,s,light=false){
    at(x,y,a,s,()=>{
      const palette = index===2 ? ['#1e4640','#497359','#90a06a'] : ['#3f5945','#648061','#9ba366'];
      const hue = g.createLinearGradient(0,-14,0,14);
      hue.addColorStop(0,palette[light?2:1]);hue.addColorStop(.52,palette[light?1:0]);hue.addColorStop(1,palette[light?2:1]);
      ink('M0 0Q22 -34 76 -6Q32 24 0 0Z','#374f3b',.85,hue);
      ink('M0 0Q35 -7 74 -6','#c7ba76',.75);
      for(let j=0;j<5;j++){
        const u=12+j*9;
        stroke(u,-j-2,u+10,-12,'#a7aa77',.53);
        stroke(u,-j-2,u+11,5-j,'#b8b774',.53);
      }
    });
  }
  function blossom(x,y,r,winter=false){
    at(x,y,rand()*6.28,r/25,()=>{
      const shade=g.createRadialGradient(0,0,2,0,0,27);
      shade.addColorStop(0,winter?'#852024':'#b64d54');shade.addColorStop(.5,winter?'#c4382c':'#f6a098');shade.addColorStop(1,winter?'#ea6650':'#fff2db');
      for(let j=0;j<5;j++){
        g.rotate(2*PI/5);
        ink('M0 0C-8 -2 -17 -20 -6 -25Q0 -28 4 -25C16 -27 19 -9 0 0Z',winter?'#8b2824':'#c05f62',.72,shade);
        ink('M0 0Q-3 -11 -6 -16M2 -1L5 -14','#8f333958',.85);
      }
      oval(0,0,5,5,'#914938');
      for(let j=0;j<13;j++) {
        const a=j*2.4,u=5+rand()*6;
        stroke(0,0,u*cos(a),u*sin(a),'#fbe1ac',.72);
        oval(u*cos(a),u*sin(a),1.55,1.25,'#ffdd75');
      }
    });
  }
  function bird(x,y,s,flip,plumage){
    at(x,y,0,s,()=>{
      if(flip)g.scale(-1,1);
      const feather=['#636b36','#775233','#253945'][plumage];
      const belly=['#f7e3a8','#f5cd95','#eee4cc'][plumage];
      ink('M39 2 L113 38 L103 45 L49 27L98 59L84 59L29 25Z','#342e28',1.3,feather);
      if(plumage===2)ink('M44 16L177 73L163 78L44 29Z','#243942',1,'#304951');
      for(const u of [-23,6]){
        stroke(u,20,u-6,41,'#615146',2.6);
        stroke(u-6,41,u-16,43,'#615146',2.2);stroke(u-6,41,u+3,44,'#615146',2.1);
      }
      ink('M-44 -11 C-42 51 25 40 59 12 C34 -17 -16 -44 -44 -11Z','#655042',1.4,belly);
      oval(-31,-13,24,23,feather);
      ink('M-22 -12Q5 -37 64 16Q13 28 -22 -12Z','#423d2d',1.3,feather);
      for(let j=0;j<6;j++){
        ink('M'+(-8+j*4)+' '+(-12+j*4)+' Q15 '+(-12+j*3)+' '+(47+j*2)+' '+(8+j*1.8),j===2?'#f4deb2':'#ac9e7f',j===2?4:1.2);
      }
      ink('M-52 -18L-70 -10L-49 -9Z','#42382c',1,'#826343');
      oval(-40,-17,6,6,'#e7e8d3');oval(-40,-17,4.1,4.5,'#1d211c');oval(-41,-18,1.3,1.3,'#fff');
      if(plumage===1)oval(-39,-2,7,5,'#392e25');
      if(plumage===2)ink('M-14 -8Q9 8 29 11Q4 19 -14 -8Z','#dcd7c3',.7,'#f4e7d1');
    });
  }

  if(index===0){
    branch('M-22 749Q121 687 214 530Q286 438 447 397Q478 388 606 226',19);
    branch('M140 646Q150 494 117 399Q119 295 208 231',10);
    branch('M240 502Q376 538 480 521Q594 504 684 449',6);
    branch('M407 411Q427 306 516 244L561 147',5);
    bird(317,387,1.12,true,0);
    const clusters=[[121,403],[154,318],[211,225],[118,504],[162,590],[243,518],[487,512],[629,472],[568,316],[603,228],[521,239],[565,139]];
    for(const [x,y] of clusters){
      for(let j=0;j<5;j++)leaf(x,y,j*1.35+rand(),.53+rand()*.74,j%2);
      for(let j=0;j<6;j++){
        const a=j*2.4,r=rand()*49;
        const u=x+cos(a)*r,v=y+sin(a)*r;
        stroke(x,y,u,v,twig,1.6);blossom(u,v,10+rand()*16);
      }
    }
    for(let j=0;j<20;j++)oval(240+rand()*410,570+rand()*176,3,7,'#cd77717f',rand()*PI);
  }
  if(index===1){
    for(let j=0;j<38;j++){
      const x=rand()*730,y=500+rand()*252;
      oval(x,y,23+rand()*73,1.3,'#52898249');
    }
    function pad(x,y,a,r) {
      at(x,y,a,r,()=>{
        const hue=g.createRadialGradient(0,0,5,0,0,180);
        hue.addColorStop(0,'#9aa65b');hue.addColorStop(.55,'#527d63');hue.addColorStop(1,'#235b52');
        ink('M5 2L-122 -80C-65 -127 -1 -94 34 -99C122 -109 175 -52 156 -19C211 54 107 117 61 92Q-24 139 -116 77C-176 73 -222 -70 -132 -62Z','#235a50',2,hue);
        for(let j=-11;j<12;j++){
          const u=2.8*j/11;
          ink('M0 0Q'+(84*cos(u))+' '+(28*sin(u))+' '+(150*cos(u))+' '+(88*sin(u)),'#d1c87d75',1.2);
        }
      });
    }
    ink('M202 791Q210 592 313 315M557 792Q487 621 567 422M109 800Q108 702 151 541','#52683a',7);
    pad(156,558,-.44,1.05);pad(629,632,.27,1.24);pad(379,757,.15,.83);
    function lotus(x,y,r){
      at(x,y,0,r,()=>{
        for(let n=0;n<3;n++){
          for(let j=-3;j<=3;j++){
            const a=j*(.33+n*.17)+n*.06;
            at(0,0,a,1-n*.19,()=>{
              const h=g.createLinearGradient(0,0,0,-116);
              h.addColorStop(0,'#efbc83');h.addColorStop(.46,'#fff1df');h.addColorStop(1,'#ca586a');
              ink('M0 0Q-48 -37 0 -123Q46 -57 0 0Z','#ab6470',1,h);
              ink('M0 -5Q-13 -46 0 -118M1 -4Q13 -45 1 -107','#cc71824d',1.1);
            });
          }
        }
        oval(0,1,20,8,'#b7a33d');
      });
    }
    lotus(314,325,1.37);lotus(566,423,.72);
    at(502,224,.39,1,()=>{
      stroke(-26,0,77,0,'#9d3b28',4);
      for(const s of [-1,1])for(const j of [-1,1]){
        oval(7+j*21,s*32,12,39,'#fff8e4b9',s*j*(-.47));
        stroke(5,0,7+j*36,s*62,'#675445a9',1.1);
      }
      oval(-20,0,8,7,'#992f1c');oval(-13,0,15,5,'#b85333');
    });
  }
  if(index===2){
    oval(258,257,130,130,'#fff3cc');
    branch('M791 189Q617 237 567 347Q515 462 359 476Q172 489 82 672',17);
    branch('M500 425Q517 581 655 695',9);
    branch('M557 371Q620 326 748 394',6);
    bird(358,431,.96,false,1);bird(230,475,.78,true,1);
    for(const [x,y] of [[688,216],[601,265],[554,359],[690,363],[515,439],[545,580],[653,685],[151,593],[68,678],[450,472]]){
      for(let j=0;j<8;j++)leaf(x,y,j*.825+rand()*.4,1+rand()*.88,j%3===0);
      for(let j=0;j<35;j++){
        const a=j*2.4,r=rand()*58,u=x+cos(a)*r,v=y+sin(a)*r;
        stroke(x,y,u,v,'#867333',.85);
        for(let n=0;n<4;n++)oval(u+cos(n*PI/2)*4,v+sin(n*PI/2)*4,3.5,4.2,n%2?'#ffc63c':'#fff2a4',a);
        oval(u,v,2.2,2.2,'#9f5d0e');
      }
    }
  }
  if(index===3){
    oval(516,188,72,72,'#c8523e');
    for(let j=0;j<2;j++){
      g.globalAlpha=.12+j*.13;
      ink('M0 669 Q102 578 191 563L260 501Q335 561 381 540L562 443L671 507L777 452V800H0Z','#405a60',0,'#526e72');
      g.translate(0,54);
    }
    g.resetTransform();g.globalAlpha=1;
    branch('M-39 780L130 657L245 481Q282 408 434 371L588 324L688 190',23);
    branch('M163 602L166 420L102 332L128 204',11);
    branch('M207 537Q403 602 502 536L681 515',8);
    branch('M388 383L454 273L432 156L462 79',7);
    ink('M14 727L126 648L234 480Q288 397 431 362L583 315','#fcfcf4',8);
    bird(285,363,1.2,false,2);
    for(const [x,y] of [[122,214],[107,321],[167,437],[228,505],[420,157],[475,272],[573,327],[684,195],[510,544],[651,515],[146,607]]){
      for(let j=0;j<5;j++){
        const u=x+rand()*95-42,w=y+rand()*99-59;
        stroke(x,y,u,w,bark,2.5);
        if(j<3)blossom(u,w,13+rand()*10,true);
        else oval(u,w,5,9,'#ad2822',rand());
      }
    }
    for(let j=0;j<156;j++)oval(rand()*768,rand()*768,1+rand()*2,1+rand()*2,'#fffcf4b0');
  }
  const x=index===1?650:61;
  g.fillStyle='#362e24';g.font='38px brush,KaiTi,serif';g.textAlign='center';
  Array.from(['海棠春信','荷风清露','月下丹桂','寒梅映雪'][index]).forEach((c,i)=>g.fillText(c,x,84+i*46));
  g.fillStyle='#a53824';g.fillRect(x-14,244,28,36);
  g.strokeStyle='#f9d6a4';g.lineWidth=1.4;g.strokeRect(x-11,247,22,30);
  g.font='14px KaiTi,serif';g.fillStyle='#ffebc8';g.fillText('苑',x,261);g.fillText('画',x,274);
  return paper;
}

function renderFlowerCard(canvas,flowers,mask){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const shade=g.createLinearGradient(0,0,w,h);
  shade.addColorStop(0,'#f5ead1');shade.addColorStop(.45,'#fff4dc');shade.addColorStop(1,'#dfc797');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  const ink='#163d39',red='#a33c25',gold='#ba9050';
  const label=(text,x,y,size,color,font='KaiTi')=>{
    g.fillStyle=color;g.font=size+'px '+font+',KaiTi,serif';g.textAlign='center';g.fillText(text,x,y);
  };
  function rule(x,y,len){
    g.fillStyle=gold;g.fillRect(x,y,len,2.7);
  }
  for(const [pad,width] of [[28,4],[41,2]]){
    g.strokeStyle=gold;g.lineWidth=width;g.strokeRect(pad,pad,w-2*pad,h-2*pad);
  }
  label('圆明游记',173,141,39,ink,'brush');rule(280,127,170);rule(990,127,167);
  label('四 时 花 笺',720,173,101,ink,'brush');label('敷 春 堂',1267,141,34,ink);
  const titles=['春　·　海棠','夏　·　荷风','秋　·　丹桂','冬　·　寒梅'];
  for(let i=0;i<4;i++){
    const x=108+i%2*636,y=232+Math.floor(i/2)*668;
    const found=!!(mask&(1<<i));
    g.save();g.strokeStyle=gold;g.lineWidth=2.8;g.strokeRect(x-7,y-7,602,602);
    if(found)g.drawImage(flowers[i],x,y,588,588);
    else{
      g.fillStyle='#dcc79c7f';g.fillRect(x,y,588,588);
      g.strokeStyle='#b59968';g.beginPath();g.arc(x+294,y+275,111,0,Math.PI*2);g.stroke();
      label('春夏秋冬'[i],x+294,y+313,121,'#b09667','brush');
      label('静 待 花 开',x+294,y+473,33,'#816b48');
    }
    label(titles[i],x+294,y+640,39,found?ink:'#907e5c');
    if(found){
      g.fillStyle=red;g.fillRect(x+437,y+604,44,44);
      label('录',x+459,y+639,32,'#fff1d9','brush');
    }
    g.restore();
  }
  rule(114,1602,285);rule(1041,1602,285);
  const n=mask.toString(2).split('1').length-1;
  label(n===4?'一 卷 四 时　·　花 信 已 齐':'一 卷 四 时　·　已 录 '+n+' / 4',720,1616,36,red);
}

function glazedVase(T,root,index,x,y,z,size){
  const profiles=[
    [[.01,0],[.13,0],[.128,.035],[.119,.05],[.165,.13],[.202,.212],[.21,.291],[.199,.37],[.17,.425],[.106,.496],[.083,.547],[.081,.642],[.116,.702],[.116,.72],[.095,.721],[.066,.65]],
    [[.01,0],[.13,0],[.132,.039],[.149,.061],[.21,.11],[.253,.175],[.265,.245],[.258,.31],[.226,.367],[.168,.411],[.108,.445],[.101,.493],[.109,.528],[.117,.545],[.095,.553],[.085,.48]],
    [[.01,0],[.156,0],[.154,.035],[.14,.05],[.14,.125],[.161,.203],[.197,.308],[.217,.39],[.218,.446],[.196,.491],[.157,.524],[.099,.544],[.083,.571],[.106,.604],[.083,.609],[.069,.55]],
    [[.01,0],[.12,0],[.121,.03],[.148,.06],[.179,.117],[.186,.199],[.182,.251],[.163,.308],[.088,.45],[.068,.509],[.066,.603],[.074,.674],[.092,.699],[.09,.721],[.074,.721],[.05,.65]]
  ];
  const p=profiles[index],geometry=new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),56);
  const tile=document.createElement('canvas');tile.width=1024;tile.height=512;
  const g=tile.getContext('2d');
  const [dark,body,highlight,ink,trim]=[
    ['#154741','#367a6b','#84bca5','#f8e2a7','#e1b66f'],
    ['#192f45','#184763','#387d8d','#fbe7a7','#eac06e'],
    ['#59311d','#9e4525','#c66034','#f8da7b','#efb448'],
    ['#adae9d','#e1e3d4','#fff9ea','#1e477b','#2f6290']
  ][index];
  const glaze=g.createLinearGradient(0,0,0,512);
  for(const [f,col] of [[0,dark],[.16,body],[.23,highlight],[.34,body],[.51,highlight],[.71,body],[1,dark]])glaze.addColorStop(f,col);
  g.fillStyle=glaze;g.fillRect(0,0,1024,512);
  for(const [a,b] of [[50,8],[67,3],[99,9],[150,4],[164,3],[343,3],[354,5],[430,5],[444,2]]){
    g.fillStyle=trim;g.fillRect(0,a,1024,b);
  }
  g.strokeStyle=trim;g.lineWidth=2.3;
  for(let i=0;i<32;i++){
    const u=i*32;
    g.strokeRect(u+1,366,30,54);g.strokeRect(u+8,376,16,34);
    g.beginPath();g.moveTo(u,116);g.quadraticCurveTo(u+16,169,u+32,116);g.stroke();
  }
  for(let i=0;i<8;i++){
    g.save();g.translate(64+128*i,255);
    for(let j=0;j<12;j++){
      g.rotate(Math.PI/6);
      g.save();g.scale(.87,j%2?.75:1);
      g.strokeStyle=ink;g.fillStyle=j%2?ink:body;g.lineWidth=2.4;
      g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-18,29,-12,54,0,72);g.bezierCurveTo(12,54,18,29,0,8);g.fill();g.stroke();
      g.restore();
    }
    g.fillStyle=trim;g.beginPath();g.arc(0,0,15,0,2*Math.PI);g.fill();
    g.restore();
  }
  const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const surface=new T.MeshPhongMaterial({map,specular:0x9c8464,shininess:43,side:T.DoubleSide});
  const vessel=new T.Mesh(geometry,surface);
  vessel.position.set(x,y,z);vessel.scale.setScalar(size);vessel.rotation.y=Math.PI/8;root.add(vessel);
  return p[13][1];
}
