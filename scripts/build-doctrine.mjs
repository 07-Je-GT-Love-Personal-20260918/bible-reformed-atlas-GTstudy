import {studyPage, esc} from './study-shell.mjs';

const solas = [
  ['authority','▤','唯独圣经','Sola Scriptura','最终准则','提后3:14–17；徒17:10–12','圣经出于神，足以装备属神的人。教会的信条、传统与教师有教导职分，须接受圣经检验。','比利时信条第7条'],
  ['gift','◇','唯独恩典','Sola Gratia','施恩的源头','弗2:1–10；多3:3–7','神使死在过犯中的人活过来。施恩起于祂的怜悯，救恩本身包含神为人预备的新生活。','海德堡要理问答第60问'],
  ['mediator','✝','唯独基督','Solus Christus','唯一中保','提前2:5–6；来10:11–18','基督一次献上自己，成就有效的赎罪。在神面前，信徒倚靠的是祂的顺服、献祭与代求。','比利时信条第21、26条'],
  ['received','⌁','唯独信心','Sola Fide','领受的途径','罗3:21–28；罗4:4–8','信心使罪人领受基督和祂的义。保罗比较工价与白白算为义，说明称义的根据在哪里。','比利时信条第22–23条'],
  ['glory','☼','唯独归荣耀给神','Soli Deo Gloria','救恩的目的','弗1:3–14；罗11:33–36','在以弗所书中，父的拣选、子的救赎与圣灵的印记都引到赞美。感恩的顺服承接这同一目的。','海德堡要理问答第86问'],
];

const dort = [
  ['sin','◒','T · 全然败坏','属灵无能','弗2:1–5；罗8:7–8','罪触及全人，使人无法靠自己转向神。行为的败坏程度因人而异。','第三／四项，第1–5条'],
  ['election','✧','U · 无条件拣选','在基督里蒙拣选','弗1:3–6；罗9:6–16','神按自己的美意在基督里拣选。信与圣洁在救恩中结为果子，确据归回基督的应许。','第一项，第7–10条'],
  ['atonement','✝','L · 特定救赎','舍命与果效','约10:11–18；来10:11–14','基督之死具有无限价值，福音向万民真诚宣告。神的救赎旨意使祂舍命确实救赎所拣选的人。','第二项，第3、5、8条'],
  ['calling','◉','I · 有效恩召','圣灵更新人心','约6:37–45；徒16:14','外在呼召临到听者，圣灵使人心向神开启，真实而甘愿地回应福音。','第三／四项，第8–16条'],
  ['kept','⌂','P · 圣徒蒙保守','被神保守而坚忍','约10:27–30；腓1:3–6','神用祂的话、劝勉与圣礼保守属祂的人。悔改、争战和坚忍在受造者的一生中真实发生。','第五项，第3–8、14条'],
];

const law = [
  ['mirror','⌕','照出罪','罗3:19–26；罗7:7–13','读罗马书第三章的两个动作：律法使人知罪，神在基督里显明祂的义。称义不是律法的报酬。'],
  ['guard','▣','约束外在恶行','加3:19–25；提前1:8–11','先区分社会秩序对外在行为的约束，以及加拉太书对律法在应许历史中所起作用的论证。两者都引出律法作用的边界。'],
  ['walk','⌁','引导感恩生活','出20:1–17；罗13:8–10','十诫以神把百姓领出埃及为前言。读罗马书第十三章时，记下爱邻舍怎样具体落实诫命。'],
  ['fulfilled','✝','在基督里成全','路24:44–47；来10:1–14','律法也可指摩西五经。祭祀与祭司指向基督一次的献上；祂成全这些预表，神的善旨意仍照亮信徒生活。'],
];

