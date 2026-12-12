// These are two original installations in existing buildings, not reconstructions.
const hallPrintImage = new Image();
hallPrintImage.src = 'assets/images/fourseals.jpg';

document.documentElement.style.setProperty('--gardenPrint','url("'+hallPrintImage.src+'")');

// Hanging silk banners sit behind the outer colonnade, clear of the centre bay.
function addHallBanners(T, hall, kind) {
  const music = kind === 'music';
  const pair = music ? ['一曲清音传水上','数声金石入云间'] : ['山水四时皆入画','烟霞千里尽成章'];
  for (const side of [-1,1]) {
    const canvas = document.createElement('canvas');
    canvas.width=160;canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=music?'#7a2a20':'#124241';ctx.fillRect(0,0,160,1024);
    ctx.strokeStyle='#e4ac5c';ctx.lineWidth=3;
    for(const u of [5,13])ctx.strokeRect(u,u,160-u*2,1024-u*2);
    ctx.font='94px brush,KaiTi,serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#ffe4a3';
    [...pair[side<0?1:0]].forEach((c,k)=>ctx.fillText(c,80,156+k*119,118));
    for(const y of [61,963]){
      ctx.beginPath();ctx.arc(80,y,22,0,Math.PI*2);ctx.stroke();
      ctx.fillRect(70,y-10,20,20);
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const scroll=new T.Mesh(new T.PlaneGeometry(.68,4.38),new T.MeshBasicMaterial({map}));
    scroll.position.set(side*3.75,3.93,7.86);
    hall.add(scroll);
  }
}

function furnishStudio(T, root, kind, kit) {
  const {box,post,pearl,vec,branch,desk,vase,plane,contact} = kit;
  const music=kind==='music', gold=0xe2af57, dark=0x452219, red=0x882a1e;
  const jade=music?0x124942:0x2b6356, silk=0xffd690, black=0x211a15;
  const {sin,cos,PI}=Math;
  function leaf(x,y,z,w,h,season,flat=false) {
    const paper=document.createElement('canvas');paper.width=760;paper.height=504;
    const ctx=paper.getContext('2d');
    const page=plane(paper,x,y,z,w,h,flat?-PI/2:0,0,1,1,.35);
    function paint() {
      ctx.drawImage(hallPrintImage,(season%2)*768+4,(season>>1)*512+4,760,504,0,0,760,504);
      page.material.map.needsUpdate=true;
    }
    if(hallPrintImage.naturalWidth)paint();
    else hallPrintImage.addEventListener('load',paint,{once:true});
    return page;
  }
  // Framed brocade on the back wall and two pierced end screens.
  box(dark,0,2.69,-5.78,8.27,5,.15);
  box(jade,0,2.74,-5.66,8.01,4.78,.102);
  for (const side of [-1,1]) {
    for(const [r,w,h] of [[.04,7.92,4.64],[.017,7.74,4.46],[.056,6.22,4.15]]){
      box(gold,side*w/2,2.74,-5.595,r,h,.052);
      box(gold,0,2.74+side*h/2,-5.595,w,r,.052);
    }
    for(const x of [3.29,3.83])box(gold,side*x,2.74,-5.592,.024,4.18,.044);
    for(let k=0;k<9;k++){
      const y=.92+k*.454;
      for(const a of [-1,1]) for(const b of [-1,1]){
        branch(vec(side*3.56,y+b*.21,-5.57),vec(side*3.56+a*.216,y,-5.57),.026,gold);
      }
      pearl(k%2?red:silk,side*3.56,y,-5.568,.058,.058,.034);
    }
    // Lantern ribs, capitals, tassels and curved brackets on the inner columns.
    for (const z of [-2.8,3.0]) {
      const x=3.82*side;
      branch(vec(x,4.93,z),vec(x,5.55,z),.028,dark);
      post(gold,x,4.86,z,.13,.14);
      pearl(music?0xe95729:0xffc566,x,4.3,z,.37,.51,.37);
      for(let j=0;j<10;j++){
        const point=t=>vec(x+.375*cos(t)*cos(j*PI/5),4.3+.514*sin(t),z+.375*cos(t)*sin(j*PI/5));
        for(let a=-3;a<3;a++)branch(point(a*.386),point((a+1)*.386),.012,gold);
      }
      for(const s of [-1,1]){
        post(dark,x,4.3+s*.47,z,.205,.1);
        post(gold,x,4.3+s*.51,z,.216,.032);
      }
      post(red,x,3.56,z,.041,.44);
      pearl(gold,x,3.71,z,.061,.06,.061);
    }
  }
  const panorama=leaf(0,2.74,-5.55,6.14,4.075,music?2:0);
  if(music){
    contact(0,-3.2,10,4);
    for(const s of [-1,1]){contact(7*s,0,4.2,3);contact(12.65*s,0,3,2.2)}
    return furnishChimes(T,root);
  }

  // The central press is flanked by a paper desk and a drying table.
  desk(0,-1.86,5.1);
  box(0xbb7641,0,1.071,-1.86,2.56,.08,1.16);
  box(0x724225,0,1.119,-1.86,1.7,.024,1.09);
  leaf(0,1.139,-1.86,1.59,1.04,0,true);
  for(const side of [-1,1]){
    desk(7*side,.1,3.95);
    vase(8.36*side,1.04,.02,side<0?0:3,.76);
    for(let n=0;n<3;n++){
      const x=side*(1.36+n*.39);
      post(0xcbdacb,x,1.114,-1.67,.166,.15);
      post([0x28201c,0x265c54,0xb1432a][n],x,1.194,-1.67,.137,.012);
    }
    post(0xc7dbbb,side*1.64,1.27,-2.163,.17,.46);
    for(let j=0;j<6;j++){
      const a=j*1.047,mid=vec(side*1.64+cos(a)*.126,1.56,-2.16+sin(a)*.126);
      const tip=vec(side*1.64+cos(a)*.24,1.86+.13*sin(4*a),-2.16+sin(a)*.24);
      branch(mid,tip,.023,j%2?black:0xa3652a);
      branch(vec(side*1.64,1.14,-2.16),mid,.034,0xa16128);
      pearl(black,tip.x,tip.y,tip.z,.032,.058,.032);
    }
    // Paper scroll rack with contrasting lacquer end caps and brass ferrules.
    const a=side*12.65;
    for(const s of [-1,1]){
      for(const h of [-.38,.38])box(dark,a+s*.92,1.41,h,.098,2.76,.098);
      box(gold,a+s*.92,2.63,0,.13,.065,.94);
    }
    for(let k=0;k<4;k++){
      const y=.24+k*.66;
      box(red,a,y,0,2.18,.098,.96);
      box(gold,a,y,.485,2.18,.021,.014);
      for(let j=-3;j<=3;j++){
        const x=a+j*.241;
        branch(vec(x,y+.162,-.38),vec(x,y+.162,.396),.153,j%2?silk:0xdcc59c);
        pearl(j%2?jade:dark,x,y+.162,.403,.1,.1,.056);
        pearl(gold,x,y+.162,.46,.045,.045,.015);
      }
    }
    contact(a,0,3.9,2.6);
  }
  for(let j=0;j<6;j++){
    box(j%2?0xfbdeaa:0xf9f2d1,-6.61,1.063+.046*j,.08,1.99,.044,1.06);
  }
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)leaf(6.03+j*1.21,1.05,-.214+i*.60,.87,.566,2*i+j,true);
  const showSeason=season=>{
    const img=panorama.material.map.image;
    if(!hallPrintImage.naturalWidth)return;
    img.getContext('2d').drawImage(hallPrintImage,(season%2)*768+4,(season>>1)*512+4,760,504,0,0,760,504);
    panorama.material.map.needsUpdate=true;
  };
  return {showSeason};
}
