// Sika deer. Bind pose in metres, +Z along the spine towards the muzzle.
// All joints share one skin; no independent meshes at the knees or shoulders.
function makeDeer9(T,variant=0){
  const {PI,sin,cos,sqrt,hypot,min,max,abs,atan2,acos}=Math,tau=PI*2;
  const stag=variant===0,calf=variant===2,scale=stag?1:calf?.665:.911;
  const root=new T.Group();root.name=['梅花鹿 · 牡','梅花鹿 · 牝','梅花鹿 · 幼'][variant];
  const v=(...p)=>new T.Vector3(...p),sides=[-1,1],bones=[],joints=[];
  function joint(parent,name,x,y,z){
    const b=new T.Bone();b.name=name;
    b.userData.id=bones.length;bones.push(b);
    b.userData.rest=v(x,y,z);b.position.copy(b.userData.rest);
    if(parent){b.position.sub(parent.userData.rest);parent.add(b)}
    return b
  }
  const spine=joint(null,'胸腹',0,.8,0),neck=joint(spine,'颈根',0,.83,.395),
    head=joint(neck,'枕骨',0,1.28,.761),tail=joint(spine,'尾',0,.895,-.58);
  const ears=sides.map(s=>joint(head,'耳根',s*.078,1.36,.75));
  for(const s of sides)for(const front of [true,false]){
    const x=s*(front?.123:.134),z=front?.364:-.406,y=front?.812:.827;
    const hip=joint(spine,front?'肩':'髋',x,y,z),knee=joint(hip,front?'腕骨':'跗关节',x,.428,front?.325:-.501),
      foot=joint(knee,'球节',x,.117,front?.367:-.423);
    joints.push({s,front,x,z,y,hip,knee,foot})
  }
  function coatMap(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
    const c=canvas.getContext('2d');c.fillStyle='white';c.fillRect(0,0,1024,1024);
    const g=c.createLinearGradient(0,0,0,920);
    const chest=stag?'#aa5f31':calf?'#c4773c':'#b86c36';
    for(const [a,t] of [[0,'#48281d'],[.04,'#8e4b24'],[.108,chest],[.25,chest],[.303,'#c8884c'],[.38,'#e6be88'],[.5,'#fff0c9']]){
      g.addColorStop(a,t);if(a<.5)g.addColorStop(1-a,t)
    }
    c.fillStyle=g;c.fillRect(0,0,1024,921);
    let seed=1649+variant*641;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(const s of sides){
      const y=t=>s>0?t:920-t;
      for(let row=0;row<6;row++){
        let x=94+rand()*60;
        while(x<868){
          const cy=53+row*40+sin(x*.008+row*.27)*14+9*rand()+.00026*(x-444)**2;
          if(row<4||x<422||x>730){
            c.fillStyle='rgba(255,248,219,'+(.78+.21*rand())+')';
            c.beginPath();c.ellipse(x,y(cy),9+rand()*12,4.6+rand()*6,(rand()-.5)*.9,0,tau);c.fill()
          }
          x+=39+rand()*31
        }
      }
    }
    const rump=c.createRadialGradient(0,225,4,0,225,171);
    rump.addColorStop(0,'#fff4d4');rump.addColorStop(.64,'#ffedbedc');rump.addColorStop(1,'#f7eac200');
    c.fillStyle=rump;c.fillRect(0,0,180,440);
    c.save();c.translate(0,920);c.scale(1,-1);c.fillRect(0,0,180,440);c.restore();
    for(let i=0;i<24000;i++){
      const x=rand()*1024,y=rand()*914;c.beginPath();c.moveTo(x,y);
      c.lineTo(x-4-rand()*9,y+(y>460?-1:1)*rand()*4);
      c.strokeStyle=rand()>.5?'#fff3d824':'#4718051e';c.stroke()
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
  }
  function sculpt(){
    const p=[],rgb=[],uv=[],idx=[],weights=[],ids=[],palette=new Map();
    function C(c){
      if(c.isColor)return c;
      if(!palette.has(c))palette.set(c,new T.Color(c));
      return palette.get(c)
    }
    const mix=(a,b,f)=>C(a).clone().lerp(C(b),min(1,max(0,f)));
    const fur=stag?0xa45b2f:calf?0xc3753a:0xb76a33,shade=0x6e3b22,belly=0xeace9e,cream=0xffefce,
      ink=0x281a17,hoof=0x382b26,brown=0x653722,white=0xffffff;
    function vert(b,q,c,u=.5,w=.025){
      const color=C(c);p.push(...q);rgb.push(color.r,color.g,color.b);uv.push(u,w);
      if(Array.isArray(b)){ids.push(b[0].userData.id,b[1].userData.id,0,0);weights.push(1-b[2],b[2],0,0)}
      else{ids.push(b.userData.id,0,0,0);weights.push(1,0,0,0)}
    }
    function surface(n,m,fn){
      const start=p.length/3;
      for(let i=0;i<m;i++)for(let j=0;j<=n;j++){
        fn(i,j/n);
        const a=start+i*(n+1)+j;
        if(j<n&&i<m-1)idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)
      }
    }
    // Elliptical sections along an arbitrary centreline. The tangent frame
    // follows the bend, so even tapered antler forks keep a circular base.
    function sweep(b,rows,c,n=12,tex=false){
      const axis=rows.map(([x,y,z])=>v(x,y,z));
      const axes=axis.map((a,i)=>{
        const d=axis[min(i+1,axis.length-1)].clone().sub(axis[max(0,i-1)]).normalize(),
          y=v(abs(d.x)>.975?0:1,abs(d.x)>.975?1:0,0).cross(d).normalize().negate(),x=y.clone().cross(d);
        return [x,y]
      });
      surface(n,rows.length,(i,u)=>{
        const a=tau*u+PI/2,f=sin(a),[x,y]=axes[i],r=rows[i],pt=axis[i].clone().addScaledVector(x,r[3]*cos(a)).addScaledVector(y,(r[4]??r[3])*f);
        const color=typeof c==='function'?c(i,f,pt,u):c;
        vert(typeof b==='function'?b(i):b,pt.toArray(),color,tex?(pt.z+.65)/1.22:.5,tex?1-.899*u:.025)
      })
    }
    function oval(b,c,x,y,z,rx,ry=rx,rz=rx,rzRot=0,rxRot=0,n=10){
      const q=new T.Quaternion().setFromEuler(new T.Euler(rxRot,0,rzRot)),m=n/2+1;
      surface(n,m,(i,u)=>{
        const t=PI*(i/(m-1)-.5),a=tau*u;
        const pt=v(rx*cos(a)*cos(t),ry*sin(t),-rz*sin(a)*cos(t)).applyQuaternion(q);
        vert(b,[pt.x+x,pt.y+y,pt.z+z],c)
      })
    }
    // Long back, tapered rump, tucked flank and the deep front of the chest.
    const rows=[[-.653,.805,.006,.008],[-.629,.806,.073,.095],[-.588,.803,.132,.164],[-.515,.799,.192,.212],
      [-.42,.79,.222,.237],[-.306,.787,.208,.225],[-.187,.781,.191,.215],[-.035,.772,.207,.229],[.1,.765,.225,.244],
      [.22,.766,.231,.256],[.315,.773,.226,.259],[.396,.781,.198,.243],[.476,.783,.142,.197],[.531,.788,.087,.133],[.554,.795,.004,.01]];
    sweep(spine,rows.map(([z,y,r,h])=>[0,y,z,r,h]),(i,f,q,u)=>{
      const rump=min(1,max(0,(-q.z-.457)*8))*min(1,max(0,(.922-q.y)*12));
      return typeof document==='undefined'?mix(fur,belly,(-f-.51)*3.4).lerp(C(cream),rump):white
    },40,true);
    const neckR=stag?1:calf?.82:.86;
    sweep(i=>i<3?[spine,neck,[0,.34,.86][i]]:neck,
      [[0,.74,.322,.14,.162],[0,.825,.384,.181,.203],[0,.938,.48,.162*neckR,.184*neckR],
      [0,1.052,.568,.13*neckR,.147*neckR],[0,1.172,.653,.101*neckR,.118*neckR],[0,1.26,.739,.091,.099],[0,1.303,.774,.058,.067]],
      (i,f)=>mix(stag?shade:fur,fur,.24+i*.071).lerp(C(belly),max(0,-f-.61)*1.46),24);
    sweep(tail,[[0,.902,-.573,.033],[0,.889,-.636,.056,.047],[0,.838,-.701,.054,.037],[0,.771,-.728,.041,.024],[0,.743,-.738,.004]],
      (i,f)=>f<-.32?brown:cream,16);
    // Forehead, orbit, cheek, narrow bridge and sloped muzzle.
    const skull=[[.651,1.286,.012,.024],[.678,1.289,.081,.094],[.733,1.292,.115,.127],[.795,1.282,.123,.133],
      [.85,1.265,.116,.12],[.895,1.241,.094,.103],[.937,1.217,.074,.083],[.975,1.19,.062,.069],
      [1.024,1.161,.06,.06],[1.057,1.144,.061,.052],[1.083,1.14,.029,.032],[1.088,1.14,.003,.004]];
    sweep(head,skull.map(([z,y,w,h])=>[0,y,z,w,h]),(i,f)=>mix(i<5?fur:0x95502b,f>0?shade:cream,f>0?f*.28:(-f-.22)*1.6),26);
    oval(head,cream,0,1.109,1.02,.056,.029,.074,0,.402,14);
    oval(head,ink,0,1.104,1.048,.056,.009,.054,0,.31,12);
    oval(head,0x302423,0,1.153,1.073,.057,.035,.038,0,.39,16);
    for(let k=0;k<2;k++){
      const s=sides[k],ear=ears[k],fx=calf?1.13:1;
      oval(head,0x150f11,.034*s,1.158,1.098,.014,.008,.012,.49*s);
      oval(head,belly,.111*s,1.291,.853,.018,.041,.054,0,.29,14);
      oval(head,ink,.121*s,1.293,.856,.016,.029*fx,.041*fx,0,.19,14);
      oval(head,0x5c321a,.129*s,1.293,.861,.013,.023*fx,.026*fx);
      oval(head,0x1b1312,.138*s,1.294,.864,.01,.016*fx,.023*fx);
      oval(head,0xfff4df,.146*s,1.303,.871,.0045);
      oval(head,shade,.118*s,1.328,.841,.009,.011,.048,0,.19);
      oval(head,0x72422a,.099*s,1.266,.9,.009,.009,.031,0,.54);
      // A tapered pinna with a pale edge, cupped lower surface and central fold.
      const e=(u,r,h,z=0)=>[s*(.075+u*.184),1.35+.162*u,.756-.058*u+z,r,h];
      sweep(ear,[e(0,.02,.02),e(.22,.04,.033),e(.48,.061,.039),e(.71,.049,.028),e(.88,.024,.018),e(1,.001,.002)],
        (i,f,pt)=>pt.z>.762-i*.01?cream:fur,16);
      sweep(ear,[e(.14,.008,.007,.03),e(.37,.032,.012,.034),e(.53,.039,.013,.036),e(.71,.03,.009,.028),e(.928,.002,.002,.012)],
        (i,f)=>mix(0x8f5240,0xe1a27e,i*.23),14);
      oval(ear,cream,.137*s,1.404,.78,.019,.045,.009,-s*.69)
    }

    if(stag)for(const s of sides){
      const horn=(rows)=>sweep(head,rows.map(([x,y,z,r])=>[x*s,y,z,r]),(i,f)=>mix(0x704127,0xf0d6a4,(i/(rows.length-1))**1.55+.086*f),12);
      horn([[.066,1.376,.758,.03],[.077,1.443,.755,.026],[.097,1.497,.727,.024],[.13,1.564,.669,.021],
        [.166,1.645,.627,.019],[.191,1.722,.613,.015],[.196,1.788,.631,.011],[.19,1.845,.661,.003]]);
      horn([[.092,1.491,.73,.019],[.123,1.537,.764,.014],[.129,1.587,.809,.009],[.127,1.639,.833,.002]]);
      horn([[.149,1.611,.642,.017],[.191,1.65,.665,.014],[.226,1.701,.704,.01],[.234,1.768,.722,.002]]);
      horn([[.184,1.704,.611,.014],[.216,1.748,.562,.011],[.232,1.815,.543,.003]]);
      for(let i=0;i<9;i++)oval(head,0x977152,.077*s+.027*cos(tau*i/9),1.434,.757+.025*sin(tau*i/9),.008,.011,.008,0,0,6)
    }
    for(const {x,front,hip,knee,foot} of joints){
      const section=rows=>rows.map(([y,z,w,h])=>[x,y,z,w,h]);
      const upper=front?[[.397,.33,.024,.03],[.435,.321,.034,.039],[.532,.311,.039,.058],
        [.627,.31,.058,.088],[.71,.331,.079,.119],[.794,.356,.088,.129],[.886,.37,.074,.088],[.951,.345,.024,.046]]:
        [[.389,-.507,.02,.033],[.43,-.502,.032,.045],[.474,-.48,.035,.057],[.548,-.41,.047,.091],
        [.619,-.361,.072,.142],[.697,-.377,.092,.159],[.797,-.426,.099,.166],[.896,-.46,.071,.109],[.954,-.452,.037,.051]];
      sweep(i=>i>upper.length-4?[hip,spine,(i-upper.length+4)*.295]:hip,section(upper),(i,f)=>mix(shade,fur,i*.25),16);
      const z=front?.367:-.423,d=front?.325:-.501;
      sweep(knee,section([[.095,z+.004,.023,.029],[.124,z,.028,.033],[.169,z-.003,.02,.026],[.331,d+.016,.021,.025],
        [.417,d,.031,.038],[.451,d,.028,.032]]),(i,f)=>mix(brown,fur,i*.108+.18*f),12);
      sweep(foot,section([[.036,z+.034,.021,.023],[.065,z+.025,.027,.029],[.12,z,.027,.033],[.139,z,.023,.022]]),i=>i<2?belly:shade,12);
      for(const side of sides){
        const off=x+.014*side;
        sweep(foot,[[off,.002,z+.046,.015,.05],[off,.02,z+.044,.017,.048],[off,.043,z+.038,.016,.041],[off,.062,z+.025,.012,.021]],hoof,10)
      }
    }
    const geo=new T.BufferGeometry();
    for(const [key,a,n] of [['position',p,3],['color',rgb,3],['uv',uv,2],['skinWeight',weights,4]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));geo.setIndex(idx);geo.computeVertexNormals();
    return {geo,mat:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:coatMap(),emissive:0x0e0704})}
  }
  if(!makeDeer9.shared)makeDeer9.shared=[];
  const {geo,mat}=makeDeer9.shared[variant]??(makeDeer9.shared[variant]=sculpt());
  const mesh=new T.SkinnedMesh(geo,mat);
  mesh.add(spine);mesh.bind(new T.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;
  mesh.boundingSphere=new T.Sphere(v(0,.85,.05),1.66);
  root.add(mesh);root.scale.setScalar(scale);
  const clamp=x=>min(1,max(0,x));
  function update(t,walk=0,graze=0,alert=0){
    const w=clamp(walk),g=clamp(graze),a=clamp(alert)*(1-g),time=t+variant*5.27;
    const cycle=t/(.848*scale),phi=tau*cycle;
    const lift=w*(.009*cos(2*phi)-.019)-.015*g;
    spine.position.y=.8+lift;
    spine.position.x=.012*w*sin(phi);spine.rotation.z=.012*w*cos(phi);
    const browse=.011*sin(time*6.5)+.013*cos(time*3.91);
    const tilt=1.69*g-.164*a+.016*cos(2.16*time)+.048*w*sin(2*phi);
    neck.rotation.set(tilt,.072*sin(time*1.43)*(1-g),0,'YXZ');
    head.rotation.set(-.674*g+.082*a+.025*sin(time*1.87)+g*browse,.14*sin(time*.94)+a*.231*sin(time*1.82),.052*sin(time*1.21),'YXZ');
    ears.forEach((ear,i)=>{
      const twitch=max(0,sin(time*2.68+3*i))**9*sin(23*time);
      ear.rotation.set(-.083+.2*twitch,sides[i]*(.099*sin(time*3+i)+.28*twitch-.27*a),sides[i]*(.05+.28*a+.131*twitch))
    });
    tail.rotation.set(-.045-.24*max(0,sin(time*2))**8-.074*w,.195*sin(time*3.14)+.148*w*sin(phi),0);
    // Four-beat walk. Contact feet counter the forward speed. During swing
    // flex the hocks and wrists in opposite directions, toe down at lift-off.
    for(const {s,front,z,y,hip,knee,foot} of joints){
      const phase=cycle+(s<0?.5:0)+(front?.19:0),u=phase-Math.floor(phase),f=clamp((u-.57)/.43);
      const offset=w*(u<.57?.326268-1.1448*u:-.326268*cos(PI*f));
      const step=.108*w*sin(PI*f)**2;
      const dz=foot.userData.rest.z-z+offset+(front?.084*s*g:0),dy=y+lift-.117-step;
      const l1=hypot(knee.position.z,knee.position.y),l2=hypot(foot.position.z,foot.position.y);
      const angle=-acos(max(-.9999,min(.9999,(dy*dy+dz*dz-l1*l1-l2*l2)/(2*l1*l2))));
      const top=atan2(-dz,dy)-atan2(l2*sin(angle),l1+l2*cos(angle));
      hip.rotation.x=top-atan2(-knee.position.z,-knee.position.y);
      knee.rotation.x=top+angle-atan2(-foot.position.z,-foot.position.y)-hip.rotation.x;
      foot.rotation.x=-hip.rotation.x-knee.rotation.x+.32*w*sin(tau*f)
    }
  }
  update(0);return {root,update}
}