const salvation = [
  ['rescue','⟡','救恩','归属与终局','彼前1:3–9；罗8:29–39','神使罪人脱离罪与审判，归向自己，并保守他们等候身体得赎与荣耀。'],
  ['grace','◇','恩典','神白白施恩','弗2:4–10；多2:11–14','神在基督里施怜悯，赐生命、赦免与更新。提多书把救人的恩典与训练敬虔的生活连起来。'],
  ['justify','⚖','称义','神的判定','罗3:23–28；罗5:1–2','神赦免罪人，并按基督的义宣告信徒为义。信心领受基督，人与神的和好立在祂的工作上。'],
  ['sanctify','❧','成圣','圣灵的更新','罗6:1–14；帖前4:3–8','圣灵使属基督的人分别为圣，并持续更新他们。信徒在新的归属中向罪死、向神活。'],
  ['fruit','✿','救恩的果子','看得见的回应','加5:16–25；雅2:14–26','活信心在悔改、爱邻舍、善工和坚忍中显明。果子供人辨识生命，也成为他人的益处。'],
];

const section = (id, label, icon, body, key) => `<section class="chapter study-doctrine" id="${id}"><h2 data-map-icon="${icon}" data-map-key="${key}">${label}</h2>${body}</section>`;
const text = value => esc(value);
const reading = refs => `<p class="reference">${text(refs)}</p>`;
const recall = (question, answer) => `<details class="doctrine-recall"><summary>${text(question)}</summary><p>${text(answer)}</p></details>`;
function card(id, icon, label, caption, ref, note, confession) {
  return `<article class="doctrine-card" id="${id}"><span class="doctrine-token" aria-hidden="true">${icon}</span><div><h3 data-map-key="${text(caption)}" data-map-icon="${icon}">${text(label)}</h3><strong>${text(caption)}</strong><p>${text(note)}</p>${reading(ref)}${confession ? `<p class="reference">${text(confession)}</p>` : ''}</div></article>`;
}
const deck = cards => `<div class="doctrine-deck">${cards.join('')}</div>`;
const studyTable = rows => `<div class="doctrine-evidence">${rows.map(([title,ref,focus,read]) => `<article><h3>${text(title)}</h3>${reading(ref)}<p><strong>${text(focus)}</strong></p><p>${text(read)}</p></article>`).join('')}</div>`;

const stations = [
  ['获释以后','埃及三角洲 → 西奈','出19:3–6；出20:1–17','出埃及在立约颁诫之前。把西奈的命令放在神已经领出百姓的历史中读。','exodus'],
  ['归回仍在等候','耶路撒冷 → 巴比伦 → 归回','耶31:31–34；拉1:1–8','波斯治下的归回重开敬拜生活，新约应许进一步指向赦罪与内心更新。','exile'],
  ['成全与施行','耶路撒冷 → 万民','来8:6–13；徒1:6–8','基督以中保身份成就新约；圣灵使福音见证越过地域与群体的边界。','mission'],
];
const route = `<div class="doctrine-route" data-study-route><ol class="doctrine-route-buttons">${stations.map(([label,place], index) => `<li><button type="button" data-study-stop="${index}" aria-controls="study-stop-${index}" aria-pressed="${index===0}"><span aria-hidden="true">${['⌖','♜','✦'][index]}</span><b>${label}</b><small>${place}</small></button></li>`).join('')}</ol>
${stations.map(([label,place,refs,copy,geo],index) => `<article id="study-stop-${index}" data-study-panel="${index}"><h3>${place}</h3><small class="reference">${["摩西叙事 · 西奈纪年有讨论","前539年以后 · 波斯统治","主后1世纪 · 从耶路撒冷开始"][index]}</small><p>${copy}</p>${reading(refs)}<a href="geography.html?scene=${geo}#${geo}">查看站内图解与现代位置 →</a></article>`).join('')}
<button type="button" data-study-play aria-pressed="false">播放三个转折</button></div>`;

