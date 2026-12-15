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
    for(const [x,z,east] of [[496.9,625.02,true],[450.6,625.47,false]]){
      await place(x,z);
      const k=east?"d":"a";
      await page.keyboard.down(k);
      await page.waitForFunction(()=>Math.abs(window.stateGate()[1]-.6)<.01);
      const top=await state();

      console.log("Crossing landing",JSON.stringify(top));
      await page.evaluate(()=>new Promise(done=>{
        let left=6;
        const frame=()=>--left?requestAnimationFrame(frame):done();
        requestAnimationFrame(frame);
      }));
      const held=await state();
      console.log("Crossing held",JSON.stringify(held));
      await page.keyboard.up(k);
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      const stop=await state();
      console.log("Crossing stop",JSON.stringify(stop));
      for(const pos of [top,held,stop]){
        const offset=Math.abs(pos[0]-473.76);
        assert(Math.abs(pos[1]-.6)<.01&&offset+.104>=25.3-1e-5&&offset+.192<=25.56+.001);
      }
      const paving=await walk(east?"a":"d",east?497.31:450.21);
      assert(Math.abs(paving[1]-.072)<.01);
      await page.keyboard.up("Shift");
    }
    console.log("PASS Windows Chrome: climb each side room and verify support, door clearance and retreat");
    for(const [name,...coords] of [
      ["step",497.67,0.95,625.05,499.17,0.62,625.8],
      ["door",496.7,1.52,624.75,499.45,1.74,625.04],
      ["bolt",498.53,1.71,625.31,499.35,1.58,625.04],
      ["west",451.25,1.74,625.37,448.03,1.73,625.4],
      ["jamb",449.44,1.11,624.83,447.97,0.68,624.86],
      ["base",498.08,1.01,623.23,499.43,0.88,623.9],
      ["eave",498.05,1.9,626.66,499.32,3.1,624.38],
      ["window",497.75,1.7,627.22,499.3,1.91,627.32]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: climb each side room and verify support, door clearance and retreat, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
