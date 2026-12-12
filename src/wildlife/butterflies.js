// Indexed surfaces share a material. All lengths are metres, with local +Z at the nose.
function surfaces9(T){
  const p=[],c=[],uv=[],q=[],tint=new T.Color(),v=(x,y,z)=>new T.Vector3(x,y,z),tau=2*Math.PI;
  function point(x,y,z,col=0xffffff,u=.5,w=.991){
    p.push(x,y,z);uv.push(u,1-w);
    tint.set(col);c.push(tint.r,tint.g,tint.b);return p.length/3-1;
  }
  function grid(nx,ny,f){
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const h=point(...f(i/nx,j/ny,i,j));
      if(i&&j)q.push(h-nx-2,h-nx-1,h,h-nx-2,h,h-1);
    }
  }
  function orb(col,x,y,z,w,h=w,d=w,n=10,m=7){
    grid(n,m,(u,t)=>{
      const a=tau*u,b=(t-.5)*Math.PI;
      return [x+w*Math.cos(a)*Math.cos(b),y+h*Math.sin(b),z-d*Math.sin(a)*Math.cos(b),col];
    });
  }
  // Parallel transport avoids twisting slender antennae, legs and barbels at bends.
  function tube(col,path,r,n=6){
    const pts=path.map(a=>v(...a));let left;
    const frame=pts.map((pt,i)=>{
      const dir=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      if(!left)left=(Math.abs(dir.y)>.9?v(1,0,0):v(0,1,0)).cross(dir);
      left=left.clone().addScaledVector(dir,-left.dot(dir)).normalize();
      return [pt,left,dir.clone().cross(left)];
    });
    grid(n,pts.length-1,(u,t,i,j)=>{
      const [pt,x,y]=frame[j],rad=typeof r==='number'?r:r[j],a=u*tau;
      const pos=pt.clone().addScaledVector(x,Math.cos(a)*rad).addScaledVector(y,Math.sin(a)*rad);
      return [pos.x,pos.y,pos.z,col];
    });
  }
  function finish(){
    const g=new T.BufferGeometry();
    for(const [name,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
    g.setIndex(q);g.computeVertexNormals();g.computeBoundingSphere();return g;
  }
  return {orb,grid,tube,finish,p};
}
function canvas9(T,k,width,height,paint){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const g=canvas.getContext('2d');g.lineCap='round';g.lineJoin='round';
  let seed=19456+k*619;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function gradient(x,y,X,Y,...colors){
    const s=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>s.addColorStop(i/(colors.length-1),c));return s;
  }
  function oval(x,y,w,h,c,a=0){
    g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  function line(d,c,w,fill){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(c){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}
    return p;
  }
  paint(g,random,gradient,oval,line);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
function wingMap9(T,k){
  return canvas9(T,k,768,1024,(g,rand,gradient,oval,line)=>{
    const [ink,base,deep,mid,lit,spot]=[
      ['#101328','#122759','#233f9c','#00a8dd','#94faee','#b3f7fa'],
      ['#29171a','#861f12','#eb4a14','#ff8224','#ffcf58','#ffefb3'],
      ['#20213a','#ce691e','#fac15d','#ffea9b','#ffffdf','#ffbf58']
    ][k];
    const fore=[
      'M8 421 C109 257 442 17 682 34 Q762 45 749 127 Q746 203 699 240 Q695 281 655 306 Q647 356 598 366 Q586 420 529 417 Q507 470 453 451 Q410 501 348 480 Q204 478 8 421Z',
      'M8 423 C186 171 576 0 677 56 Q760 73 747 179 Q734 287 639 331 Q597 406 534 412 Q474 480 362 478 Q157 458 8 423Z',
      'M9 429 C187 141 592 21 726 37 Q779 76 733 156 Q748 221 682 262 Q684 318 614 337 Q616 397 538 404 Q522 458 444 450 Q360 520 9 429Z'
    ][k];
    const hind=[
      'M13 412 Q483 283 581 425 Q646 520 550 578 Q568 655 469 666 Q473 771 373 752 Q343 823 270 787 C234 840 260 962 213 986 C177 943 217 826 181 804 Q95 826 97 751 Q31 728 30 621Z',
      'M13 413 Q482 297 566 439 Q645 609 481 748 C363 890 153 913 89 768 Q25 685 13 413Z',
      'M9 408 Q542 261 605 447 Q678 544 569 587 Q559 676 491 668 Q469 753 400 740 C355 810 363 960 303 993 Q289 911 291 800 Q205 855 171 788 Q100 816 82 746 Q24 690 9 408Z'
    ][k];
    // Closed cells, darker vein ridges and grain on a single side. Mirroring is geometric.
    function field(d,x,y,X,Y){
      const path=line(d,ink,13,ink);g.save();g.clip(path);
      g.fillStyle=gradient(x,y,X,Y,base,deep,mid,lit,mid,deep);
      g.fillRect(0,0,768,1024);
      g.lineWidth=105;g.strokeStyle=ink;g.stroke(path);
      g.lineWidth=109;g.strokeStyle='#170e282e';g.stroke(path);
    }
    function vein(d,w=8){
      line(d,'#17112145',w+6);line(d,ink,w);
      g.save();g.translate(2,2);line(d,'#fff1b33a',1.9);g.restore();
    }
    function grain(){
      for(let i=0;i<22000;i++){
        const x=rand()*768,y=rand()*850;
        g.fillStyle=rand()>.44?'#fffbd83a':'#10092e38';
        g.fillRect(x,y,1+2*rand(),1+rand()*3);
      }
      g.restore();
    }
    field(hind,18,430,421,793);
    for(let i=0;i<10;i++){
      const a=i*.168+.028,x=41+657*Math.cos(a),y=426+517*Math.sin(a);
      vein('M28 430 Q'+(30+242*Math.cos(a+.12))+' '+(442+216*Math.sin(a+.12))+' '+x+' '+y,k===0?5:11);
    }
    if(k===2)line('M165 409 Q208 654 545 671 Q338 673 254 610 Q193 539 165 409',ink,4,ink);
    const lower=[[[129,745],[180,781],[267,751],[339,735],[416,705],[484,629],[532,559],[555,486]],[[120,752],[179,807],[258,832],[339,811],[409,776],[478,720],[534,642],[561,557]],[[126,735],[183,763],[253,775],[327,757],[399,701],[458,666],[519,600],[570,515]]][k];
    lower.forEach(([x,y],i)=>{
      const a=i*.18-.31;
      oval(x,y,22,11,ink,-a);oval(x,y,17,7,spot,-a);
      oval(x+12,y+16,4,4,'#fff8d5');
    });
    for(const [x,y,r] of k===0?[[167,685,39],[283,684,49],[419,615,28]]:k===1?[[205,718,19],[389,684,14]]:[[154,691,44],[260,695,34],[398,630,25]]){
      oval(x,y,r*1.17,r*1.12,ink);oval(x,y,r,r*.92,k===1?spot:'#ff6036');
      oval(x+4,y-6,r*.76,r*.72,ink);oval(x+4,y-11,r*.69,r*.44,'#2d9ce5');
      oval(x-3,y-4,r*.52,r*.49,ink);oval(x+5,y-12,r*.15,r*.15,'#fbffff');
    }
    grain();
    field(fore,66,436,664,123);
    vein('M27 413 Q229 207 423 213 Q421 336 282 379 Q159 413 27 413',k===0?7:12);
    for(const [u,v,X,Y] of [[156,304,450,23],[258,245,572,10],[367,217,681,16],[417,220,756,86],[410,264,757,164],[395,298,722,241],[362,334,683,315],[304,374,601,380],[247,390,531,444],[166,401,421,489],[100,415,303,491]]){
      vein('M'+u+' '+v+' Q'+(u+(X-u)*.52)+' '+(v+(Y-v)*.48-24)+' '+X+' '+Y,k===1?10:5.6);
    }
    if(k===1){
      line('M427 87 Q652 -10 770 41 L782 226 Q582 274 427 87',ink,12,ink);
    }else if(k===2){
      for(let i=0;i<4;i++){
        const x=215+i*109,y=190-i*51;
        line('M'+x+' '+(y-62)+'q-23 67 68 188 q-20 -109 14 -188Z',ink,3,ink);
      }
    }
    for(let i=0;i<7;i++){
      const x=443+i*41,y=117+(i-3)*(i-3)*6;
      oval(x,y,14,28,k===0?'#a7e8ff':spot,-.69);oval(x-1,y-7,7,13,'#fff5da',-.69);
    }
    const fringe=[[705,101],[713,159],[684,217],[650,268],[599,323],[546,383],[478,416],[397,444],[314,447],[239,439]];
    fringe.forEach(([x,y],i)=>{
      oval(x,y,17,11,ink,-.81);oval(x,y,11,7,spot,-.81);
      oval(x+9,y+18,4,4,'#fffcec');
      if(i>1)oval(x-46,y-40,8,18,k===2?ink:spot,-.98);
    });
    for(let i=0;i<67;i++){
      let x=rand()*294+16,y=416-x*rand()*.28;
      line('M11 416 L'+x+' '+y,i%2?'#fff5c131':'#140e3f28',1.3);
    }
    grain();
  });
}

function makeButterfly9(T,k=0){
  k=Math.max(0,Math.min(2,k|0));
  const root=new T.Group(),{PI,sin,cos}=Math;
  root.name=['碧蓝凤蝶','橙金斑蝶','浅黄凤蝶'][k];
  const cache=makeButterfly9.assets||(makeButterfly9.assets=[]);
  if(!cache[k]){
    const wing=surfaces9(T),body=surfaces9(T),{orb,tube}=body;
    const ink=[0x12152b,0x251718,0x232436][k],crest=[0x59cfcf,0xf5a035,0xffdd8a][k];
    wing.grid(18,24,(u,v)=>{
      const x=.121*u,z=.081-v*.176;
      const arch=Math.sin(u*PI)*.0055+.002*sin(v*PI*4)*u;
      return [x,arch,z,0xffffff,u,v];
    });
    orb(ink,0,.001,.006,.0088,.009,.018,16,12);
    orb(ink,0,.001,.025,.0081,.0077,.0085,16,10);
    orb(ink,0,-.0004,-.027,.0059,.006,.029,12,10);
    for(let j=0;j<7;j++){
      const z=-.009-.0064*j,r=.0066-.00038*j;
      orb(ink,0,.00015,z,r,r,.0052);
      orb(crest,0,.00075,z+.0016,r*.99,r,.00225,10,5);
    }
    for(const d of [-1,1]){
      orb(0x030511,d*.0063,.0024,.027,.0046,.0057,.0049,12,8);
      orb(0xbceeee,d*.0071,.0061,.029,.00135);
      tube(crest,[[d*.0034,.0062,.019],[d*.0052,.009,.007],[d*.0025,.0061,-.006]],.001);
      const antenna=[];
      for(let i=0;i<10;i++){
        const u=i/9;
        antenna.push([d*(.003+.023*u),.005+.022*u-.005*u*u,.029+.032*u+.004*sin(u*PI)]);
      }
      tube(ink,antenna,.00068);orb(ink,...antenna[9],.00147,.0016,.00335);
      orb(crest,d*.026,.022,.062,.00115);
      for(let j=0;j<3;j++){
        const z=.016-.012*j,Z=.031-.025*j;
        tube(ink,[[d*.003,-.002,z],[d*.011,-.004,z],[d*.018,-.015,Z],[d*.024,-.016,Z-.003]],[.0012,.00095,.00071,.00035],5);
      }
    }
    const map=wingMap9(T,k),wingGeo=wing.finish(),flex=wingGeo.attributes.position.clone();
    for(let i=0;i<flex.count;i++){
      const u=flex.getX(i)/.121,z=flex.getZ(i);
      flex.setY(i,flex.getY(i)+u*u*(.017-.11*z));
    }
    wingGeo.morphAttributes.position=[flex];
    cache[k]=[wingGeo,new T.MeshPhongMaterial({map,side:T.DoubleSide,alphaTest:.44,emissiveMap:map,
      emissive:0x777777,shininess:18,specular:0x26243b}),body.finish(),
      new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:36,specular:0x56504c})];
  }
  const [membrane,paint,shape,body]=cache[k],wings=[];
  const thorax=new T.Mesh(shape,body);root.add(thorax);
  for(const d of [-1,1]){
    const m=new T.Mesh(membrane,paint);m.scale.x=d;m.position.set(.004*d,.004,.003);
    m.castShadow=true;wings.push(m);root.add(m);
  }
  function update(t,energy=0){
    const e=Math.min(1,Math.max(0,energy)),a=t*(28.4+k*2.7)+k*2;
    const rest=.72+.58*sin(t*1.34+k)+.07*sin(t*3.31+k);
    const stroke=.42+.933*sin(a)+.087*sin(2*a-.33);
    const flap=rest+(stroke-rest)*e;
    for(const m of wings){
      const d=m.scale.x;
      m.morphTargetInfluences[0]=-e*.87*cos(a-.24);
      m.rotation.set(.03*e*cos(a+.3),d*(.033+e*.079*cos(a)),d*flap,'ZXY');
    }
    thorax.rotation.x=.035*e*cos(a);
  }
  update(0);return {root,update};
}
