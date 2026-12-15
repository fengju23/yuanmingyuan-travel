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
      await page.keyboard.down("Shift");
    };
    const walk=async(k,t)=>{
      await page.keyboard.down(k);
      try{
        await page.waitForFunction(([k,t])=>{
          const [x,y,z]=window.stateGate();
          return k==="w"?z<t:k==="s"?z>t:k==="a"?x<t:x>t;
        },[k,t],{timeout:145000});
      }finally{
        await page.keyboard.up(k);
        console.log("Crossing "+k,JSON.stringify(await state()));
      }
      const p=await state();
      assert(p.every(Number.isFinite));
      return p;
    };
    const cover=await page.evaluate(()=>[
      [2.35,3.94,0],[0,3.98,0],[2.4,1,0],[0,3.55,.54],[0,3.64,.54],
      [-2.26,3.28,-1.08],[2.26,3.28,1.08],[2.31,2,.64],[0,2,-1.15],[0,2,1.15]
    ].map(([x,y,z])=>window.probeRoof(473.76+x,y,585.345+z)));
    console.log("Entry probes",JSON.stringify(cover));
    assert.deepEqual(cover,[true,false,false,true,false,true,true,false,false,false]);
    await place(473.76,588.09);
    await walk("w",583.18);
    await page.keyboard.up("Shift");
    await place(473.76,583.15);
    await walk("s",587.93);
    await page.keyboard.up("Shift");
    console.log("PASS Windows Chrome: sample ten roof points and walk both ways under the north gate tiles");
    for(const [name,...coords] of [
      ["gate",474.14,2.65,581.55,473.76,1.7,585.35],
      ["ridge",476.75,4.27,587.46,475.32,3.2,585.31],
      ["slope",476.45,4.52,584.33,475.42,3.51,585.33],
      ["roof",473.6,6.3,581.62,473.73,3.2,585.35],
      ["under",473.92,2.04,587.04,475.03,3.25,586.23],
      ["front",473.66,3.43,582.75,474.73,3.47,584.35],
      ["tile",474.52,3.48,583.26,474.14,3.28,584.33],
      ["south",472.66,3.06,587.76,473.08,3.4,586.4],
      ["floor",474.11,1.47,587.96,473.82,0.02,585.29],
      ["out",473.8,1.82,585.47,473.76,0.06,583.82]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: sample ten roof points and walk both ways under the north gate tiles, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
