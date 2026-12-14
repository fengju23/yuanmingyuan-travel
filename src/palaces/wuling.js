// Plate 14. Retain the old three-degree orientation. Work in the local
// frame so the banks, two bridges and both sets of stair treads agree.
const wulingSite={X:-989.82,Z:-516.06,a:-Math.PI/60};
const wulingSizes=[[0,-18,1.276,.961,1.56,1.92],[-23.92,-3.82,.972,.932,1.3,.052],
  [23.92,-3.82,.972,.932,1.3,.052],[-24.96,23.88,.86,.844,1.18,.052],[24.96,23.88,.86,.844,1.18,.052]];
const wulingHomes=wulingSizes.map(([x,z,w,h,d,base],i)=>{
  const s=i===1?1:i===2?-1:0,small=i>2;
  return {x,z,w,h,d,s,small,base,c:s?0:1,floor:base+h*(small?.456:.696)};
});
const wulingPeaches=[[-5,79],[3.47,81],[-6.45,44],[4.49,43.21],[8.98,38.7],[-9.86,37],
  [-4.68,34.6],[5.71,32.69],[-14.69,21.28],[14.87,21.38],[-20.18,17.78],[19.65,18.34],
  [-4.39,17.33],[7.72,19.16],[-7.37,6.99],[5.11,7.28],[-19.47,6.06],[16.11,6.8],
  [-32,18.8],[31,19.8],[31,7.1],[-30,5.82],[-6.6,-6.11],[6.77,-6.28],
  [15.69,-13.9],[-16.67,-12.12],[-18.64,-23.31],[19.26,-21.87],[-4.61,-32.2],[4.72,-33.63]];
