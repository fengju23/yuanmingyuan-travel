// Plate 02. The sequence of courts, not each plaque or the exact scale,
// comes from the picture. The width, height and depth factors apply only
// to the four isolated five-bay instances. Also read by measure_park.py.
const qinSizes=[[1.32,1.02,1.06],[1.12,0.925,0.98],[0.885,0.85,0.91],[1.42,1.07,1.1]];
const qinScreens=[[-16.87,-44.6,-28.64],[-16.87,-24.21,-3.3],[-16.87,3.3,24.12],
  [-16.87,28.61,44.68],[17.14,-22.13,-4.96],[17.14,4.15,23.64]];
const qinNames=['勤政殿','无逸斋','岚庭','澄怀堂'];
const qinHalls=qinSizes.map(([w,h,d],i)=>({
  w,h,d,z:39.6-26.4*i,floor:.0550117+.696*h,desk:-w*4.82
}));
function fitQinzheng(T,units){
  const adjust=(unit,id,w,h,d)=>{
    const m=unit.ms,start=id*16;
    m[start]=w;m[start+5]=h;m[start+10]=d;
    const matrix=new T.Matrix4().fromArray(m,start);
    unit.ctr[id]=unit.lods[0].geometry.boundingSphere.clone().applyMatrix4(matrix);
  };
  qinSizes.forEach(([w,h,d],i)=>adjust(units[7],38+i,w,h,d));
  // The eight small wing houses retain their plan and lower their rooflines.
  for(let id=42;id<=49;id++){
    const a=units[8],o=id*16;a.ms[o+5]=.966;
    a.ctr[id]=a.lods[0].geometry.boundingSphere.clone().applyMatrix4(new T.Matrix4().fromArray(a.ms,o));
  }
  // Unit 30 is unique. Replace the seven continuous western wall courses
  // and the central pilaster with two short runs and a walk-through gate.
  const wall=units[30].lods[2].geometry.index.array;
  wall.fill(0,468*3,552*3);wall.fill(0,816*3,840*3);
}
function qinTrail(x){
  const u=Li((-x-44)/50,0,1);
  // Pass south of the pair of elms, then wind north after the old pine.
  const v=Li((u-.47)/.53,0,1);
  return .93*Math.sin(u*2*Math.PI)**2-6.2*v*v*(3-2*v);
}
function createQinzheng(T){
  const X=-504.78,Z=228.42,{abs,min,max,hypot}=Math,$=id=>document.getElementById(id);
  const book=createQinBook(),bar=$('nineWalk');
  let focused=false,model;
  const within=(x,z)=>x>-95&&x<42&&z>-59&&z<70&&(x>-43||abs(z-qinTrail(x))<4);
  const active=()=>!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&!worldPoet.active&&!garden.active&&within(we.x-X,we.z-Z);
  const desks=createNearbyDesk(book,active);
  function inside(x,z){
    return qinHalls.some(r=>abs(x-X)<8.48*r.w&&abs(z-Z-r.z)<3.12*r.d);
  }
  function height(xx,zz){
    const x=xx-X,z=zz-Z,w=abs(x);
    if(x< -95||x>40||z>58.35||z< -56)return null;
    if(z>48.68&&w<7.6)return null;
    if(z>57.49&&w>7.68&&w<36.82)return 4;
    for(const [a,start,end] of qinScreens)if(abs(x-a)<.32&&z>start-.15&&z<end+.15)return 4;
    if(model)for(const [a,b,rx,rz] of model.beds)if(((x-a)/rx)**2+((z-b)/rz)**2<1)return 4;
    if(x< -37.4){
      if(abs(x+40.7)<.95&&abs(z)<2.35)return abs(z)<1.47?.14:4;
      if(x>=-94&&abs(z-qinTrail(x))<1.26){
        const i=Math.min(100,Math.floor((-x-37.4)/.56)),a=-37.68-i*.56;
        return max(.14,mt.land(X+a,Z+qinTrail(a))+.108);
      }
    }
    if(x< -2.1&&x>=-37.4&&abs(z)<1.26)return .125;
    if(w>21.5){
      const r=qinHalls.find(g=>abs(z-g.z)<10.14);
      if(!r||w>35.7)return null;
      const u=abs(z-r.z)/1.287,v=abs(w-28.6)/1.287;
      if(v<2.55&&u<5.23)return 5;
      if(abs(v-3.21)<.18&&[1.86,4.96,6.04].some(p=>abs(u-p)<.18))return 4;
      if(v<3.74&&u<6.54)return .48;
      if(u<1.92&&w<28.6&&v<4.77)return v<4.08?.48:v<4.43?.334:.196;
      return null;
    }
    for(const r of qinHalls){
      const u=w/r.w,d=abs(z-r.z)/r.d;
      if(d>7.05||w>16.25)continue;
      if(d>6.1||u>10.5)return paving(x,z);
      if(u<1.16&&d<4.69)return r.floor;
      if(d<2.52&&u<8.09){
        if(abs(x-r.desk)<1.57&&abs(z-r.z)<.76)return 4;
        if(abs(x+r.desk)<1.69&&abs(z-r.z)<.88)return 4;
        if(u>7.38&&d<1.76)return 4;
        return r.floor;
      }
      if(d<3.15&&u<8.71)return 4;
      if(d<4.7){
        if(abs(d-4.17)<.25&&[1.96,5.52,8.35,10.07].some(p=>abs(u-p)<.26))return 4;
        if(abs(u-10.07)<.24&&(d<.24||abs(d-2.87)<.24))return 4;
        return r.floor;
      }
      if(u<2&&d<6.09)return .055+r.h*(d<5.04?.68:d<5.38?.51:d<5.72?.34:.17);
      return paving(x,z);
    }
    return paving(x,z);
  }
  function paving(x,z){
    if(abs(x)<2.16&&z>-51&&z<49)return .09;
    // Clear the old plinth and walls beyond the resized footprint.
    return abs(x)<16.32&&z>-47&&z<46.85?.055:null;
  }
  function nearest(){
    return qinHalls.findIndex(r=>abs(we.x-X-r.desk)<2.48&&abs(we.z-Z-r.z)<1.84);
  }
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    const i=nearest();if(i<0)return false;
    desks.open(i);return true;
  }
  function stop(){
    if(focused){desks.hide();bar.hidden=true;focused=false;mi()}
  }
  function camera(){
    if(!active())return false;
    const x=we.x-X,z=we.z-Z;
    const hall=max(...qinHalls.map(r=>min((9-abs(z-r.z))/4,(r.w*10.5-abs(x))/3)));
    const gate=min((9-abs(z-55))/4,(7-abs(x))/3);
    const pass=min((6-abs(x+40.7))/4,(3.2-abs(z))/1.2);
    return courtyardCamera(max(gate,hall,pass),1.54);
  }
  function frame(){
    const x=we.x-X,z=we.z-Z,range=hypot(x+18,z);
    if(!model&&range<184)model=buildQinzheng(T,X,Z,book.image);
    if(model){
      model.root.visible=range<198&&!worldPoet.active;
      if(model.root.visible)model.update(x,z,garden.season.value,Li(.52-Math.sin((gn-6)*Math.PI/12)*3.5,0,1),book.state);
    }
    if(!active()){stop();return false}
    focused=true;
    const r=qinHalls.findIndex(g=>abs(z-g.z)<5*g.d&&abs(x)<g.w*10.5);
    const name=x< -39?'勤政亲贤 · 西径':r>=0?qinNames[r]:z>48?'勤政亲贤 · 南门':'勤政亲贤';
    if($('region').textContent!==name)$('region').textContent=name;
    $('goal').hidden=$('prompt').hidden=true;Nn.visible=false;
    const i=nearest(),guide=gardenGuides();
    if(!guide)desks.update(i);
    else if(i<0||Ji||Xn||Vo!=='play')desks.hide();
    bar.hidden=!guide||i<0||Ji||!!Xn||Vo!=='play'||book.visible();
    if(!bar.hidden)$('nineAction').textContent='展阅奏札';
    if(guide){
      $('task').textContent='勤政四札';$('mission').textContent=name;
      $('tip').textContent='每进西案各有一札，近案按 E 展阅。中庭向西可出山门。';
    }
    return true;
  }
  return {frame,height,camera,inside,stop,action,save:book.save,restore:book.restore};
}
