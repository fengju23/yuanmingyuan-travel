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
      window.place=s=>df(696.54+s*7.77,631.25,0);
      window.stateGate=()=>[we.x,we.y,we.z,mt.land(696.54,645.2),mt.ground(696.54,645.2),mt.land(696.54,653),mt.land(696.54,637.5)];
      window.viewGate=(x,y,z,u,v,w)=>{
        Kn.position.set(x,y,z);Kn.lookAt(u,v,w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);di.render(an,Kn);
        return di.domElement.toDataURL('image/jpeg',.94);
      };
    `+mark));
    await start("qa.html");
    for(const s of [1,-1]){
      await page.evaluate(f=>window.place(f),s);
      await page.keyboard.down("Shift");
      const key="w";
      await page.keyboard.down(key);
      try {await page.waitForFunction(()=>window.stateGate()[2]<620.4,undefined,{timeout:90000})}
      finally {
        await page.keyboard.up(key);
        await page.keyboard.up("Shift");
        console.log("Crossing end",JSON.stringify(await page.evaluate(()=>window.stateGate())));
      }
      const pos=await page.evaluate(()=>window.stateGate());
      console.log("Crossing",JSON.stringify(pos));
      assert(Math.abs(pos[0]-696.54-s*7.77)<1.11);
    }
    console.log("PASS Windows Chrome: cross the paving and both inner corner gates to the courtyard");
    for(const [name,...coords] of [
      ["gate",696.54,4.5,640,696.54,2,625],
      ["right",688.77,2.1,632.5,688.77,1.9,627],
      ["left",704.31,2.1,632.5,704.31,1.9,627],
      ["rear",688.77,2.4,622.5,688.77,1.5,628],
      ["front",696.54,7.9,646,696.54,1.9,623],
      ["inner",696.54,12,610,696.54,2,628],
      ["site",696.54,24,629,696.54,0,626],
      ["roof",709,6.5,631,702,3.1,625]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: corner passages, steps and courtyard, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
