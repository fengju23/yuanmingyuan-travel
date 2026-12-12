// The counter is on the shop's negative Z side. Keep the middle of the room open.
function stockShop(T,root,type){
  const {PI,sin,cos}=Math,half=PI/2,turn=2*PI;
  const dark=0x371a17,wood=0x703321,warm=0x994931,gold=0xe8ae55,light=0xffdc8c,cream=0xffe7b5,
    ink=0x253947,lacquer=0xae2829,blue=0x355892,jade=0x3c8676;
  const bolts=[0xc93b48,0x37978e,0xeaa636,0x47568f,0x9f5570,0x718846];
  const accent=[0x215955,0x7b2949,0x992527][type];
  const room=new T.Group();room.name=['茶具与茶柜','锦缎与绣架','宫灯与扎作台'][type];root.add(room);
  // Instance the small pieces by shape and finish. No per-frame updates.
  const shapes=new Map(),scratch=new T.Object3D(),unitY=new T.Vector3(0,1,0);
  const flat=new T.MeshLambertMaterial(),glaze=new T.MeshPhongMaterial({shininess:35,specular:0x484234});
  function shape(key,geo,mat=flat){shapes.set(key,{geo,mat,instances:[]})}
  function turned(key,points,steps,mat=glaze){
    shape(key,new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),steps),mat);
  }
  shape('box',new T.BoxGeometry());
  shape('rod',new T.CylinderGeometry(1,1,1,7,1,true));
  shape('disk',new T.CylinderGeometry(1,1,1,16),glaze);
  shape('ball',new T.SphereGeometry(1,12,7),glaze);
  shape('bead',new T.SphereGeometry(1,7,4),glaze);
  function put(k,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    scratch.position.set(x,y,z);scratch.scale.set(w,h,d);
    if(typeof rx==='number')scratch.rotation.set(rx,ry,rz,'YXZ');
    else scratch.quaternion.copy(rx);
    scratch.updateMatrix();
    shapes.get(k).instances.push([scratch.matrix.clone(),new T.Color(c)]);
  }
  const box=(...a)=>put('box',...a),disk=(c,x,y,z,r,h,a=0)=>put('disk',c,x,y,z,r,h,r,0,0,a);
  const bead=(c,x,y,z,r,b=r,d=r,a=0)=>put('bead',c,x,y,z,r,b,d,0,0,a);
  function rod(c,x,y,z,X,Y,Z,r){
    const v=new T.Vector3(X-x,Y-y,Z-z),len=v.length();
    put('rod',c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len+.002,r,new T.Quaternion().setFromUnitVectors(unitY,v.normalize()));
  }
  function surface(key,w,h,draw,cut=false,glow=0){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const g=cv.getContext('2d');g.lineCap='round';g.lineJoin='round';draw(g,w,h);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:cut,depthWrite:!cut});
    if(glow){mat.emissiveMap=map;mat.emissive.setHex(0xffffff);mat.emissiveIntensity=glow}
    shape(key,new T.PlaneGeometry(),mat);return mat;
  }
  const panel=(key,x,y,z,w,h,rx=0,ry=0,rz=0,c=0xffffff)=>put(key,c,x,y,z,w,h,1,rx,ry,rz);
  function oval(g,x,y,a,b,color,r=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,r,0,turn);g.fill()}
  function bloom(g,x,y,r,n=8){
    g.save();g.translate(x,y);g.scale(r,r);
    for(let j=0;j<3;j++){
      for(let i=0;i<n;i++){
        g.rotate(turn/n);
        g.strokeStyle='#ffdf89';g.lineWidth=.018;g.fillStyle=['#bd543a','#414c60','#e8aa52'][j];
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-.5,.5,0,1);g.quadraticCurveTo(.5,.5,0,0);g.fill();g.stroke();
      }
      g.rotate(PI/n);g.scale(.72,.72);
    }
    oval(g,0,0,.46,.46,'#fff3ae');g.restore();
  }
  // Soft contact shading, lacquer inserts and gilded floral inlays.
  surface('shade',64,64,g=>{
    const f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#160d0aaf');f.addColorStop(.54,'#1a0e065f');f.addColorStop(1,'#1a0e0600');
    g.fillStyle=f;g.fillRect(0,0,64,64);
  },true);
  const shade=(x,y,z,w,d)=>panel('shade',x,y+.003,z,w,d,-half);
  surface('inlay',512,192,(g,w,h)=>{
    g.fillStyle=['#154e4a','#722547','#8d221e'][type];g.fillRect(0,0,w,h);
    g.lineWidth=3;g.strokeStyle='#e9b667';
    for(const b of [8,16])g.strokeRect(b,b,w-2*b,h-2*b);
    for(let i=0;i<2;i++){
      g.save();g.translate(i*w,0);g.scale(i?-1:1,1);
      for(let j=0;j<2;j++){
        g.save();g.translate(0,j*h);g.scale(1,j?-1:1);
        g.strokeRect(24,24,37,37);g.strokeRect(32,32,20,20);g.restore();
      }
      g.beginPath();g.moveTo(35,96);g.bezierCurveTo(85,210,140,20,195,96);g.stroke();
      for(let k=0;k<5;k++)oval(g,68+24*k,101+36*cos(k*.78),20,7,'#e0a556',k%2?-.7:.55);
      bloom(g,109,89,44);g.restore();
    }
    bloom(g,256,96,75,12);
  });
  // A shop-specific painted screen behind each keeper.
  surface('screen',1024,768,(g,w,h)=>{
    const night=type===2;
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,['#e6c990','#f5dcb0','#182646'][type]);sky.addColorStop(.64,night?'#6b4158':'#fff1cd');sky.addColorStop(1,night?'#254859':'#9fc1b1');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    oval(g,687,208,night?137:95,night?137:95,night?'#ffdc79':'#e88a5c');
    for(let i=0;i<4;i++){
      const y=404+i*75;
      g.fillStyle=(night?['#493951','#283456','#1c3646','#0e222a']:['#bfbb97','#80988a','#396e68','#215354'])[i];
      g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=2){
        g.lineTo(x,y+66*sin(x*.011+i*1.15)+24*cos(.033*x+i)-Math.max(0,Math.abs(x-512)-280)*.3+3*cos(x*.46));
      }
      g.lineTo(w,h);g.fill();
    }
    if(night){
      for(let i=0;i<37;i++){
        const x=36+(i*134)%945,y=30+(i*i*17)%430;
        if(Math.hypot(x-687,y-208)<146)continue;
        g.save();g.translate(x,y);g.scale(.3+.03*(i%14),.3+.03*(i%14));
        oval(g,0,0,22,29,'#e8502a');oval(g,0,0,12,24,'#ffb441');g.fillStyle='#ffd683';g.fillRect(-14,21,28,6);g.fillRect(-14,-25,28,6);g.restore();
      }
    }else{
      for(let j=0;j<6;j++){
        const x=310+j*45,y=210-15*j+25*sin(j),r=18-j*1.4;
        g.strokeStyle='#354331';g.lineWidth=4;g.beginPath();g.moveTo(x-r,y-r*.44);g.lineTo(x,y);g.lineTo(x+r,y-r*.66);g.stroke();
      }
      for(const s of [-1,1]){
        g.save();g.translate(512+512*s,0);g.scale(-s,1);g.strokeStyle='#44332a';
        for(let i=0;i<10;i++){
          const x=45+i*29,y=200+21*i+50*cos(i*.82)+(s<0?170:0);
          g.beginPath();g.lineWidth=13-i;g.moveTo(-20,78+(s<0?170:0));g.bezierCurveTo(65,150,56,255,x,y);g.stroke();
          if(type===0){
            for(let k=0;k<18;k++)oval(g,x+k*2,y+22*cos(k*1.2),40,7,k%3?'#386b51':'#5f783d',.42*sin(k));
          }else{
            for(let k=0;k<6;k++)oval(g,x+23*cos(k*PI/3),y+23*sin(k*PI/3),25,14,i%2?'#de6357':'#c53342',k*PI/3);
            oval(g,x,y,11,11,'#ffd584');
          }
        }
        g.restore();
      }
    }
    g.fillStyle=night?'#ffdc89':'#4c332a';g.textAlign='center';g.font='bold 52px KaiTi, STKaiti, serif';
    Array.from(['松风煮茗','花开织锦','万家灯火'][type]).forEach((c,i)=>g.fillText(c,176,89+i*58));
    g.fillStyle='#ac2a21';g.fillRect(159,289,34,36);g.font='24px KaiTi,serif';g.fillStyle='#ffd28a';g.fillText('印',176,316);
    g.lineWidth=6;g.strokeStyle='#d7a65e';g.strokeRect(10,10,w-20,h-20);
  },false,.09);
  box(dark,0,1.98,-4.05,3.58,2.75,.18);
  panel('screen',0,1.98,-3.948,3.42,2.56);
  for(const y of [.64,3.32])box(gold,0,y,-3.92,3.63,.046,.07);
  for(const s of [-1,1])box(gold,s*1.75,1.98,-3.92,.04,2.74,.065);
  // Lacquer counter and Chinese abacus, with a ledger and a stack of coins.
  shade(0,0,-.49,8,2.55);
  box(wood,0,.424,-.55,5.42,.793,1);
  box(warm,0,.816,-.55,5.6,.088,1.10);
  for(const [y,h,c] of [[.071,.14,dark],[.157,.033,gold],[.74,.091,dark],[.782,.017,gold]]){
    box(c,0,y,-.55,5.55,h,1.066);
  }
  for(let i=-2;i<=2;i++)panel('inlay',i*1.061,.445,-.038,.975,.436);
  for(let i=-3;i<3;i++)box(dark,(i+.5)*1.061,.448,-.026,.042,.55,.062);
  const ax=-.685,az=-.356;
  box(dark,ax,.877,az,.548,.034,.334);
  for(const dz of [-.161,-.044,.161])box(warm,ax,.911,az+dz,.545,.029,.02);
  for(const s of [-1,1])box(gold,ax+s*.267,.908,az,.013,.023,.33);
  for(let i=-6;i<=6;i++){
    const x=ax+.04*i;
    rod(gold,x,.902,az-.16,x,.902,az+.16,.004);
    for(let j=0;j<7;j++)bead((i+1)%3?0x3b2018:0xc64328,x,.91,az+(j<2?-.13:-.098)+j*.029+(j>=2&&j<3+(i+6)%4?0:.023),.018,.017,.012);
  }
  box(ink,.419,.89,-.56,.274,.059,.38);box(cream,.419,.889,-.567,.264,.038,.399);box(cream,.482,.922,-.574,.057,.003,.246);
  for(let j=0;j<4;j++)box(light,.305,.923,-.69+.09*j,.04,.005,.008);
  for(let j=0;j<6;j++)disk(gold,.26+.021*cos(j),.865+j*.011,-.259+.016*sin(j),.038,.01);

  // Three kinds of merchandise. A turned ceramic foot and cap, paper label and brass seams.
  if(type===0){
    turned('jar',[[.62,0],[.86,.06],[1,.18],[1,.71],[.9,.82],[.68,.86],[.62,.96]],16);
    for(const [i,name] of ['龙井','碧螺','云雾','茉莉'].entries())surface('tea'+i,96,176,g=>{
      g.fillStyle='#ffe5b2';g.fillRect(0,0,96,176);
      g.strokeStyle='#8d4428';g.lineWidth=4;g.strokeRect(5,5,86,166);
      g.fillStyle='#46352a';g.textAlign='center';g.font='bold 59px KaiTi,STKaiti,serif';
      g.fillText(name[0],48,74);g.fillText(name[1],48,142);
    });
  }
  function caddy(x,y,z,r,n){
    const h=r*2.55,c=[0x37635a,0x974837,0x28495c,0x875545][n%4];
    put('jar',c,x,y,z,r,h,r);
    disk(dark,x,y+.93*h,z,.77*r,.15*h);
    for(const [k,a] of [[.17,1.01],[.72,1.01],[.93,.79]])disk(gold,x,y+k*h,z,r*a,.027*h);
    bead(light,x,y+1.025*h,z,r*.22,r*.14);
    panel('tea'+(n%4),x,y+.446*h,z+r*1.016,r*.677,h*.493);
  }
  if(type===0){
    turned('cup',[[.45,0],[.45,.16],[.76,.28],[1,1],[.91,1],[.7,.3],[.01,.28]],16);
    shape('handle',new T.TorusGeometry(.104,.021,7,20),glaze);
    shape('neck',new T.CylinderGeometry(.024,.046,1,12),glaze);
  }
  function teaSet(x,y,z){
    box(dark,x,y+.025,z,.98,.048,.636);
    for(const s of [-1,1])box(gold,x+s*.456,y+.055,z,.009,.02,.59);
    for(let j=0;j<20;j++)box(0x864429,x+j*.044-.42,y+.054,z,.038,.022,.56);
    const Y=y+.065,X=x-.155,Z=z-.042;
    const clay=0x923928;
    put('ball',clay,X,Y+.145,Z,.193,.143,.17);
    put('handle',clay,X-.187,Y+.158,Z,1,1,1);
    put('neck',clay,X+.193,Y+.202,Z,1,.202,1,0,0,-.83);
    disk(clay,X,Y+.267,Z,.12,.036);disk(gold,X,Y+.282,Z,.119,.009);
    put('ball',clay,X,Y+.286,Z,.111,.039,.111);bead(clay,X,Y+.342,Z,.031);
    for(const [a,b] of [[.21,-.12],[.168,.116],[.363,.033]]){
      disk(blue,x+a,Y+.008,z+b,.098,.015);disk(cream,x+a,Y+.016,z+b,.091,.009);
      put('cup',0xfff3cd,x+a,Y+.02,z+b,.076,.094,.076);
      disk(0xab6027,x+a,Y+.098,z+b,.072,.005);
      disk(blue,x+a,Y+.053,z+b,.061,.009);
    }
  }
  if(type===1){
    surface('satin',256,512,(g,w,h)=>{
      g.fillStyle='#eee3c3';g.fillRect(0,0,w,h);g.strokeStyle='#a9997c';g.lineWidth=2;
      for(let x=-1;x<5;x++)for(let y=-1;y<9;y++){
        g.beginPath();g.moveTo(x*64,y*64+32);g.lineTo(x*64+32,y*64);g.lineTo(x*64+64,y*64+32);g.lineTo(x*64+32,y*64+64);g.closePath();g.stroke();
        if((x+y)%2)continue;
        for(let j=0;j<6;j++)oval(g,x*64+32+10*cos(j*PI/3),y*64+32+10*sin(j*PI/3),10,5,'#fff9e5',j*PI/3);
      }
      const sheen=g.createLinearGradient(0,0,w,0);
      for(let k=0;k<=16;k++)sheen.addColorStop(k/16,k%2?'#37251448':'#ffffff36');
      g.fillStyle=sheen;g.fillRect(0,0,w,h);
      for(const x of [8,17,237,246]){g.fillStyle='#fff7dc';g.fillRect(x,0,3,h)}
    });
    surface('embroidery',256,256,g=>{
      oval(g,128,128,127,127,'#ffedae');oval(g,128,128,119,119,'#175974');
      bloom(g,128,128,109,12);
      g.save();g.beginPath();g.arc(128,128,111,0,Math.PI*2);g.clip();texture13(g,3,17,17,222,222);g.restore();
    },true);
    shape('hoop',new T.TorusGeometry(1,.047,6,32),glaze);
  }
  function bolt(x,y,z,r,len,n){
    const c=bolts[n%bolts.length];
    put('disk',c,x,y,z,r,len,r,half);
    for(const s of [-1,1]){
      put('disk',gold,x,y,z+s*len*.32,r*1.024,len*.04,r*1.024,half);
      put('disk',light,x,y,z+s*len*.505,r*.59,.012,r*.59,half);
      put('disk',dark,x,y,z+s*len*.518,r*.34,.009,r*.34,half);
    }
  }
  function swatch(x,y,z,w,h,n){
    const c=bolts[n%bolts.length];
    disk(c,x,y,z,.081,w+.04,half);
    panel('satin',x,y-h*.5,z+.083,w,h,0,0,0,c);
    for(const d of [.033,.086])box(gold,x,y-h+d,z+.09,w,.018,.008);
    for(const s of [-1,1])box(light,x+s*(w*.5-.02),y-h*.5,z+.089,.012,h,.01);
  }
  if(type===2){
    const contour=[[.47,-.53],[.85,-.39],[1,-.16],[1,.16],[.85,.39],[.47,.53]];
    for(let n=0;n<3;n++){
      const silk=surface('lantern'+n,512,176,g=>{
        const f=g.createLinearGradient(0,0,0,176);
        f.addColorStop(0,['#a31f16','#005854','#be5020'][n]);f.addColorStop(.5,['#ff602a','#54c7b3','#ffca55'][n]);f.addColorStop(1,['#a31f16','#005854','#be5020'][n]);
        g.fillStyle=f;g.fillRect(0,0,512,176);
        g.fillStyle='#ffc36e';for(let k=0;k<16;k++)g.fillRect(k*32,0,1.7,176);
        for(const y of [13,22,151,160])g.fillRect(0,y,512,3);
        for(let j=0;j<4;j++){
          bloom(g,64+j*128,88,39);
          texture13(g,n,128*j+1,25,126,125)
        }
      },false,.62);
      turned('lamp'+n,contour,16,silk);
    }
    shape('tassel',new T.CylinderGeometry(.08,.143,.43,8),flat);
    shape('frame',new T.TorusGeometry(1,.023,5,24),flat);
  }
  function lamp(x,y,z,r,c,n=0,suspend=true){
    const h=r*(n?2.68:1.74);
    put('lamp'+c,0xffffff,x,y,z,r,h,r);
    for(const s of [-1,1]){
      disk(dark,x,y+s*.548*h,z,.578*r,r*.145);
      disk(gold,x,y+s*.58*h,z,.622*r,r*.071);
    }
    if(suspend){
      const base=y-h*.58;
      rod(gold,x,base,z,x,base-.43*r,z,.034*r);
      bead(gold,x,base-.26*r,z,.124*r);
      put('tassel',lacquer,x,base-.676*r,z,r,r*1.4,r);
    }
    return y+h*.58;
  }
  function table(x,z,w,d,h){
    shade(x,0,z,w*1.4,d*1.48);
    box(warm,x,h-.051,z,w,.102,d);
    box(dark,x,h-.119,z,w-.045,.046,d-.045);
    box(gold,x,h-.088,z,w+.005,.012,d+.005);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const X=x+s*(w*.5-.118),Z=z+t*(d*.5-.118);
        box(wood,X,h*.47,Z,.094,h*.94,.094);
        box(dark,X,.052,Z,.125,.104,.125);
      }
      box(wood,x,.205,z+s*(d*.5-.118),w-.235,.055,.063);
    }
  }
  // Display cases flanking the scroll. The stock rests on individual shelves.
  for(const s of [-1,1]){
    const x=s*4.45;
    shade(x,0,-3.64,6,1.6);
    box(0x3e201a,x,1.65,-4.121,4.89,3.18,.081);
    for(let j=-2;j<=2;j++){
      const X=x+1.186*j;
      box(wood,X,1.651,-3.792,.094,3.28,.729);
      for(const y of [.74,3.05])box(gold,X,y,-3.42,.096,.132,.02);
    }
    for(const [j,y] of [.15,.87,1.62,2.37,3.12].entries()){
      box(wood,x,y,-3.784,4.895,.085,.794);box(gold,x,y+.014,-3.38,4.88,.017,.016);
      if(!j)continue;
      for(let k=0;k<4;k++){
        const X=x+(k-1.5)*1.186,Y=y+.044,Z=-3.73;
        if(j===1){
          for(let q=0;q<2;q++){
            box(warm,X,.345+.316*q,-3.769,1.066,.3,.74);
            box(accent,X,.345+.316*q,-3.394,.957,.21,.025);
            disk(gold,X,.345+.316*q,-3.36,.027,.218,half);
          }
        }
        if(j===4)continue;
        if(type===0){
          for(let q=0;q<2;q++)caddy(X+.485*(q-.5),Y,Z,.217,(k+j+(s<0?0:1))%4);
        }else if(type===1){
          if((k+j)%3===1){
            for(let q=0;q<3;q++)bolt(X+(q-1)*.33,Y+.164,Z,.154,.655,q+j);
            for(let q=0;q<2;q++)bolt(X+(q-.5)*.33,Y+.433,Z,.154,.655,q+2+j);
          }else for(let q=0;q<4;q++){
            box(bolts[(q+j+k)%6],X+.016*sin(q),Y+.081+.149*q,Z,.95,.143,.59);
            for(const l of [-1,1])box(gold,X+.303*l,Y+.081+.149*q,Z,.033,.147,.603);
          }
        }else{
          const top=lamp(X,Y+.312,Z,.246,(k+j)%3,0,false);
          rod(gold,X,top,Z,X,y+.709,Z,.013);disk(dark,X,Y+.03,Z,.227,.06);
        }
      }
    }
    box(dark,x,3.222,-3.77,5.02,.13,.89);box(gold,x,3.27,-3.767,5.035,.021,.92);
  }

  if(type===0){
    teaSet(-1.68,.86,-.415);
    for(let k=0;k<3;k++){
      const x=1.024+k*.423,r=[.189,.218,.176][k];
      shade(x,.86,-.479,.59,.53);caddy(x,.86,-.479,r,k);
    }
    turned('vase',[[.42,0],[.64,.09],[1,.38],[.93,.57],[.39,.77],[.31,.93],[.56,1],[.1,1]],18);
    function plum(x,y,z,r){
      put('vase',0xd0ead9,x,y,z,r,2.43*r,r);
      for(const [k,a] of [[.14,.765],[.66,.722],[1,.587]])disk(blue,x,y+2.43*r*k,z,r*a,.092*r);
      for(let i=-2;i<=2;i++){
        const Y=y+2.36*r,X=x+i*1.22*r,H=Y+r*(3.4+cos(i*1.63)),Z=z+.74*r*sin(i*2);
        rod(wood,x,Y,z,X,H,Z,.042*r);
        for(let j=1;j<=3;j++){
          const t=.24+j*.23,X1=x+(X-x)*t,Y1=Y+(H-Y)*t,Z1=z+(Z-z)*t;
          const X2=X1+r*(j%2?-.8:.9);
          rod(wood,X1,Y1,Z1,X2,Y1+.38*r,Z1,.027*r);
          for(let k=0;k<5;k++)bead(i%2?0xffafa2:0xe56560,X2+.15*r*cos(k*turn/5),Y1+.38*r+.15*r*sin(k*turn/5),Z1,.135*r,.122*r);
          bead(light,X2,Y1+.38*r,Z1+.086*r,.088*r);
        }
      }
    }
    plum(2.451,.86,-.57,.155);
    for(const s of [-1,1]){
      const x=5.633*s;
      table(x,.51,2.24,1.42,.811);teaSet(x,.811,.616);plum(x+s*.804,.811,.154,.183);
      for(const q of [-1,1])for(const c of [-1,1]){
        const X=x+.615*c,Z=.51+1.27*q;
        table(X,Z,.61,.565,.45);box(accent,X,.482,Z,.563,.068,.488);
      }
    }
  }else if(type===1){
    for(let j=0;j<3;j++)bolt(.941+j*.408,1.054,-.505,.19,.852,j);
    for(let j=0;j<2;j++)bolt(1.145+j*.408,1.38,-.505,.19,.852,j+1);
    for(let j=0;j<4;j++){
      const x=-1.104-.158*j;
      disk(bolts[j],x,.99,-.34,.066,.208);
      for(const y of [.88,1.1])disk(wood,x,y,-.34,.073,.028);
    }
    const X=-2.05;
    box(wood,X,.893,-.461,.435,.065,.293);box(gold,X,1.16,-.5,.037,.56,.039);
    panel('embroidery',X,1.329,-.398,.659,.659);
    put('hoop',gold,X,1.329,-.391,.33,.33,.33);
    for(const s of [-1,1]){
      const x=s*5.59;
      for(const d of [-1,1]){
        const X=x+d*1.47;
        box(wood,X,.065,-1.437,.29,.13,1.027);
        box(wood,X,1.496,-1.437,.11,2.976,.11);
        bead(gold,X,3.015,-1.437,.094);
      }
      disk(dark,x,2.781,-1.437,.048,3.275,half);
      for(let k=0;k<4;k++)swatch(x+(k-1.5)*.668,2.781,-1.437,.624,2.284+(k%2)*.185,k+(s<0?2:0));
      table(x,1.459,2.85,1.135,.871);
      for(let k=0;k<6;k++)bolt(x+(k-2.5)*.451,1.084,1.46,.21,1,k);
      for(let k=0;k<4;k++)bolt(x+(k-1.5)*.451,1.444,1.46,.21,.906,k+1);
    }
  }else{
    // Lit samples stand on lacquer plinths. Behind them several unfinished frames await paper.
    for(const [x,r,k,n] of [[-2.238,.293,0,0],[-1.483,.202,2,1],[1.265,.228,1,0],[2.041,.324,0,1]]){
      const h=r*(n?2.68:1.74);
      disk(dark,x,.906,-.544,r*.904,.092);disk(gold,x,.94,-.544,r*.91,.019);
      const top=lamp(x,.953+h*.58,-.544,r,k,n,false);
      bead(gold,x,top+.059,-.544,.059);
    }
    for(const s of [-1,1]){
      const x=s*5.593;
      table(x,-1.84,3.004,1.195,.898);
      for(let i=0;i<4;i++){
        const X=x+(i-1.5)*.724;
        if(i%2===0){
          disk(dark,X,.938,-1.829,.255,.08);
          lamp(X,1.265,-1.829,.278,(i+1)%3,0,false);
        }else{
          for(let q=0;q<5;q++)put('frame',0xe1a16a,X,1.239,-1.829,.305,.346,.305,0,PI*q/5);
          for(const q of [-1,1])put('frame',gold,X,1.239+q*.284,-1.829,.176,.176,.176,half);
        }
      }
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        const X=x+(j-1)*1.097,Y=2.171+.314*((j+k*2)%3),Z=-.16+1.385*k;
        const top=lamp(X,Y,Z,.38+.068*((j+k)%2),(j+2*k+(s<0?2:0))%3,(k+j)%2);
        rod(wood,X,top,Z,X,4.31,Z,.014);
      }
    }
  }
  for(const [name,{geo,mat,instances}] of shapes){
    if(!instances.length)continue;
    const mesh=new T.InstancedMesh(geo,mat,instances.length);mesh.name=name;
    for(let i=0;i<instances.length;i++){
      mesh.setMatrixAt(i,instances[i][0]);mesh.setColorAt(i,instances[i][1]);
    }
    mesh.receiveShadow=true;room.add(mesh);
  }
  return room;
}
