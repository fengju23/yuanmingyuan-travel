// Two furnishings in the Jiangnan cottage's local frame. The doorway and
// the view through the opposite wall stay clear between the central posts.
function furnishPeony(T,root,west,image){
  const {PI,sin,cos}=Math,tau=2*PI,V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
  const xy=a=>new T.Quaternion().setFromAxisAngle(V(0,0,1),a);
  const xz=a=>new T.Quaternion().setFromAxisAngle(up,a);
  const plain=new T.Quaternion(),p=V(),n=V(),rgb=new T.Color();
  const legs=west?0x462719:0x622820,veneer=west?0x834525:0x923f2e,black=0x2b1916;
  const gold=0xdbaa56,bronze=0x996131,porcelain=0xf2ecce,blue=0x294e76,jade=0x8bb69a;
  const silk=west?0x315b52:0x6b2636,trim=west?0xb0c497:0xe6a68a;
  const A=-3.34,B=3.34,Z=-.38,H=west?1.06:.91;
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10);
  const sphere=new T.SphereGeometry(1,8,5),hoop=new T.TorusGeometry(1,.083,5,18);
  // Bake all furnishings, fretwork and flowers into one draw per room.
  const points=[],normals=[],colors=[],tri=[];
  function part(g,c,x,y,z,w,h,d,q=plain){
    const first=points.length/3,{position,normal}=g.attributes;rgb.set(c);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i);
      p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
      n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
      points.push(x+p.x,y+p.y,z+p.z);normals.push(n.x,n.y,n.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
    for(const j of g.index.array)tri.push(first+j);
  }
  function box(...args){part(cube,...args)}
  function orb(c,x,y,z,w,h=w,d=w,q){part(sphere,c,x,y,z,w,h,d,q)}
  function bar(c,x,y,z,a,b,f,r){
    const v=V(a-x,b-y,f-z),q=new T.Quaternion().setFromUnitVectors(up,v.clone().normalize());
    part(tube,c,(x+a)/2,(y+b)/2,(z+f)/2,r,v.length(),r,q);
  }
  function ring(c,x,y,z,r){part(hoop,c,x,y,z,r,r,r)}
  function lathe(c,x,y,z,k,profile){
    const g=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),18);
    part(g,c,x,y,z,k,k,k);
  }
  function patch(c,u,v,point){
    const at=points.length/3;rgb.set(c);
    for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
      const a=i/u,b=j/v,r=point(a,b);
      n.subVectors(point(a+.002,b),r).cross(point(a,b+.002).sub(r)).normalize();
      points.push(r.x,r.y,r.z);normals.push(n.x,n.y,n.z);
      const shade=.73+.33*b;
      colors.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
      if(i===u||j===v)continue;
      const h=at+j*(u+1)+i;tri.push(h,h+1,h+u+1,h+1,h+u+2,h+u+1);
    }
  }
  function desk(x,h){
    box(legs,x,h-.058,Z,2.28,.116,.987);
    box(black,x,h-.14,Z,2.12,.055,.91);box(bronze,x,h-.105,Z,2.29,.012,.995);
    box(veneer,x,h-.012,Z,2.266,.026,.979);
    for(const s of [-1,1]){
      const a=x+.98*s;
      box(legs,a,.234,Z,.074,.076,.772);
      for(const t of [-1,1]){
        const z=Z+t*.383;
        box(legs,a,h*.45,z,.092,.9*h,.097);
        box(veneer,a,.064,z,.118,.128,.116);box(gold,a,.122,z,.12,.016,.12);
        box(veneer,a-s*.143,h-.178,z,.27,.049,.079);
        box(legs,a-s*.109,h-.277,z,.182,.041,.069);
        for(const j of [.065,.197])box(legs,a-s*j,h-.217,z,.034,.13,.064);
        box(gold,a-s*.132,h-.227,z,.037,.037,.074,xy(PI/4));
      }
    }
    box(silk,x,h+.005,Z,2.073,.01,.833);
    for(const s of [-1,1])box(gold,x,h+.012,Z+s*.375,1.999,.005,.009);
    // Woven border, corner lozenges and a darker centre beneath the legs.
    box(silk,x,.012,Z,2.657,.021,1.947);
    box(west?0x203e3e:0x532132,x,.023,Z,2.26,.005,1.12);
    for(const s of [-1,1]){
      box(gold,x,.025,Z+s*.876,2.49,.006,.019);
      box(gold,x+s*1.245,.025,Z,.019,.006,1.766);
      for(let i=-5;i<=5;i++)box(i%2?trim:bronze,x+i*.221,.027,Z+s*.745,.071,.008,.071,xz(PI/4));
    }
  }
  function vase(x,y,z,k,c){
    lathe(c,x,y,z,k,[[0,0],[.127,0],[.122,.046],[.209,.142],[.224,.253],[.197,.362],
      [.103,.464],[.084,.539],[.087,.645],[.122,.679],[.104,.695],[.076,.663],[.071,.554]]);
    for(const [h,w] of [[.019,.13],[.255,.226],[.35,.205],[.661,.11]]){
      part(tube,blue,x,y+h*k,z,w*k,.018*k,w*k);
    }
    for(let i=0;i<10;i++){
      const a=tau*i/10;
      box(i%2?gold:blue,x+.214*k*sin(a),y+.306*k,z+.214*k*cos(a),.046*k,.046*k,.018*k,xz(a).multiply(xy(PI/4)));
    }
  }
  function bouquet(x,y,z,k){
    const palettes=[[0xa51a3f,0xe03757,0xfb7774,0xffaba1],[0xd6977c,0xfacfba,0xfff8cd,0xfff7dc],[0xcc4c61,0xf98695,0xffb6ad,0xffe6cb]];
    const buds=[[-.355,1.14,.09,.213],[.31,1.365,-.087,.198],[.119,.987,.165,.177]];
    buds.forEach(([u,v,w,size],i)=>{
      const a=x+u*k,b=y+v*k,d=z+w*k,r=size*k;
      bar(0x4e6135,x,y+.599*k,z,a,b,d,.014*k);
      // Cup-shaped petals overlap in three staggered whorls; the tips curl outwards.
      const facing=new T.Quaternion().setFromUnitVectors(up,V(u*.81,.77,.72).normalize());
      for(let row=0;row<3;row++){
        const count=10-row*2;
        for(let j=0;j<count;j++){
          const az=j*tau/count+row*.635,flute=1+.09*cos(j*5.53);
          patch(palettes[i][(j+row)%4],4,3,(s,t)=>{
            const th=az+(s-.5)*(.31+.72*t),curve=sin(PI*s);
            const radial=r*(.064+t*(.941-row*.254))*flute;
            return V(sin(th)*radial,r*(.48*sin(t*1.84)+.14*curve+.071*sin(11*s+az)*t+row*.136-.32*t*t),cos(th)*radial)
              .applyQuaternion(facing).add(V(a,b,d));
          });
        }
      }
      orb(0xffbc50,a,b+r*.48,d+r*.45,.17*r,.148*r,.16*r);
    });
    for(let i=0;i<14;i++){
      const s=i%2?1:-1,h=y+k*(.727+.031*i),w=z+k*.108*cos(i*4.2);
      const start=x+(i%3===0?-.12:i%3===1?.115:.069)*k;
      const end=x+s*(.303+.33*Math.abs(sin(i*1.51)))*k;
      bar(0x475e31,x,y+.626*k,z,start,h,w,.009*k);
      patch([0x315f3a,0x487548,0x688547][i%3],2,4,(a,b)=>{
        const width=.119*k*(a*2-1)*(.02+sin(PI*b));
        return V(start+(end-start)*b,h+.186*k*sin(b*2.8)+width*.53,w+b*.138*k*sin(i)-width+.024*k*cos(a*PI*2));
      });
    }
  }
  function scrolls(x,y,z,count){
    for(let i=0;i<count;i++){
      const c=[blue,silk,0x706531,0x863e32][i%4],t=y+i*.06;
      const m=x+.032*sin(4*i);
      box(c,m,t+.029,z,.452,.058,.31);box(porcelain,m+.014,t+.028,z,.43,.043,.315);
      box(c,m-.199,t+.031,z,.044,.058,.321);
      for(const j of [-1,0,1])box(trim,m-.199,t+.052,z+.094*j,.047,.019,.008);
      box(porcelain,m+.134,t+.061,z,.061,.005,.198);
    }
  }
  // The side bays are backed by silk, with light lattice and paired bronze pendants.
  for(const s of [-1,1]){
    const a=s*3.34;
    box(legs,s*4.821,1.574,0,.077,3.148,4.22);
    box(west?0xc89d60:0xdac9a7,s*4.769,1.71,0,.044,2.026,3.938);
    for(let j=-6;j<=6;j++)box(veneer,4.73*s,1.71,j*.315,.054,2.035,.031);
    for(const y of [.67,.88,1.71,2.55,2.76])box(veneer,s*4.73,y,0,.057,.052,3.997);
    for(const t of [-1,1]){
      box(legs,a,.311,t*2.101,2.725,.598,.066);
      box(veneer,a,.617,t*2.071,2.735,.069,.124);
      box(legs,a,2.846,t*2.089,2.738,.187,.115);
      box(bronze,a,2.788,t*2.019,2.75,.017,.03);
      for(const u of [-1,1])box(legs,a+u*1.327,1.628,t*2.108,.113,2.511,.085);
    }
    box(legs,a,3.067,0,2.796,.089,4.21);
    for(let j=-3;j<=3;j++)box(veneer,a+j*.41,2.992,0,.055,.085,4.162);
    box(0x264b45,a,2.906,0,.137,.138,4.123);
    const x=s*4.309,z=1.589;
    bar(bronze,x,3.02,z,x,2.607,z,.015);
    orb(0xffb95d,x,2.39,z,.178,.255,.178);
    for(const y of [2.172,2.607]){
      part(tube,legs,x,y,z,.116,.049,.116);
      part(tube,gold,x,y-.015,z,.12,.015,.12);
    }
    bar(0xa13221,x,2.16,z,x,1.916,z,.018);orb(gold,x,2.079,z,.033);
    part(tube,0xc54626,x,1.9,z,.035,.174,.035);
    box(silk,a,1.775,-2.09,2.365,1.822,.057);
    box(gold,a,1.776,-2.054,2.216,1.48,.022);
    box(0xcdbf96,a,1.776,-2.036,2.188,1.451,.019);
    for(const y of [.877,2.681])bar(black,a-1.26,y,-2.063,a+1.26,y,-2.063,.034);
  }
  desk(A,H);
  if(!west){
    vase(A,H+.014,Z,.874,porcelain);bouquet(A,H+.014,Z,.874);
    for(const s of [-1,1]){
      const x=A+s*.773;
      lathe(s<0?jade:porcelain,x,H+.014,Z+.115,1,[[0,0],[.105,0],[.202,.06],[.209,.08],[.192,.08],[.119,.038],[0,.038]]);
      for(let j=-1;j<=1;j++)orb(s<0?0xc04a4e:0xe99a42,x+.052*j,H+.085,Z+.113+.026*j,.053,.018,.075,xy(.32*j));
    }
  }
  // A tripod censer with a pierced cover and paired handles in the fragrance study.
  let plume;
  if(west){
    const y=H+.012;
    for(let j=0;j<3;j++){
      const a=j*tau/3;
      bar(bronze,A+.191*sin(a),y,Z+.191*cos(a),A+.127*sin(a),y+.192,Z+.127*cos(a),.033);
    }
    lathe(0x567e70,A,y,Z,1,[[0,.084],[.152,.106],[.245,.166],[.276,.255],[.253,.342],[.195,.377],[.216,.423],[0,.423]]);
    part(tube,bronze,A,y+.412,Z,.246,.04,.246);
    part(tube,gold,A,y+.428,Z,.251,.009,.251);
    for(const s of [-1,1])ring(bronze,A+s*.293,y+.354,Z,.106);
    orb(bronze,A,y+.417,Z,.213,.141,.213);
    for(let j=0;j<12;j++){
      const a=tau*j/12;
      orb(black,A+.175*sin(a),y+.492,Z+.175*cos(a),.024,.032,.024);
      box(gold,A+.271*sin(a),y+.265,Z+.271*cos(a),.069,.069,.015,xz(a).multiply(xy(PI/4)));
    }
    orb(gold,A,y+.575,Z,.052);
    scrolls(A-.746,y,Z,3);
    // Ash tray with a square turning incense trail.
    box(bronze,A+.704,y+.061,Z,.461,.121,.457);
    box(0xcbb893,A+.704,y+.124,Z,.42,.011,.42);
    for(let j=0;j<3;j++){
      const r=.173-.059*j;
      for(const s of [-1,1]){
        box(0x58362a,A+.704+s*r,y+.135,Z,.023,.012,2*r);
        box(0x58362a,A+.704,y+.135,Z+r*s,2*r,.012,.023);
      }
    }
    const smoke=new T.BufferGeometry(),positions=[],indices=[],color=[];
    for(let i=0;i<=24;i++){
      const t=i/24;
      for(const s of [-1,1]){
        positions.push(.07*sin(11*t)+.046*t*s,t*.821,.05*cos(t*6)-.05);
        color.push(.94,.92,.89,.33*(1-t));
      }
      const v=2*i;if(i)indices.push(v-2,v-1,v,v,v-1,v+1);
    }
    smoke.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    smoke.setAttribute('color',new T.Float32BufferAttribute(color,4));smoke.setIndex(indices);
    plume=new T.Mesh(smoke,new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false}));
    plume.position.set(A,y+.62,Z);root.add(plume);
  }

  // An asymmetric curio stand in the main hall, a daybed with scrolls in the study.
  if(west){
    desk(B,.46);
    box(0xa59360,B,.505,Z,2.184,.083,.895);
    box(silk,B,.551,Z,2.117,.031,.847);
    for(const s of [-1,1]){
      box(legs,B+1.073*s,.631,Z,.089,.326,.967);
      bar(veneer,B+.882*s,.684,Z-.346,B+.882*s,.684,Z+.346,.128);
      for(const j of [-1,1])orb(gold,B+.882*s,.684,Z+.352*j,.081,.081,.018);
    }
    box(legs,B,.776,Z-.46,2.134,.534,.069);
    box(jade,B,.811,Z-.418,1.957,.36,.028);
    box(legs,B,.825,Z-.391,1.804,.273,.029);
    box(veneer,B,.685,Z,.841,.081,.675);
    for(const s of [-1,1])box(legs,B+.335*s,.608,Z,.061,.139,.499);
    scrolls(B,.728,Z,2);
  }else{
    desk(B,.535);
    for(const s of [-1,1])for(const t of [-1,1]){
      box(legs,B+s*.991,1.22,Z+t*.288,.081,1.398,.078);
      box(bronze,B+s*.991,1.824,Z+t*.288,.085,.065,.082);
    }
    box(legs,B,1.936,Z,2.183,.077,.768);
    box(gold,B,1.965,Z,2.212,.016,.781);
    box(legs,B-.271,1.218,Z,.061,1.345,.63);
    box(veneer,B+.35,1.132,Z,1.213,.076,.67);
    ring(veneer,B-.626,1.031,Z,.304);
    vase(B-.62,.55,Z+.114,.921,jade);
    vase(B+.095,1.176,Z,.779,porcelain);
    vase(B+.476,1.176,Z,.918,0x396980);
    scrolls(B+.408,.55,Z,4);
  }
  const geometry=new T.BufferGeometry();
  for(const [name,data] of [['position',points],['normal',normals],['color',colors]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geometry.setIndex(tri);
  const piece=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  piece.name=west?'听香斋 · 香炉与书榻':'镂月开云 · 瓶花与多宝格';
  piece.receiveShadow=true;root.add(piece);

  // One texture and one draw for both silk scrolls. The matte survives an image error.
  function hang(){
    if(!image.naturalWidth)return;
    const tex=new T.Texture(image);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
    const panels=new T.BufferGeometry(),vertices=[],uv=[];
    for(const x of [A,B]){
      vertices.push(x-1.084,1.059,-2.019,x+1.084,1.059,-2.019,x+1.084,2.492,-2.019,x-1.084,2.492,-2.019);
      const l=x<0?0:.36,r=1,b=x<0?0:.09,t=x<0?1:.73;
      uv.push(l,b,r,b,r,t,l,t);
    }
    panels.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2));panels.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
    root.add(new T.Mesh(panels,new T.MeshBasicMaterial({map:tex,color:west?0xeee0cd:0xfff5eb})));
  }
  if(image?.naturalWidth)hang();else image?.addEventListener('load',hang,{once:true});
  return {update(t){
    if(plume){plume.rotation.y=.37*sin(t*.85);plume.scale.x=1+.21*cos(t*1.26)}
  }};
}
