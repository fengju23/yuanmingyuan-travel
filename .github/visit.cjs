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
      window.entryAir=()=>{
        const bad=[];let total=0;
        const e=.544+.645*Math.cos(.54)+.0695*Math.sin(.54),top=d=>4.236+(.544-d)*Math.tan(.54)+.0695/Math.cos(.54),lip=top(e)+.011;
        for(const c of [685.12,713.6])for(const s of [-1,1])for(const f of [-1,1]){
          const probe=(a,d,y,want)=>{total++;const got=!!underSummitRoof(c+a*s,y,722.08+d*f);
            if(got!==want)bad.push([c,a,d,y,want,got]);};
          for(const [a,d,h] of [[0,0,4.7755],[2.71,.129,4.7755],[2.58,.63,top(.63)+.0612],
           [.101,.57,top(.57)],[2.424,.57,top(.57)+.075],[.202,.8,top(.8)+.075],[.101,e+.025,lip-.052],
           [0,e+.05,lip-.026-.007*.041/.093+.069*Math.hypot(1,.041/.093)],[.404,e-.03,lip+.082],[2.48,.53,top(.53)]]){
            probe(a,d,h-.009,true);probe(a,d,h+.009,false);
          }
          for(const [a,d] of [[2.72,0],[2.62,.35],[0,e+.078],[.101,e+.04],[2.66,.14]])probe(a,d,2,false);
        }
        return {total,bad};
      };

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
    const checks=await page.evaluate(()=>window.entryAir());
    console.log("Entry probes roof",JSON.stringify(checks));
    assert(checks.total>0&&checks.bad.length===0);
    await place(713.82,724.49);
    await page.keyboard.down("Shift");
    await walk("w",719.82);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: enter the east side gate and check ridge, tiles and eave cover");
    for(const [name,...coords] of [
      ["lip",685.11,4.36,724.57,685.86,4,723.05],
      ["edge",717.64,4.15,721.29,715.89,4.23,722.14],
      ["under",712,2.43,720.1,713.12,3.99,721.09],
      ["tile",714.23,4.39,723.74,715.82,4.11,723.05],
      ["ridge",687.15,5.29,722.42,686.43,4.49,721.73],
      ["join",714.41,3.18,724.35,715.48,3.46,722.37],
      ["wall",718.86,4.69,720.23,716.73,3.26,722.03],
      ["top",689.16,4.76,723.78,687.36,3.45,722.11]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: enter the east side gate and check ridge, tiles and eave cover, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
