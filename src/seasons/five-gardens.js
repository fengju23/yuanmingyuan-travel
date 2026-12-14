// Plates 08–12. Local bearings are measured from +x towards +z.
// Each bank has its own planting plan. Keep the cultivated centre of 09 bare.
function westPlanting(){
  return [
    {site:skySite,focus:34,pines:[[-21,18,1.34,2.5],[11.8,24,1.12,.42],[-11.3,24,.83,2.85]],
      willows:[[-15.9,35.1,.91,1.07],[15.6,33.8,.81,1.88]],
      peaks:[[-11.7,35.9,2.21,.45],[12.9,34.9,1.43,-.41]],
      banks:[[-23,24,40,1,2]],remove:{willow:[[-16.4,31.4],[-14.3,29.7],[12.2,34.8]],rock:[[-19.7,39.5],[10.6,37.4],[13.2,36.7]]}},
    {site:xingSite,focus:14,pines:[[-17.7,24.5,.82,3.84],[15.4,26,1.07,-.68],[21.7,31,.76,2.64]],
      hill:[[-14,22,1.23],[-10,25,1.46],[-5.6,24,1.08],[5.1,23,1.25],[8.4,27,1.5],[11,23,1.03]],
      remove:{pine:[[-2.1,28.3],[17.8,28.9]],autumn:[[-6.7,27.4],[4.5,28.5]]}},
    {site:tanSite,focus:16,pines:[[-17.2,15.6,.94,2.53],[16.3,21.3,1.05,.93]],
      peaks:[[-8.88,15.51,2.73,1.04],[8.83,17.24,1.69,-.16],[-19.9,17.1,1.19,-.3]],
      banks:[[-29,30,25,1,2.85]],remove:{rock:[[-7,23.4],[8.9,27.4],[23,29.5],[22,31.4]]}},
    {site:ruSite,focus:48,pines:[[13,41.5,.85,.75],[-18,37,1.1,2.62]],
      willows:[[-7.56,42.7,1.13,1.05],[8.12,60.8,.76,-.82]],
      peaks:[[5.8,43.8,2.04,.42],[15.9,44.7,1.45,-.56],[-13.6,40.5,1.49,.62]],
      banks:[[-25,20,45,1,2.42],[-15,16,57,-1,2.42]],
      remove:{willow:[[-7.5,43.2],[-5.4,60.2]],rock:[[10.3,47.9],[15,47],[3.8,57.3],[8.5,59.2]]}},
    {site:changSite,focus:-51,pines:[[-6.4,-51,1.25,-1.18],[-15.2,-51.6,1.56,2.35],
        [-18.7,-56.5,.98,-.85],[-21.7,-47.9,1.41,.21],[7.6,-44.9,.96,-.4],[17.2,-37.7,1.18,1.17]],
      peaks:[[4.1,-46.9,1.84,-.2],[-10.2,-53.6,2.25,.71]],
      banks:[[-27,24,-53,-1,2.56],[-9,16,-72,1,2.61]],
      remove:{rock:[[-18.3,-63.1],[-13,-58.1],[9.2,-49.4],[14.6,-44.4],[16.3,-42.4]]}}
  ];
}

function gardenPlanting(){return [...eastPlanting(),...westPlanting(),...northPlanting()]}

// Replace only individually identified instances, in the original forest coordinate system.
function clearGardenBanks(forest){
  for(const {site:{X,Z,a=0},remove} of gardenPlanting()){
    const c=Math.cos(a),s=Math.sin(a);
    for(const [kind,spots] of Object.entries(remove)){
      const list=forest[kind];
      for(let i=list.length-1;i>=0;i--){
        const u=list[i][0]-X,v=-list[i][1]-Z;
        if(spots.some(([x,z])=>Math.abs(u*c-v*s-x)<.12&&Math.abs(v*c+u*s-z)<.12))list.splice(i,1);
      }
    }
  }
}

