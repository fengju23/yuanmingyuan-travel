// Plates 01–07. Values are park coordinates, not surveyed locations.
// Keep both landings clear, and keep all the trunk centres out of the through paths.
function eastPlanting(){
  return [
    {name:'正大光明 · 门荫',site:{X:-662.7,Z:318.44},focus:26,
      elms:[[-10.3,17.6,1.27,2.6],[10.3,16.5,1.41,.37],[-23.5,51.1,1.12,2.1],[28.7,50.9,1.19,1.3]],
      pines:[[-21.1,17.2,1.14,3.3],[26.5,15.4,1.05,.33]],paved:true,
      remove:{elm:[[-10.3,17.6],[-23.5,51.1],[28.7,50.9]],willow:[[10.3,16.5]],pine:[[-21.1,17.2],[26.5,15.4]]}},
    {name:'勤政亲贤 · 夹院',site:{X:-504.78,Z:228.42},focus:17,
      elms:[[-18.7,24.2,1.16,1.05],[18.7,-4.4,1.08,2.08]],
      pines:[[-18.7,38.5,1.25,1.22],[18.7,24.2,1.08,-.8]],paved:true,
      remove:{pine:[[-18.7,24.2],[18.7,-4.4],[-18.7,38.5],[18.7,24.2]]}},
    {name:'九洲清晏 · 北汀',site:{X:-671.16,Z:130},focus:-4,
      elms:[[-10.2,-6.7,1.15,1.16],[8.4,-7,1.24,.62],[21.3,-9,1.33,1.4]],
      pines:[[-17.7,-9.8,1.04,2.32],[13,-11,1.23,.77]],
      banks:[[-30,28,-1,1,3.14]],peaks:[[-7.1,-5,1.52,1.15],[14.7,-5.7,1.07,-.6]],
      remove:{rock:[[-18.8,-.3],[-9.4,-2.2],[-27.3,3.5]]}},
    {name:'前湖 · 南汀',site:{X:-662.7,Z:186},focus:5,
      elms:[[-7.4,6.8,1.29,-2.07]],pines:[[-17,10,.92,-1.36],[19,9,1.18,-.8]],
      willows:[[10.7,6.45,1.06,-1.97]],banks:[[-32,25,3,-1,3.14]],
      remove:{elm:[[-6.6,5.8]],rock:[[-8.46,2.9],[14.14,2.9],[-26.36,1.1]]}},
    {name:'镂月开云 · 殿后古松',site:{X:-530.19,Z:30.57},focus:1,
      pines:[[5.1,-7,1.44,.22],[-13.8,-3.2,1.13,3.35],[-25.3,3.3,1.27,1.44],[-28.7,9.3,1.51,2.86]],
      elms:[[25.1,-3.2,1.26,2.1]],peaks:[[-20,1.6,2.04,1.42],[-19.3,5.7,1.33,2.11]],
      remove:{pine:[[5.1,-7],[-25.3,3.3]],elm:[[-13.8,-3.2],[25.1,-3.2]]}},
    {name:'天然图画 · 南池',site:{X:-524.52,Z:-94.74},focus:26,
      elms:[[-23.9,26.8,1.19,-.35],[7.3,24.1,1.09,1.23]],
      pines:[[-16.3,30.9,.85,2.94],[9.4,32.3,1.22,.8]],
      remove:{elm:[[-23.9,26.8]],pine:[[-16.3,30.9],[9.4,32.3]],autumn:[[7.3,24.1]]}},
    {name:'碧桐书院 · 平桥',site:tongCourt,focus:42,
      elms:[[-23.9,27.9,1.21,1.62],[-10.9,54.4,1.03,-.5]],
      pines:[[-7.9,31,1.05,-.08],[2.7,34.1,1.24,1.41]],
      willows:[[-24.1,50.6,.98,-1.17],[4.7,36.2,.87,1.09]],
      banks:[[-32,14,36,1,2.52,-16.3,8],[-30,12,50,-1,2.51,-16.3,6]],
      peaks:[[-21.8,30.7,1.71,.3],[-9.9,33.8,1.24,.77]],
      remove:{elm:[[-23.9,27.9],[-10.9,54.4]],willow:[[-25.4,49.8],[-23,53.1],[4.7,37.6]],
        rock:[[-2.8,37.6],[-8.5,49.8]]}},
    {name:'慈云普护 · 西渡',site:{X:-640.14,Z:-205.86},focus:10,
      pines:[[-6.6,6.6,1.06,2.9],[6.6,6.6,1.24,.65]],
      willows:[[-30.524,9.161,.88,-.38],[-14.389,15.278,.81,2.65]],
      shores:[[[-26.2,-4],[-26,3],[-26.1,6],[-27,9],[-27.8,11]],
        [[-28.6,14],[-29.5,16.4],[-31,17.9],[-33,18.2]],
        [[-21,-3],[-21,2],[-19.9,6],[-17.1,9],[-16.2,10.3]],
        [[-17.2,14.1],[-16,16],[-15.1,18.7],[-14.4,19.4]]],
      remove:{elm:[[-30.1,9.4]],rock:[[-26.3,-.9],[-27.3,12.2]],pine:[[-6.6,6.6],[6.6,6.6]]}}
  ];
}

