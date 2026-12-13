// A hand-drawn route diagram. Only the supplied go callback moves the player.
function createNineAtlas() {
  const sites = [
    ['九洲清晏',450,541,'后湖南岸','穿三进殿堂，在西案题画钤印，再过涵光门看后湖。'],
    ['镂月开云',692,460,'后湖东南','绕过湖石入正殿寻芳，到听香斋描香篆。穿北门沿折廊可到湖边。'],
    ['天然图画',789,305,'后湖东岸','穿正殿看汀步与月门，西轩听松，东斋看竹。在三处收景，可装裱成横卷。'],
    ['碧桐书院',723,166,'后湖东北','沿中路入三进书院，在各屋西案前摘句、拓叶、装订。穿过藏书斋，可听竹槽落水。'],
    ['慈云普护',558,90,'后湖北岸 · 东','木桥向西，花窗小院向东。三层阁里听铃。'],
    ['上下天光',341,94,'后湖北岸 · 西','从八角楼前走入水厅，循折廊看湖，或从西梯登楼寻影。'],
    ['杏花春馆',149,181,'后湖西北','穿南廊看杏花，西厢引水，正屋赏画。北面另有听泉别院。'],
    ['坦坦荡荡',111,332,'后湖西岸','过石桥穿南廊，入殿看西案鱼藻图。殿后沿池观鱼，两翼可进。'],
    ['茹古涵今',224,463,'后湖西南','过木桥，穿正堂。到后墙前向左转，上楼沿回廊入阁缀卷。'],
    ['听泉别院',0,0,'杏花春馆以北 · 创作庭院','穿月洞门，沿漏窗曲廊看叠水莲池，再入小厅听泉。'],
    ['长春仙馆',0,0,'茹古涵今以南','从南门穿过松石庭，入正馆西案题笺。北门外有月洞和桥亭。']
  ];
  const d = document.createElement('dialog');
  d.id='nineAtlas';
  d.setAttribute('aria-labelledby','nineTitle');
  d.innerHTML=`
    <header><h2 id="nineTitle">九洲分图</h2><small>后湖九景　·　游览示意</small>
      <button id="nineClose">合图　×</button></header>
    <div class="nineLayout">
      <div id="nineMap" role="group" aria-label="点选后湖九景"></div>
      <div class="ninePanel">
        <div aria-live="polite"><small id="nineBank"></small>
          <h3 id="ninePlace"></h3><p id="nineHint"></p></div>
        <button id="nineGo">前往此景　→</button>
        <div class="nineBranch"><small>别院支线</small>
          <button data-site="9" aria-label="听泉别院，创作庭院">听泉别院　↗</button></div>
      </div>
    </div>`;
  document.body.append(d);
  const $=s=>d.querySelector(s), map=$('#nineMap');
  let chosen=0, travel=null, back=null;

  function draw() {
    const shores=[
      'M328 498 Q357 438 400 450 T486 433 Q553 421 564 468 T560 549 Q500 590 442 573 T339 559Z',
      'M577 447 Q611 435 640 396 T735 385 Q820 365 841 428 L830 498 Q790 569 731 536 T636 544 Q562 541 577 447Z',
      'M731 218 Q756 197 789 217 T892 220 L895 351 Q865 395 803 370 T718 361 Q672 334 689 298 T731 218Z',
      'M635 62 Q686 1 762 21 T887 74 L868 183 Q840 205 785 191 T702 214 Q675 224 654 182 T635 62Z',
      'M467 24 Q539 -12 601 20 Q632 32 616 88 T643 187 Q622 217 579 190 T499 164 Q460 166 467 113Z',
      'M245 45 Q301 2 356 15 T447 12 Q462 40 448 88 T458 154 Q432 194 377 167 T293 185 Q272 203 233 174Z',
      'M13 69 Q38 18 104 24 T220 40 L217 170 Q245 203 219 243 Q189 255 159 235 T83 231 Q40 246 10 220Z',
      'M11 254 Q47 266 99 246 T183 269 Q245 263 236 328 T261 375 Q250 402 203 389 T120 395 Q62 421 12 374Z',
      'M104 430 Q154 381 211 405 T279 398 Q299 432 328 460 L309 545 Q277 543 241 571 T123 536 Q73 489 104 430Z',
      'M-5 430 Q67 410 78 469 T148 590 Q225 602 259 575 T384 582 Q429 595 479 591 T610 573 Q681 547 766 558 T907 489 L907 693 L-5 693Z'
    ];
    const use=(type,x,y,scale=1,angle=0)=>
      `<use href="#nh-${type}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`;
    function court(x,y,n,s=1) {
      const roof=n%3===0?'#b47430':n%3===1?'#4a7169':'#425f68';
      return `<g transform="translate(${x} ${y}) scale(${s})" color="${roof}">
        <path d="M-57 -20H57V19H-57Z" fill="#ead7a7" stroke="#846039" stroke-width="4"/>
        ${use('roof',-51,2,.57,90)+use('roof',51,2,.57,90)}
        ${use('roof',0,-16,1.3)+use('roof',0,16,.68)}
        ${n%2?use('roof',-83,0,.64):use('roof',81,0,.64)}</g>`;
    }
    // Repeatable tree groups are drawn once, with a clear patch around each building.
    let seed=114;
    function random() {seed=seed*16807%2147483647;return seed/2147483647}
    const paths=shores.map((p,i)=>{
      let trees='';
      const bounds=[[320,430,245,142],[570,380,285,160],[680,213,220,163],[630,28,250,182],
        [461,18,168,168],[235,14,225,171],[10,22,220,223],[13,244,240,151],[96,395,233,172],[0,545,900,141]][i];
      const [x,y,w,h]=bounds;
      for(let k=0;k<(i===9?85:46);k++) {
        const a=Math.round(x+w*random()), b=Math.round(y+h*random());
        if (i<9 && Math.abs(a-sites[i][1])<66 && Math.abs(b-sites[i][2]+44)<41) continue;
        trees+=use(random()<.86?'tree':'bloom',a,b,(.5+random()*.76).toFixed(2));
      }
      return `<path id="nh-land${i}" d="${p}" fill="url(#nh-earth)" stroke="#788f62" stroke-width="8"/>
        <use href="#nh-land${i}" stroke="#ffe9b8" style="stroke:#ffe9b8;stroke-width:3"/>
        <clipPath id="nh-clip${i}"><use href="#nh-land${i}"/></clipPath>
        <g clip-path="url(#nh-clip${i})">${trees}</g>`;
    }).join('');
    const spans=[[571,491,0],[771,374,90],[788,205,90],[624,107,0],[457,80,0],[226,108,0],
      [118,236,90],[174,397,90],[320,488,0],[450,581,90]];
    map.innerHTML=`<svg viewBox="0 0 900 680" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <radialGradient id="nh-lake"><stop stop-color="#b7d9c9"/><stop offset=".6" stop-color="#81b9b4"/><stop offset="1" stop-color="#6ca7a4"/></radialGradient>
        <linearGradient id="nh-earth" x2=".6" y2="1"><stop stop-color="#e6dfb2"/><stop offset=".6" stop-color="#bdc88b"/><stop offset="1" stop-color="#90ac75"/></linearGradient>
        <pattern id="nh-wave" width="82" height="38" patternUnits="userSpaceOnUse">
          <path d="M5 14q8-4 17 0t17 0 M42 33q8-4 17 0t17 0" fill="none" stroke="#f7f8dc" opacity=".45" stroke-width="1.7"/>
        </pattern>
        <g id="nh-tree"><ellipse cx="3" cy="6" rx="13" ry="7" fill="#345a424a"/>
          <path d="M0 6V16" stroke="#735833" stroke-width="3"/>
          <circle r="10" fill="#477358"/><circle cx="-4" cy="-3" r="8" fill="#769253"/><circle cx="-6" cy="-6" r="4" fill="#b4be70"/></g>
        <g id="nh-bloom"><circle r="10" fill="#ab6951"/><circle cx="5" r="8" fill="#de9e7f"/><circle cx="-3" cy="-5" r="7" fill="#f8d3ab"/></g>
        <g id="nh-roof" stroke="#704626" stroke-linejoin="round">
          <rect x="-32" y="1" width="64" height="17" fill="#954630"/>
          <path d="M-25 4V18 M-9 4V18 M9 4V18 M25 4V18" stroke="#e8c589" stroke-width="4"/>
          <path d="M-41 5 Q-31 4 -23 -14 H23 Q31 4 41 5 L36 9H-36Z" fill="currentColor" stroke-width="1.8"/>
          <path d="M-37 5H37 M-26 -13H26 M-20 -10L-25 5 M-9 -10L-11 5 M0 -10V5 M9 -10L11 5 M20 -10L25 5" stroke="#f7d690" stroke-width="2"/></g>
        <g id="nh-bridge"><rect x="-24" y="-8" width="48" height="16" fill="#fff2cc" stroke="#927147" stroke-width="2"/>
          <path d="M-25 -5H25M-25 5H25M-11 -5V5M0 -5V5M11 -5V5" stroke="#ab8860" stroke-width="1.8"/></g>
      </defs>
      <rect width="900" height="680" fill="url(#nh-lake)"/><rect width="900" height="680" fill="url(#nh-wave)"/>
      ${paths}
      <path d="M450 661V488Q505 484 571 491T692 413Q764 420 771 374T790 259L788 205Q767 115 720 119L624 107Q570 105 558 45Q487 42 457 80T341 50Q262 53 226 108L149 132Q133 161 118 236T111 285Q152 336 174 397L224 417L320 488H450 M225 604H676" fill="none" stroke="#f6e7bd" stroke-width="11" stroke-linecap="round"/>
      ${spans.map(([x,y,a])=>use('bridge',x,y,1,a)).join('')}
      ${sites.slice(0,9).map(([,x,y],i)=>court(x,y-47,i,i===0?1.12:i===4?.76:.89)).join('')}
      ${court(223,602,2,.7)+court(690,602,3,.7)}
      <g fill="#24534c" text-anchor="middle">
        <text x="450" y="319" style="font:56px brush,KaiTi,serif;letter-spacing:12px">后湖</text>
        <path d="M371 343H522 M429 352H470" stroke="#386d62" stroke-width="1.8"/>
      </g>
    </svg>
    <span class="nineSouth"><button data-site="10">长春仙馆</button><i>南至正大光明 ↓</i><i>勤政亲贤</i></span>`;
    sites.slice(0,9).forEach(([name,x,y],i)=>{
      const btn=document.createElement('button');
      btn.dataset.site=i;btn.textContent=name;
      btn.style.left=x/9+'%';btn.style.top=y/6.8+'%';map.append(btn);
    });
  }
  function choose(i) {
    chosen=i;d.dataset.index=i;
    const [name,,,bank,hint]=sites[i];
    $('#ninePlace').textContent=name;
    $('#nineBank').textContent=bank;
    $('#nineHint').textContent=hint;
    d.querySelectorAll('[data-site]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.site===i)));
  }
  function close(go) {
    if (!d.open) return;
    const next=go?travel:back;
    travel=back=null;d.close();
    if(go) next?.(chosen);else next?.();
  }
  function open(index,go,onClose) {
    if (!map.firstChild) {
      draw();
      d.querySelectorAll('[data-site]').forEach(b=>b.onclick=()=>choose(+b.dataset.site));
    }
    travel=go;back=onClose;
    choose(Number.isInteger(index)&&sites[index]?index:0);
    if (!d.open) d.showModal();
    d.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    d.scrollTop=0;
  }
  $('#nineGo').onclick=()=>close(true);
  $('#nineClose').onclick=()=>close(false);
  d.oncancel=e=>{e.preventDefault();close(false)};
  window.addEventListener('keydown',e=>{
    if (!d.open) return;
    e.stopImmediatePropagation();
    if(e.code==='KeyM' || e.code==='Escape' || e.key==='Escape') {
      e.preventDefault();close(false);
    }
  },true);
  return {open};
}
