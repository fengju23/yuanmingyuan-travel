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
    const cover=await page.evaluate(()=>[-1,1].map(side=>[
      [20.26,0,3.74,true],[20.26,0,3.75,false],[20.26,.115,3.64,true],[20.26,.115,3.65,false],
      [20.26,.38,3.43,true],[20.26,.38,3.44,false],[20.26,-.38,3.43,true],[20.26,-.38,3.44,false],
      [20.26,.778,3.12,true],[20.26,.78,3.12,false],[20.26,-.778,3.12,true],[20.26,-.78,3.12,false],
      [20.147,.38,3.48,true],[20.147,.38,3.49,false],[20.147,-.38,3.48,true],[20.147,-.38,3.49,false],
      [20.147,.79,3.30,true],[20.147,.80,3.11,false],[15.152,.38,3.48,true],[14.98,.38,3.55,true],
      [38.767,.38,3.48,true],[38.767,-.38,3.48,false],[38.767,-.38,3.42,true],
      [38.994,.38,3.48,true],[38.994,-.38,3.48,false],[39.221,-.38,3.48,true],
      [39.221,-.72,3.33,false],[39.448,-.72,3.33,true]
    ].map(([x,d,y,want])=>window.probeRoof(473.76+side*x,y,689.295+d)===want)));
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.flat().every(Boolean));
    await place(489.85,690.68);
    const [,grass]=await walk("d",493.22);
    assert(Math.abs(grass)<.02);
    console.log("PASS Windows Chrome: walk east along the south wall and sample both roof profiles at 56 points");
    for(const [name,...coords] of [
      ["corner",515.76,4.94,693.4,512.38,2.53,689.15],
      ["ridge",457.7,4.65,687.62,459.09,3.47,689.34],
      ["tile",488.79,4.51,691.2,488.79,3.43,689.48],
      ["wall",494.1,2.04,692.67,487.54,2.8,689.22],
      ["west",432.25,5.1,692.61,435.83,2.5,689.44],
      ["inside",437.04,4.38,687.15,434.85,3.17,689.49],
      ["south",492.14,4.55,691.07,494,3.1,689.1],
      ["edge",494.6,2.71,688.19,493.5,3.27,689.24]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk east along the south wall and sample both roof profiles at 56 points, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
