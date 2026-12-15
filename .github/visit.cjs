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
    const src=fs.readFileSync("dist/index.html","utf8").replace("weather(k,Kt,Kn.position,rainLevel.value,n);","window.qaAir=weather;weather(k,Kt,Kn.position,rainLevel.value,n);");
    const mark="queueMicrotask(() => a_()";
    assert.equal(src.split(mark).length,2);
    fs.writeFileSync("dist/qa.html",src.replace(mark,`
      window.place=([x,z])=>df(x,z,0);
      window.stateGate=()=>[we.x,we.y,we.z,mt.ground(474,728),mt.ground(541,726),mt.ground(474,736)];
      window.checkCover=(cz)=>{
        const sheet=an.getObjectByName("风物 · 雨雪与花信");
        const rows=[[608.86,614.39,520.26],[614.49,619.74,519.29],[628.53,634.02,520.18],[634.14,641.11,519.97],[648.92,655.92,520.08],[656.04,659.73,521.32],[662.90,669.98,520.32],[670.10,674.48,521.55]];
        const probes=rows.map(([a,b,f])=>{
          const z=(a+b)/2,ridge=(524.32+f)/2,h=3.548+(ridge-f+.31)*.427;
          return [[f-.37,3.33,z],[f-.40,1,z],[ridge,h-.02,z],[ridge,h+.02,z],[524.68,3.31,z],[524.74,2,z],[f,3,a-.041],[f,3,b+.041]].map(c=>+underSummitRoof(...c)).join("");
        });
        const counts=[0,2,3].map(k=>{
          window.qaAir(k,12,{x:519.3,y:1.9,z:cz},k===0?0:.8,0);
          let inside=0,outside=0;
          function sample(x,y,z){
            if(y<-1)return;
            if(y<3.3&&rows.some(([a,b,f])=>z>a&&z<b&&x>f-.35&&x<524.68))inside++;
            else outside++;
          }
          for(const o of sheet.children){
            if(!o.visible)continue;
            if(k===2&&o.isLineSegments){
              const a=o.geometry.attributes.position.array;
              for(let i=0;i<o.geometry.drawRange.count*3;i+=3)sample(a[i],a[i+1],a[i+2]);
            }else if(k!==2&&o.isInstancedMesh){
              const m=o.instanceMatrix.array;
              for(let i=12;i<o.count*16;i+=16)sample(m[i],m[i+1],m[i+2]);
            }
          }
          return [inside,outside];
        });
        return {probes,counts};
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
    await place(519.39,611.55);
    await walk("w",609.89);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg"});
    for(const z of [614,634,655,670]){
      const {probes,counts}=await page.evaluate(v=>window.checkCover(v),z);
      console.log("Crossing air",z,JSON.stringify({probes,counts}));
      assert(probes.every(p=>p==="10101000"));
      assert(counts.every(([a,b])=>a===0&&b>0));
    }
    console.log("PASS Windows Chrome: walk north and sample the roof limits, petals, rain and snow at four groups");
    for(const [name,...coords] of [
      ["small",520.11,2.29,659.13,521.77,3.22,657.71],
      ["cap",519.08,3.49,658.33,521.37,3.36,657.03],
      ["northend",517.99,3.51,608.46,520.28,3.34,610.67],
      ["east",525.91,3.68,635.62,524.46,3.14,636.67],
      ["eave",520.06,3.05,612.93,519.98,3.45,611.62],
      ["gap",524.9,3.46,615.07,524.58,3.39,614.43],
      ["base",518.2,0.9,614,519.71,0.7,614.7],
      ["side",518.18,1.87,627.33,522.08,1.79,628.56]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk north and sample the roof limits, petals, rain and snow at four groups, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
