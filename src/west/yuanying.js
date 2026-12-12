// 远瀛观 · 观象殿. The columns, window tracery and dial are designed for this walk-through.
function buildYuanying(T,root){
  const hall=new T.Group();hall.name='远瀛观 · 观象殿';hall.position.y=5.52;root.add(hall);
  const {sin,cos,PI,abs}=Math,TAU=PI*2,S=[-1,1],V=(x,y,z)=>new T.Vector3(x,y,z);
  const cream=0xeacfa5,chalk=0xffe6bd,stone=0xd2ac83,ochre=0xae7858,rose=0xb7674a,
    copper=0xb07330,gold=0xeeb255,light=0xffe4a1,dark=0x382a32,ink=0x102d42,
    cobalt=0x234d6b,jade=0x306c74,teal=0x3f9b9a;
  const matte=new T.MeshLambertMaterial(),shine=new T.MeshPhongMaterial({specular:0x86532a,shininess:27}),
    lightbulb=new T.MeshLambertMaterial({emissive:0xffc06d}),water=new T.MeshPhongMaterial({emissive:0x84ffff,shininess:42}),
    fascia=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),tile=fascia.clone();
  const geometries={b:new T.BoxGeometry(),c:new T.CylinderGeometry(1,1,1,12),t:new T.CylinderGeometry(.70,1,1,12),
    r:new T.CylinderGeometry(1,1,1,6,1,true),o:new T.SphereGeometry(1,8,5),
    ring:new T.TorusGeometry(1,.052,5,48),thin:new T.TorusGeometry(1,.013,4,48)};
  const obj=new T.Object3D(),up=V(0,1,0),batches=new Map(),faces=new Map();
  function put(k,c,x,y,z,w,h,d,rotation=0,m=matte){
    let key=k+m.id;if(!batches.has(key))batches.set(key,{k,m,ps:[]});
    obj.position.set(x,y,z);obj.scale.set(w,h,d);
    if(typeof rotation==='number')obj.rotation.set(0,0,rotation);
    else if(rotation.isQuaternion)obj.quaternion.copy(rotation);
    else obj.rotation.set(...rotation);
    obj.updateMatrix();batches.get(key).ps.push([obj.matrix.clone(),new T.Color(c)]);
  }
  const box=(c,x,y,z,w,h,d,rot=0,m=matte)=>put('b',c,x,y,z,w,h,d,rot,m);
  const cyl=(c,x,y,z,r,h,k='c',m=matte)=>put(k,c,x,y,z,r,h,r,0,m);
  const orb=(c,x,y,z,r,h=r,d=r,a=0,m=matte)=>put('o',c,x,y,z,r,h,d,a,m);
  const ring=(c,x,y,z,r,slim=false)=>put(slim?'thin':'ring',c,x,y,z,r,r,r,0,shine);
  function bar(c,a,b,r,m=matte){
    const d=b.clone().sub(a),l=d.length(),q=new T.Quaternion().setFromUnitVectors(up,d.normalize());
    put('r',c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,l+.003,r,q,m);
  }
  function quad(m,a,b,c,d,tint=0xffffff,uv=[0,0,1,0,1,1,0,1]){
    if(!faces.has(m))faces.set(m,{p:[],idx:[],col:[],uv:[]});
    const group=faces.get(m),i=group.p.length/3,col=new T.Color(tint);
    for(const pt of [a,b,c,d]){group.p.push(pt.x,pt.y,pt.z);if(m.vertexColors)group.col.push(col.r,col.g,col.b)}
    group.idx.push(i,i+1,i+2,i,i+2,i+3);group.uv.push(...uv);
  }
  function art(w,h,paint,masked=false,basic=false){
    let c=document.createElement('canvas');c.width=w;c.height=h;
    let g=c.getContext('2d');g.lineJoin='round';g.lineCap='round';paint(g,w,h);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const p={map,side:T.DoubleSide,alphaTest:masked?.4:0};
    if(basic)return new T.MeshBasicMaterial(p);
    return new T.MeshLambertMaterial({...p,emissiveMap:map,emissive:0xffe5b6,emissiveIntensity:.11});
  }
  function rect(m,x,y,z,w,h){quad(m,V(x-w/2,y-h/2,z),V(x+w/2,y-h/2,z),V(x+w/2,y+h/2,z),V(x-w/2,y+h/2,z))}
  function ellipse(g,x,y,r,h,c,a=0){g.beginPath();g.ellipse(x,y,r,h,a,0,TAU);g.fillStyle=c;g.fill()}
  function circ(g,x,y,r,c,w){g.beginPath();g.arc(x,y,r,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  function flower(g,x,y,r,n,c,b){
    g.save();g.translate(x,y);for(let j=0;j<n;j++){g.rotate(TAU/n);ellipse(g,0,r*.48,r*1.41/n,.45*r,c);ellipse(g,0,r*.3,r*.65/n,.26*r,b)}
    ellipse(g,0,0,r*.14,r*.14,b);g.restore()
  }
  function stroke(g,c,w,x1,y1,x2,y2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
  function label(g,s,x,y,h,c,font='KaiTi, STKaiti, serif'){
    g.font='bold '+h+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y);
  }
  const seal=art(768,192,(g,w,h)=>{
    g.fillStyle='#12374a';g.fillRect(0,0,w,h);
    for(const p of [5,16]){g.lineWidth=p===5?7:3;g.strokeStyle='#e9b86c';g.strokeRect(p,p,w-p*2,h-p*2)}
    for(const x of [85,683])flower(g,x,96,43,8,'#efa659','#fbe9bd');
    [...'远瀛观'].forEach((s,i)=>label(g,s,223+i*161,105,139,'#ffe3a5','brush,KaiTi,serif'));
  });
  const roseWindow=art(512,512,(g,w,h)=>{
    g.translate(256,256);ellipse(g,0,0,255,255,'#0d2737');
    for(let j=0;j<16;j++){
      g.rotate(TAU/16);ellipse(g,0,171,31,72,j%2?'#388a9c':'#5cbed3');ellipse(g,0,176,15,55,'#b4ded2');
      ellipse(g,0,192,11,30,'#df8343');ellipse(g,0,125,11,11,'#ffecb0');
      stroke(g,'#ffdd95',4,18,96,45,230);
    }
    circ(g,0,0,106,'#d8883a',9);circ(g,0,0,245,'#fdcb72',7);
    flower(g,0,0,100,10,'#fdca5a','#ffefb1');
  },true);
  const pane=art(256,512,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#1b3456');grad.addColorStop(.48,'#357b90');grad.addColorStop(1,'#0c263d');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let y=-64;y<h;y+=64)for(let x=-32;x<w;x+=64){
      stroke(g,'#d4b577',2.1,x,y,x+64,y+64);stroke(g,'#d4b577',2.1,x,y+64,x+64,y);
      ellipse(g,x,y,6,6,'#e4a153');
    }
    for(let x of [64,128,192])stroke(g,'#211e2a',9,x,0,x,512);
    for(let y of [128,256,384])stroke(g,'#211e2a',7,0,y,256,y);
    for(let x of [64,192])for(let y of [192,320,448])flower(g,x,y,20,8,'#dc9b49','#feebbd');
  });
  const belt=art(512,96,(g,w,h)=>{
    g.fillStyle='#175367';g.fillRect(0,0,w,h);
    for(let y of [5,14,82,91])stroke(g,'#f2c780',3,0,y,512,y);
    for(let i=0;i<4;i++){
      let x=i*128+64;for(let sign of S){g.save();g.translate(x,48);g.scale(sign,1);g.beginPath();g.moveTo(10,12);
        g.bezierCurveTo(42,31,87,-7,48,-21);g.bezierCurveTo(22,-24,17,11,41,2);g.strokeStyle='#e0a352';g.lineWidth=5;g.stroke();
        ellipse(g,50,-2,7,6,'#f7dca6');g.restore()}
      flower(g,x,48,24,7,'#f1bc66','#ffebbd');
    }
  });
  const parquet=art(512,512,(g,w,h)=>{
    g.fillStyle='#ab8561';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      let x=i*128,y=j*128;g.fillStyle=(i+j)%2?'#d6bf91':'#e9d5a9';g.fillRect(x+1,y+1,126,126);
      g.save();g.translate(x+64,y+64);g.rotate(PI/4);g.fillStyle=(i+j)%2?'#2b5560':'#366874';g.fillRect(-44,-44,88,88);
      g.strokeStyle='#deaa67';g.lineWidth=4;g.strokeRect(-39,-39,78,78);
      flower(g,0,0,33,8,'#d39a53','#f3db9f');g.restore()
    }
  });
  const coffer=art(512,512,(g,w,h)=>{
    g.fillStyle='#173546';g.fillRect(0,0,w,h);
    for(const p of [13,27,61,83]){g.strokeStyle='#d49e52';g.lineWidth=p===13?12:4;g.strokeRect(p,p,512-p*2,512-p*2)}
    for(let i=0;i<8;i++){g.save();g.translate(256,256);g.rotate(PI/4*i);ellipse(g,0,107,36,76,'#317c87');ellipse(g,0,123,9,43,'#ffe5a1');g.restore()}
    for(let x of [48,464])for(let y of [48,464])flower(g,x,y,35,7,'#ffe0a1','#db8c41');
    circ(g,256,256,151,'#d69743',8);flower(g,256,256,97,10,'#ecb150','#fdecb2');
  });
  // Projecting voussoirs, keystones and continuous arched soffits.
  function arch(x,y,z,r,d,thick,c,n=18){
    for(let i=0;i<n;i++){
      const p=PI*i/n,b=PI*(i+1)/n;
      const v=(a,k,f=0)=>V(x+cos(a)*k,y+sin(a)*k,z+f);
      quad(fascia,v(p,r),v(p,r+thick),v(b,r+thick),v(b,r),i%2?c:cream);
      quad(fascia,v(p,r,-d),v(p,r),v(b,r),v(b,r,-d),stone);
      quad(fascia,v(p,r+thick),v(p,r+thick,-d),v(b,r+thick,-d),v(b,r+thick),chalk);
      bar(gold,v(p,r+.016,.016),v(b,r+.016,.016),.026);
    }
    box(chalk,x,y+r+thick/2,z+.033,.41,thick+.183,d*.65);orb(gold,x,y+r+thick/2,z+d*.33+.039,.111);
  }
  function pillar(x,z,h,r,inside=false){
    const main=inside?jade:cream,accent=inside?gold:chalk;
    box(stone,x,.23,z,r*2.88,.46,r*2.88);
    box(chalk,x,.474,z,r*3.15,.14,r*3.15);
    cyl(main,x,h*.5,z,r,h-1.24);
    for(let j=0;j<10;j++){
      const a=j*TAU/10;
      cyl(inside?teal:chalk,x+cos(a)*r,h*.484,z+sin(a)*r,r*.079,h-2.37,'r');
    }
    for(let [y,w,t,c] of [[.59,1.42,.14,ochre],[.713,1.3,.16,accent],[.88,1.18,.19,stone],[1.01,1.16,.07,gold],
      [h-1.15,1.11,.13,gold],[h-1,1.17,.16,accent],[h-.4,1.49,.135,stone],[h-.31,1.55,.12,accent]]){
      cyl(c,x,y,z,r*w,t);
    }
    for(let j=0;j<7;j++){
      const a=j*TAU/7;
      orb(accent,x+cos(a)*r*1.05,h-.715,z+sin(a)*r*1.05,r*.34,.326,r*.34);
    }
    box(accent,x,h-.15,z,r*3.27,.3,r*3.27);
    for(let s of S)orb(copper,x+s*r,h-.493,z+r*1.236,r*.36);
  }
  function opening(x,z,y,w,h,bulge=1){
    let r=w*.5,base=y+h-r;
    box(ochre,x,y+h*.5,z,w+.32,h+.31,.14);
    rect(pane,x,y+(h-r)/2,z+.083,w,h-r+.02);
    for(let j=0;j<12;j++){
      const a=Math.PI*j/12,b=a+Math.PI/12;
      const pt=t=>V(x+cos(t)*r,base+r*sin(t),z+.087);
      quad(roseWindow,V(x,base,z+.087),pt(a),pt(b),V(x,base,z+.087),0xffffff,[.5,.5,.5+.5*cos(a),.5+.5*sin(a),.5+.5*cos(b),.5+.5*sin(b),.5,.5]);
    }
    for(let u of S){
      box(chalk,x+u*(r+.095),y+(h-r)/2,z+.134,.19,h-r,.236);
      box(gold,x+u*(r-.019),y+(h-r)/2,z+.214,.039,h-r,.076);
    }
    for(let [t,d,ww,c] of [[-.143,.19,.45,cream],[.002,.109,.82,chalk],[h-r,.072,.5,cream]]){
      box(c,x,y+t,z+.155,w+ww,d,.32);
    }
    arch(x,base,z+.244,r,.19,.214,chalk,12);
    if(bulge){
      for(let s of S)for(let i=0;i<3;i++){
        const d=i*.212;
        orb(chalk,x+s*(r+.1-d),y+h-.18+d*.61,z+.155,.09,.176,.087,2*s);
      }
    }
  }
  // Street-facing frontispiece and unglazed entrance.
  box(cream,0,6.51,-35.82,11.29,13.035,.37);
  rect(roseWindow,0,8.28,-36.046,6.459,6.459);
  ring(chalk,0,8.28,-36.109,3.254);
  ring(gold,0,8.28,-36.282,3.175,true);
  for(let j=0;j<24;j++){
    const angle=TAU*j/24;
    orb(gold,3.485*sin(angle),8.28+3.485*cos(angle),-36.078,.084);
  }
  for(let x of [-3.36,0,3.36]){
    box(ochre,x,2.31,-36.036,2.31,3.389,.155);
    rect(pane,x,2.31,-36.125,2.129,3.189);
  }
  for(let [y,w,h,c]of [[4.435,11.761,.279,cream],[4.656,12,.136,gold],[12.531,11.724,.328,stone],[12.777,11.864,.17,chalk]]){
    box(c,0,y,-36.105,w,h,.415);
  }
  for(let j=-2;j<=2;j++)rect(belt,j*2.19,12.089,-36.045,2.198,.502);
  for(let s of S){
    box(cream,s*9.08,5.045,-35.82,6.928,10.095,.37);
    box(cream,s*15.964,5.585,-35.82,6.89,11.179,.37);
    box(stone,s*5.53,11.68,-26.495,.209,3.141,18.502);
    box(stone,s*12.691,10.587,-26.495,.237,1.185,18.502);
    box(cream,s*4.149,6.45,-16.89,2.98,12.9,.6);
    box(cream,s*9.08,5.029,-17.32,6.93,10.058,.62);
    box(cream,s*15.96,5.59,-16.84,6.89,11.18,.59);
    box(stone,s*19.173,5.56,-26.45,.37,11.12,18.96);
    for(let j=0;j<5;j++){
      const z=-18.8-j*3.79;
      for(let y of [3.31,8.02]){
        box(ochre,s*19.38,y,z,.13,3.95,2.65);
        quad(pane,V(s*19.456,y-1.84,z-1.2),V(s*19.456,y-1.84,z+1.2),V(s*19.456,y+1.84,z+1.2),V(s*19.456,y+1.84,z-1.2));
        box(chalk,s*19.416,y-1.82,z,.351,.19,2.95);
      }
      box(chalk,s*19.42,5.4,z-1.81,.37,10.71,.365);
    }
    for(let k of [7.439,10.78]){
      opening(s*k,-16.941,1.01,1.84,3.85);
      opening(s*k,-16.941,6.13,1.84,3.03);
    }
    pillar(s*9.11,-16.485,9.68,.306);
    for(let k of [13.24,18.66])pillar(s*k,-16.1,10.7,.4);
    opening(s*15.95,-16.48,1.41,3.12,4.78);
    opening(s*15.95,-16.48,7.23,2.94,2.87);
    for(let [x,y,w,z]of [[9.1,5.57,6.93,-16.85],[15.96,6.73,7.04,-16.32]]){
      for(let j of [-1,1])box(cream,x*s,y+j*.221,z,w,.09,.41);
      rect(belt,s*x,y,z+.16,w,.391);
    }
    for(let [x,y,w,z]of [[9.1,9.65,7.12,-17.124],[15.93,10.71,7.13,-16.376]]){
      for(let [t,d,q,c]of [[.03,.19,.76,stone],[.18,.14,.94,chalk],[.295,.065,1.08,gold],[.45,.239,1.32,cream],[.599,.057,1.47,copper]]){
        box(c,s*x,y+t,z,w+d*.13,d,q);
      }
      for(let j=0;j<14;j++)box(chalk,s*(x-3.112+.478*j),y-.112,z+.264,.22,.22,.31);
    }
    for(let k of [4.41,5.153])pillar(s*k,-36.242,12.391,.352);
    for(let y of [.615,5.381,10.085]){
      box(cream,s*12.453,y,-36.096,14.012,.252,.321);
      box(gold,s*12.453,y-.185,-36.117,14.146,.106,.382);
      box(cream,s*19.387,y,-26.36,.381,.231,19.242);
    }
    for(let j=0;j<4;j++){
      let x=s*(7.29+j*3.435);
      for(let y of [2.72,8.06]){
        box(ink,x,y,-36.017,2.62,3.71,.118);
        rect(pane,x,y,-36.086,2.45,3.48);
        box(chalk,x,y-1.796,-36.136,2.851,.179,.231);
        box(chalk,x,y+1.853,-36.136,2.791,.119,.236);
      }
      box(chalk,x+1.55*s,4.963,-35.975,.395,9.911,.371);
    }
    // Corinthian portico with a return across the door thickness.
    for(let k of [3.37,5.054])pillar(s*k,-15.19,8.17,.42);
    box(ochre,s*2.841,2.69,-16.478,.398,5.38,.66);
    box(chalk,s*2.793,2.71,-16.026,.326,5.42,.283);
    box(gold,s*2.627,2.721,-15.875,.051,5.42,.069);
    for(let i=0;i<6;i++)box(cream,s*4.251,1.235+i*1.14,-16.52,2.215,1.097,.179);
    box(chalk,s*4.19,5.4,-15.9,3.04,.29,.648);
    box(cream,s*11.916,.42,-16.766,14.97,.79,.45);
    box(chalk,s*11.97,.833,-16.616,15.005,.106,.58);
  }
  // The curved soffit does not fill the actual door, which stays open even at the arcade's apex.
  for(let j=0;j<30;j++){
    const f=i=>V(2.66*cos(i*PI/30),5.39+2.66*sin(i*PI/30),-16.586);
    const a=f(j),b=f(j+1),u=V(a.x,8.147,a.z),w=V(b.x,8.147,b.z);
    const A=a.clone().setZ(-17.195),B=b.clone().setZ(-17.195);
    quad(fascia,a,u,w,b,stone);quad(fascia,A,B,w.clone().setZ(A.z),u.clone().setZ(B.z),cream);
    quad(fascia,A,a,b,B,ochre);
  }
  arch(0,5.39,-15.97,2.65,1.225,.334,chalk,25);
  box(cream,0,10.51,-16.917,5.354,4.931,.661);
  for(let [h,w,y,d,c]of [[.202,11.95,8.205,2.69,ochre],[.28,12.056,8.37,2.96,cream],[.116,12.227,8.585,3.1,gold],[.157,12.4,8.691,3.21,chalk]]){
    box(c,0,y,-15.665,w,h,d);
  }
  box(ochre,0,8.973,-15.37,11.42,.46,2.11);
  for(let x of [-4.4,4.4])rect(belt,x,9.02,-14.299,2.49,.416);
  box(copper,0,8.906,-14.137,5.34,1.40,.228);
  rect(seal,0,8.92,-14.017,5.206,1.304);
  for(let s of S){
    for(let x of [2.59,4.852]){
      box(cream,s*x,10.837,-16.239,.683,4.25,1.09);
      for(let y of [9.38,12.29])box(chalk,s*x,y,-15.996,.974,.23,1.08);
    }
    opening(s*3.69,-16.562,9.427,1.227,2.518);
  }
  rect(roseWindow,0,10.98,-16.493,3.597,3.597);
  ring(gold,0,10.98,-16.394,1.804);ring(chalk,0,10.98,-16.318,1.964);
  for(let j=0;j<23;j++){
    let a=TAU*j/23;orb(gold,cos(a)*1.947,10.98+sin(a)*1.947,-16.206,.078);
  }
  box(ochre,0,12.979,-16.564,11.59,.39,1.74);
  box(cream,0,13.219,-16.55,11.99,.23,2.07);
  for(let j=0;j<36;j++){
    const ridge=i=>V(i/3-6,13.342+2.122*Math.pow(cos(PI*(i-18)/36),3),-15.672);
    let a=ridge(j),b=ridge(j+1);
    quad(fascia,a,b,V(b.x,13.31,b.z),V(a.x,13.31,a.z),cream);
    for(let [dy,c,r]of [[.187,stone,.128],[.054,chalk,.11],[-.09,gold,.066]]){
      let o=V(0,dy,.16);bar(c,a.clone().add(o),b.clone().add(o),r);
    }
  }
  for(let s of S)for(let i=0;i<8;i++){
    let a=i*.605;orb(gold,s*(1.49+cos(a)*.481),13.85+sin(a)*.311,-15.426,.152,.238,.085,a*s);
  }
  orb(copper,0,14.263,-15.495,.779,.782,.23);
  for(let j=0;j<10;j++){const a=j*TAU/10;orb(light,.439*sin(a),14.263+.439*cos(a),-15.234,.129,.339,.094,-a)}
  orb(gold,0,14.263,-15.102,.227);
  // Tiled hip roofs with raised endcaps and moulded brass ridges.
  function urn(x,y,z,k=1){
    cyl(copper,x,y+.08*k,z,.342*k,.16*k);cyl(chalk,x,y+.21*k,z,.238*k,.145*k);
    orb(cream,x,y+.474*k,z,.308*k,.354*k);cyl(gold,x,y+.73*k,z,.307*k,.116*k);
    orb(chalk,x,y+.888*k,z,.181*k,.235*k);orb(gold,x,y+1.129*k,z,.067*k,.169*k);
  }
  function roof(x,z,y,w,d,h,raised){
    const top=w*.27,tall=d*.445;
    box(ochre,x,y-.244,z,2*w-.28,.44,2*d-.38);
    box(chalk,x,y-.135,z,2*w-.15,.179,2*d-.16);
    for(let s of S)for(let side=0;side<2;side++){
      const n=side?29:Math.round(w*4.2),rows=7;
      const pt=(u,t,dy=0)=>{
        const a=1-t,b=u*(1-.015*sin(t*PI)),mx=top*t+w*a,mz=tall*t+d*a;
        const height=h*(t+.094*sin(t*PI))+Math.pow(abs(u),7)*.397*(a*a)+dy;
        return V(x+mx*(side?s:b),y+height,z+mz*(side?b:s));
      };
      for(let j=0;j<n;j++){
        const u=2*j/n-1,v=2*(j+1)/n-1;
        for(let l=0;l<rows;l++){
          const p=l/rows,q=(l+1)/rows;
          quad(tile,pt(u,p),pt(v,p),pt(v,q),pt(u,q),[0x215771,0x28647d,0x226177][(l+j)%3]);
          quad(tile,pt(u,p,.008),pt(u+.012,p,.057),pt(u+.012,q,.057),pt(u,q,.008),0x458499);
        }
        bar(copper,pt(u,0),pt(v,0),.072);
        quad(fascia,pt(u,0),pt(v,0),pt(v,0,-.42),pt(u,0,-.42),jade);
        if(!side&&s>0)orb(gold,...pt(u,0,-.099).toArray(),.066);
      }
      for(let q=0;q<7;q++)bar(gold,pt(s,q/7,.051),pt(s,(q+1)/7,.051),.085,shine);
    }
    box(jade,x,y+h,z,top*2+.23,.226,tall*2+.23);
    box(gold,x,y+h+.13,z,top*2+.162,.084,tall*2+.163);
    for(let s of S)urn(x+s*(top-.044),y+h+.18,z+tall-.19,.775);
    if(raised){
      cyl(jade,x,y+h+.33,z,1.265,.481);
      orb(gold,x,y+h+.43,z,1.147,.602);
      cyl(gold,x,y+h+1.21,z,.091,1.08);
      orb(gold,x,y+h+1.806,z,.193,.329);
    }
  }
  for(let s of S){
    roof(s*15.91,-26.046,11.41,3.722,10.297,2.531,true);
    roof(s*9.15,-26.36,10.39,3.582,9.86,1.878,false);
    for(let x of [6.735,11.17,13.278,18.806])urn(s*x,x>12?11.46:10.331,x>12?-15.752:-16.491);
  }
  roof(0,-26.04,13.44,6.143,10.5,2.664,true);
  // Enclosed nave, inlaid paving, ceiling coffers, piers and stained glass.
  box(ink,0,7.703,-26.439,16.49,.27,18.309);
  box(cobalt,0,3.806,-29.379,16.49,7.618,.24);
  for(let s of S){
    box(cobalt,s*8.102,3.805,-23.356,.39,7.62,12.345);
    for(let j=0;j<3;j++){
      const z=-19.39-3.79*j;
      quad(pane,V(7.893*s,1.24,z-1.464),V(7.893*s,1.24,z+1.464),V(7.893*s,6.81,z+1.464),V(7.893*s,6.81,z-1.464));
      pillar(s*4.848,z,7.19,.404,true);
      box(ochre,6.244*s,7.255,z,3.564,.411,.44);
      for(let y of [.38,.921,6.991])box(gold,s*7.847,y,z,.185,.126,3.792);
    }
    for(let i=0;i<4;i++){
      let z=-17.54-i*3.79;
      box(cream,7.8*s,3.767,z,.438,7.502,.422);
      box(gold,7.563*s,3.767,z,.069,7.519,.181);
    }
    for(let x of [2.871,5.786])pillar(s*x,-28.665,7.2,.391,true);
    opening(s*4.329,-29.187,.86,1.68,5.853);
    box(gold,s*3.69,.046,-22.864,.121,.03,11.608);
    box(ink,s*3.933,.041,-22.864,.328,.024,11.605);
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    let x=i*4-8,z=-17.196-j*4;
    quad(parquet,V(x,.033,z),V(x+4,.033,z),V(x+4,.033,z-4),V(x,.033,z-4));
    quad(coffer,V(x,7.472,z),V(x+4,7.472,z),V(x+4,7.472,z-4),V(x,7.472,z-4));
    box(copper,x,7.423,z-2,.211,.16,4.09);
    box(gold,x+2,7.424,z-4,4.05,.152,.147);
  }
  for(let s of S){
    for(let i=0;i<3;i++){
      let x=4.33*s,z=-19.29-i*3.81;
      cyl(gold,x,6.04,z,.037,2.64);
      orb(light,x,4.865,z,.308,.513,.308,0,lightbulb);
      for(let y of [4.418,5.283])cyl(gold,x,y,z,.237,.135);
      orb(gold,x,4.239,z,.102,.215);
    }
  }
  // The outer hours are twenty-four equal divisions with branches labelled every two hours.
  const dial=art(1024,1024,(g,w,h)=>{
    g.translate(512,512);const sky=g.createRadialGradient(0,0,0,0,0,504);
    sky.addColorStop(0,'#18506a');sky.addColorStop(.67,'#0a253d');sky.addColorStop(1,'#0c182a');
    ellipse(g,0,0,508,508,sky);
    for(let j=0;j<230;j++){
      let r=308*Math.sqrt(j/230),a=j*2.401;
      ellipse(g,r*cos(a),r*sin(a),j%6?1.7:3.3,j%6?1.7:3.3,'#f9e1ae');
    }
    for(let [size,c,d] of [[498,'#c47931',12],[486,'#ffdc8a',5],[474,'#9f693b',2],[423,'#ce8c47',4],[320,'#f6c968',5],[303,'#c69460',2],[237,'#5d9eaa',2],[158,'#d8a866',3],[91,'#efc875',4]]){
      circ(g,0,0,size,c,d)
    }
    for(let j=0;j<96;j++){
      let a=j*TAU/96,b=sin(a),c=-cos(a),r=j%8===0?426:j%4===0?436:451;
      stroke(g,'#f5c378',j%4?2.8:6,r*b,r*c,467*b,467*c);
    }
    for(let j=0;j<12;j++){
      let a=j*PI/6,b=sin(a),c=-cos(a),k=a+PI/12;
      ellipse(g,372*b,372*c,45,45,j%3?'#195269':'#a93826');
      circ(g,372*b,372*c,45,'#e5ae5a',4);
      label(g,'子丑寅卯辰巳午未申酉戌亥'[j],372*b,372*c+3,66,'#ffebbc');
      label(g,'鼠牛虎兔龙蛇马羊猴鸡狗猪'[j],267*b,267*c+4,47,'#f8d38c');
      stroke(g,'#b57c45',3,315*sin(k),-315*cos(k),429*sin(k),-429*cos(k));
      stroke(g,'#80c5cb',3,151*b,151*c,208*b,208*c);
      ellipse(g,205*b,205*c,7,7,'#ffce6d');
      g.save();g.rotate(k);
      g.strokeStyle='#d8bd79';g.lineWidth=3;g.beginPath();g.moveTo(-60,-144);
      g.bezierCurveTo(-39,-174,0,-151,0,-204);g.bezierCurveTo(0,-151,39,-174,60,-144);g.stroke();g.restore();
    }
    flower(g,0,0,154,12,'#3a8994','#f2b95e');
    circ(g,0,0,81,'#c28b3d',5);
  },true,true);
  // Each gear and hand uses its own centre of rotation.
  function gear(n,r,inner){
    const shape=new T.Shape();
    for(let j=0;j<4*n;j++){
      const a=j*TAU/(4*n),rr=(j%4<2?.935:1)*r;
      if(!j)shape.moveTo(rr,0);else shape.lineTo(rr*cos(a),rr*sin(a));
    }
    shape.closePath();
    const hole=new T.Path();hole.absarc(0,0,r*inner,0,TAU,true);shape.holes.push(hole);
    const g=new T.ExtrudeGeometry(shape,{depth:.064,bevelEnabled:false,curveSegments:32});
    const mesh=new T.Mesh(g,new T.MeshPhongMaterial({color:0xcd8933,specular:0xeab552,emissive:0x46200e,shininess:20}));
    hall.add(mesh);return mesh;
  }
  const dialY=2.89;
  box(ink,0,3.513,-28.79,5.446,7.041,.688);
  for(let y of [.275,.506,5.721,6.383]){
    box(gold,0,y,-28.222,5.56,.077,.467);
    box(ochre,0,y-.078,-28.245,5.44,.143,.328);
  }
  for(let j=0;j<24;j++){
    let a=j*TAU/24;orb(copper,2.266*cos(a),dialY+2.266*sin(a),-28.077,.146,.376,.113,a-PI/2);
  }
  const primary=gear(60,2.322,.871);primary.position.set(0,dialY,-27.992);
  ring(copper,0,dialY,-27.792,2.14);ring(light,0,dialY,-27.642,2.025,true);
  rect(dial,0,dialY,-27.648,4.121,4.121);
  const handShape=new T.Shape();
  for(const [i,[x,y]] of [[0,1.998],[.117,1.754],[.045,1.795],[.197,1.492],[.037,1.248],[.139,1.077],[.034,.916],[.024,.373],[.114,.215],[.047,-.37],[.121,-.474],[0,-.727],[-.121,-.474],[-.047,-.37],[-.114,.215],[-.024,.373],[-.034,.916],[-.139,1.077],[-.037,1.248],[-.197,1.492],[-.045,1.795],[-.117,1.754]].entries()){
    if(!i)handShape.moveTo(x,y);else handShape.lineTo(x,y);
  }
  handShape.closePath();
  // Two openings in the pointer preserve the animal and hour glyphs it passes.
  for(let [y,w,h]of [[1.077,.112,.156],[1.505,.172,.232]]){
    const aperture=new T.Path();aperture.moveTo(0,y-h);aperture.lineTo(w,y);
    aperture.lineTo(0,y+h);aperture.lineTo(-w,y);aperture.closePath();handShape.holes.push(aperture);
  }
  const hand=new T.Mesh(new T.ExtrudeGeometry(handShape,{depth:.036,bevelThickness:.004,bevelSize:.004,bevelSegments:1}),
    new T.MeshPhongMaterial({color:0xffde79,emissive:0xe99b31,specular:0xfff7cd}));
  hand.position.set(0,dialY,-27.617);hall.add(hand);
  orb(gold,0,dialY,-27.398,.184,.184,.113);orb(0xc34321,0,dialY,-27.258,.092);
  const gears=[];
  for(let s of S){
    let cog=gear(21,.482,.597);cog.position.set(2.154*s,1.009,-27.81);gears.push(cog);
    ring(gold,s*2.154,1.009,-27.722,.231);
    box(ink,s*2.581,3.286,-27.966,.345,4.725,.412);
    for(let q of [-1,1])box(gold,s*2.581+q*.17,3.286,-27.689,.034,4.777,.068);
    for(let y of [.83,5.48])cyl(gold,s*2.581,y,-27.729,.256,.204);
    for(let n=0;n<21;n++)box(light,s*2.581-.112,1.2+n*.192,-27.669,n%4===0?.122:.061,.018,.041);
  }
  const drops=new T.InstancedMesh(geometries.o,water,30);drops.frustumCulled=false;hall.add(drops);
  for(const [m,b]of faces){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    if(b.col.length)g.setAttribute('color',new T.Float32BufferAttribute(b.col,3));g.setIndex(b.idx);g.computeVertexNormals();
    const o=new T.Mesh(g,m);o.castShadow=m===tile;o.receiveShadow=m!==dial;hall.add(o);
  }
  for(const {k,m,ps}of batches.values()){
    const o=new T.InstancedMesh(geometries[k],m,ps.length);
    ps.forEach(([a,c],i)=>{o.setMatrixAt(i,a);o.setColorAt(i,c)});
    o.castShadow=k==='b'||k==='c';o.receiveShadow=true;hall.add(o);
  }
  function animate(time=0,season=0,night=0,hour=12){
    hand.rotation.z=-TAU*hour/24;primary.rotation.z=time*.019;
    gears.forEach(g=>g.rotation.z=-time*.019*60/21);
    tile.color.setScalar(season===3?1.39:1);tile.emissive.setHex(season===3?0x9aabae:0);
    tile.emissiveIntensity=1-night*.91;
    matte.emissive.setHex(0x39261c);matte.emissiveIntensity=.15+.68*night;
    for(let m of [seal,pane,roseWindow,belt,coffer,parquet])m.emissiveIntensity=.113+night*(m===pane||m===roseWindow?1.55:.5);
    lightbulb.emissiveIntensity=.28+night*(1.4+.033*sin(time*2.16));water.emissiveIntensity=.66+.18*sin(time*2);
    for(let i=0;i<30;i++){
      const s=i<15?-1:1,u=(i/15+.217*time+(s+1)*.11)%1;
      obj.rotation.set(0,0,0);obj.scale.set(.041,.081+.089*u,.039);
      obj.position.set(2.581*s+.032*sin(i*5+time*3.94),5.331-4.299*u,-27.651);
      obj.updateMatrix();drops.setMatrixAt(i,obj.matrix);
    }
    drops.instanceMatrix.needsUpdate=true;
  }
  animate();return animate;
}