// High forked trunks frame the courts. Leave light between the separate
// crowns and keep all foliage on the distal twigs when the season changes.
function oldBankTrees(T,root,trees,land,seed){
  const work=riverWorkshop(T,seed),{V,C,radial,batch,rand}=work;
  const bark=batch(),leaf=batch(),limb=gardenBranch(work,bark),wind={value:0};
  const shade=C(0x364622),light=C(0xafbf62),{sin,cos}=Math;
  function spray(tip,a,size,brightness){
    for(let j=0;j<12;j++){
      const b=a+2.4*j,reach=size*(.31+rand()*.6);
      const mid=tip.clone().add(radial(b,reach,(.72*rand()-.29)*size));
      const hue=shade.clone().lerp(light,rand()*.68);
      for(let u=0;u<9;u++){
        const angle=b+2.39*u;
        const start=mid.clone().add(radial(angle,.17*rand(),.21*rand()-.12));
        const end=start.clone().add(radial(angle,size*(.29+.38*rand()),size*(rand()-.48)*.73));
        const ridge=start.clone().lerp(end,.51);ridge.y+=.067*size;
        const across=radial(angle+1.57,size*(.071+.108*rand()),size*.09*sin(angle*2.2));
        const k=brightness*(.65+.52*rand());
        const p=leaf.point(start,hue,k*.63,.42);
        leaf.point(ridge.clone().add(across),hue,k,.61);
        leaf.point(end,hue,1.24*k,.82);
        leaf.point(ridge.sub(across),hue,.84*k,.61);
        leaf.quad(p,p+1,p+2,p+3);
      }
    }
  }
  for(const [x,z,h,a] of trees){
    const base=V(x,land(x,z),z),at=(r,y,b=a)=>base.clone().add(radial(b,r*h,y*h));
    const fork=at(.44,2.17,a+.23),elbow=at(.32,1.25,a-.31);
    limb([at(0,-.32),at(0,.26),elbow,fork,at(.69,2.94)],.41*h,.179*h,13);
    for(let k=0;k<8;k++){
      const b=a+k*.786,foot=at(.85,-.19,b);
      foot.y+=land(foot.x,foot.z)-base.y;
      limb([at(.063,.71),at(.36,.16,b),foot],.153*h,.025*h);
    }
    for(let j=0;j<6;j++){
      const b=a+j*2.4+.23*rand(),start=j===0?elbow:j<3?fork:at(.69,2.94);
      const reach=1.65+rand()*1.37-.173*j;
      const mid=start.clone().add(radial(b,.49*reach*h,(.84+.54*rand())*h));
      const crown=mid.clone().add(radial(b+.38,.51*reach*h,(1.39+rand())*h));
      limb([start,mid,mid.clone().lerp(crown,.58).add(radial(b-.73,.29*h,0)),crown],.166*h,.055*h);
      for(let k=0;k<7;k++){
        const c=b+k*2.41,stem=k<2?mid:crown;
        const pair=stem.clone().add(radial(c,(.49+.72*rand())*h,(.52+.56*rand())*h));
        limb([stem,pair],.062*h,.027*h,5);
        for(let t=0;t<4;t++){
          const d=c+t*2.39,bud=pair.clone().add(radial(d,(.48+.43*rand())*h,(rand()-.19)*h));
          limb([pair,bud],.027*h,.006,4);
          spray(bud,d,(.61+.36*rand())*h,.66+Math.min(.5,(bud.y-base.y)*.059));
        }
      }
    }
  }
  const wood=bark.finish(root,'老树 · 分杈与盘根'),leaves=leaf.finish(root,'树荫 · 碎叶',wind);
  wood.castShadow=leaves.castShadow=true;
  let last;
  return (dist,s,t)=>{
    wind.value=t;
    if(last===s)return;
    last=s;leaves.visible=s!==3;
    leaves.material.color.setHex([0xe4ffbd,0xbcf5bc,0xffac50,0xffffff][s]);
    wood.material.color.setScalar(s===3?1.34:1);
  };
}

