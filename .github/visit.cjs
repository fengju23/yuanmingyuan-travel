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
    for(const [front,z] of [[521.32,658.8075],[521.55,671.195]]){
      await place(front-1.42,z);
      await page.keyboard.down("d");
      try{await page.waitForFunction(()=>Math.abs(window.stateGate()[1]-.6)<.01);await page.evaluate(()=>new Promise(resolve=>{let n=6;function tick(){if(--n>0)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)}))}
      finally{await page.keyboard.up("d")}
      const pos=await state();
      console.log("Crossing top",JSON.stringify(pos));
      assert(Math.abs(pos[1]-.6)<.01&&pos[0]+.104>=front-.001&&pos[0]+.192<=front+.261);
      const back=await walk("a",front-.91);
      assert(back[1]<.15);
      await page.keyboard.up("Shift");
    }
    console.log("PASS Windows Chrome: approach both off-centre doors and back down from their closed thresholds");
    for(const [name,...coords] of [
      ["offset",519.26,1.2,659.33,521.4,0.72,658.8],
      ["south",519.22,1.25,670.29,521.45,0.43,671.18],
      ["door",517.7,1.68,611.62,520.54,1.66,611.62],
      ["foot",520.81,0.84,658.26,521.74,0.78,658.21],
      ["latch",521.03,1.32,670.88,521.9,1.62,671.2],
      ["window",519.6,1.85,657,521.75,1.89,656.99],
      ["row",517.26,1.61,676.08,521.8,1.86,672.31],
      ["edge",520.91,1.56,673.98,521.7,1.24,671.43]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: approach both off-centre doors and back down from their closed thresholds, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
