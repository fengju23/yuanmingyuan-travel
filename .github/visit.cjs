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
        const e=.24+.295*Math.cos(.48)+.0625*Math.sin(.48),top=d=>3.28+(.24-d)*Math.tan(.48)+.0625/Math.cos(.48),lip=top(e)+.007;
        for(const c of [685.12,713.6])for(const ext of [-1,1])for(const f of [-1,1]){
          const s=(c>700?1:-1)*ext,len=ext>0?10.26:5.94,n=ext>0?46:21,p=(len-2.445)/n,a=2.314+6*p;
          const probe=(u,d,y,want)=>{total++;const got=!!underSummitRoof(c+u*s,y,722.08+d*f);
            if(got!==want)bad.push([c,u,d,y,want,got]);};
          for(const [u,d,h] of [[a,.04,3.522],[len-.05,.35,top(.35)+.0361],
           [a,.29,top(.29)+.051],[a+p/2,.29,top(.29)],[len-.131,.29,top(.29)+.051],
           [a+p/2,e+.02,lip-.04],[a,e+.035,lip-.018-.006*.027/.061+.053*Math.hypot(1,.027/.061)],[2.51,0,4.7755]]){
            probe(u,d,h-.008,true);probe(u,d,h+.008,false);
          }
          for(const [u,d] of [[len+.02,0],[len-.05,e+.036],[a,e+.054],[a+p/2,e+.028]])probe(u,d,2,false);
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
    console.log("Entry probes walls",JSON.stringify(checks));
    assert(checks.total>0&&checks.bad.length===0);
    await place(717.44,723.31);
    await page.keyboard.down("Shift");
    await walk("d",722.33);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: walk east along the outer wall and check cover under all eight slopes");
    for(const [name,...coords] of [
      ["long",675.75,5.16,723.65,679.75,3.22,722.01],
      ["eave",716.98,3.74,723.42,717.88,3.18,722.5],
      ["row",688.74,3.78,721.19,687.71,3.39,721.98],
      ["support",713,2.83,723.68,715.06,3.25,722.41],
      ["lintel",685.13,2.39,722.56,686.4,3.36,722.1],
      ["rear",685.95,2.65,720.07,683.66,3.45,721.87],
      ["inside",712.73,2.75,721.24,714.94,3.43,722.06]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk east along the outer wall and check cover under all eight slopes, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