function gardenBanks(T){
  const sites=gardenPlanting().map(plan=>{
    const {X,Z,a=0}=plan.site,c=Math.cos(a),s=Math.sin(a);
    const land=(x,z)=>mt.land(X+c*x+s*z,Z+c*z-s*x);
    const obstacles=[];
    for(const [x,z,h] of plan.elms||[])obstacles.push([x,z,.38*h]);
    for(const [x,z,h] of plan.pines)obstacles.push([x,z,.34*h]);
    for(const [x,z,h] of plan.willows||[])obstacles.push([x,z,.42*h]);
    for(const [x,z,h] of plan.peaks||[])obstacles.push([x,z,.29*h]);
    for(const [x,z] of plan.hill||[])obstacles.push([x,z,.26]);
    for(const [x,z,h] of plan.crags||[])obstacles.push([x,z,.37*h]);
    const circles=obstacles.map(([x,z,r])=>[X+c*x+s*z,Z+c*z-s*x,r*r]);
    const nearX=X+plan.focus*s,nearZ=Z+plan.focus*c;
    const extent=circles.reduce((r,[x,z])=>Math.max(r,Math.abs(x-nearX)+2,Math.abs(z-nearZ)+2),36);
    return {plan,land,circles,nearX,nearZ,extent};
  });
  const decks=sites.filter(site=>site.plan.span).map(site=>bridgeFooting(site.plan));
  function floor(x,z){
    for(const deck of decks){
      const y=deck(x,z);
      if(y!==null)return y;
    }
    return blocked(x,z)?5:null;
  }
  function blocked(x,z){
    for(const site of sites){
      if(Math.abs(x-site.nearX)>site.extent||Math.abs(z-site.nearZ)>site.extent)continue;
      for(const [u,v,r2] of site.circles)if((x-u)**2+(z-v)**2<r2)return true;
    }
    return false;
  }
  function build(entry){
    const {plan,land}=entry,{site:{X,Z,a=0},focus}=plan;
    const root=new T.Group(),seed=1987+focus;
    root.rotation.y=a;root.position.set(X,0,Z);root.name=plan.name||'西岸 · 松石';root.userData.bankMirror=true;
    entry.root=root;an.add(root);
    const edge=gardenWaterline(T,root,seed);
    const {rand}=riverWorkshop(T,seed);
    if(plan.contours||plan.crags)northShore(edge,plan,land,rand);
    if(plan.span)bentTimbers(T,root,plan.span);
    for(const row of plan.peaks||[])edge.group(...row);
    // Sample the sloping terrain on both sides of each inlet. Stop at the
    // first wet cell, so opposite banks cannot be joined across a channel.
    for(const [i,line] of (plan.shores||[]).entries())edge.along(line,i<2?-1:1);
    for(const [lo,hi,centre,sign,gap,axis=0,range=17] of plan.banks||[]){
      let line=[];
      function flush(){
        if(line.length>1)edge.along(line,sign,x=>Math.abs(x-axis)<gap||
          plan.site===skySite&&(Math.abs(x)<9.2||Math.abs(x)>21));
        line=[];
      }
      for(let x=lo;x<=hi;x+=.8){
        let z=centre-range*sign;
        while((z-centre)*sign<range&&land(x,z)>-.56)z+=.4*sign;
        if((z-centre)*sign>=range||land(x,z-.4*sign)<=-.56){flush();continue}
        if(line.length&&Math.abs(line[line.length-1][1]-z)>2.3)flush();
        line.push([x,z-.2*sign]);
      }
      flush();
    }
    if(plan.paved){
      const craft=gardenCraft(T),pits=craft.batch();
      for(const [x,z,h] of [...plan.pines,...(plan.elms||[])]){
        const r=.89*h;
        for(const a of [-1,1]){
          pits.box(0xa9a394,x+a*r,.081,z,.157,.206,r*2+.15);
          pits.box(0x999486,x,.081,z+a*r,r*2-.16,.206,.157);
        }
        pits.box(0x66613a,x,.039,z,r*2,.075,r*2);
        for(let j=0;j<18;j++){
          const a=j*2.4;
          edge.sedge(x+.62*r*Math.cos(a),z+.62*r*Math.sin(a),.04,.18+.29*rand());
        }
        edge.ledge(x+.57*r,z+.39*r,-.089,.233,.194,.247,.48);
      }
      pits.finish(root).name='树池 · 素石条边';
    }else for(const [x,z,h,a] of plan.pines){
      for(let j=0;j<14;j++){
        const b=a+.92*Math.sin(j*2.4),d=(.51+rand()*2.48)*h;
        const u=x+d*Math.cos(b),v=z+d*Math.sin(b),y=land(u,v);
        if(j%3)edge.sedge(u,v,y-.12,.33+.45*rand());
        else edge.ledge(u,v,y-.49,.43+.57*rand(),.36+.29*rand(),.52+.36*rand(),b);
      }
    }
    const paint=[edge.finish(),westPines(T,root,plan.pines,land,seed)];
    if(plan.rice)paint.push(northernFields(T,root,seed));
    if(plan.elms)paint.push(oldBankTrees(T,root,plan.elms,land,seed+16));
    if(plan.willows)paint.push(bankWillows(T,root,plan.willows,seed+51,land));
    if(plan.hill)paint.push(xingOrchard(T,root,gardenCraft(T),plan.hill,land));
    entry.update=d=>{for(const show of paint)show(d,garden.season.value,Kt)};
  }
  function frame(){
    for(const entry of sites){
      const d=Math.hypot(we.x-entry.nearX,we.z-entry.nearZ);
      if(!entry.root&&d<102&&!worldPoet.active)build(entry);
      if(!entry.root)continue;
      entry.root.visible=d<108&&!worldPoet.active;
      if(entry.root.visible)entry.update(d);
    }
  }
  return {floor,frame};
}

