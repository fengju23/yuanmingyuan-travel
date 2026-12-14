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
      window.place=s=>df(699.36+s*14.24,734,0);
      window.stateGate=()=>[we.x,we.z,mt.building(699.36,732.1),mt.ground(713.6,732.1),mt.ground(685.12,732.1)];
      window.viewGate=(x,y,z,u,v,w,prior=false)=>{
        const entry=an.getObjectByName("绮春园 · 门前横路");
        entry.visible=!prior;
        Kn.position.set(699.36+x,y,722.08+z);Kn.lookAt(699.36+u,v,722.08+w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);di.render(an,Kn);
        entry.visible=true;
        return di.domElement.toDataURL('image/jpeg',.94);
      };
    `+mark));
    await start("qa.html");
    for(const s of [1,-1]){
      await page.evaluate(s=>window.place(s),s);
      await page.keyboard.down("w");
      try {await page.waitForFunction(()=>window.stateGate()[1]<720,{},{timeout:55000})}
      finally {await page.keyboard.up("w")}
      const pos=await page.evaluate(()=>window.stateGate());
      assert(Math.abs(pos[0]-699.36-s*14.24)<1.35);
      console.log("Door",s,pos);
    }
    const check=await page.evaluate(()=>window.stateGate());
    console.log("Entry probes",check);
    assert(check[2]>4&&check[3]<.4&&check[4]<.4);
    console.log("PASS Windows Chrome: enter, walk from both ends of screen through east and west gates");
    for(const [name,...coords] of [
      ["old",18,14,14,2,1,5,true],
      ["gate",18,14,14,2,1,5],
      ["south",0,7.6,24,0,2.6,0],
      ["east",15,1.7,13,10,2,6],
      ["north",-14.24,2,-8,-14.24,2.1,1],
      ["site",0,35,11,0,0,4],
      ["left",14.24,2.3,7,14.24,2.3,0],
      ["right",-14.24,2.3,7,-14.24,2.3,0]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: Qichun gate and axial views, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
