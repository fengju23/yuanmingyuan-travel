// All dimensions are in metres. Local x follows the ridge and +z faces the courtyard.
// The eave outline is shared by the tile field, hips, fascia and soffit.
function buildGardenRoofs(T, root, specs) {
  if (!specs.length) return;
  const xyz = [], colors = [], faces = [], palette = new Map();
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const tile = 0x23394a, shadow = 0x172b3b, crest = 0x365466;
  const gold = 0xd6a457, timber = 0x642c21, teal = 0x24504f;
  function vertex(p, color) {
    if (!palette.has(color)) palette.set(color, new T.Color(color));
    const c = palette.get(color);
    colors.push(c.r,c.g,c.b);
    xyz.push(p.x,p.y,p.z);
    return xyz.length/3-1;
  }
  // Join successive rows, optionally closing the last edge of each row.
  function grid(rows,color,wrap=false) {
    const n = rows[0].length;
    let offset = xyz.length/3;
    for (let j=0;j<rows.length;j++,offset+=n) {
      for (const p of rows[j]) vertex(p,color);
      if (!j) continue;
      for (let i=0;i<n-(wrap?0:1);i++) {
        const a=offset+i,b=offset+(i+1)%n;
        faces.push(a-n,b-n,b,a-n,b,a);
      }
    }
  }
  const sample = (n,fn) => Array.from({length:n+1},(_,i)=>fn(i/n));
  const shift = (p,h) => V(p.x,p.y+h,p.z);
  const raise = (path,h) => path.map(p=>shift(p,h));
  // Parallel-transport the section along a curved ridge to avoid twists at its tip.
  function tube(path,radius,color,n=5) {
    let side = V(0,1,0);
    const rings = path.map((p,i) => {
      const tangent = path[Math.min(i+1,path.length-1)].clone()
        .sub(path[Math.max(0,i-1)]).normalize();
      if (Math.abs(tangent.dot(side))>.999) side=V(1,0,0);
      const b = tangent.clone().cross(side).normalize();
      side.copy(b).cross(tangent).normalize();
      const r = Array.isArray(radius)?radius[i]:radius;
      return Array.from({length:n},(_,k)=>{
        const a = k*2*Math.PI/n;
        return p.clone().addScaledVector(side,r*Math.cos(a)).addScaledVector(b,r*Math.sin(a));
      });
    });
    grid(rings,color,true);
    for (let j=1;j<n-1;j++) {
      const b=xyz.length/3-n, a=b-(rings.length-1)*n;
      faces.push(a,a+j+1,a+j,b,b+j,b+j+1);
    }
  }
  for (const spec of specs) {
    const {x,y,z,w,d,kind} = spec;
    const corridor=kind==='gallery', gate=kind==='gate', turn=corridor && d>w;
    const W=(turn?d:w)/2,D=(turn?w:d)/2;
    const at=(a,b,c)=>turn?V(x-c,y+b,z+a):V(x+a,y+b,z+c);
    const height=D*(corridor ? .48:gate ? .72 : .65);
    const lip=corridor ? .152:gate ? .223 : .255;
    const lift=corridor ? .042:gate ? .365 : .546;
    const breakAt=corridor?0:Math.min(.53,W*.48/D);
    const gable=W-breakAt*D;
    const edge=t=>W-D*Math.min(t,breakAt);
    const pitch=t=>lip+height*(.46*t+.54*t*t);
    const curl=(a,t)=>lift*Math.pow(Math.abs(a)/edge(t),corridor?10:5)*Math.pow(1-t,4);
    const front=(a,t,s)=>at(a,pitch(t)+curl(a,t),s*D*(1-t));
    const flank=(a,t,s)=>at(s*edge(t),pitch(t)+curl(a*edge(t)/(D*(1-t)),t),a);
    const mid=at(0,0,0);
    const thickness=corridor ? .12:gate ? .176 : .21;
    const tileWidth=corridor ? .229 : .186;
    const levels=corridor?[0,.33,.67,1]:[0,.09,.21,.36,breakAt,.71,.86,1];

    function eaves(line) {
      // Seal the underside and wrap the narrow painted eave board.
      const lower=raise(line,-thickness);
      for(let i=1;i<line.length;i++) {
        faces.push(vertex(mid,timber),vertex(lower[i-1],timber),vertex(lower[i],timber));
      }
      grid([lower,line],teal);
      tube(lower,corridor ? .028 : .042,timber,4);
      tube(raise(line,-thickness*.66),corridor ? .009 : .014,gold,4);
      tube(raise(line,-.021),corridor ? .034 : .048,shadow,5);
    }
    function rolls(extent,point,stop,steps) {
      const count=Math.max(2,Math.round(2*extent/tileWidth));
      const r=corridor ? .033 : .042;
      for(let i=0;i<count;i++) {
        const a=extent*(2*(i+.5)/count-1);
        const end=stop(a);
        const path=sample(steps,t=>point(a,t*end));
        const lipPoint=path[0].clone().lerp(path[1],-.055/path[0].distanceTo(path[1]));
        path[0]=lipPoint;
        tube(path,r,i%3?crest:0x416071,corridor?4:5);
        // Glazed pendant under the round end of each outer tile.
        if(!corridor) {
          const tip=shift(lipPoint,-.115),m=shift(lipPoint,-.044);
          tube([lipPoint,m,tip],[.038,.051,.009],i%5?0x30626a:0x956e40,4);
        }
      }
    }
    for(const s of [-1,1]) {
      const frontRows=levels.map(t=>sample(corridor?8:32,u=>front((2*u-1)*edge(t),t,s)));
      grid(frontRows,tile);
      eaves(frontRows[0]);
      rolls(W,(a,t)=>front(a,t,s),a=>Math.abs(a)<=gable?1:(W-Math.abs(a))/D,corridor?3:7);
      if(!corridor) {
        const flankRows=levels.slice(0,5).map(t=>sample(20,u=>flank((2*u-1)*D*(1-t),t,s)));
        grid(flankRows,tile);
        eaves(flankRows[0]);
        rolls(D,(a,t)=>flank(a,t,s),a=>Math.min(breakAt,1-Math.abs(a)/D),4);
      }
      const e=breakAt;
      const r=corridor ? .053:gate ? .073 : .092;
      for (const q of [-1,1]) {
        // Inset gable above the lower hip. The diagonal rib turns outward at the corner.
        const end=levels.filter(t=>t>=e).map(t=>front(s*gable,t,q));
        const foot=end.map(p=>shift(p,y+(corridor ? .022:pitch(e)-.026)-p.y));
        grid([foot,end],corridor?timber:0x703728);
        if (corridor) {
          faces.push(vertex(foot[0],timber),vertex(foot.at(-1),timber),vertex(mid,timber));
        }
        tube(end,r,crest);
        if(!corridor) {
          tube(raise(end,-r*.88),r*.27,gold,5);
          const hip=levels.slice(0,5).reverse().map(t=>front(s*edge(t),t,q));
          const corner=hip.at(-1);
          hip.push(at(s*(W+.10),corner.y-y+.09,q*(D+.1)),
                   at(s*(W+.17),corner.y-y+.22,q*(D+.17)));
          tube(raise(hip,.047),[r,r,r,r,r,r*.72,r*.19],crest,7);
          tube(raise(hip,.123),r*.19,gold,5);
          // Projecting carved fin under the upturned corner.
          tube([at(s*(W-.89),.098,q*(D-.89)),shift(corner,-.13),hip.at(-1)],
               [.084,.071,.009],timber,5);
        }
      }
    }
    const size=corridor ? .072:gate ? .113 : .143;
    const ridge=sample(16,t=>at(gable*(2*t-1),pitch(1)+.035+.073*(2*t-1)**6,0));
    tube(ridge,size,crest,8);
    if (!corridor) {
      tube(raise(ridge,size*.95),.023,gold,6);
      for(const s of [-1,1]) {
        const k=gate ? .71:1, peak=pitch(1)+.12;
        const ornament=[[0,0],[.098,.106],[.154,.255],[.119,.42],[-.018,.536],[-.107,.59]]
          .map(([a,b])=>at(s*(gable+k*a),peak+k*b,0));
        tube(ornament,[.148,.146,.122,.083,.057,.009].map(v=>v*k),crest,8);
        tube([shift(ornament[1],-.02),shift(ornament[1],.025)],k*.156,gold,8);
        for (const q of [-1,1]) {
          const small=sample(9,t=>at(s*(gable-.41*k+.42*t*k),peak+k*(.074+.161*t*t),q*.063*k));
          tube(small,k*.026,gold,5);
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({
    vertexColors:true,side:T.DoubleSide,specular:0x272e32,shininess:22
  }));
  mesh.name='听泉别院 · 歇山与曲廊瓦作';
  mesh.castShadow=mesh.receiveShadow=true;
  root.add(mesh);
  return mesh;
}
