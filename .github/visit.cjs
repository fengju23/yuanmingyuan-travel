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
    const cover=await page.evaluate(()=>[460.56,486.96].map(x=>[
      [0,4.061,0,true],[0,4.08,0,false],[1.8,4.24,0,true],[1.8,4.26,0,false],
      [-1.635,4.1,0,true],[-1.635,4.13,0,false],[1.89,3,0,false],
      [0,3.45,.87,true],[0,3.55,.87,false],[0,3.45,-.87,true],[0,3.55,-.87,false],
      [0,3,.97,false],[0,3,-.97,false],[0,4.01,.11,true],[0,4.03,.11,false]
    ].map(([u,y,d,want])=>window.probeRoof(x+u,y,689.295+d)===want)));
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.flat().every(Boolean));
    await place(460.44,691.38);
    await page.keyboard.down("Shift");
    const [,y]=await walk("w",689.4);
    assert(y>.37&&y<.38);
    await walk("w",687.28);
    await page.keyboard.up("Shift");
    console.log("PASS Windows Chrome: cross the west gate northward and check both roof profiles");
    for(const [name,...coords] of [
      ["ridge",458.05,4.53,688.29,459.19,3.98,689.21],
      ["wing",464.7,3.96,691.02,463.04,3.22,688.61],
      ["wall",481.54,4.34,691.37,483.57,3.21,688.82],
      ["joint",484.59,3.71,690.02,485.37,3.57,689.35],
      ["frame",463.35,2.46,692.77,464.15,1.84,688.64],
      ["west",458.46,1.89,697.15,464.13,2.29,688.7],
      ["east",487.89,2.26,695.52,483.56,2.25,688.62],
      ["north",460.56,2.24,686.22,460.56,3.21,689.3]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: cross the west gate northward and check both roof profiles, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
