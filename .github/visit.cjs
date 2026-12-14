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
      window.place=()=>df(697.95,693.3,0);
      window.stateGate=()=>[we.x,we.y,we.z,mt.land(696.54,645.2),mt.ground(696.54,645.2),mt.land(696.54,653),mt.land(696.54,637.5)];
      window.viewGate=(x,y,z,u,v,w)=>{
        Kn.position.set(x,y,z);Kn.lookAt(u,v,w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);di.render(an,Kn);
        return di.domElement.toDataURL('image/jpeg',.94);
      };
    `+mark));
    await start("qa.html");
    await page.evaluate(()=>window.place());
    const origin=await page.evaluate(()=>window.stateGate());
    console.log("Crossing start",JSON.stringify(origin));
    assert(Math.abs(origin[0]-697.95)<.01&&origin[2]>692.16&&Number.isFinite(origin[1]));
    await page.keyboard.down("Shift");await page.keyboard.down("w");
    try {
      await page.waitForFunction(()=>window.stateGate()[2]<653,undefined,{timeout:168000});
      const mid=await page.evaluate(()=>window.stateGate());
      assert(mid[2]>639&&Math.abs(mid[0]-697.95)<.1&&mid[1]>=0);
      console.log("Crossing middle",JSON.stringify(mid));
      await page.waitForFunction(()=>window.stateGate()[2]<637,undefined,{timeout:90000});
    }
    finally {
      await page.keyboard.up("w");await page.keyboard.up("Shift");
      console.log("Crossing end",JSON.stringify(await page.evaluate(()=>window.stateGate())));
    }
    const dest=await page.evaluate(()=>window.stateGate());
    assert(Math.abs(dest[0]-697.95)<.1&&dest[2]<637&&Number.isFinite(dest[1]));
    console.log("PASS Windows Chrome: traverse south approach from outer court and cross to north bank");
    for(const [name,...coords] of [
      ["site",699.36,116,747.08,699.36,0,682.08],
      ["axis",664.36,22,671.08,699.36,0,669.08],
      ["back",696.54,5.2,632,696.54,1,657],
      ["top",700,54,679,698,0,673],
      ["north",696.54,3,651,699,1,688],
      ["south",699.36,3,694,697,1,660],
      ["middle",700,2,673,696,0.1,660],
      ["outer",699.36,15,681,699.36,2,708]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: south approach, outer court and north bank, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
