// Paper, carved leaf and stitched cover. Drawing coordinates are independent
// of the phone display and shared with the 1920 x 1152 print.
function bitongPaper(image){
  const poems=[['一窗','桐影静','半榻','墨痕香'],['雨落','青瓷浅','风翻','碧叶轻'],['朱丝','穿旧简','素纸','护新诗']];
  const inks=['#346958','#ad472a','#425875'],cloth=['#23534a','#304769','#813a30'];
  const thread=['#f3cf87','#ffefcb','#f3bb68'];
  const outline=new Path2D('M-5 123 Q-42 139 -71 143 L-68 123 Q-110 113 -147 125 L-138 102 Q-163 91 -193 93 Q-134 70 -120 41 Q-180 19 -200 -48 Q-145 -37 -116 -65 L-115 -48 Q-67 -52 -51 -85 Q-33 -129 0 -199 Q24 -156 34 -118 L44 -122 Q47 -80 80 -66 Q98 -57 123 -71 L120 -55 Q167 -46 202 -71 Q182 -1 133 28 Q123 36 153 53 L142 60 Q171 80 198 81 Q154 96 132 120 L124 112 Q99 148 62 133 Q22 130 7 112 Q-1 126 -5 123Z');
  const holes=[109,224,352,467].map(y=>[764,y]);
  function canvas(w=960,h=576){
    const el=document.createElement('canvas');el.width=w;el.height=h;return el;
  }
  function line(g,x,y,u,v,c,w=1){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  function fill(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function edge(g,c,x,y,w,h,d=1){g.strokeStyle=c;g.lineWidth=d;g.strokeRect(x,y,w,h)}
  function text(g,t,x,y,size,color='#33312b'){
    g.font=size+'px brush,KaiTi,STKaiti,serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=color;g.fillText(t,x,y);
  }
  function vertical(g,t,x,y,size,c){
    Array.from(t).forEach((glyph,n)=>text(g,glyph,x,y+n*size*1.16,size,c));
  }
  function stamp(g,x,y,ch){
    fill(g,'#a33724',x-17,y-17,34,34);edge(g,'#efd4a2',x-14,y-14,28,28);
    text(g,ch,x,y+1,21,'#fff2d2');
  }
  function art(g,x,y,w,h){
    if(image.naturalWidth){
      const scale=Math.min(image.width/w,image.height/h);
      g.drawImage(image,(image.width-w*scale)/2,(image.height-h*scale)/2,w*scale,h*scale,x,y,w,h);
    }
  }
  function leaf(g,color){
    g.save();g.clip(outline);
    fill(g,color,-209,-207,420,361);
    let r=941;
    const rnd=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296);
    // Broken ink gives the veins a dry edge like a leaf pressed into paper.
    for(let i=0;i<5700;i++){
      fill(g,i%5?'#ead7a74b':'#33261d39',rnd()*407-201,rnd()*356-202,.3+2.6*rnd(),.3+2*rnd());
    }
    for(const [dx,dy] of [[0,-308],[-201,-161],[206,-183],[-202,-16],[207,-30],[-128,43],[103,55]]){
      const ink='#f4e5c1c7';
      for(let j=1;j<=8;j++){
        const t=j/9,x=dx*t,y=111+dy*t;
        const length=(1-.42*t)*(.35+.63*Math.sin(t*Math.PI));
        for(const s of [-1,1]){
          const u=x+length*(.22*dx+.236*s*dy),v=y+length*(.22*dy-.236*s*dx);
          line(g,x,y,u,v,ink,1.75-.08*j);
          for(let k=1;k<=5;k++){
            const a=x+(u-x)*k/6,b=y+(v-y)*k/6;
            line(g,a,b,a+.082*dx,b+.082*dy,'#efdba96c',.83);
          }
        }
      }
      line(g,0,111,dx,111+dy,ink,3.1);
    }
    g.restore();
    g.beginPath();g.strokeStyle=color;g.lineWidth=6;
    g.moveTo(0,106);g.quadraticCurveTo(4,164,-30,205);g.stroke();
  }
  const leaves=inks.map(c=>{
    const el=canvas(440,440),ctx=el.getContext('2d');ctx.translate(220,220);leaf(ctx,c);return el;
  });
  const linen=canvas(),fabric=linen.getContext('2d');
  fill(fabric,'#233f39',0,0,960,576);
  for(let i=-576;i<1536;i+=17){
    line(fabric,i,0,i+576,576,'#a2a06d42');line(fabric,i,0,i-576,576,'#a2a06d42');
  }
  for(const x of [8,17])edge(fabric,'#ddba7c',x,x,960-2*x,576-2*x,1.4);
  const grain=canvas(),gr=grain.getContext('2d');
  for(let i=0;i<16000;i++)fill(gr,i%4?'#63340d18':'#ffffff50',Math.random()*960,Math.random()*576,1+Math.random()*4,1);
  function sheet(g,x,y,w,h){
    g.save();g.shadowBlur=13;g.shadowOffsetY=7;g.shadowColor='#190d06a8';
    const tone=g.createLinearGradient(x,y,x+w,y+h);
    tone.addColorStop(0,'#ebd7a9');tone.addColorStop(.45,'#fff6de');tone.addColorStop(1,'#e0c79a');
    fill(g,tone,x,y,w,h);g.restore();g.drawImage(grain,x,y,w,h);
    for(const pad of [10,14])edge(g,'#a77e53',x+pad,y+pad,w-2*pad,h-2*pad,1.1);
  }
  function begin(target){
    const g=target.getContext('2d');g.setTransform(target.width/960,0,0,target.height/576,0,0);
    g.drawImage(linen,0,0);return g;
  }
  function poemPage(target,index,level){
    const g=begin(target);sheet(g,38,36,884,504);
    art(g,64,62,502,452);edge(g,'#896637',62,60,506,456,2);
    const lines=poems[index];
    for(let j=0;j<2;j++){
      const x=804-106*j;
      for(let k=0;k<5;k++)edge(g,'#ac84593f',x-36,84+k*78,72,72);
      for(let k=0;k<2;k++){
        const n=2*j+k;
        vertical(g,lines[n],x,120+k*156,66,n<level?'#253732':'#79604670');
      }
    }
    if(level===4)stamp(g,613,454,'桐');
    else text(g,'依淡墨拾句',742,496,27,'#765332');
  }
  function rubPage(target,color,mask){
    const g=begin(target);sheet(g,48,33,864,510);
    art(g,72,56,224,464);fill(g,'#fff4dbe8',215,73,57,232);
    vertical(g,'桐叶小印',244,104,42);stamp(g,243,271,'叶');
    g.save();g.translate(599,287);
    g.fillStyle='#cebf9061';g.fill(outline);g.strokeStyle='#957e547d';g.lineWidth=1.4;g.stroke(outline);g.restore();
    if(!mask){g.drawImage(leaves[color],379,67);stamp(g,837,466,'拓')}
    else{
      const m=preview.getContext('2d');m.clearRect(0,0,440,440);
      m.drawImage(leaves[color],0,0);m.globalCompositeOperation='destination-in';
      m.drawImage(mask,0,0);m.globalCompositeOperation='source-over';g.drawImage(preview,379,67);
    }
  }
  const preview=canvas(440,440);
  function cover(target,color,step){
    const g=begin(target);
    for(let j=3;j>0;j--){
      fill(g,'#e7d7ae',144+j,43+j*4,667,479);
      edge(g,'#705137',144+j,43+j*4,667,479);
    }
    fill(g,cloth[color],144,41,667,479);g.drawImage(grain,144,41,667,479);
    edge(g,'#e4cda5',167,62,535,436,1.4);
    art(g,176,71,517,418);edge(g,'#ccc08a',174,69,521,422,1);
    sheet(g,533,76,108,334);vertical(g,'桐叶诗册',587,133,53);stamp(g,587,366,'记');
    line(g,721,42,721,519,'#19161285',4);
    const silk=thread[color];
    for(let i=0;i<holes.length;i++){
      const [x,y]=holes[i];
      if(i<step){
        for(const [a,b] of [[811,y],...(i?[[x,holes[i-1][1]]]:[[x,41]]),...(i===3?[[x,521]]:[])]){
          line(g,x+3,y+3,a+3,b+3,'#140e117c',9);line(g,x,y,a,b,silk,7);line(g,x-1,y-1,a-1,b-1,'#fff9d9',2);
        }
      }
      g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fillStyle='#1d1718';g.fill();
      g.strokeStyle=i===step?'#fff6b0':silk;g.lineWidth=3;g.stroke();
      if(i===step){
        g.beginPath();g.arc(x,y,27,0,Math.PI*2);g.strokeStyle='#ffd982';g.lineWidth=5;g.stroke();
        text(g,'◀',846,y,34,'#f3cd7c');
      }
    }
  }
  function spread(target,{poem,ink,binding}){
    const g=begin(target);
    fill(g,cloth[binding],35,32,890,512);
    sheet(g,48,42,432,491);sheet(g,480,42,432,491);
    art(g,502,64,388,447);edge(g,'#a98a59',501,63,390,449,2);
    sheet(g,765,71,90,309);vertical(g,'桐叶诗册',810,122,47);stamp(g,810,334,'桐');
    g.save();g.translate(185,307);g.rotate(-.27);g.drawImage(leaves[ink],-124,-124,248,248);g.restore();
    const lines=poems[poem];
    vertical(g,lines[0]+lines[1],399,133,51);vertical(g,lines[2]+lines[3],332,173,51);
    vertical(g,'圆明游记',101,111,22,'#635640');stamp(g,101,229,'园');
    text(g,'碧 桐 书 院',200,481,21,'#7b5636');
    const fold=g.createLinearGradient(442,0,516,0);
    fold.addColorStop(0,'#74572c00');fold.addColorStop(.5,'#47311c69');fold.addColorStop(1,'#74572c00');
    fill(g,fold,442,43,74,488);
    for(const [,y] of holes){
      line(g,470,y,491,y+16,'#593c27',7);line(g,470,y,491,y+16,thread[binding],4);
    }
  }
  return {poems,holes,outline,canvas,poemPage,rubPage,cover,spread};
}
