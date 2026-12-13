// Shared painted carpentry. Geometry is batched once on approach.
function buildSkyHall(T,root,ways,image){
  const {base,upper,start,end,steps}=skySite;
  const craft=gardenCraft(T),{V,batch,ball,tube,stone,grey,pale,red,wood,dark,green,gold,glow}=craft;
  const b=batch(),f=batch(),lantern=batch(),{abs,PI,max,ceil}=Math;
  const jade=0x25615a,blue=0x203f4c,ochre=0xc48d44,brick=0x843125,cream=0xefe0bf;
  const post=(x,z,y,h,r,c)=>b.add(tube,c,x,y+h/2,z,r,h,r);
  const beam=(x,z,y,long,side,h,d,c)=>b.box(c,x,y,z,side?d:long,h,side?long:d);
  const roof=[];
  function lamp(x,z,y){
    post(x,z,y-.36,.36,.024,dark);
    lantern.add(ball,0xe89d48,x,y-.566,z,.209,.268,.209);
    for(const o of [.32,.812])post(x,z,y-o,.06,.124,bronze);
    post(x,z,y-1.038,.23,.028,red);
  }
  const bronze=0x89522d;
  function rail(x,z,a,c,y,marble=false){
    const length=Math.hypot(x-a,z-c),count=ceil(length/1.66),k=marble?pale:red;
    for(const [h,r,col] of [[.849,.061,k],[.185,.063,marble?stone:wood],[.621,.035,k],[.762,.017,marble?stone:gold]]){
      b.rod(col,V(x,y+h,z),V(a,y+h,c),r);
    }
    for(let j=0;j<=count*4;j++){
      const t=j/(count*4),u=x+(a-x)*t,v=z+(c-z)*t;
      if(j%4===0){
        b.box(k,u,y+.462,v,.144,.924,.144);
        b.box(marble?cream:ochre,u,y+.915,v,.176,.057,.176);
        f.add(ball,marble?pale:gold,u,y+.993,v,.073,.098,.073);
      }else f.box(k,u,y+.395,v,.06,.44,.06);
    }
  }
  // Sandstone path from the old garden to the two open entrances.
  for(let i=0;i<16;i++)for(const x of [0,-6]){
    const y=.11+.07*(i+.5)/16,z=14+9.5*(i+.5)/16;
    b.box(i%2?stone:0xb5ad99,x,y-.185,z,x?2.96:3.32,.37,.589);
    for(const s of [-1,1])b.box(grey,x+s*(x?1.47:1.65),y-.068,z,.171,.15,.591);
  }
  for(let i=-6;i<=6;i++)b.box(stone,i*1.16,.033,25.2,1.151,.293,3.42);
  for(const s of [-1,1])for(let i=0;i<22;i++){
    const x=s*(7.54+12.8*(i+.5)/22),y=skyPath(x);
    b.box(i%2?stone:0xafa696,x,y-.338,24.77,.58,.676,2.46);
    for(const z of [23.6,25.94])b.box(grey,x,y-.079,z,.582,.177,.164);
  }
  for(let j=0;j<6;j++){
    const y=.34+j*.16,z=26.9+.35*(j+.5);
    b.box(grey,0,y/2-.15,z,18,y+.3,.356);
    b.box(j%2?stone:pale,0,y-.049,z-.006,18.02,.098,.349);
    for(const x of [-8.88,-4.46,4.46,8.88])b.box(stone,x,y+.055,z,.262,.131,.357);
  }
  b.box(stone,0,.013,32,17.93,1.82,6);
  for(let i=-3;i<=3;i++)for(const z of [35.5,39.8,43.56]){
    const x=i*2.87;
    post(x,z,-2,2.96,.219,wood);post(x,z,.45,.171,.285,bronze);
    b.box(wood,x,.794,z,.65,.311,.64);
  }
  b.box(wood,0,base-.18,36.5,18,.314,15);
  for(let i=0;i<50;i++)b.box([0xa46a42,0xa76d42,0xa06539][i%3],0,base-.014,29.15+i*.30,18,.032,.296);
  // The upper deck is split around a full-length stairwell.
  for(const [x,w,z,d] of [[1.79,13.14,35.62,12.5],[-7.79,1.14,35.62,12.5],[-6,2.44,39.44,4.86],[-6,2.44,29.73,.72]]){
    b.box(blue,x,upper-.21,z,w,.393,d);
    b.box(ochre,x,upper-.297,z,w+.03,.033,d+.04);
    const count=ceil(d/.3);
    for(let i=0;i<count;i++)b.box(i%2?0xae7144:0xb57b50,x,upper-.017,z+d*((i+.5)/count-.5),w,.035,d/count-.004);
  }
  for(let i=0;i<steps;i++){
    const y=base+(upper-base)*(i+1)/steps,z=start+(end-start)*(i+.5)/steps;
    b.box(wood,-6,(base+y)/2,z,2.456,y-base,.303);
    b.box(i%2?0xa06133:0xb37240,-6,y-.026,z-.02,2.46,.052,.317);
    f.box(ochre,-6,y-.028,z-.178,2.29,.031,.029);
    if(i%3===0||i===steps-1)for(const x of [-7.16,-4.84]){
      post(x,z,y-.071,1.02,.064,brick);
      post(x,z,y+.79,.085,.087,gold);
    }
  }
  for(const x of [-7.16,-4.84])for(const [dy,r,col] of [[.94,.067,red],[.521,.04,green],[.86,.018,gold]]){
    b.rod(col,V(x,base+dy+.11,start),V(x,upper+dy+.09,end),r);
  }
  for(const s of [-1,1]){
    rail(s*8.88,29.2,s*8.88,41.18,base);
    rail(s*8.23,29.55,s*8.23,41.73,upper,true);
    rail(s*8.88,43.86,s*1.475,43.86,base);
    for(const z of [29.55,41.73])rail(s*8.23,z,0,z,upper,true);
  }
  // Short landing below the centre of the waterside parapet.
  for(let j=0;j<6;j++){
    const h=base-.17*(j+1),z=44+.342*(j+.5);
    b.box(wood,0,h-.156,z,3.19,.284,.349);
    b.box(0xad673b,0,h-.032,z,3.22,.064,.339);
    for(const s of [-1,1])b.box(stone,1.477*s,h+.047,z,.275,.118,.349);
  }
  for(const s of [-1,1]){
    const x=s*1.475;
    for(const [y,c,r] of [[.83,red,.061],[.76,gold,.02],[.33,green,.041]])
      b.rod(c,V(x,base+y,43.87),V(x,.121+y,46.12),r);
    for(const j of [0,1,2])post(x,43.87+1.125*j,base-.51*j-.24,1.11,.081,red);
    rail(x,46.12,x,48.31,.12);
    post(x,46.15,-2.1,2.07,.122,wood);post(x,48.29,-2.1,2.07,.122,wood);
  }
  b.box(wood,0,-.047,47.25,3.18,.261,2.419);
  for(let i=0;i<9;i++)b.box(i%2?stone:pale,0,.094,46.19+.269*i,3.23,.052,.263);
  b.box(stone,0,.19,48.346,3.19,.168,.183);
  // A cluster of lotus leaves flanks the landing; the lake surface is at -.65.
  const pads=batch(),blooms=batch(),seedHeads=batch();
  for(const [x,z,phase] of [[-2.54,47.6,2],[2.87,48.1,1],[-1.45,50.1,4],[2.12,50.6,3]]){
    for(let k=0;k<8;k++){
      const a=k*2.4+phase,r=.37*Math.sqrt(k),size=.22+.058*(k%3);
      const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      pads.add(ball,[0x4f804c,0x6c933d,0x51855c][k%3],u,-.575+k*.009,v,size,.037,size*.9);
      for(let n=0;n<6;n++)pads.rod(0x96ad5f,V(u,-.54+k*.009,v),V(u+.83*size*Math.cos(n),-.555+k*.009,v+.77*size*Math.sin(n)),.006);
    }
    for(let k=0;k<2;k++){
      const u=x+k*.59,v=z+k*.37,h=-.116+.067*Math.sin(phase*4+k);
      pads.rod(green,V(u,-.68,v),V(u,h,v),.017);
      for(let j=0;j<14;j++){
        const a=j*2.4,r=j<7?.13:.067,dim=j<7?.175:.115;
        const v1=V(Math.cos(a),j<7?.63:1.77,Math.sin(a)).normalize();
        blooms.add(ball,[0xffc5b1,0xf89198,0xffe2c4][j%3],u+Math.cos(a)*r,h+.049,v+Math.sin(a)*r,
          dim*.44,dim,dim*.38,new T.Quaternion().setFromUnitVectors(craft.up,v1));
      }
      blooms.add(ball,gold,u,h+.106,v,.061,.06,.061);
      seedHeads.add(ball,0x867235,u,h+.012,v,.066,.04,.066);
    }
  }
  const leaves=pads.finish(root),flowers=blooms.finish(root),pods=seedHeads.finish(root);
  // Small projecting brackets, fretwork, removable window leaves and open central bay.
  function panel(x,z,y,side,w){
    const part=(u,h,l,t,d,c)=>beam(x+(side?0:u),z+(side?u:0),y+h,l,side,t,d,c);
    part(0,.334,w,.654,.101,brick);
    part(0,.332,w-.18,.437,.115,jade);
    part(0,.325,w-.247,.363,.12,red);
    for(const h of [.093,.647,2.434,2.95])part(0,h,w,.082,.167,wood);
    for(const h of [.731,2.357,2.883])part(0,h,w,.026,.138,gold);
    for(const s of [-1,1])part(s*(w-.089)/2,1.543,.089,3.086,.151,brick);
    for(let i=1;i<8;i++)part(w*(i/8-.5),1.567,.031,1.7,.056,green);
    for(const h of [.931,2.132,2.698])part(0,h,w,.035,.063,jade);
    for(let i=-3;i<=3;i++)part(i*w/7,2.678,.045,.383,.082,ochre);
  }
  for(const y of [base,upper]){
    const top=y===upper;
    for(const s of [-1,1]){
      const x=s*4.47;
      for(const z of [31,35.4,39.8]){
        post(x,z,y,3.35,.135,brick);post(x,z,y,.17,.209,stone);
        post(x,z,y+.17,.07,.161,bronze);
        for(const h of [2.69,2.88])post(x,z,y+h,.057,.161,gold);
        for(let i=0;i<3;i++){
          const l=.393+i*.302;
          b.box(i===1?ochre:green,x,y+2.988+i*.112,z,l,.121,.26);
          b.box(i===1?green:blue,x,y+2.945+i*.112,z,.248,.108,l);
        }
      }
      panel(x,32.64,y,true,3.17);
      if(top&&s<0){
        beam(x,38.16,y+2.685,3.17,true,.137,.129,jade);
        beam(x,38.16,y+2.598,3.17,true,.034,.13,gold);
      }else panel(x,38.16,y,true,3.17);
      for(const z of [31,39.8]){
        panel(s*3.045,z,y,false,2.84);
        b.box(wood,s*1.638,y+1.52,z,.124,3.04,.176);
        b.box(jade,s*1.628,y+1.35,z+(z===31?.5:-.5),.093,2.7,1.033);
        for(const h of [.14,.788,2.19,2.61])b.box(gold,s*1.628,y+h,z+(z===31?.5:-.5),.108,.053,.966);
      }
      for(const [h,c,t] of [[3.091,blue,.26],[3.23,ochre,.044],[3.331,jade,.179]]){
        beam(x,35.4,y+h,9.56,true,t,.31,c);
        beam(0,35.4+s*4.4,y+h,9.54,false,t,.33,c);
      }
      for(const z of [30.53,40.27])lamp(s*2.56,z,y+3.11);
    }
    for(let j=-4;j<=4;j++)b.box(green,j*1.01,y+3.222,35.42,.117,.19,8.78);
    for(const z of [31,35.4,39.8])b.box(wood,0,y+3.011,z,9.03,.112,.141);
    if(top)b.box(wood,0,y+3.42,35.4,9.56,.184,9.43);
    // Low window seat, woven runner and a blossom inlay under the central bay.
    b.box(red,-2.95,y+.367,32.01,2.08,.095,.695);
    for(const dx of [-.86,.86])for(const dz of [-.241,.241])b.box(wood,-2.95+dx,y+.17,32.01+dz,.092,.34,.094);
    for(let i=-1;i<=1;i++)b.box(i?jade:0x967542,-2.95+i*.635,y+.442,32.01,.619,.063,.576);
    for(const [dy,w,d,c] of [[.009,2.695,6.45,blue],[.012,2.574,6.31,ochre],[.015,2.47,6.21,jade],[.019,2.21,5.95,0x315955]])
      b.box(c,0,y+dy,35.4,w,.005,d);
    for(let k=0;k<8;k++){
      const a=k*PI/4,c=Math.cos(a),s=Math.sin(a);
      f.add(ball,ochre,c*.39,y+.023,35.4+s*.39,.157,.012,.147);
      f.add(ball,jade,c*.358,y+.028,35.4+s*.358,.108,.012,.11);
    }
    f.add(ball,gold,0,y+.025,35.4,.19,.015,.19);
    const a=2.88,z=36.96;
    b.box(wood,a,y+.704,z,2.157,.10,.93);b.box(ochre,a,y+.649,z,2.137,.028,.909);
    for(const i of [-1,1])for(const j of [-1,1])b.box(dark,a+i*.897,y+.338,z+j*.32,.092,.676,.092);
    for(let i=0;i<4;i++)b.box(i%2?pale:blue,a+.467,y+.782+i*.059,z,.673,.058,.491);
    post(a-.598,z,y+.756,.263,.097,jade);
    f.add(ball,0xbad3bd,a-.598,y+.917,z,.159,.149,.159);
    for(let j=-1;j<=1;j++){
      const t=V(a-.598+j*.18,y+1.27+(j===0?.12:0),z+j*.111);
      f.rod(green,V(a-.598,y+.994,z),t,.011);f.add(ball,0xffc4b5,t.x,t.y,t.z,.067,.056,.067);
    }
  }
  for(const x of [-7.91,7.91])for(const z of [30.42,35.42,40.52]){
    post(x,z,base,3.41,.117,brick);post(x,z,base,.197,.19,stone);
    b.box(green,x,upper-.506,z,.691,.218,.664);
  }
  roof.push({x:0,y:upper+3.45,z:35.4,w:13.5,d:11.72});
  function sign(x,z,y,text,back){
    const cvs=document.createElement('canvas');cvs.width=768;cvs.height=206;
    const ctx=cvs.getContext('2d');
    ctx.fillStyle='#173b3a';ctx.fillRect(0,0,768,206);
    ctx.lineWidth=7;ctx.strokeStyle='#cfa255';ctx.strokeRect(12,12,744,182);
    ctx.font='bold 128px KaiTi,STKaiti,serif';ctx.fillStyle='#f4d282';
    ctx.textAlign='center';ctx.textBaseline='middle';
    [...text].forEach((v,i)=>ctx.fillText(v,384+(i-(text.length-1)/2)*154,106));
    const m=new T.CanvasTexture(cvs);m.colorSpace=T.SRGBColorSpace;
    plane(m,x,y,z,2.217,.596,back);
  }
  function plane(map,x,y,z,w,h,back){
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    panel.rotation.y=back?PI:0;panel.position.set(x,y,z);root.add(panel);
  }
  for(const y of [base,upper]){
    sign(0,30.796,y+2.779,'上下天光',true);
    sign(0,40.006,y+2.779,'上下天光',false);
  }
  for(const s of [-1,1]){
    const m=new T.CanvasTexture((()=>{
      const cv=document.createElement('canvas');cv.width=480;cv.height=136;
      const c=cv.getContext('2d');c.fillStyle='#1c4746';c.fillRect(0,0,480,136);
      c.strokeStyle='#ceb16a';c.lineWidth=5;c.strokeRect(6,6,468,124);
      c.fillStyle='#f5cf84';c.font='bold 91px KaiTi,serif';c.textAlign='center';c.fillText('水 天 一 色',240,98);return cv;
    })());m.colorSpace=T.SRGBColorSpace;
    const arch=new T.Mesh(new T.PlaneGeometry(1.79,.507),new T.MeshBasicMaterial({map:m}));
    arch.position.set(-22.28+s*.199,base+2.783,42.5);arch.rotation.y=s*PI/2;root.add(arch);
  }
  // Painted screen stands clear of the stairs. The rest of the loggia remains open.
  b.box(dark,-6,upper+1.214,40.47,2.88,1.55,.122);
  for(const s of [-1,1]){
    b.box(wood,-6+s*1.433,upper+1.053,40.47,.093,2.106,.157);
    b.box(ochre,-6,upper+1.214+s*.715,40.392,2.876,.045,.046);
  }
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(image.complete&&image.naturalWidth)map.needsUpdate=true;
  else image.addEventListener('load',()=>map.needsUpdate=true,{once:true});
  plane(map,-6,upper+1.214,40.399,2.68,1.34,true);
  buildSkyWalkways(T,root,ways,craft,b,f,roof,lamp,post);
  const structure=b.finish(root);structure.castShadow=true;
  const details=f.finish(root),lit=lantern.finish(root,glow);
  const covering=buildGardenRoofs(T,root,roof);covering.name='上下天光 · 灰瓦歇山';
  const colors=covering.geometry.attributes.color,source=colors.array.slice();
  let winter=false;
  return (distance,season,hour)=>{
    leaves.visible=distance<51&&season!==3;
    flowers.visible=leaves.visible&&season===1;
    pods.visible=leaves.visible&&season===2;
    if(leaves.visible){
      leaves.position.y=.018*Math.sin(Kt*1.53);
      flowers.position.y=pods.position.y=leaves.position.y;
    }
    details.visible=distance<62;lit.visible=distance<97;
    glow.emissiveIntensity=hour>18||hour<6?.89:.14;
    if(winter!==(season===3)){
      winter=season===3;
      for(let i=0;i<source.length;i+=3){
        const tile=source[i]<source[i+2]&&source[i+2]<.19;
        for(let j=0;j<3;j++)colors.array[i+j]=winter&&tile?.52+source[i+j]*.65:source[i+j];
      }
      colors.needsUpdate=true;
    }
  };
}
