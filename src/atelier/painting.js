// A stroke is [tool, colour, mirrored, x0, y0, x1, y1, ...] in the original silk's coordinates.
function makePainter8(T,canvas,onChange,pattern13=()=>0){
  const side=1024,limit=192,perStroke=512,total=16384,history=80,tau=Math.PI*2;
  const tones=[
    ['#ffd456','#fff9b8','#b26313','#692d19'],
    ['#2fc8a0','#c1ffda','#08756d','#063442'],
    ['#f14b37','#ffdf86','#ac142b','#641730'],
    ['#fff9df','#ffffff','#dfbb87','#674146'],
    ['#3b7def','#bfeaff','#2546a2','#1e225a']
  ];
  const valid=n=>Number.isInteger(n)&&n>=0&&n<5;
  function decode(data){
    if(!Array.isArray(data)||data.length>limit)return [];
    const out=[];
    let count=0;
    for(const a of data){
      if(!Array.isArray(a)||a.length<5||!(a.length%2)||a.length>3+2*perStroke||
          !valid(a[0])||!valid(a[1])||(a[2]!==0&&a[2]!==1)||(a[0]>1&&a.length!==5))continue;
      let i=3;
      for(;i<a.length;i++)if(!Number.isInteger(a[i])||a[i]<0||a[i]>side)break;
      if(i!==a.length)continue;
      count+=(a.length-3)/2;
      if(count>total)break;
      out.push(a.slice());
    }
    return out;
  }
  canvas.width=canvas.height=side;
  const savedTouch=canvas.style.touchAction;
  canvas.style.touchAction='none';
  const layer=(canvas.ownerDocument||document).createElement('canvas');
  layer.width=layer.height=side;
  const display=canvas.getContext('2d'),base=layer.getContext('2d');
  let silk=null,alpha=null,tool=0,color=0,mirror=true,lines=[],past=[],future=[],active=null,id=null,disposed=false;
  function draw(g,a){
    const kind=a[0],[tone,high,shade,edge]=tones[a[1]];
    function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
    function fill(c){g.fillStyle=c;g.fill()}
    function dot(x,y,r,c,border=null,w=1){
      g.beginPath();g.arc(x,y,r,0,tau);fill(c);if(border)stroke(border,w);
    }
    function enamel(r){
      const paint=g.createLinearGradient(-r*.42,-r,r*.26,r);
      [high,tone,tone,shade].forEach((c,i)=>paint.addColorStop([0,.31,.61,1][i],c));
      fill(paint);stroke(edge,5);stroke(high,1.8);
    }
    function path(d){g.beginPath();d()}
    function brush(){
      const size=kind?27:10;
      if(a.length===5){
        dot(a[3],a[4],size*.5,tone,edge,1.8);
        dot(a[3]-size*.12,a[4]-size*.15,size*.22,high);return;
      }
      g.beginPath();g.moveTo(a[3],a[4]);
      for(let i=5;i<a.length-2;i+=2)g.quadraticCurveTo(a[i],a[i+1],(a[i]+a[i+2])/2,(a[i+1]+a[i+3])/2);
      g.lineTo(a[a.length-2],a[a.length-1]);
      stroke(edge,size+2.8);stroke(shade,size);stroke(tone,size*.81);
      g.globalAlpha=.57;stroke(high,size*.18);g.globalAlpha=1;
    }
    function blossom(){
      // Plum petals and fine, gold-tipped filaments.
      for(let i=0;i<5;i++){
        g.rotate(tau/5);
        path(()=>{g.moveTo(0,-3);g.bezierCurveTo(-36,-24,-25,-59,0,-47);
          g.bezierCurveTo(25,-59,36,-24,0,-3);g.closePath()});
        enamel(46);
        path(()=>{g.moveTo(-12,-40);g.quadraticCurveTo(-7,-46,-2,-42)});
        stroke(high,2.8);
        for(let j=-1;j<=1;j++){
          const x=9*j,y=j?-23:-30;
          g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.24,-16,x,y);
          stroke(shade,2.7);stroke('#ffe18f',1.3);dot(x,y,2.4,'#fff4ba',edge,1);
        }
        dot(31,-42,3.9,high,edge,1.6);
      }
      dot(0,0,11,'#ffba34',edge,2.2);dot(0,0,6,'#d64224');dot(-1,-2,2.4,'#fff3bf');
    }
    function star(){
      for(let i=0;i<8;i++){
        g.rotate(tau/8);
        const h=i%2?44:30;
        dot(0,-h-7,i%2?3:2.4,high,edge,1.3);
        g.beginPath();g.moveTo(0,-h);g.quadraticCurveTo(4,-14,10,-8);
        g.lineTo(0,-2);g.lineTo(-10,-8);g.quadraticCurveTo(-4,-14,0,-h);
        enamel(h);
      }
      dot(0,0,14,tone,edge,2.1);dot(0,0,10,shade,high,2);
      g.beginPath();g.moveTo(0,-9);g.lineTo(5,0);g.lineTo(0,9);g.lineTo(-5,0);g.closePath();fill(high);
    }
    function wave(){
      // Overlapping concentric ripples, foam and drifting drops.
      for(const [x,y,r] of [[0,12,44],[-34,20,30],[34,20,30],[0,26,26]]){
        g.beginPath();g.arc(x,y,r,Math.PI,tau);g.closePath();enamel(r);
        for(let d=r-6;d>3;d-=6){
          g.beginPath();g.arc(x,y,d,Math.PI+.13,tau-.13);
          stroke(shade,3.5);stroke(high,1.9);
        }
      }
      for(let i=-1;i<2;i++)dot(i*14,-42+5*Math.abs(i),i?3:5,high,edge,1.7);
      for(const d of [-1,1]){
        g.beginPath();g.moveTo(d*18,31);g.lineTo(d*51,31);stroke(edge,5);stroke(high,2);
        dot(d*60,31,3,tone,edge,1.2);
      }
    }
    for(let j=0;j<(a[2]?2:1);j++){
      if(j&&kind>1&&a[3]===512)break;
      g.save();g.lineJoin=g.lineCap='round';g.globalCompositeOperation='source-atop';
      if(j){g.translate(side,0);g.scale(-1,1)}
      if(kind<2)brush();
      else{
        g.translate(a[3],a[4]);
        if(kind===2)blossom();else if(kind===3)star();else wave();
      }
      g.restore();
    }
  }
  function show(){
    display.clearRect(0,0,side,side);display.drawImage(layer,0,0);
    if(active)draw(display,active);
    if(typeof onChange==='function')onChange(canvas);
  }
  function rebuild(){
    base.clearRect(0,0,side,side);base.drawImage(silk,0,0);
    if(pattern13()){
      const k=base.design13,h=k===0?550:810;
      base.save();base.globalCompositeOperation='source-atop';base.globalAlpha=.88;
      base.beginPath();base.rect(0,110,1024,h);
      if(k===0){base.moveTo(622,343);base.ellipse(512,343,110,114,0,0,tau)}
      else if(k===1){base.moveTo(553,512);base.ellipse(512,512,41,182,0,0,tau)}
      else{base.moveTo(751,284);base.ellipse(512,284,239,155,0,0,tau)}
      base.clip('evenodd');
      for(const flip of [1,-1]){
        base.save();base.translate(512,0);base.scale(flip,1);
        texture13(base,pattern13()-1,0,110,512,h);
        base.restore()
      }
      base.restore()
    }
    for(const a of lines)draw(base,a);
    show();
  }
  function release(){
    const prev=id;active=null;id=null;
    if(prev!==null&&canvas.hasPointerCapture?.(prev))canvas.releasePointerCapture(prev);
  }
  function load(index,data){
    if(disposed)return;
    release();
    base.design13=index;const tex=kitePaint7(T,Number.isInteger(index)&&index>=0&&index<3?index:0);
    silk=tex.image;tex.dispose();
    alpha=silk.getContext('2d').getImageData(0,0,side,side).data;
    lines=decode(data);past=[];future=[];rebuild();
  }
  function remember(){
    past.push(lines);if(past.length>history)past.shift();future=[];
  }
  function step(from,to){
    if(disposed||!silk)return;
    release();
    if(!from.length){show();return}
    to.push(lines);lines=from.pop();rebuild();
  }
  function xy(e){
    const b=canvas.getBoundingClientRect();
    if(!b.width||!b.height||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return null;
    const px=n=>Math.max(0,Math.min(side,Math.round(side*n)));
    return [px((e.clientX-b.left)/b.width),px((e.clientY-b.top)/b.height)];
  }
  function point(e,last=false){
    const p=xy(e);if(!p)return false;
    let [x,y]=p;
    if(active[0]>1){
      if(active[2]&&Math.abs(x-512)<15)x=512;
      if(active[3]===x&&active[4]===y)return false;
      active[3]=x;active[4]=y;return true;
    }
    const n=active.length;
    if(n>3&&Math.hypot(x-active[n-2],y-active[n-1])<(last?1:3))return false;
    if(n>=3+perStroke*2){
      let j=5;
      for(let i=7;i<n;i+=4){active[j++]=active[i];active[j++]=active[i+1]}
      active.length=j;
    }
    active.push(x,y);return true;
  }
  function down(e){
    if(disposed||!silk||id!==null||e.button!==0||lines.length>=limit)return;
    if(lines.reduce((n,a)=>n+(a.length-3)/2,0)+perStroke>total)return;
    active=[tool,color,+mirror];
    if(!point(e)){active=null;return}
    e.preventDefault();id=e.pointerId;
    try{canvas.setPointerCapture?.(id)}catch(err){if(err.name!=='NotFoundError')throw err}
    show();
  }
  function move(e){
    if(id===null||id!==e.pointerId)return;
    e.preventDefault();if(point(e))show();
  }
  function touchesSilk(a){
    function inside(u,v){
      const x=Math.min(side-1,Math.round(u)),y=Math.min(side-1,Math.round(v));
      return alpha[4*(x+side*y)+3]>0||a[2]&&alpha[4*(side-1-x+side*y)+3]>0;
    }
    if(inside(a[3],a[4]))return true;
    for(let i=5;i<a.length;i+=2){
      const x=a[i-2],y=a[i-1],dx=a[i]-x,dy=a[i+1]-y,n=Math.ceil(Math.hypot(dx,dy)/4);
      for(let j=1;j<=n;j++)if(inside(x+dx*j/n,y+dy*j/n))return true;
    }
    return false;
  }
  function end(e){
    if(id===null||id!==e.pointerId)return;
    if(e.type==='pointerup')point(e,true);
    const a=active;release();
    // Crossing empty backing alone should not consume a history slot.
    if(touchesSilk(a)){
      remember();lines=lines.concat([a]);draw(base,a);
    }
    show();
  }
  const handlers={pointerdown:down,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
  for(const [name,fn] of Object.entries(handlers))canvas.addEventListener(name,fn);
  return {
    refresh13:rebuild,load,save:()=> (active?lines.concat([active]):lines).map(a=>a.slice()),
    canUndo:()=>past.length>0,canRedo:()=>future.length>0,tool(i){if(valid(i))tool=i},color(i){if(valid(i))color=i},mirror(v){mirror=!!v},
    undo:()=>step(past,future),redo:()=>step(future,past),
    clear(){
      if(disposed||!silk)return;
      release();if(lines.length){remember();lines=[]}rebuild();
    },
    dispose(){
      release();disposed=true;
      for(const [name,fn] of Object.entries(handlers))canvas.removeEventListener(name,fn);
      canvas.style.touchAction=savedTouch;
      silk=alpha=null;past=[];future=[];layer.width=layer.height=0;
    }
  };
}
