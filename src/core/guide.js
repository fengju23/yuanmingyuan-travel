// The map and cover share one catalogue. Scene scripts still own their launch buttons.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const dialog = $('guide'), tabs = $('guideTabs'), list = $('guideList');
  const paging = $('guidePaging'), pageSize = 4;
  // Title, short description, artwork tile (independent of list order), home action, optional map action.
  const sections = [
    ['园中故事', [
      ['四时茶约', '围炉煮茶，会四季来客', 0, 'teaGo', 'teaMap'],
      ['御苑人生', '沿湖访友，听园中旧事', 1, 'lifeGo', 'lifeMap'],
      ['纸鸢春信', '跟阿棠一起扎风筝', 2, 'kiteGo', 'kiteMap'],
      ['福海人物笺', '看人物小传与三维造型', 3, 'castGo14']
    ]],
    ['湖山游赏', [
      ['慈云听铃', '登楼听松、水、云三铃，凭栏看后湖', 'ciyunArt', 'ciyunGo'],
      ['碧桐书院', '桐下摘句，拓叶，装订成册', 'bitongArt', 'bitongGo'],
      ['天然图画', '穿堂看月门，收三景成长卷', 'tianArt', 'tianGo'],
      ['镂月寻芳', '入画寻芳，描香篆，倚亭看湖', 'peonyArt', 'peonyGo'],
      ['前湖晚渡', '走上兰舟，隔水望九洲', 'qianhuArt', 'qianhuGo'],
      ['勤政四札', '穿四进，读图批札', 'qinArt', 'qinGo'],
      ['听泉别院', '穿月洞，绕莲池，入轩', 'springArt', 'springGo'],
      ['福海夜航', '掌舵画舫，循灯入夜', 4, 'sailGo', 'sailMap'],
      ['曲院听荷', '喂锦鲤，放一盏荷灯', 5, 'lakeGo', 'lakeMap'],
      ['御苑生灵', '寻鹿观鹭，拍照集册', 6, 'wildGo', 'wildMap'],
      ['四时入画', '换季调天色，取景留影', 7, 'poetGo', 'poetMap'],
      ['花月长卷', '穿月门，展卷赏花', 'huayueArt', 'huayueGo'],
      ['西楼四时', '登楼看湖，集花鸟四屏', 'xilouArt', 'xilouGo'],
      ['桐院听雨', '过木桥，听桐叶与檐声', 'tongyuArt', 'tongyuGo'],
      ['天光寻影', '上下天光 · 登楼寻四景', 'skyArt', 'skyGo'],
      ['杏畦引水', '杏花春馆 · 接渠灌三畦', 'xingArt', 'xingGo'],
      ['鱼乐观澜', '坦坦荡荡 · 临池看三尾鱼', 'tanArt', 'tanGo'],
      ['书阁缀卷', '茹古涵今 · 登楼修复长卷', 'ruArt', 'ruGo'],
      ['松鹤题笺', '长春仙馆 · 题字落印', 'changArt', 'changGo'],
      ['四时花窗', '万方安和 · 寻鸟集四屏', 'wanArt', 'wanGo'],
      ['桃溪拂雾', '武陵春色 · 踏溪登山，拂雾寻源', 'wulingArt', 'wulingGo'],
      ['平川叠翠', '山高水长 · 登临重楼，拼合山水', 'gaoArt', 'gaoGo']
    ]],
    ['风雅手作', [
      ['重门春晓', '穿宫门，看沙盘，拆梁架', 'forecourtArt', 'forecourtGo'],
      ['一卷九洲', '穿三殿，题画钤印看后湖', 'axisArt', 'axisGo'],
      ['瑶台画阁', '进画阁，套印四时山水', 'printArt', 'printGo'],
      ['方壶乐堂', '敲编钟，弹古琴，击鼓', 'chimeArt', 'chimeGo'],
      ['灯市奇缘', '逛买卖街，选绢拼灯', 8, 'marketGo', 'marketMap'],
      ['丹青鸢坊', '为纸鸢上色，再去放飞', 9, 'studioGo8', 'studioMap8'],
      ['四时别院', '踏入别院，听四时曲', 10, 'visit'],
      ['入殿寻画', '修复画卷，集齐花信', 11, 'explore']
    ]],
    ['解谜挑战', [
      ['蓬岛寻月', '登阁寻物，解开机关', 12, 'moonGo', 'moonMap'],
      ['水法寻踪', '探访西洋楼，解水钟谜', 13, 'westGo', 'westMap'],
      ['福海竞渡', '驾舟穿旗，计时竞速', 14, 'quick', 'challenge'],
      ['宫门传画', '沿途问路，递送画稿', 15, 'post']
    ]]
  ];
  let current = 0, page = 0, fromMap = false;

  function draw() {
    const items = sections[current][1];
    const count = Math.ceil(items.length / pageSize);
    Array.from(tabs.children).forEach((tab, index) => {
      tab.setAttribute('aria-selected', String(index === current));
      tab.tabIndex = index === current ? 0 : -1;
    });
    list.setAttribute('aria-labelledby', tabs.children[current].id);
    list.replaceChildren();
    for (const [title, hint, tile, home, map] of items.slice(page * pageSize, (page + 1) * pageSize)) {
      const button = document.createElement('button');
      const target = $(fromMap && map ? map : home);
      button.dataset.launch = home;
      const art = document.createElement('i');
      art.setAttribute('aria-hidden', 'true');
      if (Number.isInteger(tile)) {
        art.style.setProperty('--column', tile % 4);
        art.style.setProperty('--row', Math.floor(tile / 4));
      } else if (tile) {
        art.className = tile; // Individual illustrations can be supplied by a CSS class.
      }
      const name = document.createElement('strong'), subtitle = document.createElement('span');
      name.textContent = title;
      subtitle.textContent = hint;
      if (fromMap && home === 'quick' && $('challenge').textContent.includes('最佳')) {
        subtitle.textContent = $('challenge').textContent.split('·').pop().trim();
      }
      const resume = (home === 'post' && Pt >= 0 && !ft) || (home === 'quick' && !!ft);
      if (resume) subtitle.textContent = ft ? '继续本场竞渡' : '继续递送手中的画稿';
      if (ft && ['post', 'visit', 'explore', 'printGo', 'chimeGo', 'springGo', 'axisGo', 'peonyGo', 'tianGo', 'bitongGo', 'ciyunGo', 'forecourtGo', 'qianhuGo', 'qinGo', 'huayueGo', 'xilouGo', 'tongyuGo', 'skyGo', 'xingGo', 'tanGo', 'ruGo', 'changGo', 'wanGo', 'wulingGo', 'gaoGo'].includes(home)) {
        button.disabled = true;
        subtitle.textContent = '请先结束竞渡';
      }
      button.append(art, name, subtitle);
      button.onclick = () => {
        dialog.close();
        if (resume) $('start').click();
        else target.click();
      };
      list.append(button);
    }
    paging.hidden = count < 2;
    $('guidePrev').disabled = page === 0;
    $('guideNext').disabled = page === count - 1;
    paging.querySelector('span').textContent = (page + 1) + ' / ' + count;
    dialog.scrollTop = 0;
  }

  sections.forEach(([title], index) => {
    const tab = document.createElement('button');
    tab.textContent = title;
    tab.id = 'guideTab' + index;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'guideList');
    tab.onclick = () => {
      current = index;
      page = 0;
      draw();
    };
    tabs.append(tab);
  });
  $('guidePrev').onclick = () => { page--; draw(); };
  $('guideNext').onclick = () => { page++; draw(); };
  function open(map) {
    fromMap = map;
    $('guideClose').querySelector('span').textContent = map ? '返回舆图' : '返回首页';
    draw();
    dialog.showModal();
    tabs.children[current].focus({preventScroll: true});
  }
  $('openGuide').onclick = () => open(false);
  $('mapGuide').onclick = () => open(true);
  $('guideClose').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  // Handle keys before the park's shortcuts. The underlying map stays mounted.
  window.addEventListener('keydown', event => {
    if (!dialog.open) return;
    event.stopImmediatePropagation();
    if (event.code === 'Escape' || event.code === 'KeyM' || event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    } else if (tabs.contains(event.target) && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      event.preventDefault();
      const count = sections.length;
      const next = {ArrowLeft: (current + count - 1) % count, ArrowRight: (current + 1) % count,
                    Home: 0, End: count - 1}[event.key];
      tabs.children[next].click();
      tabs.children[next].focus();
    }
  }, true);

  // The existing progress bar disappears only after the scene launchers have been installed.
  const ready = new MutationObserver(() => {
    if (!$('track').hidden) return;
    $('openGuide').disabled = false;
    ready.disconnect();
  });
  ready.observe($('track'), {attributes: true, attributeFilter: ['hidden']});
})();
