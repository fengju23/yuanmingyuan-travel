const { chromium } = require("playwright-core");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");

(async () => {
  assert.equal(process.platform, "win32");
  const browser = await chromium.launch({channel:"chrome", headless:true,
    args:["--disable-background-networking","--enable-unsafe-swiftshader","--disable-sync"]});
  const errors = [];
  const page = await browser.newPage({viewport:{width:1040,height:660}, offline:true, serviceWorkers:"block"});
  try {
    page.setDefaultTimeout(90000);
    page.on("pageerror", err=>{ errors.push(err.message); console.error("Error:",err.message.slice(0,300)) });
    page.on("console", msg=>{if(/Shader Error|VALIDATE_STATUS|shader failed/i.test(msg.text())) errors.push(msg.text().slice(0,500))});
    const click = id=>page.locator("#"+id).click();
    const visible = id=>page.locator("#"+id).waitFor({state:"visible"});
    const key = k=>page.keyboard.press(k);
    const start = async file=>{
      await page.goto(pathToFileURL(path.resolve("dist",file)).href);
      await visible("start");await click("start");await page.locator("#splash").waitFor({state:"hidden"});
    };
    const home = async ()=>{
      for(let i=0;i<3&&!await page.locator("#help").isVisible();i++){
        await key("Escape");await page.waitForTimeout(400);
      }
      await visible("help");await click("exit");await visible("splash");
    };
    await start("index.html");
    await key("w");await home();
    const src=fs.readFileSync("dist/index.html","utf8");
    const mark="queueMicrotask(() => a_()";
    assert.equal(src.split(mark).length,2);
    fs.writeFileSync("dist/qa.html",src.replace(mark,`
      window.place=([x,z])=>df(x,z,0);
      window.probeRoof=underSummitRoof;
      window.stateGate=()=>[we.x,we.y,we.z,mt.ground(474,728),mt.ground(541,726),mt.ground(474,736)];

      window.viewGate=(x,y,z,u,v,w)=>{
        Kn.position.set(x,y,z);Kn.lookAt(u,v,w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);stillWater.frame(rainLevel.value);di.render(an,Kn);
        return di.domElement.toDataURL('image/jpeg',.94);
      };
    `+mark));
    await start("qa.html");
    const state=()=>page.evaluate(()=>window.stateGate().slice(0,3));
    const place=async(x,z)=>{
      await page.evaluate(c=>window.place(c),[x,z]);
      console.log("Crossing start",JSON.stringify(await state()));
      await page.keyboard.up("Shift");
    };
    const walk=async(k,t)=>{
      await page.keyboard.down(k);
      let crossed;
      try{
        crossed=await page.waitForFunction(([k,t])=>{
          const [x,y,z]=window.stateGate();
          return (k==="w"?z<t:k==="s"?z>t:k==="a"?x<t:x>t)?[x,y,z]:false;
        },[k,t],{timeout:145000});
      }finally{
        await page.keyboard.up(k);
        console.log("Crossing "+k,JSON.stringify(await state()));
      }
      const p=await crossed.jsonValue();
      console.log("Crossing target",JSON.stringify(p));
      assert(p.every(Number.isFinite));
      return p;
    };
    const samples=[[0,0,10.02,10.04],[0,6.18,5.84,5.91],[8.67,.15,5.98,6.05],
      [8.66,6.17,6.58,6.65],[4.75,3.5,7.16,7.24],[7.85,5.17,6.52,6.61],
      [8.72,0,0,1],[0,6.24,0,1]];
    const cover=await page.evaluate(rows=>[-1,1].flatMap(s=>rows.flatMap(([x,z,a,b])=>
      [a,b].map(y=>window.probeRoof(473.76+s*x,y,687.195+s*z)))),samples);
    console.log("Entry probes",JSON.stringify(cover));
    const expected=samples.flatMap((_,i)=>[i<6,false]);
    assert.deepEqual(cover,[...expected,...expected]);
    await place(474.12,691.95);
    await page.keyboard.down("Shift");
    const [,y]=await walk("w",686.92);
    await page.keyboard.up("Shift");
    assert(y>=.78&&y<=.82);
    console.log("PASS Windows Chrome: check gate roof heights and walk under the south arch");
    for(const [name,...coords] of [
      ["wing",480.52,4.24,690.41,477.41,0.81,687.64],
      ["south",477,3.35,695.1,477,5.6,692.97],
      ["eave",484,5.91,693.29,480.54,5.22,690.88],
      ["west",463.65,5.87,680.75,467.1,5.31,683.42],
      ["near",481.48,3.66,691.85,482.15,5.95,692.82],
      ["inner",477.19,1.74,687.71,479.3,0.95,690.27],
      ["plaque",475.44,4.78,693.66,473.79,4.42,691.47],
      ["back",473.76,2.71,678.58,473.76,3.88,683.04],
      ["face",473.76,3.2,696.5,473.76,4.6,691.58]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check gate roof heights and walk under the south arch, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
