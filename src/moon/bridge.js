// Local coordinates. The junction with the eastern pier is at (0, 22).
function moonHeight12(z){
  const u=Math.max(0,Math.min(1,(20.25-z)/12.55));
  return -.856+u*u*(3-2*u)*.856+.26*Math.sin(u*Math.PI)**2;
}
function makeMoonWalk12(T){
  const root=new T.Group(),{sin,cos,PI,abs}=Math,tmp=new T.Object3D(),bins=new Map();
  const wood=new T.MeshLambertMaterial({emissive:0x201220}),lit=new T.MeshBasicMaterial(),metal=new T.MeshLambertMaterial({emissive:0x533019});
  function shape(n,g,m=wood){bins.set(n,{g,m,a:[]})}
  shape('board',new T.BoxGeometry());shape('trim',new T.BoxGeometry(),metal);shape('light',new T.BoxGeometry(),lit);
  shape('pole',new T.CylinderGeometry(1,1,1,12));shape('cup',new T.CylinderGeometry(.55,1,1,8),metal);
  shape('dot',new T.SphereGeometry(1,12,7),lit);shape('gold',new T.CylinderGeometry(1,1,1,12),lit);
  shape('ring',new T.TorusGeometry(1,.076,5,22),metal);shape('petal',new T.SphereGeometry(1,7,5),lit);
  function part(n,c,x,y,z,a,b,d,i=0,j=0,k=0){
    tmp.position.set(x,y,z);tmp.scale.set(a,b,d);tmp.rotation.set(i,j,k);tmp.updateMatrix();
    bins.get(n).a.push([tmp.matrix.clone(),c])
  }
  const red=0x993f27,blue=0x165450,black=0x482329,glint=0xffce70,green=0x286963;
  const point=(x,y,z,w,c=glint)=>part('dot',c,x,y,z,w,w,w);
  const cvs=document.createElement('canvas');cvs.width=cvs.height=96;
  const g=cvs.getContext('2d'),f=g.createRadialGradient(48,48,0,48,48,48);
  for(const [j,c] of [[0,'#ffffe7'],[.19,'#ffd263ba'],[.55,'#ff812b40'],[1,'#ff682600']])f.addColorStop(j,c);
  g.fillStyle=f;g.fillRect(0,0,96,96);
  const tex=new T.CanvasTexture(cvs),shine=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,opacity:.82,depthWrite:false});
  shape('wash',new T.PlaneGeometry(),shine);
  function lamp(x,y,z,r){
    part('pole',black,x,y+1.63,z,.061,1.54,.061);
    for(const h of [1.22,1.4,1.82,2.42])part('gold',glint,x,y+h,z,.079,.043,.079);
    part('trim',red,x,y+2.52,z,.54,.105,.54);
    for(let i=0;i<2;i++)part('cup',blue,x,y+2.51+i*.1,z,.459-i*.116,.15,.459-i*.116,0,PI/8);
    point(x,y+2.75,z,.082);
    part('gold',r?0xff9954:0xffdf8b,x,y+2.16,z,.24,.575,.24);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      part('pole',black,x+sin(a)*.235,y+2.16,z+cos(a)*.235,.017,.61,.017);
      part('trim',red,x+.218*sin(a),y+2.16,z+.218*cos(a),.105,.105,.028,0,a,PI/4)
    }
    for(const h of [1.85,2.46])part('pole',black,x,y+h,z,.286,.058,.286);
    part('wash',0xffb950,x,y+2.16,z,2.45,2.45,1);
    part('wash',0xff8b42,x,y+.026,z,3.6,4.8,1,-PI/2);
  }
  function rail(x,z,X,Z,n,bridge=false){
    const a=Math.atan2(X-x,Z-z),u=(X-x)/n,v=(Z-z)/n,k=Math.hypot(u,v);
    const h=t=>bridge?moonHeight12(t):0;
    for(let i=0;i<=n;i++){
      const A=x+u*i,B=z+v*i,y=h(B);
      part('board',black,A,y-.94,B,.255,2.08,.255);
      part('board',red,A,y+.59,B,.174,1.09,.174);
      for(let j of [.12,.93,1.11])part('trim',glint,A,y+j,B,.208,.05,.208);
      if((bridge&&i%3===0)||(!bridge&&i===0&&Z===z&&z>0))lamp(A,y,B,i===3);
      else part('cup',glint,A,y+1.198,B,.12,.145,.12);
      if(i===n)continue;
      let dy=h(B+v)-y,b=-Math.atan2(dy,k),l=Math.hypot(dy,k);
      function railpiece(m,c,t,r,w,H,d){
        part(m,c,A+t*u,y+r+t*dy,B+t*v,w,H,d,b,a)
      }
      railpiece('board',red,.5,.92,.131,.124,l);
      railpiece('trim',glint,.5,.991,.14,.029,l);
      railpiece('board',blue,.5,.27,.116,.134,l);
      railpiece('board',black,.5,-.213,.26,.39,l);
      railpiece('trim',glint,.5,-.112,.285,.037,l);
      for(let j of [.13,.216,.34,.66,.784,.87])railpiece('board',red,j,.59,.055,.54,.065);
      for(let j of [.17,.83])railpiece('trim',glint,j,.58,.08,.073,.283);
      part('ring',0xffbc4f,A+.5*u,y+.59+dy/2,B+.5*v,.225,.225,.225,0,a+PI/2);
      railpiece('trim',glint,.5,.59,.063,.102,.103)
    }
  }
  // The deck, piles and the strip of water-lit stone just below the veranda.
  part('board',black,0,-.43,0,17.22,.59,15.37);
  part('board',green,0,-.216,0,17.41,.149,15.53);
  for(let i=0;i<50;i++)part('board',i%3?0xb87649:0xce9060,0,-.101,i*.308-7.546,17.32,.192,.305);
  for(let r of [-1,1]){
    rail(r*8.52,7.56,r*8.52,-7.56,8);
    rail(r*8.52,7.56,r*1.945,7.56,4);
    for(let j of [-1,1]){
      part('trim',glint,r*7.87,-.002,j*5.77,.36,.016,.36,0,PI/4);
      part('ring',glint,r*7.87,.006,j*5.77,.375,.375,.375,PI/2)
    }
  }
  rail(-8.52,-7.56,8.52,-7.56,9);
  for(let j=0;j<40;j++){
    let z=7.70+.31375*(j+.5),y=moonHeight12(z),a=-Math.atan2(moonHeight12(z+.156875)-moonHeight12(z-.156875),.31375);
    part('board',j%2?0xc88d58:0xb87748,0,y-.096,z,3.99,.192,.315,a);
    for(let s of [-1,1])part('trim',0xf2bf68,s*1.635,y+.004,z,.034,.011,.315,a)
  }
  for(let s of [-1,1])rail(s*1.945,7.57,s*1.945,20.25,6,true);
  for(let i=0;i<8;i++){
    let z=8.5+1.49*i,y=moonHeight12(z),a=-Math.atan2(moonHeight12(z+.13)-moonHeight12(z-.13),.26);
    part('ring',glint,0,y+.015,z,.32,.32,.32,PI/2+a);
    for(let r of [-1,1])part('light',0xfbd890,r*.08,y+.023,z,.215,.018,.038,a,r*-PI/4);
  }
  let seed=407;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<33;i++){
    const x=(2.9+rnd()*5.6)*(i%2?1:-1),z=8.63+11*rnd(),y=-1.686,r=.18+.13*rnd();
    part('pole',green,x,y,z,r*1.61,.025,r*1.32,0,rnd()*3);
    for(let j=0;j<8;j++){
      let a=j*.7854;
      part('petal',j%2?0xffb4a4:0xffd299,x+r*.48*sin(a),y+.136,z+r*.48*cos(a),r*.271,r*.65,r*.231,.85,a)
    }
    point(x,y+.2,z,.075,0xfff6b4);
    part('wash',0xff8033,x,y+.045,z,1.8,2.45,1,-PI/2)
  }
  for(const {a,m,g} of bins.values()){
    if(!a.length)continue;
    const mesh=new T.InstancedMesh(g,m,a.length);
    a.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,new T.Color(c))});root.add(mesh)
  }
  return root
}

