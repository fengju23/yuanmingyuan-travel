// One continuous five-petal seal. Drawing, touch hit-testing and the final
// ember use the same coordinates, independent of the displayed canvas size.
function createIncensePattern(canvas,onProgress){
  const c=canvas.getContext('2d'),tau=2*Math.PI,total=5,angle=tau/total;
  let base=null,done=0,tip=0,raf=0,pointer=null,start=null,active=false;
  const sin=Math.sin,cos=Math.cos;
  const rotate=([x,y],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
  const vertex=i=>rotate([0,-100],(i-.5)*angle);
  const control=[vertex(0),[-76,-110],[-122,-156],[-96,-206],
    [-79,-241],[-37,-247],[-19,-224],[-10,-213],[-8,-205],[0,-205],
    [8,-205],[10,-213],[19,-224],[37,-247],[79,-241],[96,-206],
    [122,-156],[76,-110],vertex(1)];
  // Equally spaced grains make the guided stroke travel at a steady speed.
  const grains=[control[0]];
  for(let k=0;k<control.length-1;k+=3){
    for(let j=1;j<=60;j++){
      const t=j/60,u=1-t;
      const p=[0,1].map(d=>u*u*u*control[k][d]+3*u*u*t*control[k+1][d]+
        3*u*t*t*control[k+2][d]+t*t*t*control[k+3][d]);
      if(distance(p,grains[grains.length-1])>=3.4)grains.push(p);
    }
  }
  grains.push(vertex(1));
  const petals=Array.from({length:total},(_,i)=>grains.map(p=>rotate(p,i*angle)));
  const last=grains.length-1;
  function distance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
  function tint(g,x,y,r,colors){
    const fill=g.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((col,i)=>fill.addColorStop(i/(colors.length-1),col));
    return fill;
  }
  function disk(g,x,y,r,fill){
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill();
  }
  function trace(g,path,w,color,end=last,begin=0){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...path[begin]);
    for(let i=begin+1;i<=end;i++)g.lineTo(...path[i]);
    g.stroke();
  }
  function brocade(){
    // Cache the enamel, gilt wires and ash texture only while the desk is open.
    base=document.createElement('canvas');base.width=1024;base.height=768;
    const g=base.getContext('2d');
    g.translate(512,384);
    g.fillStyle=tint(g,-180,-230,895,['#2e625e','#183f42','#0c2428']);
    g.fillRect(-512,-384,1024,768);
    g.lineWidth=1;g.strokeStyle='#d7c59531';
    for(let i=-19;i<=19;i++){
      g.beginPath();
      for(const s of [-1,1]){g.moveTo(i*52-384*s,-384);g.lineTo(i*52+384*s,384)}
      g.stroke();
    }
    for(let i=-10;i<11;i++)for(let j=-7;j<8;j++){
      const x=i*52,y=j*52;
      if(Math.hypot(x,y)<340)continue;
      for(const [a,b] of [[-5,0],[5,0],[0,-5],[0,5]])disk(g,x+a,y+b,2.2,'#c9b6864d');
    }
    const metal=g.createLinearGradient(-290,-320,260,310);
    ['#8f572a','#ffe4a3','#aa6428','#e9af5d','#744422','#ffe6a4','#8f5127'].forEach(
      (col,i)=>metal.addColorStop(i/6,col));
    g.shadowColor='#061416de';g.shadowBlur=23;g.shadowOffsetY=10;
    disk(g,0,0,361,'#49271b');g.shadowColor='transparent';g.shadowOffsetY=0;
    for(const [r,col] of [[358,metal],[351,'#663b25'],[348,metal],[344,'#143b43'],[339,metal],
      [337,'#136067'],[334,'#114950'],[292,metal],[287,'#643d29'],[283,metal],[277,'#664738']])
      disk(g,0,0,r,col);
    for(let i=0;i<24;i++){
      g.save();g.rotate(tau*i/24);g.translate(0,-314);
      for(const side of [-1,1]){
        g.save();g.scale(side,1);
        g.beginPath();g.moveTo(0,12);g.bezierCurveTo(14,24,41,10,41,0);
        g.bezierCurveTo(23,11,18,-21,33,-15);g.bezierCurveTo(40,-11,29,-6,29,-12);
        g.strokeStyle='#d5a654';g.lineWidth=2.3;g.stroke();
        g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(19,-12,25,6);
        g.quadraticCurveTo(5,4,0,-15);g.fillStyle='#64a994';g.fill();g.lineWidth=1.5;g.stroke();
        g.restore();
      }
      for(let j=0;j<5;j++){
        const a=tau*j/5,x=8*sin(a),y=-8*cos(a);
        disk(g,x,y,6.4,'#ecc77d');disk(g,x,y,4.6,i%2?'#ae4331':'#efe2be');
      }
      disk(g,0,0,4.7,'#ebbb59');disk(g,0,0,2.4,'#914124');g.restore();
    }
    disk(g,0,0,273,tint(g,0,0,273,['#f5e7c7','#efe2c6','#e0c699','#dbc297','#ab865c']));
    let seed=7163;
    const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
    for(let i=0;i<18500;i++){
      const a=tau*rand(),r=271*Math.sqrt(rand());
      g.fillStyle=i%2?'#70593b24':'#fff8df68';
      g.fillRect(r*sin(a),r*cos(a),rand()*2,1+rand());
    }
    g.lineCap=g.lineJoin='round';
    for(const path of petals){
      g.save();g.translate(0,3);trace(g,path,22,'#fff4d0');g.restore();
      trace(g,path,22,'#a78761');trace(g,path,15,'#cfb388');
      trace(g,path,4,'#af8a62');
    }
    // Fine press marks curl inward at each petal and meet a central rosette.
    g.lineWidth=4;g.strokeStyle='#ad7e4f';
    for(let i=0;i<5;i++){
      g.save();g.rotate(i*angle);
      for(const s of [-1,1]){
        g.save();g.scale(s,1);
        g.beginPath();g.moveTo(0,-50);g.bezierCurveTo(1,-119,83,-137,59,-182);
        g.bezierCurveTo(45,-207,6,-171,30,-153);g.bezierCurveTo(48,-143,57,-166,40,-166);
        g.stroke();g.restore();
      }
      g.beginPath();g.moveTo(0,-15);g.bezierCurveTo(-36,-64,0,-58,0,-103);
      g.bezierCurveTo(0,-58,36,-64,0,-15);g.fillStyle='#bc7843';g.fill();g.stroke();
      g.restore();
    }
    disk(g,0,0,25,metal);disk(g,0,0,20,'#864027');disk(g,0,0,14,'#cf8b40');
  }
  function render(ember=-1){
    c.save();c.setTransform(canvas.width/1024,0,0,canvas.height/768,0,0);
    c.drawImage(base,0,0);c.translate(512,384);c.lineCap=c.lineJoin='round';
    for(let i=0;i<total;i++){
      const path=petals[i];
      if(i===done){
        c.fillStyle='#fff1aa6e';trace(c,path,21,'#fff2ad');c.fill();
        trace(c,path,10,'#cc7826');c.setLineDash([2,15]);trace(c,path,5,'#ffed9d');c.setLineDash([]);
      }
      if(i>done||i===done&&!tip)continue;
      const end=i<done?last:tip;
      trace(c,path,23,'#70401d',end);trace(c,path,17,'#a94824',end);trace(c,path,8,'#d6793a',end);
      for(let k=1;k<=end;k+=2){
        const [x,y]=path[k];
        disk(c,x+(k%5)-2,y-3,1.7,'#ffd27b');
        disk(c,x-1,y+k%4,1.5,'#984526');
      }
      if(ember>=0){
        const t=ember-i*last;
        if(t>=0&&t<last+40)trace(c,path,9,'#ffe797',Math.min(last,t),Math.max(0,t-40));
      }
    }
    if(done<total||ember>=0){
      const [x,y]=done<total?petals[done][tip]:petals[Math.floor(ember/last)][ember%last];
      disk(c,x,y,43,tint(c,x,y,43,['#ffffff','#ffcb5fbf','#ffb13300']));
      disk(c,x,y,17,'#933920');disk(c,x,y,13,'#ffe28b');disk(c,x,y,7,'#fffde1');
    }else{
      disk(c,0,0,25,'#913921');disk(c,0,0,19,'#edb353');disk(c,0,0,11,'#fff0ad');
    }
    c.restore();
  }
  function step(){
    if(!active||done===total)return;
    done++;tip=0;
    if(done===total&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      const began=performance.now();
      function light(now){
        const t=Math.max(0,Math.floor((now-began)/2100*last*total));
        if(t>=last*total){render();raf=0;return}
        render(t);raf=requestAnimationFrame(light);
      }
      raf=requestAnimationFrame(light);
    }
    render();onProgress(done,total);
  }
  function point(e){
    const b=canvas.getBoundingClientRect();
    return [(e.clientX-b.left)*1024/b.width-512,(e.clientY-b.top)*768/b.height-384];
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!active||done===total||pointer!==null||e.button!==0)return;
    pointer=e.pointerId;start=point(e);canvas.setPointerCapture?.(pointer);
  });
  canvas.addEventListener('pointermove',e=>{
    if(pointer!==e.pointerId||done===total)return;
    const p=point(e);
    if(start&&distance(p,start)<10)return;
    start=null;
    const path=petals[done];
    let best=tip,near=43;
    for(let k=tip;k<=Math.min(last,tip+22);k++){
      const d=distance(p,path[k]);
      if(d<near){near=d;best=k}
    }
    if(best===tip)return;
    tip=best;
    if(tip>=last-3)step();else render();
  });
  canvas.addEventListener('pointerup',e=>{
    if(pointer!==e.pointerId)return;
    pointer=null;
    if(!start||done===total)return;
    const p=rotate(start,-done*angle);
    start=null;
    if((p[1]<-74&&p[1]>-246&&Math.abs(p[0])<Math.min(106,-.73*p[1]))||
       grains.some(q=>distance(q,p)<36))step();
  });
  function release(e){if(pointer===e.pointerId){pointer=null;start=null}}
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',release);
  function stop(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;pointer=null;start=null;active=false;base=null;
  }
  function reset(completed=false){
    if(raf)cancelAnimationFrame(raf);
    raf=0;pointer=null;start=null;active=true;tip=0;done=completed?total:0;
    if(!base)brocade();
    render();onProgress(done,total);
  }
  return {reset,step,stop};
}