const wulingCos=Math.cos(wulingSite.a),wulingSin=Math.sin(wulingSite.a);
function wulingWorld(x,z){
  return [wulingSite.X+x*wulingCos+z*wulingSin,wulingSite.Z+z*wulingCos-x*wulingSin];
}
function wulingLocal(x,z){
  x-=wulingSite.X;z-=wulingSite.Z;
  return [x*wulingCos-z*wulingSin,z*wulingCos+x*wulingSin];
}
function wulingCreek(x){return 12.29+.89*Math.sin(.154*x)+.46*Math.sin(.28*x)}
function wulingWidth(x,s){
  const taper=Math.max(0,Math.min(1,(Math.abs(x)-2.42)/6,(38-Math.abs(x))/6));
  return 3.27+taper*(.58*Math.sin(.39*x+.9*s)+.31*Math.sin(.762*x-.53*s));
}
// Three short flights with level rests, then a turn south above the eaves.
function wulingRidge(x,z){
  if(x<3.6)return 7.68;
  if(x<32.4){
    const f=(x-3.6)/9.6,k=Math.floor(f);
    return 7.68+.18*(k*22+Math.min(22,Math.ceil((f-k)*24)));
  }
  return 19.56+.18*Math.max(0,Math.min(16,Math.ceil((z+49.32)/.4)));
}
function wulingLandmark(x,z,old){
  if(x<1||x>55||z< -65||z> -26)return old;
  const {min,max,abs,hypot}=Math;
  // Slope away from the walk toward the natural water on both sides.
  const edge=max(0,min(1,(x-1)/4,(55-x)/15,(-26-z)/10,(z+65)/11));
  const step=wulingRidge(Math.max(3.6,x),z);
  const y=step-.62-.71*max(0,abs(z+51.22)-2.4);
  const knoll=21.17-1.06*max(0,hypot(x-35,z+42)-3.9);
  const trim=abs(z+51.22)<4.9||abs(x-34.6)<4&&z<=-42?step-.58:24;
  const ridge=max(old,min(trim,max(y,knoll)));
  return old+(ridge-old)*edge*edge*(3-2*edge);
}
function wulingBank(xx,zz,old){
  const [x,z]=wulingLocal(xx,zz);
  old=wulingLandmark(x,z,old);
  if(x< -59||x>72||z>51||z< -58)return old;
  const {abs,exp,min,max}=Math;
  // Grade a passage through the north ridge. Keep the path clear at its summit.
  if(z< -30&&abs(x)<7){
    const cut=min(1,(7-abs(x))/3,(-z-30)/5,(z+58)/4);
    const cap=1.52+min(5.8,max(0,-z-31.5)*.348);
    return old+max(0,cut)*(min(old,cap)-old);
  }
  if(z< -32||z>50)return old;
  const offset=z-wulingCreek(x),distance=abs(offset)+3.27-wulingWidth(x,Math.sign(offset));
  if(distance<5.04){
    const t=min(1,(5.04-distance)/2.67,max(0,(x+59)/12),max(0,(72-x)/5));
    return old+min(0,-1.76-old)*t*t*(3-2*t);
  }
  const taper=min(1,max(0,(abs(x)-32.5)/4))*min(1,max(0,(50-abs(x))/5))*min(1,(distance-5.04)/3);
  if(taper<=0)return old;
  return old+taper*(3.8*exp(-((z+9)**2)/153)+2.38*exp(-((z-26)**2)/74));
}
function wulingGround(grid){
  for(let z=-582;z<=-457;z++)for(let x=-1056;x<=-910;x++){
    const i=(z+1100)*2800+x+1400;
    grid[i]=Math.round(100*wulingBank(x,z,grid[i]*.01));
  }
}
function wulingShape(mesh,v){
  const b=mesh.boundingSphere;
  if(Math.abs(b.center.x-wulingSite.X)>b.radius+77||Math.abs(b.center.z-wulingSite.Z)>b.radius+64)return;
  // The original lawn uses triangles wider than the new creek. Split edges
  // on both adjoining faces before lowering the bed, keeping shared UVs.
  const raw=mesh.index.array,points=Array.from(v),faces=[],half=new Map();
  const uv=Array.from(mesh.attributes.uv.array);
  function edge(i,j){
    const a=3*i,b=3*j,dx=points[a]-points[b],dz=points[a+2]-points[b+2];
    const size=dx*dx+dz*dz;
    if(size<=1.06)return 0;
    const [x,z]=wulingLocal((points[a]+points[b])*.5,(points[a+2]+points[b+2])*.5);
    if(Math.abs(z-12.3)>6.6+Math.abs(dz)*.51+Math.abs(dx)*.03||Math.abs(x-5)>66+Math.abs(dx)*.52)return 0;
    return size;
  }
  function split(i,j,k){
    const ab=edge(i,j),bc=edge(j,k),ca=edge(k,i);
    if(!ab&&!bc&&!ca){faces.push(i,j,k);return}
    if(bc>ab&&bc>=ca)[i,j,k]=[j,k,i];
    else if(ca>ab&&ca>bc)[i,j,k]=[k,i,j];
    const id=Math.min(i,j)*1000000+Math.max(i,j);
    let m=half.get(id);
    if(m===undefined){
      m=points.length/3;half.set(id,m);
      for(let r=0;r<3;r++)points.push((points[3*i+r]+points[3*j+r])*.5);
      for(let r=0;r<2;r++)uv.push((uv[2*i+r]+uv[2*j+r])*.5);
    }
    split(i,m,k);split(m,j,k);
  }
  for(let j=0;j<raw.length;j+=3)split(raw[j],raw[j+1],raw[j+2]);
  if(half.size){
    v=new Float32Array(points);
    mesh.setIndex(faces);
    mesh.setAttribute('position',new Mr.BufferAttribute(v,3));
    mesh.setAttribute('uv',new Mr.Float32BufferAttribute(uv,2));
  }
  let any=half.size>0;
  for(let i=0;i<v.length;i+=3){
    const y=wulingBank(v[i],v[i+2],v[i+1]);
    if(y!==v[i+1]){v[i+1]=y;any=true}
  }
  if(any){mesh.deleteAttribute('normal');mesh.computeVertexNormals();mesh.computeBoundingSphere()}
}
function wulingTrees(forest,land){
  for(const kind in forest)forest[kind]=forest[kind].filter(t=>{
    const [x,z]=wulingLocal(t[0],-t[1]);
    if(Math.abs(x)>73||Math.abs(z)>98)return true;
    if(x>1&&x<55&&z> -65&&z< -26){
      if(x<39&&Math.abs(z+51.22)<5.5||x>17&&x<41&&z> -53)return false;
      t[2]=land(t[0],-t[1])-.096;
    }
    if(Math.abs(x)<3.55&&z>41&&z<90||Math.abs(x)<5.16&&z< -29&&z> -57)return false;
    if(x> -57&&x<70&&Math.abs(z-wulingCreek(x))<4.8)return kind==='rock'&&land(t[0],-t[1])>-.3;
    if(Math.abs(x)>32&&Math.abs(x)<51&&z> -32&&z<50)t[2]=land(t[0],-t[1])-.08;
    return true;
  });
}
function fitWuling(T,units){
  // Group 35 is a single repeat of the generic enclosed court and pavement.
  // Retire only this placement. The five houses and original gate keep their IDs.
  units[35].num=0;
  wulingHomes.forEach(({x,z,w,h,d,s,small,base},i)=>{
    const unit=units[small?8:7],slot=small?51+i:50+i;
    const m=new T.Matrix4().makeRotationY(wulingSite.a+s*Math.PI/2);
    const [a,b]=wulingWorld(x,z);
    m.scale(new T.Vector3(w,h,d));m.setPosition(a,base,b);m.toArray(unit.ms,16*slot);
    unit.ctr[slot]=unit.lods[2].geometry.boundingSphere.clone().applyMatrix4(m);
  });
}
const wulingBridges=[[48,77,1.04,1.96],[5.75,18.8,.445,1.62]];
function wulingPlanks(z,[start,end,lift]){
  const f=(z-start)/(end-start);
  return .14+4*lift*f*(1-f);
}
// The park roads on either side of the former court also cross the new bed.
const wulingCrossings=[[51.36,2.96,.72,.37],[-46.5,1.72,.56,.39]];
function wulingCauseway(z,[,,north,south]){
  const t=(z-5)/16;
  return (1-t)*north+t*south+2.74*t*(1-t);
}
function wulingSteps(z){
  if(z>=-8.44)return .106+Math.max(0,Math.min(12,Math.ceil((-z-3.64)/.4)))*1.814/12;
  if(z>=-31.5)return 1.92;
  return 1.92+Math.min(36,Math.ceil((-z-31.5)/.45))*.16;
}
function createWulingRoute(T){
  const {X,Z,a}=wulingSite,{abs,hypot,min,max}=Math,$=id=>document.getElementById(id);
  const book=wulingMist(),bar=$('nineWalk');
  const near=(x,z)=>abs(x)<40&&z> -33&&z<=48||x> -51&&x<56&&z>3&&z<23||abs(x)<7&&z<=-33&&z> -57||abs(x)<7&&z>48&&z<90||x>=0&&x<41&&z< -35&&z> -56;
  const active=()=>!_t&&!At&&!Nt&&!ft&&!ln&&Pt<0&&!garden.active&&!worldPoet.active&&near(...wulingLocal(we.x,we.z));
  const desk=createNearbyDesk(book,active);
  let root,update,focused=false;
  const room=(x,z)=>wulingHomes.findIndex(h=>{
    const u=x-h.x,v=z-h.z;
    return abs(u*h.c-v*h.s)<(h.small?5.09:8.59)*h.w&&abs(u*h.s+v*h.c)<(h.small?2.48:3.12)*h.d;
  });
  function inside(xx,zz){
    if(abs(xx-X)>39||abs(zz-Z)>58)return false;
    const [x,z]=wulingLocal(xx,zz);
    return abs(x-34.6)<3.22&&abs(z+40.16)<2.22||room(x,z)>=0||abs(x)<2.88&&abs(z+51.22)<2.77;
  }
  function height(xx,zz){
    if(abs(xx-X)>57||abs(zz-Z)>91)return null;
    const [x,z]=wulingLocal(xx,zz),w=abs(x);
    if(z>=5&&z<=21)for(const b of wulingCrossings){
      const dx=abs(x-b[0]);
      if(dx<b[1]+.13)return dx>b[1]-.08?4:wulingCauseway(z,b);
    }
    for(const b of wulingBridges){
      if(z<b[0]||z>b[1]||w>b[3]+.23)continue;
      return w>b[3]?5:wulingPlanks(z,b);
    }
    if(abs(w-33.25)<1.32&&z>5.11&&z<19.58)return abs(w-33.25)>1.081?4:.206;
    if(z>=77&&z<87&&w<1.78||z>31.47&&z<=48&&w<1.86)return .14;
    if(x>=3.08&&x<36.82&&abs(z+51.22)<=1.932){
      if(abs(z+51.22)>1.711&&!(x>32.89&&x<36.31&&z> -51.22)||x>36.51)return 26;
      return wulingRidge(x,z);
    }
    if(abs(x-34.6)<1.98&&z> -49.33&&z< -42.91)return abs(x-34.6)>1.717?26:wulingRidge(x,z);
    if(abs(x-34.6)<4.13&&z>=-42.93&&z< -37.24)
      return abs(x-34.6)>3.88||z> -37.6||z< -42.77&&abs(x-34.6)>1.66?26:22.44;
    if(z<-47.7&&z>=-54.88&&w<3.66){
      if(w>3.35||z< -54.53||abs(w-2.64)<.24&&abs(abs(z+51.22)-2.64)<.24||
         x< -2.43&&abs(z+51.22)<1.48)return 11;
      return 7.68;
    }
    if(z<=-31.5&&z>=-47.7&&w<2.08)return w>1.73?11:wulingSteps(z);
    if(hypot(x+12.35,z-4.225)<.406||hypot(x+10.8,z-4.74)<.77||hypot(x-13.7,z-5.731)<.58||
       hypot(x-11.08,z-18.91)<.72||hypot(x+15.82,z-18.93)<.52)return 4;
    if(w>=38.82||z>32.12||z< -32.82)return null;
    for(const h of wulingHomes){
      if(abs(x-h.x)>14.04||abs(z-h.z)>12.3)continue;
      const y=gardenHallFloor(x,z,h);
      if(y!==null)return y;
    }
    if(w<14.04&&z< -8.44&&z> -29.65){
      if(w>13.52||abs(z+8.44)<.32&&w>2.16||z< -29.23&&w>1.92)return 6;
      return 1.92;
    }
    if(z>=-31.55&&z<=-29.64&&w<2.1)return w<1.74?1.92:6;
    if(z<=-3.64&&z>=-8.44&&w<2.37)return w<2.07?wulingSteps(z):5;
    if(z>20.44&&z<31.57&&w<8.41)return null;
    if(w<1.87&&z> -3.65&&z<20.5||abs(z+3.82)<1.32&&w<16.23)return .106;
    if(z>31.29&&z<32.18&&w<26.24||abs(w-24.96)<1.24&&z>=29.53&&z<31.88)return .099;
    if(w<37.87&&z> -30.8&&z<30.76){
      if(abs(w-12.48)<1.61&&abs(z-6.24)<1.44||abs(w-13.52)<.45&&abs(z-9.36)<.45)return null;
      if(abs(w-28.08)<.44&&abs(z+19.76)<.43)return 5;
      for(const [u,v] of wulingPeaches)if(abs(x-u)<.234&&abs(z-v)<.221)return 4;
      return -5;
    }
    return null;
  }
  const at=(x,z)=>abs(x+6.061)<2.68&&abs(z+18)<2.5?0:-1;
  function stop(){desk.hide();focused=false}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(book.visible()){book.close();return true}
    if(at(...wulingLocal(we.x,we.z))<0)return false;
    desk.open(0);return true;
  }
  function camera(){
    if(!active())return false;
    const [x,z]=wulingLocal(we.x,we.z);
    const t=z> -11?min((40-abs(x))/6,(41-z)/6):min((40-abs(x))/6,(z+57)/3);
    return courtyardCamera(t,x>30&&z< -35?1.68:1.58);
  }
  const names=['武陵春色 · 正馆','听涧堂','看山堂','临溪斋','映霞轩'];
  function frame(){
    const d=hypot(we.x-X,we.z-Z);
    if(!root&&d<194){
      root=new T.Group();root.position.set(X,0,Z);root.rotation.y=a;root.name='武陵春色 · 桃溪';
      an.add(root);update=buildWuling(T,root,book.material(T));
    }
    if(root){
      root.visible=d<201;
      if(root.visible)update(d,garden.season.value,Kt,gn);
    }
    if(!active()){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    const [x,z]=wulingLocal(we.x,we.z),i=at(x,z),h=room(x,z);
    focused=true;
    const label=x>30&&z< -35&&z>=-42.93?'揽胜台':x>3.6&&z< -35?'东岭石阶':i===0?'桃溪拂雾':h===0&&abs(z+18)<1.3?'武陵春色 · 堂心':names[h]||(z>77?'武陵南径':z>48?'武陵溪桥':
      z>31.48?'夹岸桃林':z>20.51&&abs(x)<8.38?'武陵南门':abs(x)>39?'桃溪石桥':z>18.8?'谷口花径':z>5.74?'桃花涧':
      z> -3.64||abs(x)>14?'松石径':z> -8.45?'山馆前阶':z> -31.5?'山馆石台':z> -47.7?'松间磴道':'望溪亭');
    if($('region').textContent!==label)$('region').textContent=label;
    if(!gardenGuides())desk.update(i);else if(i<0)desk.hide();
    $('prompt').hidden=$('goal').hidden=true;Nn.visible=false;
    bar.hidden=!gardenGuides()||i<0||book.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){$('nineAction').textContent='拂雾';$('mission').textContent=label;$('tip').textContent='按 E 赏画，走开自动收起。'}
    return true;
  }
  return {frame,height,inside,camera,stop,action};
}
