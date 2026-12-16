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
    const cover=await page.evaluate(()=>[496.78,450.74].flatMap(x=>[
      [0,10.45,0],[0,10.48,0],[4.41,8.10,0],[4.41,8.18,0],
      [4.45,6.7,0],[4.85,4.12,0],[-4.85,4.21,0],[0,2,4.91],
      [-4.83,4.55,-4.84],[-4.83,4.74,-4.84],[4.41,8.60,-4.41],[4.41,8.8,-4.41],
      [0,8.28,3.45],[0,8.35,3.45],[-1.64,8.55,2.96],[-1.64,8.58,2.96],[-1.64,8.71,2.96]
    ].map(([u,y,d])=>window.probeRoof(x+u,y,678.9+d))));
    console.log("Entry probes",JSON.stringify(cover));
    const expected=[true,false,true,false,false,true,false,false,true,false,true,false,true,false,true,false,false];
    assert.deepEqual(cover,[...expected,...expected]);
    await place(493.09,678.74);
    {const [,y]=await walk("a",491.11);assert(y>=0.06&&y<=0.09)}
    await page.keyboard.up("Shift");
    await place(454.41,679.05);
    {const [,y]=await walk("d",456.43);assert(y>=0.06&&y<=0.09)}
    await page.keyboard.up("Shift");
    console.log("PASS Windows Chrome: survey both tiled roofs and descend both tower stairs");
    for(const [name,...coords] of [
      ["high",501.72,6.48,684.5,497.38,7.74,681.81],
      ["corner",502.34,4.89,684.6,501.1,4.38,682.9],
      ["span",497.87,6.14,684.01,496.58,6.03,682.04],
      ["lower",449.97,4.56,672.72,451.31,4.16,674.37],
      ["roof",444.15,12.99,675.73,451.01,8.41,677.92],
      ["walk",456.81,6.19,675.97,453.97,5.54,676.21],
      ["post",491.76,5.75,682.91,493.59,5.72,682.04],
      ["drum",453.56,6.67,684.14,451.73,5.76,681.41],
      ["base",494.39,5.83,676.24,494.25,5.24,676.68]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: survey both tiled roofs and descend both tower stairs, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
