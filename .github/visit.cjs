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
    const click = id=>page.locator("#"+id).click();
    const visible = id=>page.locator("#"+id).waitFor({state:"visible"});
    const key = k=>page.keyboard.press(k);
    const visit = async file=>{
      await page.goto(pathToFileURL(path.resolve("dist",file)).href);
      await visible("openGuide");
      await click("openGuide"); await click("guideTab1");
      await click("guideNext"); await click("guideNext");
      await page.locator('#guideList [data-launch="lakeGo"]').click();
      await visible("pondUI");
      await click("pondBack");
      await page.locator("#pondUI").waitFor({state:"hidden"});
    };
    const home = async ()=>{
      await key("Escape"); await visible("help"); await click("exit"); await visible("splash");
    };
    await visit("index.html");
    await key("m"); await key("m"); await home();
    console.log("PASS Windows Chrome: start, enter Quyuan, map, return");
    // Test-only camera and spawn. No edit to the release file or saved player data.
    const src = fs.readFileSync("dist/index.html","utf8");
    const mark = "queueMicrotask(() => a_()";
    assert.equal(src.split(mark).length,2);
    fs.writeFileSync("dist/qa.html",src.replace(mark,`
      window.setBank=()=>{df(-420,-56.4,Math.PI/2);wn=.12;Ho=4.1};
      window.bankPos=()=>[we.x,we.y,we.z];
      window.viewBank=(x,y,z,u,v,w)=>{
        Kn.position.set(x,y,z);Kn.lookAt(u,v,w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);di.render(an,Kn);
        return di.domElement.toDataURL('image/jpeg',.92);
      };
    `+mark));
    await visit("qa.html");
    await page.evaluate(()=>window.setBank());
    await page.keyboard.down("Shift");
    try {
      for (const key of ["w","s"]) {
        await page.keyboard.down(key);
        try {
          await page.waitForFunction(k=>k==="w"?window.bankPos()[0]>-402.9:window.bankPos()[0]<-419,key,{timeout:110000});
        } finally { await page.keyboard.up(key); }
        const [x,y,z]=await page.evaluate(()=>window.bankPos());
        assert(Math.abs(z+56.4)<.5 && y>-.4);
        console.log(key,x,y,z);
      }
    } finally { await page.keyboard.up("Shift"); }
    for(const [name,...coords] of [
      ["terrace",-424,3.4,-55,-412.44,4.8,-56.4],
      ["south",-419,4.4,-24,-415,2.9,-55],
      ["bank",-390,3.6,-34,-421,1.9,-54],
      ["roof",-408,26,-30,-415,0,-56.4]
    ]){
      const img=await page.evaluate(c=>window.viewBank(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();
    assert.deepEqual(errors,[]);
    console.log("PASS Windows Chrome: walk both ways through the west gate, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