const body =
  section('what-changes','从西奈读到新约','⌖',`<p>先读神的拯救如何引出顺服，再读基督怎样成全圣约应许。三个节点可连到本站已有的历史、文化与离线示意图。</p>${route}`,'拯救 → 立约 → 成全') +
  section('what-is-law','律法怎样叫人知罪，又引导顺服？','⚖',`<p>读「律法」先问它指什么。经文可以指摩西五经、神的诫命，或摩西之约的安排。把历史位置和段落所问的问题连起来。</p>
    ${deck(law.map(([id,icon,label,ref,body]) => card(id,icon,label,'',ref,body)))}
    ${studyTable([
      ['罗马书 3 × 罗马书 13','罗3:19–28；罗13:8–10','在神面前称义 × 在生活中爱邻舍','第三章照出罪责并指向基督，第十三章说明蒙恩者怎样实践诫命。'],
      ['耶利米书 31 × 希伯来书 8','耶31:31–34；来8:6–13','新约应许 × 中保成全','对照两处的写在心里、认识神与赦罪。新约可同时解释赦免和新生活。'],
    ])}`, '词义 · 知罪 · 成全 · 感恩') +
  section('gifts-and-fruit','救恩、恩典、称义、成圣与果子','❧',`<p><a href="reading-routes.html#faith">对读创世记、罗马书与雅各书 →</a></p><ol class="doctrine-chain" aria-label="救恩脉络"><li>基督成就救赎</li><li>圣灵使人因信与基督联合</li><li>罪人称义并被更新</li><li>一生结出果子，等候得荣</li></ol>
    ${deck(salvation.map(([id,icon,label,key,ref,body]) => card(id,icon,label,key,ref,body)))}
    ${studyTable([
      ['称义 × 成圣','罗5:1–2；罗6:8–14','判定与更新出于同一位救主','先问罪人凭什么与神和好，再问已经归属基督的人怎样活。'],
      ['保罗 × 雅各','罗4:1–8；雅2:14–26；创15:6；创22:1–18','神如何算人为义 × 活信心如何显明','亚伯拉罕先蒙神算为义，后来献以撒，顺服显明他信靠神。'],
    ])}
    ${recall('用十五秒把五个词串起来。','恩典是神白白施恩。救恩是祂在基督里所作的拯救。称义关乎地位，成圣关乎更新，果子是在生活中显出来的感恩。')}`, '根基 · 地位 · 更新 · 果效') +
  section('five-solas','五大唯独','▤',`<p><strong>从哪里知道、从谁而来、靠谁成就、怎样领受、归谁荣耀？</strong> 五个问题把改教的主张放在各自的位置。</p>${deck(solas.map(([id,icon,label,latin,key,ref,body,conf]) => card(id,icon,label,latin+' · '+key,ref,body,conf)))}${recall('恩典与信心各回答什么？','恩典回答救恩由谁白白赐下。信心回答罪人怎样领受基督。连读弗2:8–10与罗4:4–8。')}`, '准则 · 源头 · 中保 · 领受 · 目的') +
  section('dort-points','多特五要点与 TULIP','✿',`<div class="doctrine-contrast"><strong>多特原书</strong><span>拣选 → 救赎 → 败坏与归正 → 保守</span><strong>英语记忆顺序</strong><span>T → U → L → I → P</span></div>
    <p>多特信经回应五项救恩争议，第三与第四项合在一部。五大唯独说明权柄与救恩的根基。TULIP 集中于人的处境、神的拣选、赎罪的果效、归正与坚忍。</p>
    ${deck(dort.map(([id,icon,label,key,ref,body,conf]) => card(id,icon,label,key,ref,body,conf)))}
    ${recall('怎样一句话讲清「特定救赎」？','同时记住三个尺度：基督献祭的无限价值、福音传给万民的命令、基督之死实际救赎属祂之人的果效。')}`, '无能 · 拣选 · 救赎 · 恩召 · 保守') +
  section('doctrine-sources','出处与信条','◇',`<p>经文释读、记忆提示与流程由本站编写。可从对应条目进入 CCI 的信条原文入口，再回到经文复读。</p>
    <ul><li><a href="overview.html#confession-guide">三项联合信条原文入口与导读</a></li><li><a href="creeds.html">三份普世信经干净阅读与背诵</a></li><li><a href="overview.html#creeds">三份信经深度对比</a></li></ul>`, '继续对读');

await studyPage('doctrine','律法与救恩','从西奈到新约，依次读律法的作用、称义与成圣，再核对五大唯独和多特五要点。',body);