// A ribbed paper wishing lantern. The luminous silk is drawn once for each wish.
function makeWish12(T,words){
  const root=new T.Group(),{PI,sin,cos}=Math,n=12;root.name='蓬岛愿灯';an.add(root);root.visible=false;
  const silk=document.createElement('canvas');silk.width=1024;silk.height=512;
  const g=silk.getContext('2d'),map=new T.CanvasTexture(silk);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  function paint(i){
    const grad=g.createLinearGradient(0,0,0,512);
    [ ['#b62318','#ffa23b','#fff7b3','#ff7b33','#f05621'],['#7a3153','#ff836e','#fffad6','#ffa13e','#e44238'],['#9a5417','#ffce4f','#fffed7','#ffc257','#cd5124'] ][i].forEach((s,j)=>grad.addColorStop([0,.21,.55,.91,1][j],s));
    g.fillStyle=grad;g.fillRect(0,0,1024,512);g.strokeStyle='#a93b2177';g.lineWidth=4;
    for(let j=0;j<=n;j++){let x=1024*j/n;g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke()}
    for(let j=0;j<6100;j++){g.fillStyle=j%2?'#fffff621':'#92300816';g.fillRect(j*93%1024,256+255*sin(j*j*.28),1+j%5,2)}
    for(let j of [29,44,457,475])g.fillRect(0,j,1024,6);
    for(let x=0;x<=1024;x+=256){
      for(let j of [76,426]){
        g.beginPath();g.arc(x,j,17,0,PI*2);g.stroke();g.beginPath();g.arc(x,j,10,0,PI*2);g.stroke()
      }
      g.font='bold 81px KaiTi,STKaiti,serif';g.textAlign='center';g.fillStyle='#852b20';
      [...words[i]].forEach((s,j)=>g.fillText(s,x,182+j*94))
    }
    map.needsUpdate=true
  }
  const pts=[[.208,-.49],[.268,-.36],[.347,-.065],[.366,.24],[.347,.425],[.281,.50],[.125,.538]].map(([r,y])=>new T.Vector2(r,y));
  const skin=new T.Mesh(new T.LatheGeometry(pts,24),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  root.add(skin);
  function add(geo,c,y){
    const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));o.position.y=y;root.add(o);return o
  }
  for(let [r,y] of [[.21,-.482],[.277,.50],[.127,.531]])add(new T.CylinderGeometry(r,r,.028,24),0x972715,y);
  add(new T.SphereGeometry(.137,16,10),0xffe4a5,-.486).scale.y=.39;
  const flag=add(new T.CylinderGeometry(.012,.025,.267,7),0xfe6526,-.647);
  const mask=document.createElement('canvas');mask.width=mask.height=128;
  const ctx=mask.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64);
  glow.addColorStop(0,'#fff8c7');glow.addColorStop(.38,'#ff922995');glow.addColorStop(1,'#ff6a1000');
  ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);
  const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(mask),blending:T.AdditiveBlending,depthWrite:false,opacity:.74}));
  halo.scale.set(1.6,2.2,1);root.add(halo);
  function frame(t,flying,aspect){
    const k=flying?Math.min(1,t/8):0,r=aspect<1;
    const dist=(r?4.7:3.45)+k*(14+3*k),side=(r?-.128:-.29)+.051*sin(PI*k);
    const y=(r?2.84:2.07)+.083*sin(Kt*2.1)+k*5.74+k*k*7.34;
    root.position.set(126.5+dist*(.707+side*.707),y,-254.11+dist*(-.707+side*.707));
    root.rotation.set(.035*sin(Kt*1.49),-1.1+1.56*k+.11*sin(Kt),.06*cos(Kt*1.72));
    flag.rotation.x=.19*sin(Kt*4.1);halo.material.opacity=.72+.16*sin(Kt*5.37)
  }
  return {root,frame,paint}
}
