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
      window.probeRoof=underSummitRoof;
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
    const cover=await page.evaluate(()=>[-1,1].map(side=>[
      [9.33,0,3.48,true],[9.33,0,3.49,false],[9.33,.11,3.46,true],[9.33,-.11,3.46,true],
      [9.33,.38,3.24,true],[9.33,.38,3.25,false],[9.33,-.38,3.24,true],[9.33,-.38,3.25,false],
      [9.33,.643,3.12,true],[9.33,-.643,3.12,true],[9.33,.65,3,false],[9.33,-.65,3,false],
      [8.79,.38,3.27,true],[8.79,.38,3.29,false],[10.12,-.38,3.28,true],[10.12,-.38,3.30,false],
      [10.12,.38,3.26,false],[11.31,.38,3.24,true],[11.31,.38,3.25,false],
      [8.60,0,4,true],[11.45,0,3.65,true],[11.45,0,4.5,false]
    ].map(([x,d,y,want])=>window.probeRoof(473.76+side*x,y,687.475+(x-7.3)*1.82/4.06+d*Math.hypot(4.06,1.82)/4.06)===want)));
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.flat().every(Boolean));
    await place(486.96,691.38);
    await page.keyboard.down("Shift");
    const [,y]=await walk("w",689.4);
    assert(y>.37&&y<.38);
    await walk("w",687.28);
    await page.keyboard.up("Shift");
    console.log("PASS Windows Chrome: cross the east gate northward and check both splayed wall roof profiles");
    for(const [name,...coords] of [
      ["wing",464.7,3.96,691.02,463.04,3.22,688.61],
      ["wall",481.54,4.34,691.37,483.57,3.21,688.82],
      ["joint",484.59,3.71,690.02,485.37,3.57,689.35],
      ["inside",485.65,4.22,686.34,484.43,3.23,688.85],
      ["roof",483.3,7.04,688.51,483.3,3.22,688.37],
      ["below",484.35,2.22,691.28,484.45,3.18,689.6],
      ["north",464.13,2.48,686.45,462.82,3.16,688.64],
      ["street",465.09,2.23,696.16,463.1,2.3,688.88]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: cross the east gate northward and check both splayed wall roof profiles, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