// A tapering stem shared by broadleaf trees and pines.
function gardenBranch(work,bark){
  const {V,C,rand}=work,{sin,cos}=Math,whole=2*Math.PI;
  const barkBase=C(0x563d32),lichen=C(0x827956);
  function limb(path,width,end,n=7){
    let last,normal=V(1,0,0);
    const ridges=Array.from({length:n},()=>.67+rand()*.65);
    for(let j=0;j<path.length;j++){
      const p=path[j],t=j/(path.length-1);
      const dir=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize();
      normal.addScaledVector(dir,-normal.dot(dir)).normalize();
      const side=V().crossVectors(dir,normal),r=width+(end-width)*t,ring=[];
      for(let i=0;i<n;i++){
        const a=whole*i/n+.5*t,d=normal.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a));
        const tint=barkBase.clone().lerp(lichen,.33*rand()+.51*Math.max(0,d.y));
        ring.push(bark.point(p.clone().addScaledVector(d,r*(.85+.15*ridges[i])),tint,ridges[i]));
      }
      if(last)for(let i=0;i<n;i++){
        const k=(i+1)%n;bark.quad(last[i],last[k],ring[k],ring[i]);
      }
      last=ring;
    }
  }
  return limb;
}

// Open crooked leaders, long side boughs and short upright fans of needles.
// Coarse fans carry the silhouette while the fine tips are culled at a distance.
function westPines(T,root,trees,land,seed){
  const work=riverWorkshop(T,seed*7),{V,C,radial,batch,rand}=work;
  const {sin,cos,PI}=Math,whole=2*PI;
  const bark=batch(),sprays=batch(),tips=batch(),wind={value:0};
  const limb=gardenBranch(work,bark),dark=C(0x193e32),sun=C(0x708945);
  function fan(p,a,r,shade){
    const col=dark.clone().lerp(sun,.12+rand()*.36);
    for(let i=0;i<12;i++){
      const b=a+2.4*i,reach=r*(.31+.74*rand()),h=r*(.25+.39*rand()-.23*reach/r);
      const q=p.clone().add(radial(b,reach,h)),elbow=p.clone().lerp(q,.56);
      const v=radial(b+1.57,r*.23,.062*rand());
      const k=shade*(.75+.48*rand()),w=r*.43;
      const id=sprays.point(p,col,k*.53);
      sprays.point(elbow.clone().add(v),col,k,w);
      sprays.point(q,col,k*1.48,w*1.49);
      sprays.point(elbow.sub(v),col,k*.87,w);
      sprays.quad(id,id+1,id+2,id+3);
      for(let j=0;j<3;j++){
        const c=b+j*2.4,d=radial(c+1.57,.016,.009);
        const tip=q.clone().add(radial(c,.073+.13*rand(),.078+.146*rand()));
        const m=tips.point(q.clone().sub(d),col,k*.78,w*1.49);
        tips.point(q.clone().add(d),col,k,w*1.49);tips.point(tip,col,k*1.73,w*2.21);
        tips.triangle(m,m+1,m+2);
      }
    }
  }
  for(const [x,z,h,a] of trees){
    const base=V(x,land(x,z),z),lean=.65+.72*rand();
    const p=(u,y,v)=>base.clone().add(radial(a,h*u*lean,h*y)).add(radial(a+1.57,h*v,0));
    const spine=[p(0,-.36,0),p(0,.12,0),p(.18,1.18,-.14),p(.58,1.97,.04),
      p(.42,2.73,.27),p(.87,3.23,.23),p(1.06,4.15,.09),p(.93,4.79,-.15),
      p(1.32,5.22,.16),p(1.56,5.96,.04),p(1.38,6.27,.13)];
    limb(spine,.328*h,.043*h,13);
    for(let j=0;j<7;j++){
      const b=a+whole*j/7;
      const root=base.clone().add(radial(b,h*(.74+.64*rand()),0));
      root.y=land(root.x,root.z)-.16;
      limb([p(.08,.54,0),base.clone().add(radial(b,.34*h,.124*h)),root],.15*h,.036*h);
    }
    for(let j=0;j<10;j++){
      const from=spine[Math.min(10,3+Math.floor(j*.84))],b=a+j*2.39+.54*rand();
      const d=(3.39-j*.23)*h*(.78+.37*rand());
      const elbow=from.clone().add(radial(b+.17,.39*d,(.44+rand()*.31)*h));
      const joint=elbow.clone().add(radial(b-.33,.31*d,-.061*h));
      const end=joint.clone().add(radial(b,.32*d,.24*h));
      limb([from,elbow,joint,end],(.105-.005*j)*h,.024*h);
      for(let k=0;k<8;k++){
        const start=k<3?elbow:k<6?joint:end;
        const c=b+(k%3-1)*1.06+rand()*.49;
        const bud=start.clone().add(radial(c,h*(.44+.5*rand()),h*(.19+.59*rand())));
        const bend=start.clone().lerp(bud,.63);bend.y-=.121*h;
        limb([start,bend,bud],.035*h,.009*h,4);
        for(let m=0;m<4;m++){
          const q=bud.clone().add(radial(c+m*2.4,.37*h*rand(),.16*h*rand()));
          fan(q,c,(.36+.26*rand())*h,.74+.04*j);
        }
      }
    }
  }
  const trunks=bark.finish(root,'苍松 · 盘根'),foliage=sprays.finish(root,'松盖',wind),fine=tips.finish(root,'松针',wind);
  trunks.castShadow=foliage.castShadow=true;
  let last=-1;
  return (d,s,t)=>{
    wind.value=t;fine.visible=d<48;
    if(last===s)return;
    last=s;
    foliage.material.color.setHex([0xeaffd3,0xcbf5e5,0xffe0ac,0xb7cfde][s]);
    fine.material.color.setHex([0xeaffbc,0xd0ffd6,0xffdb93,0xf2f8ff][s]);
  };
}
