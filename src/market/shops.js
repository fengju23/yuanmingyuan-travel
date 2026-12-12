// Street-front workshops. Local +Z faces the street, y = 0 is the finished floor.
function buildShop(T,root,type){
  const {PI,cos,sin,abs}=Math, sides=[-1,1];
  const [name,mark,dye,light,ink,pearl]=[
    ['松风茶庄','茶',0x16574e,0x58a88b,'#0c4039','#87cca2'],
    ['云锦绸庄','绸',0x374470,0x7591b7,'#252956','#c3b1de'],
    ['瑞彩灯坊','灯',0x962e24,0xe27239,'#762118','#ffad53']
  ][type];
  root.name=name;
  const pine=0x56291d,cedar=0x75331f,red=0x962e1b,clay=0xb94f25,brass=0xc98939,
    gold=0xe4b465,reed=0xe8caa0,slate=0x273b43,jade=0x245352;
  const v=(x,y,z)=>new T.Vector3(x,y,z), up=v(0,1,0), obj=new T.Object3D();
  const block=new T.MeshLambertMaterial(),metal=new T.MeshPhongMaterial({shininess:22,specular:0x734426}),
    flat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),tile=flat.clone();
  const parts={box:new T.BoxGeometry(),peg:new T.CylinderGeometry(1,1,1,16),
    rod:new T.CylinderGeometry(1,1,1,6,1,true),bead:new T.SphereGeometry(1,10,6),foot:new T.CylinderGeometry(.71,1,1,16)};
  const batches=new Map(), surfaces=new Map();
  function part(id,c,p,w,h,d,r=0,m=block){
    const key=id+m.id;
    if(!batches.has(key))batches.set(key,{id,m,pieces:[]});
    obj.position.copy(p);obj.scale.set(w,h,d);
    if(typeof r==='number')obj.rotation.set(0,r,0);else obj.quaternion.copy(r);
    obj.updateMatrix();batches.get(key).pieces.push([obj.matrix.clone(),new T.Color(c)]);
  }
  const box=(c,x,y,z,w,h,d,a=0)=>part('box',c,v(x,y,z),w,h,d,a);
  const column=(x,z,y,r,h,c,id='peg')=>part(id,c,v(x,y,z),r,h,r,0,c===gold?metal:block);
  const bead=(p,c,r,ry=r)=>part('bead',c,p,r,ry,r,0,metal);
  function bar(c,a,b,r){
    const d=b.clone().sub(a);
    part('rod',c,a.clone().lerp(b,.5),r,d.length()+.009,r,new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function quad(m,p,q,r,s,tint=0xffffff){
    if(!surfaces.has(m))surfaces.set(m,{pos:[],uv:[],rgb:[],idx:[]});
    const b=surfaces.get(m),i=b.pos.length/3;
    b.pos.push(p.x,p.y,p.z,q.x,q.y,q.z,r.x,r.y,r.z,s.x,s.y,s.z);b.uv.push(0,0,1,0,1,1,0,1);
    b.idx.push(i,i+1,i+2,i,i+2,i+3);
    if(m.vertexColors){const c=new T.Color(tint);for(let i=0;i<4;i++)b.rgb.push(c.r,c.g,c.b)}
  }
  function panel(m,x,y,z,w,h,a=0){
    const pt=(i,k)=>v(x+i*w*.5*cos(a),y+k*h*.5,z-i*w*.5*sin(a));
    quad(m,pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1));
  }
  function mapped(w,h,paint,extra={}){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');g.lineCap='round';g.lineJoin='round';paint(g);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshLambertMaterial({map,side:T.DoubleSide,...extra});
  }
  function oval(g,x,y,rx,ry,c,a=0){g.beginPath();g.ellipse(x,y,rx,ry,a,0,PI*2);g.fillStyle=c;g.fill()}
  function border(g,w,h,p,c,n=3){g.strokeStyle=c;g.lineWidth=n;g.strokeRect(p,p,w-2*p,h-2*p)}
  function medallion(g,x,y,r){
    g.save();g.translate(x,y);g.scale(r,r);
    for(const [size,col] of [[1,'#cb8935'],[.94,'#ffe4a6'],[.89,ink]])oval(g,0,0,size,size,col);
    const n=[7,6,8][type];
    for(let i=0;i<n;i++){
      g.rotate(PI*2/n);oval(g,0,-.48,.145,.374,pearl);oval(g,0,-.345,.075,.225,'#ffd47c');
    }
    oval(g,0,0,.23,.23,'#ef9543');oval(g,0,0,.11,.11,'#ffe4a6');g.restore();
  }
  const sign=mapped(1024,256,g=>{
    g.fillStyle='#241911';g.fillRect(0,0,1024,256);g.fillStyle=ink;g.fillRect(6,6,1012,244);
    for(const [p,n,c] of [[9,11,'#d39243'],[24,3,'#ffe9ad'],[31,2,pearl]])border(g,1024,256,p,c,n);
    for(const x of [63,961])for(const y of [63,193])medallion(g,x,y,28);
    g.textBaseline='middle';g.textAlign='center';g.font='bold 173px brush,KaiTi,STKaiti,serif';
    [...name].forEach((ch,i)=>{
      const x=195+i*211;
      for(const [d,c] of [[6,'#180e08'],[2,'#c9974f'],[0,'#ffe2a4']]){g.fillStyle=c;g.fillText(ch,x+d,139+d)}
    });
  });
  const banner=mapped(256,512,g=>{
    g.fillStyle=ink;g.fillRect(0,0,256,512);g.lineWidth=7;
    for(let x=0;x<256;x+=5){g.fillStyle=x%4?'#fffffc08':'#210d0420';g.fillRect(x,0,2,512)}
    border(g,256,512,10,'#e7ac54',7);border(g,256,512,22,pearl,2);
    for(const y of [77,435])medallion(g,128,y,40);
    oval(g,128,256,94,127,'#ffcb72');oval(g,128,256,87,120,'#ffdf98');
    g.textAlign='center';g.textBaseline='middle';g.font='bold 151px brush,KaiTi,STKaiti,serif';g.fillStyle=ink;g.fillText(mark,128,266);
    for(let x=0;x<246;x+=21){g.fillStyle='#d6a355';g.fillRect(x,496,12,16)}
  });
  const ribbon=mapped(512,64,g=>{
    g.fillStyle=ink;g.fillRect(0,0,512,64);border(g,512,64,3,'#d59842',5);
    border(g,512,64,8,pearl,1.6);
    g.strokeStyle='#e5b864';g.lineWidth=2;g.beginPath();
    for(let i=10;i<501;i++)g.lineTo(i,32+sin(i*.0491)*11);
    g.stroke();
    for(let i=0;i<7;i++){
      const x=64+64*i;
      if(i%2===0)medallion(g,x,32,22);else for(const s of sides)oval(g,x+s*14,32+s*6,14,4,pearl,s*-.33);
    }
  });
  const coffer=mapped(384,384,g=>{
    g.fillStyle=ink;g.fillRect(0,0,384,384);
    for(const [p,c,w] of [[8,'#bb7630',8],[22,pearl,4],[37,'#dc9f4c',3]])border(g,384,384,p,c,w);
    for(const i of sides)for(const k of sides)medallion(g,192+i*124,192+k*124,30);
    medallion(g,192,192,107);
  });
  const timber=mapped(1024,512,g=>{
    g.fillStyle='#412116';g.fillRect(0,0,1024,512);
    for(let j=0;j<32;j++){
      let y=16*j;
      g.fillStyle=['#994c2b','#ad6333','#99502e','#a65a31','#a8582b'][j%5];g.fillRect(0,y,1024,15.1);
      for(let i=0;i<10;i++){
        g.strokeStyle=i%2?'#3d190f38':'#ffa96642';g.lineWidth=.61;g.beginPath();
        for(let x=0;x<=1024;x+=12)g.lineTo(x,y+1.6+i*1.26+.37*sin(.065*x+j+i)+.76*sin(.018*x+2*j));
        g.stroke();
      }
      for(let x=32+(j*133)%214;x<1024;x+=271){
        g.fillStyle='#51281c';g.fillRect(x,y,1,16);
        for(const d of [-4,4])oval(g,x+d,y+8,1,1,'#582a17');
        oval(g,x-28,y+6,11,2,'#582a1739');oval(g,x-28,y+6,6,1,'#52211257');
      }
    }
    const fade=g.createRadialGradient(512,295,38,512,295,558);
    fade.addColorStop(0,'#ffe1a42a');fade.addColorStop(1,'#32130365');g.fillStyle=fade;g.fillRect(0,0,1024,512);
  });
  const paper=mapped(128,256,g=>{
    const fade=g.createRadialGradient(64,127,12,64,127,140);
    fade.addColorStop(0,'#f9d6a0');fade.addColorStop(1,'#a65e30');g.fillStyle=fade;g.fillRect(0,0,128,256);
    for(let i=0;i<128;i+=4){g.fillStyle='#42170b17';g.fillRect(i,0,1,256);g.fillRect(0,i*2,128,1)}
  });
  const end=mapped(96,96,g=>{medallion(g,48,48,47)},{alphaTest:.52});
  const cloth=mapped(1024,96,g=>{
    g.fillStyle=ink;g.fillRect(0,0,1024,96);
    for(let i=0;i<8;i++){
      g.fillStyle=i%2?'#ffedc31a':'#2511362a';g.fillRect(i*128,0,128,96);
      g.fillStyle='#d6aa5a';g.fillRect(i*128,0,3,96);
    }
    for(const n of [3,11,84,92]){g.fillStyle=pearl;g.fillRect(0,n,1024,2)}
    for(let i=0;i<8;i++)medallion(g,64+128*i,48,31);
  });
  for(const m of [sign,banner,paper]){m.emissiveMap=m.map;m.emissive.setHex(0xffd69f)}

  // Framed interior. Leave the central bay fully unobstructed for free movement.
  box(0x917f6b,0,-.433,.25,16.64,.76,9.9);
  box(0xb5a18b,0,-.103,.25,16.67,.14,9.91);
  box(pine,0,-.019,.25,16.58,.032,9.9);
  quad(timber,v(-8.29,0,5.2),v(8.29,0,5.2),v(8.29,0,-4.7),v(-8.29,0,-4.7));
  box(cedar,0,4.39,0,16.14,.18,9.25);
  box(reed,0,2.11,-4.5,16.04,4.2,.16);
  box(cedar,0,.55,-4.5,16.1,1.1,.214);
  for(const x of [-7.9,-5.36,-2.68,0,2.68,5.36,7.9]){
    box(pine,x,4.204,0,.184,.226,9.25);box(brass,x,4.09,0,.068,.019,9.19);
    box(red,x,2.1,-4.49,.177,4.2,.279);
  }
  for(let j=0;j<4;j++){
    const z=j*2.24-3.36;
    for(let i=0;i<6;i++){
      const x=i*2.68-6.7;
      quad(coffer,v(x-1.33,4.294,z-1.11),v(x+1.33,4.294,z-1.11),v(x+1.33,4.294,z+1.11),v(x-1.33,4.294,z+1.11));
    }
    box(cedar,0,4.234,z+1.12,16,.131,.114);
  }
  for(const s of sides){
    const sx=8*s;
    box(reed,sx,2.12,0,.155,4.24,8.99);
    box(pine,sx,.559,0,.197,1.125,9.08);
    for(let j=0;j<8;j++){
      const z=-3.92+j*1.12;
      box(cedar,7.889*s,.6,z,.03,.845,1.017);
      box(0xa8663e,7.871*s,.595,z,.015,.705,.885);
    }
    for(const [y,d,h,c] of [[.134,.296,.153,cedar],[1.14,.26,.125,red],[1.22,.198,.047,brass],[3.63,.277,.185,pine],[4,.319,.49,dye]]){
      box(c,sx,y,0,d,h,9.11);
      box(c,0,y,-4.5,16.06,h,d);
    }
    for(const z of [-2.25,0,2.25])box(red,sx,2.15,z,.279,4.3,.173);
    for(const z of [-2.25,2.25]){
      panel(ribbon,s*7.834,4,z,4.33,.448,-s*PI/2);
      panel(ribbon,s*8.166,4,z,4.33,.448,s*PI/2);
    }
    panel(ribbon,s*4,4,-4.337,7.6,.457);
    panel(ribbon,s*4,4,-4.663,7.6,.457,PI);
    // Framed light wells in the side walls and silk-paper shutters on the frontage.
    for(const z of [-3.36,-1.12,1.12,3.36]){
      for(const d of sides){
        panel(paper,s*(8+d*.085),2.417,z,1.284,1.678,s*d*PI/2);
        for(const k of [-2,-1,0,1,2])box(pine,s*(8+d*.115),2.417,z+k*.322,.062,1.718,k%2?.032:.066);
        for(const k of [-1,-.65,.65,1])box(cedar,s*(8+d*.122),2.417+k*.829,z,.081,.061,1.36);
      }
    }
    box(pine,5.46*s,.59,4.5,5.086,1.17,.21);
    for(const y of [.122,1.137,3.39])box(cedar,5.45*s,y,4.5,5.1,.144,.31);
    for(let j=0;j<4;j++){
      const x=s*(3.588+j*1.23),y=2.249;
      box(cedar,x,.611,4.5,1.134,.799,.254);
      panel(paper,x,y,4.5,1.235,2.148);
      for(const d of sides){
        const z=4.5+d*.048;
        box(dye,x,.618,4.5+d*.134,.962,.628,.036);
        for(const k of sides){
          box(brass,x,.618+k*.259,4.5+d*.156,.859,.024,.026);
          box(brass,x+k*.419,.618,4.5+d*.156,.025,.519,.026);
        }
        bead(v(x,.61,4.5+d*.153),gold,.069);
        for(const i of [-1,1]){
          box(pine,x+i*.592,y,z,.073,2.185,.091);
          box(cedar,x+i*.462,y,z,.043,2.185,.059);
          for(const k of sides){
            bar(cedar,v(x,y+i*.548,z),v(x+.462*k,y,z),.031);
            bar(pine,v(x+k*.461,y+i*.439,z),v(x,y+i*.861,z),.024);
          }
          box(cedar,x,y+i*.871,z,1.167,.064,.078);
        }
        box(cedar,x,y,z,.041,2.17,.069);
        box(cedar,x,y,z,1.174,.049,.069);
        bead(v(x,y,z),gold,.052);
      }
    }
    // Pleated canopies.
    const a=s*3.33,b=s*7.711;
    for(let j=0;j<4;j++){
      const p=j/4,q=(j+1)/4;
      const hem=(x,t)=>v(x,3.55-.505*t-.121*sin(PI*t),4.72+1.265*t);
      quad(flat,hem(a,q),hem(b,q),hem(b,p),hem(a,p),j===0?dye:light);
      for(let i=0;i<=8;i++){
        const x=a+(b-a)*i/8;
        bar(i%2?dye:brass,hem(x,p),hem(x,q),.015);
      }
    }
    panel(cloth,(a+b)/2,2.879,5.985,abs(a-b),.341);
    for(let i=0;i<9;i++){
      const x=a+(b-a)*i/8;
      bar(brass,v(x,2.713,5.98),v(x,2.626,5.98),.014);
      bead(v(x,2.63,5.98),gold,.029,.055);
    }
    for(const x of [a,b])bar(cedar,v(x,2.69,4.61),v(x,3.022,5.98),.039);
    box(cedar,(a+b)/2,3.04,5.991,abs(a-b)+.145,.063,.079);
  }
  // Stone plinths, turned posts and multi-layer bracket arms.
  for(const s of sides)for(const xx of [3.02,7.92])for(const z of [-4.49,4.49]){
    const x=xx*s;
    for(const [y,r,h,c,id] of [
      [.062,.219,.12,0x98806b],[.185,.215,.144,0xd3bc9a,'foot'],[.261,.166,.057,0x7d5733],
      [.313,.157,.05,gold],[1.959,.145,3.267,red],[.413,.149,.028,brass],
      [3.379,.16,.046,gold],[3.52,.19,.16,dye],[3.63,.206,.071,light],[3.673,.183,.031,gold]
    ])column(x,z,y,r,h,c,id);
    const f=Math.sign(z);
    for(let i=0;i<4;i++){
      const w=.54+i*.192,h=3.781+i*.159,b=z+i*f*.184,d=.498+i*.414;
      box(i%2?dye:jade,x,h,b,w,.122,d);
      box(gold,x,h-.051,b,w+.009,.021,d+.029);
      for(const k of sides){
        box(i%2?clay:cedar,x+k*(w/2-.103),h+.088,b+f*(d/2-.14),.163,.121,.284);
      }
    }
    if(z>0)for(let i=0;i<3;i++){
      const p=v(x,3.09+i*.094,4.524),q=v(x+s*(xx===3.02?1:-1)*(.48+i*.124),3.581,4.524);
      bar(i===1?gold:red,p,q,.043);
    }
  }
  box(cedar,0,3.88,4.49,16.21,.89,.275);
  box(pine,0,3.476,4.49,16.28,.092,.337);
  for(const s of sides){
    box(brass,0,3.54,4.49+s*.139,16.12,.031,.076);
    for(const x of [-5.47,0,5.47])panel(ribbon,x,3.832,4.49+s*.142,abs(x)>0?4.49:5.74,.499);
    box(pine,0,4.242,s*4.49,16.45,.195,.494);
    box(cedar,0,4.674,s*4.49,16.031,.756,.134);
    for(let j=-6;j<=6;j++)box(pine,j*1.26,4.68,s*4.49,.117,.765,.209);
    const hook=v(s*8.96,4.9,5.76),end=hook.clone().add(v(s*.583,0,-.147));
    bar(cedar,v(s*7.977,4.76,4.491),hook,.064);
    bar(brass,hook.clone().add(v(-s*.583,0,.147)),end,.041);
    bead(end,gold,.079);
    for(const k of sides)bar(pine,v(s*8.96+k*.387,4.895,5.76-k*s*.098),v(s*8.96+k*.387,5.327,5.76-k*s*.098),.021);
  }
  box(pine,0,4.011,5.239,4.576,1.214,.201);
  for(const x of [-1.74,1.74])box(cedar,x,4.37,4.874,.112,.379,.9);
  panel(sign,0,4.011,5.345,4.445,1.111);
  for(const s of sides)box(brass,0,4.011+s*.583,5.333,4.59,.043,.038);

  // Swept gable silhouette, individual half-round tile runs and carved drip ends.
  const H=[2.67,3.19,2.93][type], slices=72, rows=12;
  const pitch=(u,t,s,dy=0)=>{
    const x=u*(8.97+.747*t),rise=H*(1-t)**1.83;
    const sweep=Math.pow(abs(u),7)*(.203+.86*t**3.04);
    return v(x,4.896+rise+sweep+dy,s*t*6.36);
  };
  for(const s of sides){
    for(let j=0;j<slices;j++){
      const a=j*2/slices-1,b=(j+1)*2/slices-1,u=(a+b)/2;
      for(let i=0;i<rows;i++){
        const p=i/rows,q=(i+1)/rows;
        const point=(f,n)=>pitch(u+.0063*cos(n),f,s,.004+.063*sin(n));
        quad(tile,pitch(a,p,s),pitch(a,q,s),pitch(b,q,s),pitch(b,p,s),[0x39505b,0x435760,0x40545d][(i+j)%3]);
        for(let k=0;k<4;k++){
          const h=k*PI/4,l=h+PI/4;
          quad(tile,point(p,h),point(p,l),point(q,l),point(q,h),i%2?0x55717a:0x506a75);
        }
        if(i>7||j<7||j>=slices-7){
          quad(flat,pitch(a,p,s,-.212),pitch(a,q,s,-.212),pitch(b,q,s,-.212),pitch(b,p,s,-.212),j%2?0x722817:0x682617);
          if(j%2===0)bar(cedar,pitch(u,p,s,-.241),pitch(u,q,s,-.241),.056);
        }
      }
      quad(flat,pitch(a,1,s,-.212),pitch(a,1,s,.008),pitch(b,1,s,.008),pitch(b,1,s,-.212),slate);
      const c=pitch(u,1,s,-.033);
      panel(end,c.x,c.y,c.z+s*.006,.186,.186);
      bar(gold,pitch(a,1,s,-.183),pitch(b,1,s,-.183),.021);
      bar(dye,pitch(a,1,s,-.254),pitch(b,1,s,-.254),.054);
      if(j%2===0)bar(red,pitch(u,.77,s,-.264),pitch(u,.985,s,-.264),.054);
    }
    for(let j=0;j<rows;j++){
      const p=j/rows,q=(j+1)/rows;
      for(const d of sides){
        const gable=t=>v(d*8,Math.max(4.3,pitch(d*.902,t,s,-.05).y),s*t*6.36);
        const a=gable(p),b=gable(q);
        if(j<9){
          quad(flat,v(a.x,4.288,a.z),v(b.x,4.288,b.z),b,a,reed);
          bar(pine,v(d*8.03,4.28,a.z),v(d*8.03,a.y,a.z),.056);
        }
        for(const [c,dy,w] of [[slate,.039,.126],[brass,.155,.021],[dye,-.196,.124],[gold,-.294,.034]]){
          bar(c,pitch(d,p,s,dy),pitch(d,q,s,dy),w);
        }
        if(j>8){
          const tip=pitch(d,p,s,.161);
          bead(tip,brass,.12,.146);bead(tip.clone().add(v(0,.149,0)),gold,.077);
        }
      }
    }
    for(const d of sides){
      const tip=pitch(d,1,s,.103),fin=v(d*9.865,tip.y+.277,s*6.405);
      bar(slate,tip,fin,.088);bead(fin,gold,.072,.114);
      bar(brass,v(d*9.525,tip.y-.465,s*6.265),v(d*9.525,tip.y-.86,s*6.265),.012);
      column(d*9.525,s*6.265,tip.y-.89,.101,.138,brass,'foot');
      bead(v(d*9.525,tip.y-.983,s*6.265),gold,.033);
    }
  }
  for(let j=0;j<32;j++){
    const a=j/16-1,b=(j+1)/16-1;
    for(const [y,w,c] of [[.044,.206,slate],[.249,.076,jade],[.326,.026,gold]]){
      bar(c,pitch(a,0,1,y),pitch(b,0,1,y),w);
    }
  }
  for(const s of sides){
    const end=pitch(s,0,1,.219);
    let p=end;
    for(let i=1;i<=7;i++){
      const a=i*PI/8,q=end.clone().add(v(.382*s*sin(a),.418*(1-cos(a)),0));
      bar(slate,p,q,.171-.015*i);p=q;
    }
    bead(p,gold,.081,.106);bead(end.clone().add(v(0,.443,0)),brass,.132);
  }
  for(const [m,data] of surfaces){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(data.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
    if(data.rgb.length)g.setAttribute('color',new T.Float32BufferAttribute(data.rgb,3));
    g.setIndex(data.idx);g.computeVertexNormals();
    const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.castShadow=m===tile;
    root.add(mesh);
  }
  for(const {id,m,pieces} of batches.values()){
    const mesh=new T.InstancedMesh(parts[id],m,pieces.length);
    pieces.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint)});
    mesh.receiveShadow=true;mesh.castShadow=id==='box'||(id==='peg'&&m===block);root.add(mesh);
  }

  // Swaying shop banners face approaching visitors from either side.
  const clothGeo=new T.PlaneGeometry(1.04,2.02,1,6).translate(0,-1.01,0);
  const flags=new T.InstancedMesh(clothGeo,banner,2);root.add(flags);flags.frustumCulled=false;
  const skin=mapped(512,256,g=>{
    const shade=g.createLinearGradient(0,0,0,256);
    for(const [k,c] of [[0,'#6e1b0f'],[.215,'#e13513'],[.5,'#ff8838'],[.815,'#e23710'],[1,'#8c200d']])shade.addColorStop(k,c);
    g.fillStyle=shade;g.fillRect(0,0,512,256);
    for(let i=0;i<24;i++){g.fillStyle='#ffdd7a81';g.fillRect(i*512/24,0,1.7,256)}
    for(let i=0;i<4;i++)medallion(g,i*128+64,128,44);
    g.fillStyle='#ffd16b';for(const y of [14,29,221,236])g.fillRect(0,y,512,4);
  });
  skin.emissiveMap=skin.map;skin.emissive.setHex(0xffc882);
  const anchors=[[-2.913,4.566,5.774,1],[2.913,4.566,5.774,1]];
  for(const s of sides)for(const x of [4.438,6.687])anchors.push([s*x,4.608,5.546,.63]);
  function turned(m,profile){
    const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24);
    const mesh=new T.InstancedMesh(geo,m,anchors.length);mesh.frustumCulled=false;
    root.add(mesh);return mesh;
  }
  const chandeliers=[
    turned(skin,[[.147,-1.228],[.246,-1.179],[.298,-1.09],[.337,-.967],[.339,-.813],[.308,-.678],[.265,-.583],[.166,-.526]]),
    turned(new T.MeshLambertMaterial({color:0xdd9b3d}),[[.023,-1.514],[.038,-1.476],[.017,-1.431],[.018,-1.333],[.169,-1.29],[.166,-1.217],[.12,-1.205],[.12,-.543],[.179,-.536],[.175,-.474],[.094,-.426],[.014,-.372],[.011,.101]]),
    turned(new T.MeshLambertMaterial({color:0xc72d17}),[[.061,-1.762],[.043,-1.581],[.027,-1.491]])
  ];
  function animate(time=0,season=0,wind=.23,night=0){
    const sway=.014+.118*wind;
    tile.color.setScalar(season===3?1.64:1);tile.emissive.setHex(season===3?0x869698:0);
    tile.emissiveIntensity=1-night*.91;
    skin.emissiveIntensity=.28+night*(1.52+.061*sin(time*2.712+type));
    banner.emissiveIntensity=.081+night*.482;sign.emissiveIntensity=.18+night*.892;
    paper.emissiveIntensity=.147+night*(.778+.024*sin(time*1.709+type*.9));
    anchors.forEach(([x,y,z,size],i)=>{
      obj.position.set(x,y,z);obj.scale.setScalar(size);
      obj.rotation.set(sway*.49*cos(time*1.69+i),.18*sin(time*.72+i),sway*sin(time*2.01+type+i));
      obj.updateMatrix();for(const mesh of chandeliers)mesh.setMatrixAt(i,obj.matrix);
    });
    for(const mesh of chandeliers)mesh.instanceMatrix.needsUpdate=true;
    for(let i=0;i<2;i++){
      const s=sides[i];obj.scale.set(1,1,1);obj.position.set(s*8.96,4.906,5.76);
      obj.rotation.set(.84*sway*cos(time*1.808+i),s*.247,sway*sin(time*2.31+i),'YXZ');
      obj.updateMatrix();flags.setMatrixAt(i,obj.matrix);
    }
    flags.instanceMatrix.needsUpdate=true;
  }
  animate();
  return animate;
}
