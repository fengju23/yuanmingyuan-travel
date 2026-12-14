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
    page.on("pageerror", err=>{ errors.push(err.message); console.error(err.message.slice(0,300)) });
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
      window.place=()=>df(696.54,655,0);
      window.probeBanks=()=>[642,645,648,652].map(z=>Array.from({length:17},(_,i)=>mt.land(705+2*i,z)));
      window.stateGate=()=>[we.x,we.y,we.z,mt.land(696.54,645.2),mt.ground(696.54,645.2),mt.land(696.54,653),mt.land(696.54,637.5)];
      window.viewGate=(x,y,z,u,v,w)=>{
        Kn.position.set(x,y,z);Kn.lookAt(u,v,w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);di.render(an,Kn);
        return di.domElement.toDataURL('image/jpeg',.94);
      };
    `+mark));
    await start("qa.html");await page.evaluate(()=>window.place());
    console.log("Slope",JSON.stringify(await page.evaluate(()=>window.probeBanks())));
    await page.keyboard.down("Shift");
    for(const [key,dir] of [["w",-1],["s",1]]){
      await page.keyboard.down(key);
      try {await page.waitForFunction(d=>d*(window.stateGate()[2]-645.2)>8.1,dir,{timeout:150000})}
      finally {
        await page.keyboard.up(key);
        console.log("Crossing end",JSON.stringify(await page.evaluate(()=>window.stateGate())));
      }
      const pos=await page.evaluate(()=>window.stateGate());
      console.log("Crossing",JSON.stringify(pos));
      assert(Math.abs(pos[0]-696.54)<1.9);
    }
    await page.keyboard.up("Shift");
    console.log("PASS Windows Chrome: enter Qichun, cross stone bridge in both directions with Shift");
    for(const [name,...coords] of [
      ["site",699.36,116,747.08,699.36,0,682.08],
      ["river",699.36,102,699.08,699.36,0,659.08],
      ["axis",664.36,22,671.08,699.36,0,669.08],
      ["deck",696.54,3.2,656,696.54,1,638],
      ["bank",683,3.1,645,697,.6,645],
      ["bend",713,14,656,697,0,644],
      ["east",710,3.2,634,718,1,646],
      ["join",690,8.5,655,688,0,642],
      ["back",696.54,5.2,632,696.54,1,657]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: river, deck and inner gate views, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
