// Bespoke painted silk. Each garment uses a different band of the same atlas.
// The lower corner stays white so jewellery and skin share the joint batches.
function silk7(T,role,pal){
  if(typeof document==='undefined')return null;
  const [coat,dark,pale,skirt,petal,band]=pal,TAU=2*Math.PI;
  const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=1024;
  const c=sheet.getContext('2d'),col=k=>'#'+k.toString(16).padStart(6,'0');
  const gold='#ffcf7b',ivory='#fff3ce',copper='#bc783d';
  c.fillStyle='#fff';c.fillRect(0,0,1024,1024);c.lineCap='round';
  function dot(x,y,w,h,ang,ink){
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,ang,0,TAU);c.fill()
  }
  function path(pts,ink,r=2){
    c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===2?c.lineTo(...p):p.length===4?c.quadraticCurveTo(...p):c.bezierCurveTo(...p);
    c.strokeStyle=ink;c.lineWidth=r;c.stroke()
  }
  function scroll(x,y,s,ink){
    c.save();c.translate(x,y);c.scale(s,s);
    path([[-24,6],[-7,4,12,6,15,-5],[20,-18,-4,-24,-5,-9],[-6,1,8,-2,6,-8]],ink,2.4);
    path([[0,11],[10,8,22,9,25,3],[31,-5,18,-8,19,-1]],ink,2.3);
    c.restore()
  }
  function flower(x,y,r,tone,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    for(let k=0;k<5;k++){
      c.rotate(TAU/5);dot(0,r*.62,r*.355,r*.54,0,tone);
      path([[0,0],[-.04*r,r*.4],[.03*r,r*.69]],gold,r*.07);
    }
    dot(0,0,r*.26,r*.26,0,copper);
    for(let k=0;k<7;k++){c.rotate(TAU/7);dot(0,r*.22,r*.079,r*.079,0,ivory)}
    c.restore()
  }
  function sprig(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    path([[-54,58],[-25,54,1,22,21,-33],[26,-51,46,-54,42,-65]],gold,2.5);
    path([[-6,23],[-11,3,-40,0,-31,-34]],gold,2);
    path([[5,3],[43,13,41,-18,56,-21]],gold,1.9);
    for(let j=0;j<5;j++){
      let xx=14-j*11,yy=-25+j*18;
      dot(xx-5,yy-7,5,12,-.54,col(pale));dot(xx+11,yy,11,4.8,-.39,gold);
    }
    flower(-30,-29,14,ivory,.14);flower(-8,2,23,col(petal),-.38);flower(22,-36,18,col(petal),.63);
    flower(48,-12,10,ivory,0);flower(-28,40,10,ivory,.34);
    c.restore()
  }
  function tangFlower(x,y,r,angle,tip='#ffe5d8'){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r/25,r/25);
    const bloom=c.createLinearGradient(0,3,0,25);
    bloom.addColorStop(0,'#c34c53');bloom.addColorStop(.47,'#f49898');bloom.addColorStop(.87,tip);bloom.addColorStop(1,'#fff1d8');
    for(let j=0;j<5;j++){
      c.rotate(TAU/5);
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-25,13,-13,30,0,23);
      c.bezierCurveTo(14,30,21,11,0,0);c.fillStyle=bloom;c.fill();
      c.strokeStyle='#f3c196';c.lineWidth=1.2;c.stroke();
      path([[0,2],[-6,8,-6,15,-4,18]],'#fff9e990',1.2);
      path([[1,4],[6,11,6,15,5,20]],'#b03b4a59',.9)
    }
    dot(0,0,6,6,0,'#c6753b');
    for(let k=0;k<9;k++){
      c.rotate(TAU/9);path([[0,1],[1,6],[2,k%2?10:8]],'#fcd07e',.95);
      dot(2,k%2?10:8,1.8,1.4,0,'#fff4b8')
    }
    c.restore()
  }
  function crabapple(x,y,s,a,flip=1){
    c.save();c.translate(x,y);c.scale(s*flip,s);c.rotate(a);
    const branch=[[-52,48],[-5,35,-34,9,11,-24],[28,-41,21,-65,55,-74]];
    path(branch,'#266356',4);path(branch,'#eec989',2);
    path([[-12,19],[-63,-13,-49,-14,-63,-40]],'#f7dfab',2);
    path([[1,-13],[35,-19,37,16,72,-8]],'#e7b268',2);
    for(const [u,v,q] of [[-20,29,-2.54],[-31,19,.82],[22,-40,.91],[24,-42,-.86],[0,5,2.86],[44,1,2.28],[-50,-14,-1.36],[53,-68,1.4]]){
      c.save();c.translate(u,v);c.rotate(q);
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-21,-17,0,-39);c.quadraticCurveTo(17,-22,0,0);c.fillStyle='#8fc4a7';c.fill();
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(17,-22,0,-39);c.fillStyle='#367e6b';c.fill();
      path([[0,0],[-2,-11,1,-28],[0,-37]],'#ffdf9a',1.3);c.restore()
    }
    tangFlower(13,-23,28,.8);tangFlower(-42,-15,20,-.5);tangFlower(50,-3,14,.7,'#ffc3b9');
    dot(53,-72,7,11,.7,'#ffada8');dot(-62,-39,6,10,-.47,'#ffd1c3');
    c.restore()
  }
  function tangClasp(x,y){
    c.save();c.translate(x,y);
    for(let j=0;j<4;j++){
      c.rotate(TAU/4);path([[0,3],[22,2,6,21,0,14],[-12,2,-3,-5,2,-7]],'#864e3e',4);
      path([[0,3],[22,2,6,21,0,14],[-12,2,-3,-5,2,-7]],'#ffcd7a',2.2)
    }
    dot(0,0,6,6,0,ivory);dot(0,0,4,4,0,'#38a792');c.restore()
  }
  function fabric(y,h,base,tint,n){
    c.save();c.beginPath();c.rect(0,y,1024,h);c.clip();
    let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,col(base));g.addColorStop(.6,col(tint));g.addColorStop(1,col(base));
    c.fillStyle=g;c.fillRect(0,y,1024,h);
    if(role===0){
      const lustre=c.createLinearGradient(0,y,0,y+h);
      for(const [s,t] of [[0,'#123c4057'],[.29,'#fff7ce25'],[.51,'#19695717'],[.82,'#ecffdd36'],[1,'#192b3d36']])lustre.addColorStop(s,t);
      c.fillStyle=lustre;c.fillRect(0,y,1024,h);
      c.globalAlpha=.06;
      for(let i=y;i<y+h;i+=4)path([[0,i],[1024,i]],(i-y)%8?ivory:'#312338',.87)
    }
    c.globalAlpha=.11;
    for(let j=0;j<1024;j+=4){
      path([[j,y],[j,y+h]],j%8?ivory:'#312338',.72);
    }
    c.globalAlpha=.135;
    for(let j=-24;j<h+32;j+=40)for(let i=0;i<1024;i+=64)scroll(i+(j+24)%80*.8,y+j,.75,ivory);
    for(let j=0;j<n;j++){
      const k=1024/n,x=k*j;g=c.createLinearGradient(x,0,x+k,0);
      g.addColorStop(0,'#100c2300');g.addColorStop(.3,'#fff7bcd4');g.addColorStop(.8,'#17102ef3');g.addColorStop(1,'#20102000');
      c.fillStyle=g;c.fillRect(x,y,k+.3,h)
    }
    c.restore()
  }
  function edging(y,h){
    c.fillStyle=col(dark);c.fillRect(0,y,1024,h);
    for(const dy of [2,6,h-5,h-2]){c.fillStyle=dy===6||dy===h-5?col(pale):gold;c.fillRect(0,y+dy,1024,2)}
    for(let i=0;i<1024;i+=64){scroll(i+16,y+h*.54,.63,gold);dot(i+42,y+h*.5,3,5,.4,col(petal))}
  }
  fabric(0,350,skirt,role===0?0xb1e0c8:role===1?0x304768:0xb83031,28);
  edging(298,44);
  if(role===0){
    for(let j=0;j<8;j++){
      const x=(j+.5)*128;
      crabapple(x,j%2?221:245,j%2?1.04:.79,.10,j%2?1:-1);
      tangClasp(x-64,319);
      scroll(x-52,151+(j%2)*42,.58,'#fff6c2c9')
    }
  }else
  for(let j=0;j<12;j++){
    const x=(j+.5)*1024/12;
    if(role!==1)sprig(x,238,.69);
    else scroll(x,264,1.22,gold);
  }
  fabric(360,275,coat,band,15);
  if(role===0){
    crabapple(455,482,.85,-.33);crabapple(598,491,.59,.12,-1);
    crabapple(87,491,.78,.28,-1);crabapple(923,483,.70,.15)
  }else if(role!==1){sprig(421,532,1.06);sprig(604,525,.61);sprig(963,541,.84);sprig(57,530,.67)}
  fabric(646,196,coat,band,9);
  edging(795,41);
  for(let j=0;j<8;j++){
    const x=(j+.5)*128;
    if(role===0)crabapple(x,737,.73,.18,j%2?1:-1);
    else if(role!==1)sprig(x,746,.72);
    else scroll(x,761,1.05,gold)
  }
  fabric(848,115,dark,band,24);
  for(let j=0;j<12;j++){
    let x=(j+.5)*1024/12;
    if(role===0){
      scroll(x,883,.97,'#f7d38d');
      if(j%2)tangFlower(x,922,18,.6);else tangClasp(x,922)
    }else{scroll(x,888,1.08,gold);if(role!==1)flower(x,926,12,j%2?col(petal):ivory,.5)}
  }
  if(role===0){
    // Leave the last strip white for the joint atlas and jewellery.
    const shine=c.createLinearGradient(0,0,1024,0);
    for(let j=0;j<=16;j++)shine.addColorStop(j/16,j%2?'#eafce31a':'#0d313029');
    c.fillStyle=shine;c.fillRect(0,0,1024,963)
  }
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  return map
}
