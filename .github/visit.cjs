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
      window.checkCover=(side)=>{
        const sheet=an.getObjectByName("风物 · 雨雪与花信");
        const hit=(x,y,z)=>underSummitRoof(473.76+side*x,y,z);
        const end=side>0?628.55:629.46;
        const probes=[hit(24.91,3,625),hit(25.02,3.38,625),hit(28.33,4.8,625),
          hit(28.33,4.85,625),hit(31.65,3.39,625),hit(31.65,3.44,625),
          hit(28.33,2,end+.03),hit(28.33,2,end+.06)];
        const counts=[0,2,3].map(k=>{
          window.qaAir(k,12,{x:473.76+side*28.33,y:2.4,z:625.05},k===0?0:.8,0);
          let inside=0,outside=0;
          function sample(x,y,z){
            if(y<-1)return;
            const a=side*(x-473.76);
            if(y<3.39&&a>25&&a<31.66&&z>621.49&&z<end)inside++;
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
    await place(495.7,625.02);
    const top=await walk("d",499.042);
    assert(Math.abs(top[1]-.6)<.01);
    await walk("a",496.28);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg"});
    for(const side of [-1,1]){
      const {counts,probes}=await page.evaluate(s=>window.checkCover(s),side);
      console.log("Crossing "+side,JSON.stringify({counts,probes}));
      assert.deepEqual(probes,[false,true,true,false,true,false,true,false]);
      assert(counts.every(([a,b])=>a===0&&b>0));
    }
    console.log("PASS Windows Chrome: walk to east side room and sample weather at both roofs");
    for(const [name,...coords] of [
      ["hall",494,3.52,624.64,501.2,2.63,625.1],
      ["cap",497.04,2.95,626.6,500.02,3.32,625.6],
      ["rear",506.2,3.18,624.58,505.4,3.36,625.17],
      ["west",450.93,3.04,625.3,448.77,3.46,624.64],
      ["steps",496.84,1.46,625.09,499.46,1.67,625.02],
      ["gate",497.22,2.28,637.11,499.48,2.71,636.22],
      ["court",492,2.17,647.9,492,1.39,643],
      ["slab",492.3,1.52,641.24,491.91,0.41,643.25]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk to east side room and sample weather at both roofs, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
