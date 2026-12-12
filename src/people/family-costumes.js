function actorSilk11(T,man,palette){
  if(typeof document==='undefined')return null;
  const [coat,dark,pale,skirt,petal,band]=palette,TAU=Math.PI*2;
  const c=document.createElement('canvas');c.width=c.height=1024;
  const g=c.getContext('2d'),hex=n=>'#'+n.toString(16).padStart(6,'0');
  const cream=man?'#c6ccb6':'#fffae7',leaf=man?'#70999c':'#9bc6a3',silk=man?'#a9b8b0':'#f4d08f';
  g.lineCap='round';g.lineJoin='round';
  g.fillStyle='#fff';g.fillRect(0,0,1024,1024);
  function field(y,h,base,top){
    const grad=g.createLinearGradient(0,y,0,y+h);
    grad.addColorStop(0,hex(base));grad.addColorStop(.62,hex(top));grad.addColorStop(1,hex(base));
    g.fillStyle=grad;g.fillRect(0,y,1024,h);
    for(let i=0;i<1024;i+=4){g.fillStyle=i%8?'#120b1713':'#fffcf719';g.fillRect(i,y,1,h)}
    for(let i=0;i<h;i+=4){g.fillStyle=i%8?'#21212d10':'#fffff41c';g.fillRect(0,y+i,1024,1)}
    for(let i=0;i<1024;i+=64){
      const fold=g.createLinearGradient(i,y,i+64,y);
      fold.addColorStop(0,'#190a2300');fold.addColorStop(.35,'#190a231e');fold.addColorStop(.79,'#ffeed81c');fold.addColorStop(1,'#ffeed800');
      g.fillStyle=fold;g.fillRect(i,y,64,h)
    }
  }
  function oval(x,y,w,h,a,ink){
    g.fillStyle=ink;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()
  }
  function line(points,tone,width){
    g.strokeStyle=tone;g.lineWidth=width;g.beginPath();g.moveTo(...points[0]);
    for(const xy of points.slice(1))xy.length===2?g.lineTo(...xy):g.quadraticCurveTo(...xy);
    g.stroke()
  }
  function cloud(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    line([[-29,3],[-13,4,0,-7],[-2,-16,-14,-9],[-21,-2,-7,-4]],silk,2.3);
    line([[-23,9],[18,6,16,-8],[14,-20,6,-11],[0,-3,10,-6]],cream,1.8);
    line([[3,9],[19,8,27,2],[31,-4,23,-3],[19,-2,22,1]],silk,2.2);g.restore()
  }
  function jasmine(x,y,r){
    g.save();g.translate(x,y);g.scale(r,r);
    const p=g.createLinearGradient(0,0,0,26);
    p.addColorStop(0,'#d2b9c9');p.addColorStop(.56,'#f6e7ed');p.addColorStop(1,'#fffdf1');
    for(let j=0;j<2;j++){
      const n=j?5:8;
      for(let k=0;k<n;k++){
        g.rotate(TAU/n);
        g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-15,10,-10,24,-2,26);
        g.bezierCurveTo(11,26,12,13,0,0);g.fillStyle=j?cream:p;g.fill();
        g.lineWidth=1;g.strokeStyle=j?'#dbbb8a':'#f3dab1';g.stroke();
        line([[0,3],[-3,11,-1,20]],'#dfcb997f',1.1)
      }
      g.rotate(.57);g.scale(.67,.67)
    }
    oval(0,0,8,8,0,'#c48e4b');
    for(let j=0;j<6;j++){g.rotate(TAU/6);oval(0,8,3,3,0,'#ffe79e')}
    g.restore()
  }
  function branch(x,y,s,a){
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
    line([[0,0],[-36,-47,13,-100]],silk,2.6);
    line([[-12,-29],[13,-61,41,-36]],silk,2);
    line([[-7,-74],[-25,-94,-40,-87]],silk,1.7);
    for(const [u,v,b] of [[-3,-10,-.9],[-15,-42,-1.1],[13,-48,2.4],[15,-46,.24],[-18,-85,-.68],[22,-42,1.32]]){
      g.save();g.translate(u,v);g.rotate(b);
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(19,-15,0,-37);g.quadraticCurveTo(-18,-17,0,0);
      g.fillStyle=leaf;g.fill();g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-18,-17,0,-37);g.fillStyle='#598c7c';g.fill();
      line([[0,0],[1,-30]],'#e8e1b4',1.5);g.restore()
    }
    jasmine(7,-82,1.07);jasmine(-21,-51,.77);jasmine(24,-34,.60);
    oval(-38,-89,10,6,.17,cream);oval(45,-36,9,6,.35,cream);g.restore()
  }
  function ripples(y,strength,scale){
    g.save();g.translate(0,y);g.globalAlpha=strength;
    for(let j=0;j<8;j++){
      g.save();g.translate(j*128,0);g.scale(1,scale);
      for(let i=0;i<3;i++){
        const h=5*i;
        line([[0,h],[19,h,27,h-8],[44,h-22,63,h-8],[77,h+2,101,h-1],[116,h,128,h]],i===0?'#bfdfdb':'#8fb8ce',2.1)
      }
      line([[27,-12],[42,-30,53,-18],[59,-11,49,-12],[45,-18,51,-17]],'#cde7dd',1.8);g.restore()
    }
    g.restore()
  }
  function edge(y,h){
    g.fillStyle=hex(dark);g.fillRect(0,y,1024,h);
    for(const k of [1,5,h-6,h-3]){
      g.fillStyle=k%2?silk:cream;g.fillRect(0,y+k,1024,2)
    }
    for(let i=0;i<16;i++){
      const x=i*64;
      if(!man)cloud(x+32,y+h*.52,.78);
      else{
        line([[x,y+18],[x+16,y+10],[x+48,y+10],[x+64,y+18]],'#748e98',2);
        line([[x,y+21],[x+16,y+29],[x+48,y+29],[x+64,y+21]],'#748e98',2);
        oval(x+32,y+19,9,2,0,'#a0b3a4')
      }
    }
  }
  field(0,350,man?0x253848:skirt,man?0x38566e:0xc3a6d6);edge(301,39);
  field(360,275,man?0x314962:coat,man?0x5c7b8a:0xc7a2cb);
  field(646,196,man?0x314962:coat,man?0x597887:0xd5b3d9);edge(794,44);
  field(848,115,dark,band);
  if(man){
    ripples(271,.77,1.2);ripples(229,.32,.79);
    ripples(753,.7,.83);ripples(733,.3,.55);
    ripples(494,.25,.97);ripples(603,.47,.79);
  }else{
    for(let j=0;j<8;j++){
      const x=64+j*128;
      branch(x,j%2?289:268,j%2?1.25:1,j%2?.31:-.34);
      branch(x,780,.85,j%2?.20:-.25);
      cloud(x,884,.87);jasmine(x,919,.72);
      g.save();g.globalAlpha=.34;cloud(x+56,153,.8);g.restore()
    }
    branch(408,516,1.12,.47);branch(607,513,.85,-.37);
    branch(918,510,1.07,.27);branch(97,499,.86,-.27);
    for(let j=0;j<8;j++){
      const x=j*128;g.save();g.translate(x,911);
      for(let k=0;k<4;k++){
        g.rotate(TAU/4);
        line([[0,1],[21,-10,14,7],[7,14,-2,0]],'#8a576e',4.3);
        line([[0,1],[21,-10,14,7],[7,14,-2,0]],silk,2.4)
      }
      oval(0,0,5,5,0,cream);oval(0,0,3,3,0,'#9875a6');g.restore()
    }
  }
  const shine=g.createLinearGradient(0,0,1024,0);
  for(let j=0;j<=16;j++)shine.addColorStop(j/16,j%2?'#fff6dc17':'#100d2625');
  g.fillStyle=shine;g.fillRect(0,0,1024,963);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  return tex
}
