// The painted sail, bamboo frame and silk streamers share a symmetric centre line.
function kitePaint7(T,k){
  const c=document.createElement('canvas');c.width=c.height=1024;
  const g=c.getContext('2d'),pi=Math.PI,tau=2*pi;
  g.translate(512,512);g.lineJoin='round';g.lineCap='round';
  const ink=['#102b44','#222149','#9f2a20'][k],cream='#fff1b8',gold='#f5b640',red='#e73e26',blue='#158e9e',cyan='#56d8bd',pink='#f2678b',snow='#fff8de';
  function paint(path,fill,line=ink,width=5){
    if(fill){g.fillStyle=fill;g.fill(path)}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(path)}
  }
  function draw(d,...a){paint(new Path2D(d),...a)}
  function oval(x,y,rx,ry,col,rot=0,edge=null,lw=4){let p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,tau);paint(p,col,edge,lw)}
  function grad(a,b,u,v,...colors){let q=g.createLinearGradient(a,b,u,v);colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
  function pair(f){for(let d of [-1,1]){g.save();g.scale(d,1);f();g.restore()}}
  function peony(x,y,r,tint){
    g.save();g.translate(x,y);g.scale(r/50,r/50);
    for(let i=0;i<8;i++){
      g.rotate(pi/4);draw('M0 8 Q-27 -24 -9 -44 Q-4 -51 0 -43 Q11 -53 15 -38 Q25 -19 0 8',tint,cream,2.4);
      draw('M0 0 Q-5 -24 0 -36 Q10 -20 0 0',gold,null);
    }
    oval(0,0,15,15,cream,0,ink,2);oval(0,0,10,10,red);oval(0,0,6,6,gold);
    g.restore();
  }
  function eye(x,y,r){
    oval(x,y,r*1.16,r*1.11,cream,0,ink,5);oval(x+1,y,r*.91,r*.93,'#131b2a');
    oval(x-r*.28,y-r*.36,r*.34,r*.29,snow);oval(x+r*.42,y+r*.35,r*.11,r*.11,cream);
  }
  function leaf(x,y,len,rot,tint){
    g.save();g.translate(x,y);g.rotate(rot);g.scale(len/100,len/100);
    draw('M0 0 Q-34 -48 0 -100 Q35 -43 0 0',tint,cream,3);
    draw('M0 -2 Q-5 -30 0 -77',null,cream,2.5);g.restore();
  }
  if(k===0){
    // A Beijing-style plump swallow, its split tail edged with chrysanthemum feather markings.
    pair(()=>{
      const wing=new Path2D('M-5 45 Q178 -217 490 -322 Q516 -219 443 -163 Q466 -102 388 -56 Q382 18 305 30 Q272 96 195 83 Q117 150 -4 110Z');
      paint(wing,grad(130,88,359,-292,blue,ink,ink),ink,7);
      g.save();g.clip(wing);
      draw('M42 37 Q208 -183 474 -296 Q405 -224 307 -149 T159 -38 Q87 11 42 37',grad(0,0,260,-221,cyan,blue,'#3db5d1'),gold,4);
      for(let i=0;i<5;i++){
        const x=127+i*64,y=72-i*i*13;
        g.save();g.translate(x,y);g.rotate(.38+i*.1);g.scale(1-i*.047,1-i*.039);
        draw('M0 0 C-67 -9 -30 -107 20 -145 Q65 -30 0 0',i%2?blue:'#27416e',cream,3.8);
        draw('M1 -12 Q-31 -39 18 -121 Q48 -31 1 -12',i%2?cyan:'#f26931',gold,3);
        oval(8,-56,10,23,cream,.22);g.restore();
      }
      for(let i=0;i<10;i++)oval(134+i*34,-54-i*20-i*i*.51,4,4,gold);
      g.restore();
      draw('M41 143 Q90 181 161 234 Q249 304 330 404 Q273 415 204 366 Q172 381 107 306 Q55 286 3 194Z',ink,ink,8);
      draw('M48 166 Q120 210 308 394 Q195 343 48 166',blue,gold,4);
      draw('M39 184 Q116 237 200 348 Q106 290 39 184',red,gold,4);
      leaf(183,308,99,2.26,cyan);
      peony(222,-101,38,red);
    });
    draw('M0 -206 C-144 -188 -145 147 0 232 C145 147 144 -188 0 -206',grad(0,-158,0,211,red,gold,cream,gold),ink,10);
    pair(()=>{
      draw('M2 217 Q-64 154 -79 62 Q-26 86 0 123',blue,ink,4);
      leaf(25,121,95,.33,cyan);leaf(15,165,62,.36,red);
      draw('M8 71 C84 62 101 -22 54 -29 Q21 -25 41 -7 Q56 3 58 -9',null,ink,6);
    });
    peony(0,20,57,red);
    oval(0,-169,105,108,ink,0,ink,7);
    pair(()=>{
      draw('M2 -105 Q-9 -167 88 -207 Q106 -133 54 -102 Q30 -81 2 -105',cream,gold,4);
      eye(57,-154,21);
      draw('M11 -194 Q48 -237 93 -214 Q52 -210 11 -194',blue,gold,3);
    });
    draw('M-58 -79 L0 -117 L58 -79 Q0 -36 -58 -79',red,ink,5);
    draw('M-22 -135 L0 -152 L22 -135 L0 -107Z',gold,ink,4);
    peony(0,-237,27,red);
  }else if(k===1){
    pair(()=>{
      draw('M13 0 Q118 -85 292 -19 C487 84 344 304 237 270 Q203 317 179 284 Q167 359 129 386 Q127 313 105 267 Q45 238 13 0',grad(35,27,192,256,red,pink,'#4e2b83',ink),ink,11);
      draw('M27 38 Q254 -34 328 62 Q357 132 297 182 Q181 259 84 153Z',grad(120,0,195,165,gold,pink,'#823988'),cream,4);
      for(let i=0;i<7;i++){
        const a=i*.34-.33,x=179+155*Math.cos(a),y=89+155*Math.sin(a);
        oval(x,y,14,22,i%2?cream:cyan,a-pi/2,ink,3);
      }
      oval(207,102,65,66,ink,0,gold,7);oval(207,102,51,52,blue);peony(207,102,44,pink);
      draw('M14 46 Q90 -216 308 -327 Q474 -407 492 -298 Q507 -216 431 -120 Q452 -69 385 -48 Q371 10 295 6 Q213 69 14 46',grad(0,-292,198,57,'#124878',ink,'#55236e'),ink,10);
      draw('M47 -4 Q130 -175 315 -281 C420 -337 447 -254 364 -186 Q352 -153 333 -143 C371 -106 300 -42 247 -58 Q190 11 47 -4',grad(75,0,383,-288,'#81287b',pink,'#fe9a42',gold),cream,5);
      for(let i=0;i<5;i++)leaf(60+i*17,-19-i*2,205-i*11,.64+i*.246,i%2?blue:'#6dd3bf');
      for(let i=0;i<13;i++){
        const a=-1.94+i*.23,x=330+105*Math.cos(a),y=-178+139*Math.sin(a);
        oval(x,y,8+i%3*2,15,i%3?cream:pink,a+1.47,ink,2);
      }
      for(let i=0;i<6;i++)oval(170+i*18,17-i*i*1.17,6,8,cyan);
      peony(296,-163,56,red);
      draw('M8 -112 Q48 -252 136 -242',null,ink,9);oval(139,-240,20,11,red,.38,ink,6);
    });
    oval(0,18,35,162,ink,0,gold);oval(0,-107,38,42,ink,0,gold);
    for(let i=0;i<7;i++)oval(0,-49+i*31,23-i*1.74,11,i%2?cyan:gold);
    eye(-16,-112,9);eye(16,-112,9);
  }else{
    pair(()=>{
      draw('M0 76 C153 222 223 143 311 375 C224 320 150 423 57 309 Q-1 246 0 76',grad(24,143,165,395,red,'#ff9928',cream,'#ef442b'),ink,9);
      for(let i=0;i<6;i++)draw('M12 150 Q'+(73+i*20)+' '+(280-i*12)+' '+(66+i*39)+' '+(295+i*8),null,i%2?red:gold,4);
      draw('M108 -181 Q258 -273 490 -73 Q430 58 326 74 Q285 162 141 136 L103 45Z',grad(121,-113,453,37,red,'#ec5934',gold,'#ffdd6a'),ink,10);
      for(let i=0;i<7;i++)draw('M148 -132 Q'+(242+i*16)+' '+(-174+i*39)+' '+(464-i*43)+' '+(-75+i*30),null,i%2?cream:ink,5);
      draw('M173 -82 Q274 -35 264 84 Q213 94 149 25Z',blue,cream,4);
      peony(286,-79,47,red);
    });
    const body=new Path2D('M0 -356 C-292 -356 -205 36 0 197 C205 36 292 -356 0 -356');
    paint(body,grad(0,-333,0,188,'#fa5332',gold,cream),ink,9);
    g.save();g.clip(body);
    for(let i=0;i<6;i++){
      const n=2+i,rx=24+i*1.83;
      for(let j=0;j<n;j++){
        let x=(j-(n-1)/2)*rx*1.61,y=120-i*48;
        draw('M'+(x-rx)+' '+y+' q'+rx+' 72 '+(2*rx)+' 0 v-22 h-'+(rx*2)+'Z',i%2?red:'#fd762b',cream,5);
        oval(x,y+3,rx*.46,10,gold);
      }
    }
    g.restore();
    oval(0,-213,182,133,red,0,ink,6);
    pair(()=>{oval(151,-242,76,91,'#ff8c26',0,ink,8);eye(157,-243,54);leaf(37,-158,72,1.06,blue)});
    peony(0,-218,66,'#e13319');
    oval(0,-344,56,30,'#f4783d',0,ink,7);oval(0,-344,36,12,ink);
  }
  let seed=721;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.globalCompositeOperation='source-atop';
  for(let i=0;i<14000;i++){g.fillStyle=i%3?'#fef7c617':'#50251b21';g.fillRect(1000*rand()-500,960*rand()-480,1+rand()*4,1+rand())}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
function makeKite7(T,design=0){
  const k=Math.max(0,Math.min(2,design|0)),v=(x,y,z)=>new T.Vector3(x,y,z);
  const root=new T.Group();root.name=['双喜燕','花间蝶','锦鲤'][k];
  const paint=makeKite7.maps||(makeKite7.maps=[]);
  if(!paint[k])paint[k]=kitePaint7(T,k);
  const size=1.63,unit=size/1024,rise=(x,y)=>.061-.215*x*x-.1*y*y;
  const g=new T.PlaneGeometry(size,size,28,22),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,rise(p.getX(i),p.getY(i)));
  g.computeVertexNormals();
  const canvas=new T.MeshLambertMaterial({side:T.DoubleSide,map:paint[k],alphaTest:.41,emissiveMap:paint[k],emissive:0x676767});
  const mesh=new T.Mesh(g,canvas);mesh.name='彩绘绢面';mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
  const sticks=[],colors=[];
  function rib(x,y,u,w,r){
    let start;
    for(let i=0;i<=9;i++){
      const a=unit*(x+(u-x)*i/9),b=unit*(y+(w-y)*i/9);
      const end=v(a,b,rise(a,b)-r*1.28);
      if(i){
        const d=end.clone().sub(start),cyl=new T.CylinderGeometry(r,r,d.length()+.001,5,1,true);
        cyl.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()));
        const m=start.clone().lerp(end,.5);cyl.translate(m.x,m.y,m.z);
        const geo=cyl.toNonIndexed();sticks.push(...geo.attributes.position.array);
        for(let j=0;j<geo.attributes.position.count;j++)colors.push(.48,.26,.068);
        geo.dispose();cyl.dispose();
      }
      start=end;
    }
  }
  rib(0,[266,143,360][k],0,[-213,-161,-208][k],.011);
  for(const d of [-1,1]){
    if(k===0){rib(0,-47,450*d,251,.008);rib(0,18,296*d,-386,.007)}
    if(k===1){rib(0,-31,467*d,289,.008);rib(0,24,184*d,-249,.008)}
    if(k===2){rib(0,154,461*d,80,.008);rib(0,112,226*d,-334,.007)}
  }
  const bones=new T.BufferGeometry();bones.setAttribute('position',new T.Float32BufferAttribute(sticks,3));
  bones.setAttribute('color',new T.Float32BufferAttribute(colors,3));bones.computeVertexNormals();
  root.add(new T.Mesh(bones,new T.MeshLambertMaterial({vertexColors:true})));
  const stripes=[],rgb=[],indices=[],palette=[[0xe7292b,0xffba48,0x25ac99],[0x2fbad4,0xffca61,0xe84386],[0xfb4e18,0xffde6a,0xc4272a]][k];
  const strands=[];
  for(const d of [-1,1])for(let j=0;j<3;j++){
    const a=unit*[279,142,250][k]*d,b=-unit*[367,334,328][k];
    const base=stripes.length/3;
    strands.push({a,b,d,j,base});
    for(let i=0;i<=17;i++){
      const col=new T.Color((i===2||i===15)?0xffeb93:palette[j]);
      stripes.push(0,0,0,0,0,0);rgb.push(col.r,col.g,col.b,col.r,col.g,col.b);
      const z=base+2*i;if(i)indices.push(z-2,z-1,z,z,z-1,z+1);
    }
  }
  const silk=new T.BufferGeometry(),xyz=new T.Float32BufferAttribute(stripes,3);
  silk.setAttribute('position',xyz);silk.setAttribute('color',new T.Float32BufferAttribute(rgb,3));silk.setIndex(indices);
  const tail=new T.Mesh(silk,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  tail.frustumCulled=false;root.add(tail);
  function update(t,wind=.4){
    for(const {a,b,d,j,base} of strands){
      for(let i=0;i<=17;i++){
        const u=i/17,phase=t*(3.3+wind*.64)-u*7.52+j*.49+d*.75;
        const bend=(.024+wind*.088)*Math.sin(phase);
        const x=a+u*(d*(.035+(j-1)*.12)+bend);
        const y=b-(.57-.11*j)*u+u*Math.sin(phase+.33)*.029;
        const z=rise(a,b)-u*(.046+.25*wind+.062*Math.cos(phase));
        const w=(1-.39*u)*(.016+(j===0?.009:0))*(i===17?.15:1);
        const q=base+i*2;
        xyz.setXYZ(q,x-w,y-.004,z+w*Math.sin(phase));xyz.setXYZ(q+1,x+w,y,z-w*Math.sin(phase));
      }
    }
    xyz.needsUpdate=true;
  }
  update(0);return {root,update};
}
