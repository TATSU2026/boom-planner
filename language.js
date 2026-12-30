(() => {
  'use strict';
  const { keys, packs, names } = window.plannerLanguages;
  const indices = new Map(keys.map((key, i) => [key, i]));
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const select = document.getElementById('planner-language');
  const preference = 'elite-planner-language';
  const url = new URL(location.href);
  function supported(value) {
    if (!value) return null;
    if (/^zh(?:-|$)/i.test(value)) return /hant|tw|hk|mo/i.test(value) ? 'zh-Hant' : 'zh';
    if (/^(no|nb)(-|$)/i.test(value)) return 'nb';
    const base = value.toLowerCase().split('-')[0];
    return Object.hasOwn(names, base) ? base : null;
  }
  let saved;
  try { saved = localStorage.getItem(preference); } catch {}
  let current = supported(url.searchParams.get('lang')) || supported(saved)
    || (navigator.languages || [navigator.language]).map(supported).find(Boolean) || 'zh';
  const lookup = text => current === 'zh' ? text : text === '雕刻小助手' ? ({'zh-Hant': text, ja: 'メダル研究ナビ', en: 'Engraving Assistant'}[current] || 'Engraving Assistant (EN)') : packs[current]?.[indices.get(text)];
  const talents = keys.filter(key => /^[1-5]命 · /.test(key));
  const number = value => new Intl.NumberFormat(current, {useGrouping:false}).format(Number(value));
  const explanations={"de":["Nach der Belohnung am siebten Tag ist der nächste Kauf sofort möglich.","Um Seegebiet 18 reichen die Sonarmünzen für 2.000 Fragmente. Der bezahlte Richtwert liegt bei etwa 25 Versuchen.","Mit Premium-Pass etwa 40 Versuche, mit 350 Diamanten etwa 41, mit allen Fragmenten etwa 63."],"es":["Puedes renovar al cobrar el séptimo día.","Cerca de la zona 18, las monedas de sonar permiten conseguir 2.000 fragmentos. La estimación de pago es de unas 25 tiradas.","Unas 40 tiradas con el pase, 41 al añadir 350 diamantes y 63 al comprar todos los fragmentos."],"fr":["Le pass peut être renouvelé dès la récompense du septième jour.","Vers la zone 18, les pièces sonar permettent d’obtenir 2 000 fragments. Le forfait payant prévoit environ 25 tirages.","Environ 40 tirages avec le pass, 41 avec 350 diamants supplémentaires et 63 en achetant tous les fragments."],"it":["Puoi rinnovare appena ritiri il premio del settimo giorno.","Intorno alla zona 18 le monete sonar bastano per 2.000 frammenti. La stima a pagamento è di circa 25 estrazioni.","Circa 40 estrazioni con il pass, 41 aggiungendo 350 diamanti e 63 acquistando tutti i frammenti."],"ko":["7일째 보상을 받으면 바로 다시 구매할 수 있습니다.","18해역 부근에서 모은 소나 코인으로 조각 2,000개를 교환합니다. 유료 기준은 약 25회입니다.","패스 구매 시 약 40회, 다이아몬드 350개 추가 시 약 41회, 조각 전량 교환 시 약 63회입니다."],"nl":["Na de beloning op dag zeven kun je direct verlengen.","Rond zeegebied 18 leveren sonarmunten 2.000 fragmenten op. De betaalde schatting is ongeveer 25 trekkingen.","Met de pas ongeveer 40 trekkingen, met 350 extra diamanten 41 en met alle fragmenten 63."],"nb":["Du kan fornye straks du har hentet belønningen på dag sju.","Rundt havområde 18 gir sonarmyntene 2 000 fragmenter. Betalt anslag er omtrent 25 trekk.","Omtrent 40 trekk med passet, 41 med 350 ekstra diamanter og 63 med alle fragmentene."],"pt":["Pode renovar logo após receber a recompensa do sétimo dia.","Por volta da zona 18, as moedas de sonar rendem 2.000 fragmentos. A estimativa paga é de cerca de 25 sorteios.","Cerca de 40 sorteios com o passe, 41 com mais 350 diamantes e 63 ao comprar todos os fragmentos."],"ru":["После получения награды за седьмой день пропуск можно сразу купить снова.","Примерно у 18-го морского района монет сонара хватает на 2 000 фрагментов. Ориентир с покупками — около 25 попыток.","С пропуском около 40 попыток, с доплатой 350 алмазов — 41, при покупке всех фрагментов — 63."],"tr":["Yedinci günün ödülünü alınca hemen yeniden satın alabilirsiniz.","18. deniz bölgesi civarında sonar paralarıyla 2.000 parça alınabilir. Ücretli tahmin yaklaşık 25 çekiliştir.","Biletle yaklaşık 40, ek 350 elmasla 41, tüm parçalarla 63 çekiliş."],"ar":["يمكن تجديد البطاقة فور استلام مكافأة اليوم السابع.","قرب المنطقة البحرية 18 تكفي عملات السونار لشراء 2000 شظية. التقدير المدفوع نحو 25 سحبة.","نحو 40 سحبة مع التصريح، و41 بإضافة 350 ماسة، و63 عند شراء جميع الشظايا."],"id":["Setelah mengambil hadiah hari ketujuh, kamu bisa langsung membeli lagi.","Di sekitar wilayah laut 18, koin sonar cukup untuk 2.000 pecahan. Perkiraan berbayar sekitar 25 undian.","Sekitar 40 undian dengan pas, 41 dengan tambahan 350 berlian, dan 63 jika membeli semua pecahan."],"ms":["Selepas menuntut ganjaran hari ketujuh, pas boleh dibeli semula serta-merta.","Sekitar kawasan laut 18, syiling sonar mencukupi untuk 2,000 serpihan. Anggaran berbayar kira-kira 25 cabutan.","Kira-kira 40 cabutan dengan pas, 41 dengan tambahan 350 berlian dan 63 jika membeli semua serpihan."],"vi":["Có thể mua tiếp ngay khi nhận thưởng ngày thứ bảy.","Đến khoảng vùng biển 18, xu sonar đủ đổi 2.000 mảnh. Mức trả phí ước tính khoảng 25 lượt.","Khoảng 40 lượt với vé cao cấp, 41 lượt nếu dùng thêm 350 kim cương và 63 lượt khi mua hết mảnh."],"th":["ซื้อรอบใหม่ได้ทันทีหลังรับรางวัลวันที่เจ็ด","เมื่อถึงบริเวณน่านน้ำที่ 18 เหรียญโซนาร์จะพอแลกชิ้นส่วน 2,000 ชิ้น แบบเติมเงินประเมินไว้ประมาณ 25 ครั้ง","ซื้อพาสได้ประมาณ 40 ครั้ง ใช้เพชรเพิ่ม 350 เม็ดได้ประมาณ 41 ครั้ง และซื้อชิ้นส่วนทั้งหมดได้ประมาณ 63 ครั้ง"],"fi":["Voit uusia passin heti seitsemännen päivän palkinnon jälkeen.","Merialueen 18 tienoilla kaikuluotainkolikot riittävät 2 000 sirpaleeseen. Maksullinen arvio on noin 25 arvontaa.","Passilla noin 40 arvontaa, 350 lisätimantilla 41 ja kaikilla sirpaleilla 63."],"zh-Hant":["領完第七天獎勵，當天即可續購。","推進到第18海域附近，用聲納幣換取2,000個碎片。付費預設約25抽。","尊享戰令約40抽，另用350鑽石可達約41抽，換完商店碎片合計約63抽。"]};
  function approx(){return ({zh:'约','zh-Hant':'約',ja:'約',ko:'약 ',en:'about ',de:'ca. ',fr:'env. ',es:'aprox. ',it:'circa ',nl:'ca. ',nb:'ca. ',pt:'aprox. ',ru:'примерно ',tr:'yaklaşık ',ar:'حوالي ',id:'sekitar ',ms:'kira-kira ',vi:'khoảng ',th:'ประมาณ ',fi:'noin '})[current];}
  const baseWords = {"en":"Base","ja":"本体","zh-Hant":"本體","de":"Basis","es":"Base","fr":"de base","it":"Base","ko":"본체","nl":"Basis","nb":"Grunnfigur","pt":"Base","ru":"Базовая версия","tr":"Temel","ar":"النسخة الأساسية","id":"Dasar","ms":"Asas","vi":"Bản gốc","th":"ตัวพื้นฐาน","fi":"Perushahmo"};
  // L6.2.1: "N 抽" takes the right plural word (1 pull, 1 Ziehung, 21 крутка / 3 крутки, 2 سحبتان); other forms use the pack word.
  const pullForms = {en:{one:'pull'},de:{one:'Ziehung'},es:{one:'tirada'},fr:{one:'tirage'},it:{one:'estrazione'},pt:{one:'giro'},nl:{one:'trekking'},fi:{one:'veto'},ru:{one:'крутка',few:'крутки',other:'крутки'},ar:{two:'سحبتان',few:'سحبات'}};
  const pulls = value => (['ja','zh-Hant','ko'].includes(current) ? '' : ' ') + (pullForms[current]?.[new Intl.PluralRules(current).select(Number(value))] || lookup('抽'));
  function translate(text) {
    if (current === 'zh') return text;
    const source = text.trim();
    if (source === '0命（本体）') {
      const label = current === 'ja' ? '0凸' : current === 'zh-Hant' ? '0命' : window.plannerLanguages.ranks[current][0];
      return current === 'ja' || current === 'zh-Hant' ? label+'（'+baseWords[current]+'）' : label+' ('+baseWords[current]+')';
    }
    let result = window.roster?.ui[current]?.[window.roster.ui.zh.indexOf(source)] ?? lookup(source);
    if (result === undefined) {
      let match;
      if ((match = /^合计每月 (\d+) 抽$/.exec(source))) result = lookup('合计每月')+' · '+number(match[1])+pulls(match[1]);
      else if ((match = /^(\d+)\s*抽$/.exec(source))) result = number(match[1])+pulls(match[1]);
      else if ((match = /^模拟达成率([\d.]+)%$/.exec(source))) result = lookup('模拟达成率')+' '+new Intl.NumberFormat(current,{style:'percent',maximumFractionDigits:1}).format(Number(match[1])/100);
      else if ((match = /^(目标)?(\d+)命(星徽|（(.+)）)?$/.exec(source))) {
        const level = number(match[2]);
        const prefix = match[1] ? lookup('目标')+' · ' : '';
        if (current === 'zh-Hant') {
          const skill = talents.find(key => key.endsWith(' · '+match[4]));
          const suffix = match[4]==='本体' ? '本體' : '';
          result = prefix+level+'命'+(suffix ? '（'+suffix+'）' : '')+(match[3]==='星徽'?'星徽':'');
        } else {
          result = prefix+(current==='ja' ? level+'凸' : window.plannerLanguages.ranks[current][Number(match[2])]);
          if ((current === 'ja' || current === 'en') && match[4]) {
            const skill = talents.find(key => key.endsWith(' · '+match[4]));
            if (skill) result = prefix + lookup(skill);
          }
        }
      }
    }
    return result === undefined ? text : text.replace(source,()=>result);
  }
  const itemNames={"zh":["核心秘钥","秘钥碎片","声呐币","活动币","钻石","电路板"],"ja":["カードキー","カードの破片","ソナーコイン","イベントコイン","ダイヤ","回路ブロック"],"en":["Keycards","Card Pieces","Sonar Coins","Event Coins","Diamonds","Circuit Blocks"],"zh-Hant":["核心秘鑰","秘鑰碎片","聲納幣","活動幣","鑽石","電路板"],"de":["Schlüsselkarten","Kartenfragmente","Sonarmünzen","Eventmünzen","Diamanten","Schaltkreisblöcke"],"es":["tarjetas llave","fragmentos","monedas de sonar","monedas del evento","diamantes","bloques de circuito"],"fr":["cartes-clés","fragments","pièces sonar","pièces d’événement","diamants","blocs de circuit"],"ko":["카드 키","카드 조각","소나 코인","이벤트 코인","다이아몬드","회로 블록"],"pt":["cartões-chave","fragmentos","moedas de sonar","moedas de evento","diamantes","blocos de circuito"],"ar":["بطاقات المفاتيح","قطع البطاقات","عملات السونار","عملات الحدث","الماس","كتل الدوائر"],"fi":["avainkortit","korttipalat","sonarikolikot","tapahtumakolikot","timantit","piiripalat"],"id":["kartu kunci","kepingan kartu","koin sonar","koin event","berlian","blok sirkuit"],"it":["schede chiave","frammenti","monete sonar","monete evento","diamanti","blocchi circuito"],"ms":["kad kunci","kepingan kad","syiling sonar","syiling acara","berlian","blok litar"],"nb":["nøkkelkort","kortbiter","sonarmynter","eventmynter","diamanter","kretsblokker"],"nl":["sleutelkaarten","kaartfragmenten","sonarmunten","evenementmunten","diamanten","circuitblokken"],"ru":["ключ-карты","фрагменты карт","монеты сонара","монеты события","алмазы","блоки схем"],"th":["คีย์การ์ด","เศษการ์ด","เหรียญโซนาร์","เหรียญกิจกรรม","เพชร","บล็อกวงจร"],"tr":["anahtar kart","kart parçası","sonar jetonu","etkinlik jetonu","elmas","devre bloğu"],"vi":["thẻ chìa khóa","mảnh thẻ","xu Sonar","xu sự kiện","kim cương","khối mạch"]};
  function renderFormula(el, source) {
    const parts=translate(source).split(/\{(key|shard|sonar|event|diamond|circuit)\}/);
    el.replaceChildren(...parts.map((part,i)=>{
      if(i%2===0)return document.createTextNode(part);
      const img=document.createElement('img');
      img.className='currency';
      img.src='assets/'+part+'.webp';
      img.alt=(itemNames[current] || itemNames.en)[["key","shard","sonar","event","diamond","circuit"].indexOf(part)];
      return img;
    }));
  }
  function renderText(node) {
    let source = originalText.get(node);
    if (source === undefined) {source = node.data; originalText.set(node,source);}
    let value = translate(source);
    if(!node.parentElement)return;
    const chance = node.parentElement.closest('.stat b') && /^模拟达成率([\d.]+)%$/.exec(source);
    if (chance && ['zh','ja','en'].includes(current)) {
      value = new Intl.NumberFormat(current,{style:'percent',maximumFractionDigits:1}).format(Number(chance[1])/100);
    }
    const el=node.parentElement;
    if(el.matches('.explain-copy')) value=current==='zh'?source:current==='ja'?el.dataset.ja:current==='en'?el.dataset.en:explanations[current]?.[Array.from(document.querySelectorAll('.explain-copy')).indexOf(el)] || source;
    if(!source.includes('%')&&el.closest('#incomeSum,.stat b,.draw-card dl:last-child dd,.draw-table td,.income-reference tbody tr:last-child th') && /[0-9]/.test(source))value=value.replace(/[\p{Nd}]+/u,m=>current==="en" ? (m==="0" ? m : (el.closest(".draw-card") ? "≈" : "about ")+m) : approx()+m);
    if (el.matches('.caption b') && ['zh','zh-Hant','ja'].includes(current)) value=value.replace(/中尉$/, '');
    if (el.matches('.stat b')) value=value.replace(/(約|约)\s*(?=[\p{Nd}])/gu,'$1\u2060');
    if (value !== node.data) node.data = value;
  }
  function render(node) {
    if (node.nodeType !== 1 && node.nodeType !== 3) return;
    const parent = node.nodeType === 3 ? node.parentElement : node;
    if (parent && parent.matches('.formula-copy')) {
      if (node.nodeType===1) {
        if (!originalText.has(parent)) originalText.set(parent,parent.textContent);
        const source = parent.dataset.source;
        renderFormula(parent,source && current !== "zh" ? source : originalText.get(parent));
      }
      return;
    }
    if (!parent || parent.closest('script,style,textarea,#cards,.direct,#public-messages,.locale-menu,#planner-language')) return;
    if (node.nodeType === 3) { renderText(node); return; }
    if (node.nodeType !== 1) return;
    for (const attr of ['placeholder','aria-label','alt']) {
      if (!node.hasAttribute(attr)) continue;
      if (!originalAttributes.has(node)) originalAttributes.set(node,{});
      const originals = originalAttributes.get(node);
      originals[attr] ??= node.getAttribute(attr);
      node.setAttribute(attr,translate(originals[attr]));
    }
    for (const child of node.childNodes) render(child);
  }
  function apply() {
    document.documentElement.lang = current === 'zh' ? 'zh-CN' : current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    select.value = current;
    activeFlag.src = flags[current];
    activeLabel.textContent = names[current];
    for (const button of list.children) button.setAttribute('aria-pressed',String(button.dataset.code===current));
    select.setAttribute('aria-label',lookup('语言'));
    document.documentElement.style.setProperty("--approx",JSON.stringify(approx().trim()));
    render(document.body);
    const fields = document.querySelector('.budget-fields');
    if (fields) {
      const context = document.createElement('canvas').getContext('2d');
      if (context) {
        const inputs = [...fields.querySelectorAll('input[type="number"]')];
        const width = Math.max(72, ...inputs.map(input => {
          const style = getComputedStyle(input, '::placeholder');
          context.font = [style.fontWeight, style.fontSize, style.fontFamily].join(' ');
          return Math.ceil(context.measureText(input.placeholder).width) + 34;
        }));
        fields.style.setProperty('--budget-input-width', width + 'px');
      }
    }
    render(document.querySelector('title'));
    for (const link of document.querySelectorAll('a[href]')) {
      const target = new URL(link.href,location.href);
      if(target.hostname==='support.supercell.com' && /\/boom-beach\/(zh|en)\/articles\/drop-chances\.html$/.test(target.pathname)){
        target.pathname='/boom-beach/'+(current==='en'?'en':'zh')+'/articles/drop-chances.html';
        link.href=target.href;
      }
      if ((target.origin === "https://tatsu2026.github.io" && /^\/boom-(?:beach-sonar|engraving)(?:\/|$)/.test(target.pathname)) || (target.origin === location.origin || target.origin === "https://tatsu2026.github.io" && target.pathname.startsWith("/boom-planner/")) && /\/(?:contact|guestbook|index)\.html$/.test(target.pathname)) {
        target.searchParams.set('lang',current);
        link.href = target.href;
      }
    }
    document.dispatchEvent(new Event('planner-language'));
  }
  for (const [code,label] of Object.entries(names)) select.add(new Option(label,code));
  const flags = {"zh": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0VFMUMyNScgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTIyLDE4LjUgMjQuNTgsMjYuNDUgMzIuOTQsMjYuNDUgMjYuMTgsMzEuMzYgMjguNzYsMzkuMyAyMiwzNC4zOSAxNS4yNCwzOS4zIDE3LjgyLDMxLjM2IDExLjA2LDI2LjQ1IDE5LjQyLDI2LjQ1eicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J00zNS4xMywxNy4yOCAzNi40OSwxNC43MiAzNC40NywxMi42MyAzNy4zMywxMy4xMyAzOC42OSwxMC41NiAzOS4xLDEzLjQ0IDQxLjk2LDEzLjk0IDM5LjM1LDE1LjIyIDM5Ljc2LDE4LjA5IDM3Ljc0LDE2LjAxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS42NywyNC4xNCA0NC4wNiwyMi40OSA0My4yMywxOS43MSA0NS41NCwyMS40NyA0Ny45MywxOS44MiA0Ni45NiwyMi41NiA0OS4yNywyNC4zMyA0Ni4zNywyNC4yNiA0NS40LDI3IDQ0LjU3LDI0LjIxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS41OSwzNC4xNyA0NC40OCwzMy44NiA0NS4wOCwzMS4wMiA0Ni4yNiwzMy42OCA0OS4xNSwzMy4zNyA0Ni45OSwzNS4zMiA0OC4xOCwzNy45NyA0NS42NiwzNi41MiA0My41LDM4LjQ2IDQ0LjEsMzUuNjJ6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTM0Ljk5LDQxLjM3IDM3LjY2LDQyLjUxIDM5LjU3LDQwLjMyIDM5LjMxLDQzLjIyIDQxLjk4LDQ0LjM2IDM5LjE1LDQ1LjAxIDM4Ljg5LDQ3LjkgMzcuNCw0NS40IDM0LjU2LDQ2LjA1IDM2LjQ4LDQzLjg2eicvPjwvc3ZnPg==", "zh-Hant": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0VFMUMyNScgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTIyLDE4LjUgMjQuNTgsMjYuNDUgMzIuOTQsMjYuNDUgMjYuMTgsMzEuMzYgMjguNzYsMzkuMyAyMiwzNC4zOSAxNS4yNCwzOS4zIDE3LjgyLDMxLjM2IDExLjA2LDI2LjQ1IDE5LjQyLDI2LjQ1eicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J00zNS4xMywxNy4yOCAzNi40OSwxNC43MiAzNC40NywxMi42MyAzNy4zMywxMy4xMyAzOC42OSwxMC41NiAzOS4xLDEzLjQ0IDQxLjk2LDEzLjk0IDM5LjM1LDE1LjIyIDM5Ljc2LDE4LjA5IDM3Ljc0LDE2LjAxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS42NywyNC4xNCA0NC4wNiwyMi40OSA0My4yMywxOS43MSA0NS41NCwyMS40NyA0Ny45MywxOS44MiA0Ni45NiwyMi41NiA0OS4yNywyNC4zMyA0Ni4zNywyNC4yNiA0NS40LDI3IDQ0LjU3LDI0LjIxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS41OSwzNC4xNyA0NC40OCwzMy44NiA0NS4wOCwzMS4wMiA0Ni4yNiwzMy42OCA0OS4xNSwzMy4zNyA0Ni45OSwzNS4zMiA0OC4xOCwzNy45NyA0NS42NiwzNi41MiA0My41LDM4LjQ2IDQ0LjEsMzUuNjJ6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTM0Ljk5LDQxLjM3IDM3LjY2LDQyLjUxIDM5LjU3LDQwLjMyIDM5LjMxLDQzLjIyIDQxLjk4LDQ0LjM2IDM5LjE1LDQ1LjAxIDM4Ljg5LDQ3LjkgMzcuNCw0NS40IDM0LjU2LDQ2LjA1IDM2LjQ4LDQzLjg2eicvPjwvc3ZnPg==", "en": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PGNsaXBQYXRoIGlkPSdhJz48cGF0aCBkPSdNMzAgMzBoMzB2MzB6djMwSDB6SDBWMHpWMGgzMHonLz48L2NsaXBQYXRoPjxwYXRoIGZpbGw9JyMwMTIxNjknIGQ9J00wIDBoNjB2NjBoLTYweicvPjxwYXRoIHN0cm9rZT0nI2ZmZicgc3Ryb2tlLXdpZHRoPScxMScgZD0nTTAgMGw2MCA2ME02MCAwTDAgNjAnLz48cGF0aCBzdHJva2U9JyNDODEwMkUnIHN0cm9rZS13aWR0aD0nNycgY2xpcC1wYXRoPSd1cmwoI2EpJyBkPSdNMCAwbDYwIDYwTTYwIDBMMCA2MCcvPjxwYXRoIHN0cm9rZT0nI2ZmZicgc3Ryb2tlLXdpZHRoPScxOScgZD0nTTMwIDB2NjBNMCAzMGg2MCcvPjxwYXRoIHN0cm9rZT0nI0M4MTAyRScgc3Ryb2tlLXdpZHRoPScxMScgZD0nTTMwIDB2NjBNMCAzMGg2MCcvPjwvc3ZnPg==", "ja": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGNpcmNsZSBjeD0nMzAnIGN5PSczMCcgcj0nMTUuNScgZmlsbD0nI0JDMDAyRCcvPjwvc3ZnPg==", "de": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwMCcgZD0nTTAgMGg2MHYyMGgtNjB6Jy8+PHBhdGggZmlsbD0nI0QwMCcgZD0nTTAgMjBoNjB2MjBoLTYweicvPjxwYXRoIGZpbGw9JyNGRkNFMDAnIGQ9J00wIDQwaDYwdjIwaC02MHonLz48L3N2Zz4=", "fr": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwNTVBNCcgZD0nTTAgMGgyMHY2MGgtMjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTIwIDBoMjB2NjBoLTIweicvPjxwYXRoIGZpbGw9JyNFRjQxMzUnIGQ9J000MCAwaDIwdjYwaC0yMHonLz48L3N2Zz4=", "it": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwOTI0NicgZD0nTTAgMGgyMHY2MGgtMjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTIwIDBoMjB2NjBoLTIweicvPjxwYXRoIGZpbGw9JyNDRTJCMzcnIGQ9J000MCAwaDIwdjYwaC0yMHonLz48L3N2Zz4=", "nl": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0FFMUMyOCcgZD0nTTAgMGg2MHYyMGgtNjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMjBoNjB2MjBoLTYweicvPjxwYXRoIGZpbGw9JyMyMTQ2OEInIGQ9J00wIDQwaDYwdjIwaC02MHonLz48L3N2Zz4=", "ru": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHYyMGgtNjB6Jy8+PHBhdGggZmlsbD0nIzAwMzlBNicgZD0nTTAgMjBoNjB2MjBoLTYweicvPjxwYXRoIGZpbGw9JyNENTJCMUUnIGQ9J00wIDQwaDYwdjIwaC02MHonLz48L3N2Zz4=", "id": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0U3MDAxMScgZD0nTTAgMGg2MHYzMGgtNjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMzBoNjB2MzBoLTYweicvPjwvc3ZnPg==", "th": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0E1MTkzMScgZD0nTTAgMGg2MHYxMGgtNjB6Jy8+PHBhdGggZmlsbD0nI0Y0RjVGOCcgZD0nTTAgMTBoNjB2MTBoLTYweicvPjxwYXRoIGZpbGw9JyMyRDJBNEEnIGQ9J00wIDIwaDYwdjEwaC02MHonLz48cGF0aCBmaWxsPScjMkQyQTRBJyBkPSdNMCAzMGg2MHYxMGgtNjB6Jy8+PHBhdGggZmlsbD0nI0Y0RjVGOCcgZD0nTTAgNDBoNjB2MTBoLTYweicvPjxwYXRoIGZpbGw9JyNBNTE5MzEnIGQ9J00wIDUwaDYwdjEwaC02MHonLz48L3N2Zz4=", "vi": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0RBMjUxRCcgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTMwLDEzLjUgMzQuMDQsMjUuOTQgNDcuMTIsMjUuOTQgMzYuNTQsMzMuNjIgNDAuNTgsNDYuMDYgMzAsMzguMzggMTkuNDIsNDYuMDYgMjMuNDYsMzMuNjIgMTIuODgsMjUuOTQgMjUuOTYsMjUuOTR6Jy8+PC9zdmc+", "fi": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggc3Ryb2tlPScjMDAzNTgwJyBzdHJva2Utd2lkdGg9JzE1JyBkPSdNMjMgMHY2ME0wIDMwaDYwJy8+PC9zdmc+", "nb": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0JBMEMyRicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggc3Ryb2tlPScjZmZmJyBzdHJva2Utd2lkdGg9JzE2JyBkPSdNMjMgMHY2ME0wIDMwaDYwJy8+PHBhdGggc3Ryb2tlPScjMDAyMDVCJyBzdHJva2Utd2lkdGg9JzgnIGQ9J00yMyAwdjYwTTAgMzBoNjAnLz48L3N2Zz4=", "tr": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0UzMEExNycgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGNpcmNsZSBjeD0nMjUnIGN5PSczMCcgcj0nMTQuNScgZmlsbD0nI2ZmZicvPjxjaXJjbGUgY3g9JzI4LjgnIGN5PSczMCcgcj0nMTEuNicgZmlsbD0nI0UzMEExNycvPjxwYXRoIGZpbGw9JyNmZmYnIGQ9J00zNC42LDMwIDM5LjcxLDI4LjM0IDM5LjcxLDIyLjk2IDQyLjg3LDI3LjMxIDQ3Ljk5LDI1LjY1IDQ0LjgzLDMwIDQ3Ljk5LDM0LjM1IDQyLjg3LDMyLjY5IDM5LjcxLDM3LjA0IDM5LjcxLDMxLjY2eicvPjwvc3ZnPg==", "es": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0FBMTUxQicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0YxQkYwMCcgZD0nTTAgMTVoNjB2MzBoLTYweicvPjxwYXRoIGZpbGw9JyNDOUM5QzknIGQ9J00xMiAyNWgyLjZ2MTRIMTJ6TTI5LjQgMjVIMzJ2MTRoLTIuNnonLz48cGF0aCBmaWxsPScjQUExNTFCJyBkPSdNMTEuNCAzMGgzLjh2MmgtMy44ek0yOC44IDMwaDMuOHYyaC0zLjh6TTE3LjQgMjMuNmwtMS00LjIgMi44IDEuNkwyMiAxOGwyLjggMyAyLjgtMS42LTEgNC4yeicvPjxwYXRoIGZpbGw9JyNBQTE1MUInIGQ9J00xNi41IDI0LjZIMjJ2Ny4yaC01LjV6Jy8+PHBhdGggZmlsbD0nI0VGRUZFRicgZD0nTTIyIDI0LjZoNS41djcuMkgyMnonLz48cGF0aCBmaWxsPScjRjFCRjAwJyBzdHJva2U9JyNBQTE1MUInIHN0cm9rZS13aWR0aD0nLjknIGQ9J00xNyAzMS44aDV2OC42Yy0zLS40LTUtMi01LTQuNnonLz48cGF0aCBmaWxsPScjQUExNTFCJyBkPSdNMjIgMzEuOGg1LjV2NGMwIDIuNi0yLjUgNC4yMDAtNS41IDQuNjAweicvPjxjaXJjbGUgY3g9JzIyJyBjeT0nMzEuODAwJyByPScxLjcwMCcgZmlsbD0nIzAwMzlBNicvPjwvc3ZnPg==", "pt": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0RBMjkxQycgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nIzA0NkEzOCcgZD0nTTAgMGgyM3Y2MGgtMjN6Jy8+PGNpcmNsZSBjeD0nMjMnIGN5PSczMCcgcj0nMTEuNTAwJyBmaWxsPSdub25lJyBzdHJva2U9JyNGRkU5MDAnIHN0cm9rZS13aWR0aD0nMi42MDAnLz48cGF0aCBmaWxsPSdub25lJyBzdHJva2U9JyNGRkU5MDAnIHN0cm9rZS13aWR0aD0nMS42MDAnIGQ9J00xMiAzMGgyMk0xNSAyMS44MDBsMTYgMTYuNDAwTTMxIDIxLjgwMEwxNSAzOC4yMDAnLz48cGF0aCBmaWxsPScjREEyOTFDJyBzdHJva2U9JyNmZmYnIHN0cm9rZS13aWR0aD0nMS4yMDAnIGQ9J00xNi40MDAgMjIuNjAwaDEzLjIwMHY4LjgwMGE2LjYwMCA2LjYwMCAwIDAgMS0xMy4yMDAgMHonLz48cGF0aCBmaWxsPScjZmZmJyBkPSdNMTkuMjAwIDI1LjIwMGg3LjYwMHY2YTMuODAwIDMuODAwIDAgMCAxLTcuNjAwIDB6Jy8+PHBhdGggZmlsbD0nIzAwMzM5OScgZD0nTTIyIDI2LjIwMGgydjJoLTJ6TTIyIDI5LjIwMGgydjJoLTJ6TTIyIDMyLjIwMGgydjEuODAwaC0yek0xOS45MDAgMjkuMjAwaDEuNTAwdjJoLTEuNTAwek0yNC42MDAgMjkuMjAwaDEuNTAwdjJoLTEuNTAweicvPjwvc3ZnPg==", "ms": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0NDMDAwMScgZD0nTTAgMGg2MHY0LjI5aC02MHonLz48cGF0aCBmaWxsPScjQ0MwMDAxJyBkPSdNMCA4LjU3aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDE3LjE0aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDI1LjcxaDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDM0LjI5aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDQyLjg2aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDUxLjQzaDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyMwMTAwNjYnIGQ9J00wIDBoMzR2MzQuMjloLTM0eicvPjxjaXJjbGUgY3g9JzE3JyBjeT0nMjAnIHI9JzguNTAwJyBmaWxsPScjRkMwJy8+PGNpcmNsZSBjeD0nMTkuNjAwJyBjeT0nMjAnIHI9JzcuMjAwJyBmaWxsPScjMDEwMDY2Jy8+PHBhdGggZmlsbD0nI0ZDMCcgZD0nTTI0LjQsMTQgMjUuMTMsMTYuNzggMjcsMTQuNTkgMjYuNDYsMTcuNDIgMjkuMDksMTYuMjYgMjcuMzcsMTguNTcgMzAuMjUsMTguNjYgMjcuNywyMCAzMC4yNSwyMS4zNCAyNy4zNywyMS40MyAyOS4wOSwyMy43NCAyNi40NiwyMi41OCAyNywyNS40MSAyNS4xMywyMy4yMiAyNC40LDI2IDIzLjY3LDIzLjIyIDIxLjgsMjUuNDEgMjIuMzQsMjIuNTggMTkuNzEsMjMuNzQgMjEuNDMsMjEuNDMgMTguNTUsMjEuMzQgMjEuMSwyMCAxOC41NSwxOC42NiAyMS40MywxOC41NyAxOS43MSwxNi4yNiAyMi4zNCwxNy40MiAyMS44LDE0LjU5IDIzLjY3LDE2Ljc4eicvPjwvc3ZnPg==", "ko": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGcgdHJhbnNmb3JtPSd0cmFuc2xhdGUoMzAgMzApJz48ZyB0cmFuc2Zvcm09J3JvdGF0ZSgzMy42OTApJz48Y2lyY2xlIHI9JzEyJyBmaWxsPScjMEY2NENEJy8+PHBhdGggZmlsbD0nI0NEMkUzQScgZD0nTS0xMiAwQTEyIDEyIDAgMCAxIDEyIDBBNiA2IDAgMCAwIDAgMEE2IDYgMCAwIDEtMTIgMHonLz48cGF0aCBzdHJva2U9JyMwMDAnIHN0cm9rZS13aWR0aD0nMi4yMDAnIGQ9J00tMjMuOCAtNi4yMDB2MTIuNDAwTS0yMC41IC02LjIwMHYxMi40MDBNLTE3LjIgLTYuMjAwdjEyLjQwME0xNy4yIC02LjIwMHY1LjYwME0xNy4yIC42MDB2NS42MDBNMjAuNSAtNi4yMDB2NS42MDBNMjAuNSAuNjAwdjUuNjAwTTIzLjggLTYuMjAwdjUuNjAwTTIzLjggLjYwMHY1LjYwMCcvPjwvZz48cGF0aCB0cmFuc2Zvcm09J3JvdGF0ZSgtMzMuNjkwKScgc3Ryb2tlPScjMDAwJyBzdHJva2Utd2lkdGg9JzIuMjAwJyBkPSdNLTIzLjggLTYuMjAwdjEyLjQwME0tMjAuNSAtNi4yMDB2NS42MDBNLTIwLjUgLjYwMHY1LjYwME0tMTcuMiAtNi4yMDB2MTIuNDAwTTE3LjIgLTYuMjAwdjUuNjAwTTE3LjIgLjYwMHY1LjYwME0yMC41IC02LjIwMHYxMi40MDBNMjMuOCAtNi4yMDB2NS42MDBNMjMuOCAuNjAwdjUuNjAwJy8+PC9nPjwvc3ZnPg==", "ar": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwNTQzMCcgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGltYWdlIHg9JzEnIHk9JzEwLjgwMCcgd2lkdGg9JzU4JyBoZWlnaHQ9JzM4LjQwMCcgaHJlZj0nZGF0YTppbWFnZS9wbmc7YmFzZTY0LGlWQk9SdzBLR2dvQUFBQU5TVWhFVWdBQUFGQUFBQUExQ0FNQUFBRGg5cHgyQUFBQVZGQk1WRVVBVkRBZWFFaDJvNCtLc0o4T1hUczVlbDRJV1RaK3FaWkFmMlFXWWtGTGhteFhqbmNuYms5dG5ZZ3ZjMVpGZ21oZ2xINVFpbkcvMU11eHk3K2p3YlNZdXF5UnRhWURWak9Fclp2ZzZ1YlQ0ZHY3L1B3aHNCSnZBQUFCblVsRVFWUVlHZTNCU1c3ZE1CQUZ3TWV4Mlp4SGlmcSsvejJETExJekVEcklVbFY0dlY2dmN6WWkzaUpxTmd4ak5XZStHOHF3UW1ZaG80MmFyWkJSNDVocE5kYVo5dlowZTUrcVMyNUliOFJrUjVyYURKT0hLQmRPYWNNRGhsSlpKaGhRaVlKd21YNUR4VWdJUnUrTmpTaHh5c0JYV0NtYkVxbG9GYTBaS0s0cVVHYVZuY3R4Z3F3bW5ESXN5UmY1V2VzbXBmTFllL1VScXljU3VLcXB4ZlpLMjE0NGRYZGZSNExyQXVTQ0NFM2NSbHVqemFma1MyZ3A3Ulc2ZFJkTzJWNGx4TXpiSkRKWktqUFltN2llS05ldExBaFFtSUV2SE11U2VhL25xZXFoN2wxVkp1ZmR5ZGR3cGN6VW9ycjNpaGRPNWVSbDAyNUwxZ3NSbURtMVpXN2JnaThVUENGS2xqdzNUb21rQzJ4eTFTT0I3blpoOXQ0L1gwK3JPbGtlVmdkYjJVdWNjbTNRbkdGbHhRMmxUeTFKaTc0Y0VFb0RiWEpWQnd1UFV6eGt5ZW9Ta0xyMXlhYTNQQzdHblJBK3RtaFhxRlFqbHNBeDF3Y3hBZ3NmOUhoR0RGYXNUMnM1K2JLU2tSb2l5S1R4VXc1L1dBQWk0cmNJdG5pOVhuOWpBLzVOcGUrcER4RjUvQnk3N3owMDFkY1gvaDhQQVdId2VyMWVQL0lMTDNrWURpbmZkeDhBQUFBQVNVVk9SSzVDWUlJPScvPjwvc3ZnPg=="};
  const menu = document.createElement('details');
  menu.className = 'locale-menu';
  const trigger = document.createElement('summary');
  const activeFlag = document.createElement('img');
  activeFlag.alt = '';
  const activeLabel = document.createElement('span');
  trigger.append(activeFlag,activeLabel);
  const list = document.createElement('section');
  menu.append(trigger,list);
  select.hidden = true;
  select.after(menu);
  for (const [code,label] of Object.entries(names)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.code = code;
    const flag = document.createElement('img');
    flag.alt = '';
    flag.src = flags[code];
    button.append(flag,label);
    button.onclick = () => {select.value=code;select.onchange();menu.open=false;trigger.focus();};
    list.append(button);
  }
  menu.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;trigger.focus();}});
  document.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false;});
  window.plannerLocale = {translate,get language(){return current;}};
  select.onchange = () => {
    current = select.value;
    try {localStorage.setItem(preference,current);} catch {}
    try {const next=new URL(location.href);next.searchParams.set('lang',current);history.replaceState(null,'',next);} catch {}
    loadPack(current).then(apply);
  };
  function loadPack(code) {
    return new Promise(done => {
      if (code === 'zh' || packs[code]) return done();
      const script = document.createElement('script');
      script.src = 'lang/' + code + '.js?v=P6.2.6';
      script.onload = script.onerror = () => done();
      document.head.append(script);
    });
  }
  loadPack(current).then(() => {
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) render(node);
    }).observe(document.body,{subtree:true,childList:true});
    apply();
  });
})();

