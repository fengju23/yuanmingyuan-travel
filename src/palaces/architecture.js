// The instance transform in the original world also determines walkable space.
// The raised platform is 1.296 local units above the courtyard.
const parkHalls = [
  {instance:0,spot:0,title:'正大光明'},
  {instance:5,spot:11,title:'敷春堂'},
  {instance:2,spot:4,title:'瑶台画阁',art:'print'},
  {instance:3,spot:5,title:'方壶乐堂',art:'music'}
];

function openHallGeometry(T, scene, units) {
  // Four open halls share the same mesh with three closed halls. Keep the
  // original instance data for the others, including all three visibility tiers.
  const original = units[6];
  const selected = parkHalls.map(h => h.instance);
  const placements = selected.map(index => new T.Matrix4().fromArray(original.ms, 16 * index));
  placements.forEach(({elements:m},i) => {
    const h=parkHalls[i];
    Object.assign(h,{x:m[12],z:m[14],scale:m[0],sy:m[5],sz:m[10],base:m[13]+1.296*m[5]});
  });
  const source = original.lods[2].geometry;
  const pos = source.attributes.position;
  const index = source.index.array;
  const openIndices = [];
  const counts = [];
  const inPanel = new Uint8Array(pos.count);
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
    // The central six leaves are one backed panel. Exclude column plinths,
    // and keep the structural red beam at the top of the opening.
    inPanel[v] = Math.abs(x) < 2.561 && z > 5.995 && z < 6.255 &&
      y > 1.315 && y < 6.837 && source.attributes.color.getX(v) < .742;
  }
  for (let p = 0; p < index.length; p += 3) {
    const a = index[p], b = index[p + 1], c = index[p + 2];
    if (!(inPanel[a] && inPanel[b] && inPanel[c])) openIndices.push(a, b, c);
    if (original.counts.includes(p + 3)) counts.push(openIndices.length);
  }
  const openIndex = new T.BufferAttribute(new index.constructor(openIndices), 1);
  function selectInstances(ids) {
    const ms = new Float32Array(ids.length * 16);
    ids.forEach((id, slot) => ms.set(original.ms.subarray(id * 16, id * 16 + 16), slot * 16));
    return { ms, ctr: ids.map(i => original.ctr[i]), num: ids.length };
  }
  const opened = selectInstances(selected);
  const closed = selectInstances(original.ctr.map((_, i) => i).filter(i => !selected.includes(i)));
  Object.assign(original, closed);
  const lods = original.lods.map((model, level) => {
    const geo = new T.BufferGeometry();
    geo.attributes = source.attributes;
    geo.setIndex(openIndex);
    geo.setDrawRange(0, counts[level]);
    geo.boundingSphere = source.boundingSphere;
    const hall = new T.InstancedMesh(geo, model.material, placements.length);
    hall.name = '三园四殿 · 明间敞门';
    hall.instanceMatrix.setUsage(T.DynamicDrawUsage);
    hall.frustumCulled = false;
    hall.receiveShadow = true;
    hall.castShadow = level > 0;
    hall.visible = false;
    scene.add(hall);
    return hall;
  });
  units.push({ ...opened, lods, counts, tree: false });

  const box = new T.BoxGeometry();
  const post = new T.CylinderGeometry(1, 1, 1, 16);
  const bead = new T.SphereGeometry(1, 12, 8);
  const ring = new T.TorusGeometry(.11, .018, 6, 22);
  const wood = 0x82291e, dark = 0x4b2119, cinnabar = 0xb4422a, gilt = 0xd99743;
  const blue = 0x164847, jade = 0x438476;
  const up = new T.Vector3(0, 1, 0);
  const vec = (x, y, z) => new T.Vector3(x, y, z);
  const identity = new T.Quaternion();
  const frame = new T.Matrix4(), point = new T.Vector3(), normal = new T.Vector3();
  const rgb = new T.Color();
  // Bake the lattice, hinges, rail caps and tassels together. A whole portico
  // needs three draws, independent of how many ornaments it contains.
  function batch() {
    const xyz = [], normals = [], colors = [], triangles = [];
    function add(template, color, center, scale, rotation = identity) {
      frame.compose(center, rotation, scale);
      const { position, normal: localNormal } = template.attributes;
      const offset = xyz.length / 3;
      rgb.set(color);
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i).applyMatrix4(frame);
        normal.fromBufferAttribute(localNormal, i).divide(scale).normalize().applyQuaternion(rotation);
        xyz.push(point.x, point.y, point.z);
        normals.push(normal.x, normal.y, normal.z);
        colors.push(rgb.r, rgb.g, rgb.b);
      }
      for (const i of template.index.array) triangles.push(offset + i);
    }
    function geometry() {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geo.setIndex(triangles);
      geo.computeBoundingSphere();
      return geo;
    }
    return { add, geometry };
  }
  const architecture = batch(), silk = batch();
  function timber(color, x, y, z, w, h, d, angle = 0) {
    architecture.add(box, color, vec(x, y, z), vec(w, h, d),
      angle ? new T.Quaternion().setFromAxisAngle(vec(0, 0, 1), angle) : identity);
  }
  function rod(color, x, y, z, r, h) {
    architecture.add(post, color, vec(x, y, z), vec(r, h, r));
  }
  function line(color, from, to, radius) {
    const d = to.clone().sub(from);
    architecture.add(post, color, from.clone().lerp(to, .5), vec(radius, d.length(), radius),
      new T.Quaternion().setFromUnitVectors(up, d.normalize()));
  }
  function jewel(color, x, y, z, r) {
    architecture.add(bead, color, vec(x, y, z), vec(r, r, r));
  }

  // Open centre bay. Travellers pass under the transom, clear of the folded leaves.
  timber(dark, 0, 1.357, 6.11, 4.84, .114, .44);
  timber(gilt, 0, 1.418, 6.11, 4.7, .014, .056);
  timber(wood, 0, 6.38, 6.12, 5.04, .9, .24);
  for (const h of [5.89, 6.78]) {
    timber(dark, 0, h, 6.12, 5.06, .18, .43);
    timber(gilt, 0, h, 6.12, 5.08, .035, .46);
  }
  for (let n = -6; n <= 6; n++) {
    const x = n * .36;
    timber(blue, x, 6.345, 6.12, .338, .61, .27);
    timber(gilt, x, 6.345, 6.12, .214, .214, .29, Math.PI / 4);
    timber(jade, x, 6.345, 6.12, .16, .16, .31, Math.PI / 4);
  }
  for (const side of [-1, 1]) {
    const x = side * 2.066;
    timber(dark, x, 3.625, 6.11, .724, 4.52, .255);
    timber(wood, x, 2.38, 6.11, .65, 1.75, .29);
    timber(blue, x, 4.56, 6.11, .62, 2.24, .265);
    for (const offset of [-.32, .32]) {
      timber(cinnabar, x + offset, 3.62, 6.11, .082, 4.44, .38);
      timber(gilt, x + offset, 3.62, 6.11, .018, 4.41, .396);
    }
    for (const h of [1.56, 3.25, 3.44, 5.7]) {
      timber(cinnabar, x, h, 6.11, .68, .105, .39);
      timber(gilt, x, h, 6.11, .61, .019, .405);
    }
    for (let i = 0; i < 6; i++) {
      const h = 3.635 + i * .356;
      for (const offset of [-.137, .137]) {
        timber(gilt, x + offset, h, 6.11, .196, .196, .285, Math.PI / 4);
        timber(dark, x + offset, h, 6.11, .151, .151, .304, Math.PI / 4);
      }
    }
    for (const z of [5.93, 6.29]) {
      architecture.add(ring, gilt, vec(x, 2.585, z), vec(1, 1, 1));
      jewel(gilt, x, 2.71, z, .049);
    }
    for (const h of [1.88, 3.04, 5.49]) {
      rod(gilt, side * 1.734, h, 6.11, .047, .19);
    }
    // Curved hanging spandrels, under the cross beam.
    for (let i = 0; i < 5; i++) {
      const w = .12 + i * .11;
      timber(i % 2 ? jade : blue, side * (1.72 - w * .5), 5.38 + i * .1, 6.11, w, .1, .32);
    }

    const lanternX = side * 1.83, lanternY = 4.97, lanternZ = 8.04;
    rod(dark, lanternX, 6.12, lanternZ, .023, 1.37);
    rod(gilt, lanternX, lanternY + .57, lanternZ, .068, .19);
    silk.add(bead, 0xff642e, vec(lanternX, lanternY, lanternZ), vec(.322, .47, .322));
    for (const sign of [-1, 1]) {
      rod(wood, lanternX, lanternY + sign * .416, lanternZ, .187, .112);
      rod(gilt, lanternX, lanternY + sign * .392, lanternZ, .204, .037);
      rod(gilt, lanternX, lanternY + sign * .488, lanternZ, .127, .038);
    }
    for (let i = 0; i < 12; i++) {
      const azimuth = i * Math.PI / 6;
      const along = t => vec(lanternX + Math.cos(azimuth) * Math.cos(t) * .325,
        lanternY + Math.sin(t) * .462, lanternZ + Math.sin(azimuth) * Math.cos(t) * .325);
      for (let j = -4; j < 4; j++) line(i % 2 ? wood : gilt, along(j * .26), along((j + 1) * .26), .009);
      const tx = Math.cos(azimuth) * .069, tz = Math.sin(azimuth) * .069;
      line(i % 3 ? cinnabar : gilt, vec(lanternX + tx * .45, lanternY - .65, lanternZ + tz * .45),
        vec(lanternX + tx, lanternY - 1.06 + .047 * Math.sin(i * 6.1), lanternZ + tz), .013);
    }
    rod(gilt, lanternX, lanternY - .579, lanternZ, .032, .186);
    jewel(jade, lanternX, lanternY - .615, lanternZ, .071);
  }
  const woodGeometry = architecture.geometry(), lightGeometry = silk.geometry();
  // The main palace's courtyard mesh already carries a monumental gilt plaque.
  // Give each of the remaining halls an individually lettered plaque.
  const backing = batch();
  backing.add(box, dark, vec(0, 6.57, 8.325), vec(3.08, 1.02, .17));
  for (const x of [-1.475, 1.475]) backing.add(box, gilt, vec(x, 6.57, 8.425), vec(.058, .953, .07));
  for (const y of [6.112, 7.028]) backing.add(box, gilt, vec(0, y, 8.425), vec(3, .048, .075));
  const woodMaterial = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x302319, shininess: 19 });
  const silkMaterial = new T.MeshPhongMaterial({ vertexColors: true, emissive: 0xff4b0e });
  const signs = [];
  const portals = placements.map((placement, i) => {
    const hall = new T.Group();
    hall.name = parkHalls[i].title + ' · 宫灯与门扇';
    hall.applyMatrix4(placement);
    const frameMesh = new T.Mesh(woodGeometry, woodMaterial);
    frameMesh.castShadow = frameMesh.receiveShadow = true;
    hall.add(frameMesh, new T.Mesh(lightGeometry, silkMaterial));
    scene.add(hall);
    if (i === 0) return hall;
    hall.add(new T.Mesh(backing.geometry(), woodMaterial));
    const signMaterial = new T.MeshBasicMaterial();
    signs.push(signMaterial);
    const board = document.createElement('canvas');
    board.width = 1024;
    board.height = 320;
    const ctx = board.getContext('2d');
    ctx.fillStyle = '#133932';
    ctx.fillRect(0, 0, 1024, 320);
    ctx.strokeStyle = '#d5ae67';
    ctx.lineWidth = 5;
    ctx.strokeRect(12, 12, 1000, 296);
    ctx.lineWidth = 2;
    ctx.strokeRect(25, 25, 974, 270);
    ctx.fillStyle = '#ffe298';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 198px KaiTi, STKaiti, "Noto Serif CJK SC", serif';
    const text = Array.from(parkHalls[i].title).reverse().join('');
    Array.from(text).forEach((character, k) => ctx.fillText(character, 512 + (k - (text.length - 1) / 2) * 218, 171));
    const texture = new T.CanvasTexture(board);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    signMaterial.map = texture;
    const panel = new T.Mesh(new T.PlaneGeometry(2.9, .877), signMaterial);
    panel.position.set(0, 6.57, 8.449);
    hall.add(panel);
    if (parkHalls[i].art) addHallBanners(T, hall, parkHalls[i].art);
    return hall;
  });
  return (camera, night, time = 0) => {
    const glow = .28 + night * (.84 + .037 * Math.sin(time * 3.3));
    silkMaterial.emissiveIntensity = glow;
    for (const signMaterial of signs) signMaterial.color.setScalar(.97 - night * .32);
    for (let i = 0; i < portals.length; i++) {
      const portal = portals[i];
      portal.visible = camera.position.distanceToSquared(portal.position) < 160 * 160;
    }
  };
}