// A continuous pierced stone. Each occupied grid cell contributes a single
// vertex at the average of its edge crossings. Quads wrap around sign changes,
// including the inside of the holes, so the silhouette works from either side.
function scholarStone(T,root){
  const {V,C,batch}=riverWorkshop(T,418),body=batch();
  const {sin,cos,min,max,sqrt}=Math;
  const dark=C(0x535e5c),pale=C(0xa0a396),moss=C(0x77814f);
  function place(x,z,h,k,phase){
    const w=30,n=47,d=19,plane=w*n,N=plane*d;
    const values=new Float32Array(N),ids=new Int32Array(N);
    const holes=[[.14,.88,.34,.48],[-.19,2.14,.285,.399],[.06,3.07,.21,.29],[-.48,1.38,.13,.19]];
    const twist=.65*sin(phase),dx=cos(twist),dz=sin(twist);
    function field(u,v,r){
      const a=u-.23*sin(3.4*v+phase)-.079*sin(v*7.7);
      const b=r+.123*sin(1.58*v+phase)+.052*cos(u*6);
      const width=.784+.119*sin(v*5.3+phase)+.096*cos(v*9.64)-.063*v;
      const depth=.547+.125*cos(4.8*v+phase)-v*.047;
      let f=max(sqrt((a/width)**2+(b/depth)**2)-1,-v*4,3.7*(v-3.82)+sin(u*7+phase)*.52+1.86*a*a);
      for(const [cx,cy,rx,ry] of holes){
        if(Math.abs(v-cy)>ry+.24)continue;
        const shift=.17*sin(phase+cy*3.4);
        f=max(f,1-((u-cx-shift+r*.18)/rx)**2-((v-cy+.14*sin(phase+cy)+.12*u)/ry)**2);
      }
      return f+.087*cos(16*u+v*8+r*13)+.084*sin(v*16+r*6)*cos(18*u-3*v)+.057*sin(27*u+9*v);
    }
    function world(i,j,l){return [(i-14.5)*.1,(j-2)*.1,(l-9)*.105]}
    for(let l=0;l<d;l++)for(let j=0;j<n;j++)for(let i=0;i<w;i++){
      values[i+w*j+plane*l]=field(...world(i,j,l));
    }
    const stride=[1,w,plane],corner=[0,1,w,w+1,plane,plane+1,plane+w,plane+w+1];
    for(let l=0;l<d-1;l++)for(let j=0;j<n-1;j++)for(let i=0;i<w-1;i++){
      const s=i+w*j+plane*l;
      if(corner.every(offset=>(values[s+offset]<0)===(values[s]<0)))continue;
      let hits=0;
      const mean=[0,0,0];
      for(let m=0;m<8;m++)for(let t=0;t<3;t++){
        if(m&(1<<t))continue;
        const a=values[s+corner[m]],b=values[s+corner[m]+stride[t]];
        if((a<0)===(b<0))continue;
        for(let r=0;r<3;r++)mean[r]+=(m>>r)&1;
        mean[t]+=a/(a-b);hits++;
      }
      const [u,v,r]=world(i+mean[0]/hits,j+mean[1]/hits,l+mean[2]/hits);
      const p=V(x+(u*dx-r*dz)*k,h+v*k,z+(r*dx+u*dz)*k);
      const patina=sin(u*8+v*.86+r*6)*sin(v*13.2+u*3.75);
      const c=dark.clone().lerp(pale,.43+.31*patina+.12*sin(v*35+u*7));
      c.lerp(moss,max(0,patina-.31));
      ids[s]=body.point(p,c,.72+.26*min(1,v)+.17*cos(12*u+v*2));
      for(let t=0;t<3;t++){
        if((values[s]<0)===(values[s+stride[t]]<0))continue;
        const a=stride[(t+1)%3],b=stride[(t+2)%3];
        if(values[s]<0)body.quad(ids[s],ids[s-a],ids[s-a-b],ids[s-b]);
        else body.quad(ids[s],ids[s-b],ids[s-a-b],ids[s-a]);
      }
    }
  }
  return {place,finish(){
    const obj=body.finish(root,'庭石 · 透穴与皱纹');obj.castShadow=true;
    return obj;
  }};
}
