// ── BLUEPRINT LAYOUTS ──
// Adds a layout switcher to studio.html: Classic (the v3 card), Quick Guide (B, 1080x1350)
// and Field Manual (C, 1600x940). All three read the SAME build state from card-app.js
// (classPick, sets, statCaps, statPriority, combos, virtueCounts, mountSlotPicked,
// paragonTreePicks...), plus the extra blueprint fields kept in `bp` below.
// Loaded by studio.html only (mobile.html doesn't include it), after card-app.js.

const BP_LAYOUTS={
  a:{label:'CLASSIC+',card:'card-a',w:1100},
  qg:{label:'QUICK GUIDE',card:'card-qg',w:1080},
  fm:{label:'FIELD MANUAL',card:'card-fm',w:1600},
};
const BP_SET_TAGS=['','BEST','SWAP','BUDGET','ALT'];
const BP_ITEM_TAGS=['','MUST','BEST','BUDGET','SWAP'];
const BP_TAG_TEXT={BEST:'BEST',SWAP:'SWAP IN',BUDGET:'BUDGET',ALT:'ALT',MUST:'MUST'};

function bpDefaults(){
  return{
    layout:'a',
    chips:'',        // comma-separated tags under the Classic+ title (e.g. World Boss, Demon field)
    patchNote:'',    // small line under the version stamp (Classic+), e.g. "Game: post 2-unique update"
    treeNote:'',     // note under the paragon tree (Classic+)
    clean:false,
    tagline:'',      // one line under the title (B)
    oneLine:'',      // "In one line:" box (B)
    ratings:{boss:0,field:0,cost:0},
    reasons:[],      // "Why this build" numbered list (C)
    pathNotes:['','','',''], // short note under each class-path tile (B)
    withTxt:'',notWith:'',
    stages:{chaos:'',abyss:'',ax21:''},
    hellfire:'',
    statNote:'',
    version:'',      // e.g. "v2 · Dec 2026"
    footNote:'',     // small left footer text, e.g. "Traits: [GUILD CHECK]"
    sprites:{m:null,f:null},
    spritesOn:true,  // auto hunter sprites for the picked Paragon (icons/sprites/{Paragon}/M.png, F.png)
  };
}
let bp=bpDefaults();

// ── helpers ──
const bpEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bpVal=id=>document.getElementById(id)?.value||'';
const bpImg=(src,alt,style)=>src?`<img src="${bpEsc(src)}" alt="${bpEsc(alt)}" style="${style}" onerror="this.style.visibility='hidden'">`:'';
function bpType(){return document.querySelector('.tbtn.on')?.dataset.t||'PVE';}
const BP_TYPE_COLOR={PVE:'#7fcf83',PVP:'#f08a8a',DUNGEON:'#8fb8ff',FIELD:'#cbb6ff',DS:'#d4a030'};
function bpTitle(){return bpVal('c-title').trim()||classPick.paragon||'Build title';}
function bpBadgeSrc(){
  const p=classPick.paragon,b=classPick.base;
  if(!p||!b)return null;
  return (paragonImgs[p]&&paragonImgs[p].badge)||`icons/Paragon Badge (subclass)/${b}/${p}.png`;
}
function bpSkillSrc(n){return skillImgs[n]||`icons/skills/${n}.png`;}
function bpVirtueText(){
  return Object.keys(virtueCounts).filter(n=>virtueCounts[n]>0).map(n=>`${virtueCounts[n]} ${n}`).join(' + ');
}
function bpMounts(){
  return ['m0','m1','m2'].map(k=>{
    const name=mountSlotPicked[k];
    if(!name)return null;
    const cfg=MOUNT_SLOT_CONFIG[k];
    const src=(cfg&&mountImgs[mtKey(cfg.group,name)])||(cfg?cfg.path(name):null);
    return{name,src};
  }).filter(Boolean);
}
function bpMountGear(){
  return ['st0','st1','st2'].map((k,i)=>({slot:['Horseshoe','Saddle','Rein'][i],name:mountEquipPicked[k]||'',src:document.querySelector(`#card [onclick="up('${k}')"] img`)?.getAttribute('src')||null})).filter(g=>g.name||g.src);
}
function bpIconList(list,size,sub){
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:2px">${list.map(it=>`<div style="display:flex;flex-direction:column;align-items:center;gap:2px;width:${size+20}px;text-align:center">${it.src?`<img src="${bpEsc(it.src)}" alt="" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:4px" onerror="this.style.display='none'">`:''}<span style="font-size:9.5px;line-height:1.2;color:#cfc7b6">${bpEsc(sub?it[sub]:it.name)}</span></div>`).join('')}</div>`;
}
const BP_NO_TRAITS='<span style="color:#f0b45a">[GUILD CHECK]</span>';
function bpRuneSrcs(){
  return ['rn0','rn1'].map(k=>document.querySelector(`#card [onclick="up('${k}')"] img`)?.getAttribute('src')).filter(Boolean);
}
function bpTraitText(){
  return combos.map(c=>TRAITS.filter(t=>c[t]>0).map(t=>`${t} ${c[t]}`).join(', ')).filter(Boolean);
}

// ── Team fit wording: PvE = teammates on the same field; PvP = your team vs the enemy team ──
function bpFit(){
  if(bpType()==='PVP')return{pvp:true,head:'Matchups',ok:'Team up with',bad:'Countered by',okSub:'your team',badSub:'enemy team',
    okC:'#8fb8ff',okBg:'#121a24',okBd:'#2a3f5a',okTxt:'#d4e2ff'};
  return{pvp:false,head:'Team fit',ok:'Pairs well with',bad:'Avoid',okSub:'',badSub:'',okC:'#7fcf83',okBg:'#13201a',okBd:'#2a5a34',okTxt:'#c9f0cc'};
}
const bpFitSub=t=>t?` <span style="font-weight:400;font-size:.85em;color:#a89f8c">(${t})</span>`:'';
// ── Icons for traits + virtue (all layouts) ──
const bpBadge=t=>`<span style="position:absolute;right:-4px;bottom:-4px;background:#14100a;border:1px solid #d4a030;border-radius:3px;font-size:9.5px;line-height:1;padding:2px 3px;color:#f0d890;font-weight:700">${t}</span>`;
function bpIconBadgeList(items,size){
  return `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px">${items.map(x=>`<div style="display:flex;flex-direction:column;align-items:center;width:${size+18}px;text-align:center"><div style="position:relative;width:${size}px;height:${size}px">${bpImg(x.src,x.name,`width:${size}px;height:${size}px;object-fit:cover;border-radius:4px`)}${bpBadge(x.badge)}</div><span style="font-size:9.5px;line-height:1.2;color:#cfc7b6;margin-top:4px">${bpEsc(x.name)}</span></div>`).join('')}</div>`;
}
function bpTraitIcons(size){
  const rows=combos.map(c=>TRAITS.filter(t=>c[t]>0).sort((a,b)=>c[b]-c[a]).map(t=>({name:t,badge:'Lv'+c[t],src:(typeof traitImgs[t]==='string'&&traitImgs[t])||`icons/traits/${t}.png`}))).filter(r=>r.length);
  if(!rows.length)return BP_NO_TRAITS;
  return rows.map(r=>bpIconBadgeList(r,size)).join('<div style="font-size:10px;color:#a89f8c;margin:3px 0">or</div>');
}
function bpVirtueIcons(size){
  const v=Object.keys(virtueCounts).filter(n=>virtueCounts[n]>0);
  return v.length?bpIconBadgeList(v.map(n=>({name:n,badge:'x'+virtueCounts[n],src:`icons/virtues/${n}.png`})),size):'';
}
// ── Abyss gear: best roll per stat line (non world boss / non PvP gear). 8 pieces = up to 8 lines of a stat. ──
const BP_LINE_MAX=[['crit dmg',45],['crit damage',45],['racial',45],['boss',45],['demon',45],['primate',45],['atk spd',16],['attack speed',16],['crit',16],['evasion',16],['eva',16],['lifesteal',21],['life steal',21],['mov',21],['dd',21],['hp',29],['def',29],['atk',29]];
function bpLinePer(n){const s=String(n||'').toLowerCase();for(const [k,v] of BP_LINE_MAX)if(s.includes(k))return v;return 0;}
function bpStatVal(s){
  if(s.v&&s.v!=='~'&&s.v.toLowerCase()!=='auto')return s.v;
  const per=bpLinePer(s.n);
  return s.lines&&per?`${s.lines*per}%`:'';
}
const bpLinesTxt=s=>s.lines?`${s.lines} line${s.lines>1?'s':''}`:'';
// ── Hunter sprites: auto-picked from the Paragon, manual upload overrides ──
function bpSpriteSrcs(){
  if(!bp.spritesOn)return [];
  const p=classPick.paragon;
  return [bp.sprites.m||(p?`icons/sprites/${p}/M.png`:null),bp.sprites.f||(p?`icons/sprites/${p}/F.png`:null)].filter(Boolean);
}
function bpSpritePair(h){
  const srcs=bpSpriteSrcs();
  if(!srcs.length)return '';
  const tc=BP_TYPE_COLOR[bpType()]||'#7fcf83';
  const one=src=>`<div style="position:relative;display:flex;flex-direction:column;align-items:center;height:${h+10}px;justify-content:flex-end">
    <div style="position:absolute;left:50%;top:48%;width:${Math.round(h*1.05)}px;height:${Math.round(h*1.05)}px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,${tc}38 0%,${tc}00 68%)"></div>
    <img src="${bpEsc(src)}" alt="" style="position:relative;height:${h}px;width:auto;image-rendering:pixelated" onerror="this.parentElement.style.display='none'">
    <div style="width:${Math.round(h*.5)}px;height:${Math.max(6,Math.round(h*.08))}px;margin-top:-${Math.round(h*.05)}px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.7) 0%,rgba(0,0,0,0) 70%)"></div></div>`;
  return `<div style="display:flex;align-items:flex-end;gap:${Math.round(h*.12)}px;flex-shrink:0">${srcs.map(one).join('')}</div>`;
}
function setSprites(on){
  bp.spritesOn=!!on;
  document.getElementById('bp-spr-tog')?.classList.toggle('on',bp.spritesOn);
  bpRender();
}
// Same 7-row paragon tree as renderParagonTree() in card-app.js
function bpParagonRows(){
  if(!classPick.paragon)return [];
  const r4=ROW4_BY_SECOND[classPick.second],r6=ROW6_BY_THIRD[classPick.third];
  const mk=(row,list)=>list.map(n=>({row,name:n,picked:paragonTreePicks[row]===n}));
  return [
    [{row:'row1',name:ROW1_BY_PARAGON[classPick.paragon],picked:true,fixed:true}],
    mk('row2',PARAGON_TREE_ROW2[classPick.base]||[]),
    mk('row3',PARAGON_TREE_ROW3),
    r4?mk('row4',[r4]):[],
    mk('row5',PARAGON_TREE_ROW5),
    r6?mk('row6',[r6]):[],
    mk('row7',PARAGON_TREE_ROW7[classPick.paragon]||[]),
  ].filter(r=>r.length);
}
const bpNodeSrc=nd=>`icons/paragon-tree/${nd.row}/${nd.name}.png`;
function bpPath(){return [classPick.base,classPick.second,classPick.third,classPick.paragon].filter(Boolean);}
function bpCredit(){return bp.clean?'':bpVal('c-credit').trim();}

// ── B: QUICK GUIDE ──
function renderQG(){
  const el=document.getElementById('card-qg');
  if(!el)return;
  const type=bpType(),tc=BP_TYPE_COLOR[type]||'#7fcf83';
  let n=0;const num=()=>++n;
  const pills=[['Boss',bp.ratings.boss,''],['Field',bp.ratings.field,''],['Cost',bp.ratings.cost,'cost']]
    .filter(p=>p[1]>0).map(p=>`<span class="pill ${p[2]}">${p[0]} ${'★'.repeat(p[1])}</span>`).join('');
  const kicker=[`${type} QUICK GUIDE`,bp.version].filter(Boolean).join(' · ');

  let html=`<div style="display:flex;gap:20px;align-items:center">
    ${bpBadgeSrc()?bpImg(bpBadgeSrc(),classPick.paragon,'width:96px;height:96px;object-fit:contain;flex-shrink:0'):''}
    <div style="flex:1;display:flex;flex-direction:column;gap:6px;min-width:0">
      <div style="font-size:13px;font-weight:700;letter-spacing:2px;color:${tc}">${bpEsc(kicker.toUpperCase())}</div>
      <div class="cz" style="font-size:44px;font-weight:800;line-height:1.05">${bpEsc(bpTitle())}</div>
      ${bp.tagline?`<div style="font-size:16px;color:#cfc7b6">${bpEsc(bp.tagline)}</div>`:''}
    </div>
    ${bpSpritePair(92)}
    ${pills?`<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;font-size:13px;font-weight:600">${pills}</div>`:''}
  </div>`;

  if(bp.oneLine) html+=`<div class="panel" style="background:#1a1622;padding:16px 20px;font-size:16px;line-height:1.5"><b class="gold">In one line:</b> ${bpEsc(bp.oneLine)}</div>`;

  // Class path
  const path=bpPath();
  if(path.length){
    const tiles=path.map((name,i)=>{
      const isPar=i===3;
      const src=isPar?bpBadgeSrc():bpSkillSrc(name);
      const note=bp.pathNotes[i]||(i===0?'Base':'');
      return `<div class="tile ${isPar?'par':''}">${bpImg(src,name,'width:52px;height:52px;object-fit:contain')}<b style="font-size:14px">${bpEsc(name)}</b>${note?`<span style="font-size:12.5px;color:${isPar?'#cbb6ff':'#a89f8c'}">${bpEsc(note)}</span>`:''}</div>`;
    }).join('');
    html+=`<div class="sec"><div class="sec-h">${num()} · Class path</div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${tiles}</div></div>`;
  }

  // Gear
  const gearSets=sets.filter(s=>s.slots.length);
  if(gearSets.length){
    const cols=gearSets.length===1?1:2;
    const cards=gearSets.map(s=>{
      const items=s.slots.map(sl=>`<div class="it">${sl.img?bpImg(sl.img,sl.n,'width:48px;height:48px;object-fit:contain;flex-shrink:0'):'<div class="ph" style="width:48px;height:48px">⬦</div>'}
        <div class="txt"><b>${bpEsc(sl.n)}</b>${sl.tag?` <span class="tag tag-${sl.tag}" style="font-size:11px">${BP_TAG_TEXT[sl.tag]}</span>`:''}${sl.why?`<br><span class="dim">${bpEsc(sl.why)}</span>`:''}</div></div>`).join('');
      return `<div class="panel" style="padding:14px;display:flex;flex-direction:column;gap:10px">
        <div style="display:flex;justify-content:space-between;gap:10px"><b style="font-size:15px">${bpEsc(s.lbl)}</b>${s.tag?`<span class="tag tag-${s.tag}" style="font-size:12px">${BP_TAG_TEXT[s.tag]}</span>`:''}</div>${items}</div>`;
    }).join('');
    html+=`<div class="sec"><div class="sec-h">${num()} · Gear, ranked</div><div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:12px">${cards}</div></div>`;
  }

  // Stats + setup side by side
  const caps=statCaps.filter(s=>s.n&&s.v);
  const prio=statPriority.filter(s=>s.n);
  const statHtml=(caps.length||prio.length||bp.statNote)?`<div class="sec"><div class="sec-h">${num()} · Stat priority</div>
    <div class="panel" style="padding:14px;font-size:15px;line-height:1.7">
      ${caps.length?`<b>Caps:</b> ${caps.map(s=>`${bpEsc(s.n)} ${bpEsc(s.v)}${s.lines?` <span class="dim">(${s.lines})</span>`:''}`).join(' · ')}<br>`:''}
      ${prio.length?`<b>Then:</b> ${prio.map(s=>bpEsc(s.n)+(bpStatVal(s)?` ${bpEsc(bpStatVal(s))}`:'')+(s.lines?` <span class="dim">(${s.lines})</span>`:'')).join(' &gt; ')}<br>`:''}
      ${bp.statNote?`<span class="dim" style="font-size:13px">${bpEsc(bp.statNote)}</span>`:''}
    </div></div>`:'';
  const mounts=bpMounts().map(m=>m.name).join(' + ');
  const traits=bpTraitText();
  // Setup: text rows (Char, Hellfire) around a 2x2 icon grid (Virtue | Traits / Mount | Mount gear)
  const gearList=bpMountGear();
  const iconCells=[
    ['Virtue',bpVirtueIcons(30)],
    ['Traits',bpTraitIcons(30)],
    ['Mount',bpMounts().length?bpIconList(bpMounts(),30):''],
    ['Mount gear',gearList.length?bpIconList(gearList.map(g=>({src:g.src,name:g.name||g.slot})),30):''],
  ].filter(c=>c[1]);
  const txt=(k,v)=>v?`<div><b>${k}:</b> ${bpEsc(v)}</div>`:'';
  const charRow=txt('Char',bpVal('c-char')),hfRow=txt('Hellfire',bp.hellfire);
  const gridHtml=iconCells.length?`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 18px;margin:10px 0">${iconCells.map(c=>`<div><div style="font-weight:700;margin-bottom:4px">${c[0]}</div>${c[1]}</div>`).join('')}</div>`:'';
  const setupHtml=(charRow||gridHtml||hfRow)?`<div class="sec"><div class="sec-h">${num()} · Setup</div>
    <div class="panel" style="padding:14px;font-size:14px;line-height:1.6">${charRow}${gridHtml}${hfRow}</div></div>`:'';
  if(statHtml||setupHtml){
    html+=(statHtml&&setupHtml)?`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${statHtml}${setupHtml}</div>`:(statHtml||setupHtml);
  }

  // Paragon picks (only the nodes actually taken, in tree order)
  const picks=bpParagonRows().flat().filter(nd=>nd.picked);
  if(picks.length){
    const chain=picks.map((nd,i)=>`${bpImg(bpNodeSrc(nd),nd.name,'width:36px;height:36px;image-rendering:pixelated;flex-shrink:0')}<span>${i===picks.length-1?`<b>${bpEsc(nd.name)}</b>`:bpEsc(nd.name)}</span>`).join('<span style="color:#6b6378">›</span>');
    html+=`<div class="sec"><div class="sec-h">${num()} · Paragon picks</div><div class="panel" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 14px;font-size:13.5px">${chain}</div></div>`;
  }

  // Team fit
  if(bp.withTxt||bp.notWith){
    const f=bpFit();
    html+=`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
      <div style="background:${f.okBg};border-radius:10px;padding:14px;font-size:14px;line-height:1.55"><b style="color:${f.okC}">${f.ok}</b>${bpFitSub(f.okSub)}<br>${bpEsc(bp.withTxt||'—')}</div>
      <div style="background:#241414;border-radius:10px;padding:14px;font-size:14px;line-height:1.55"><b style="color:#f08a8a">${f.bad}</b>${bpFitSub(f.badSub)}<br>${bpEsc(bp.notWith||'—')}</div></div>`;
  }

  const credit=bpCredit();
  if(bp.footNote||bp.version||credit){
    html+=`<div style="margin-top:auto;display:flex;justify-content:space-between;gap:16px;font-size:12px;color:#8a8294;border-top:1px solid #2a2430;padding-top:12px">
      <span>${bpEsc(bp.footNote)}</span>${credit?`<span style="text-align:center;flex:1">${bpEsc(credit)}</span>`:''}<span>${bpEsc(bp.version)}</span></div>`;
  }
  el.innerHTML=html;
}

// ── C: FIELD MANUAL ──
function renderFM(){
  const el=document.getElementById('card-fm');
  if(!el)return;
  const type=bpType(),tc=BP_TYPE_COLOR[type]||'#7fcf83';
  const char=bpVal('c-char');
  const sub=[bpPath().join(' › '),char].filter(Boolean).join(' · ');

  let html=`<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:20px">
    <div style="display:flex;align-items:center;gap:14px;min-width:0">
      ${bpBadgeSrc()?bpImg(bpBadgeSrc(),classPick.paragon,'width:64px;height:64px;object-fit:contain;flex-shrink:0'):''}
      <div style="min-width:0">
        <div class="cz" style="font-size:32px;font-weight:800"><span style="color:${tc}">${bpEsc(type)}</span> ${bpEsc(bpTitle())}</div>
        ${sub?`<div class="dim" style="font-size:13px;margin-top:2px">${bpEsc(sub)}</div>`:''}
      </div>
    </div>
    <div class="dim" style="font-size:12px;white-space:nowrap">${bpEsc(bp.version)}</div>
  </div>`;

  // col 1: sprites + why + setup grid
  const sprPair=bpSpritePair(104);
  const sprHtml=sprPair?`<div style="display:flex;justify-content:center;padding:4px 0">${sprPair}</div>`:'';
  const circled='①②③④⑤⑥⑦⑧';
  const reasons=bp.reasons.filter(r=>r.trim());
  const whyHtml=reasons.length?`<div class="box" style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;line-height:1.45">
    <div class="bh">Why this build</div>${reasons.map((r,i)=>`<div><b style="color:#cbb6ff">${circled[i]||i+1}</b> ${bpEsc(r)}</div>`).join('')}</div>`:'';
  const mounts=bpMounts(),runes=bpRuneSrcs(),traits=bpTraitText(),virt=bpVirtueText();
  const cell=(h,body)=>`<div><div class="gold" style="font-weight:700">${h}</div>${body}</div>`;
  const setupCells=[
    virt?cell('Virtue',bpVirtueIcons(28)):'',
    mounts.length?cell('Mount',bpIconList(mounts,28)):'',
    bpMountGear().length?cell('Mount gear',bpIconList(bpMountGear().map(g=>({src:g.src,name:g.name||g.slot})),28)):'',
    cell('Traits',bpTraitIcons(28)),
    runes.length?cell('Runes',`<div style="display:flex;gap:4px;margin-top:2px">${runes.map(s=>bpImg(s,'Rune','width:28px;height:28px;object-fit:cover')).join('')}</div>`):'',
  ].filter(Boolean);
  const setupHtml=setupCells.length?`<div class="box" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;font-size:12px;line-height:1.4">${setupCells.join('')}</div>`:'';
  const col1=`<div style="display:flex;flex-direction:column;gap:12px;min-width:0">${sprHtml}${whyHtml}${setupHtml}</div>`;

  // col 2: full paragon tree, click a node to pick it (same as on the Classic card)
  const rows=bpParagonRows();
  const col2=`<div class="box" style="display:flex;flex-direction:column;align-items:center;gap:6px">
    <div class="bh">Paragon tree</div>
    ${rows.length?rows.map(r=>{const any=r.some(nd=>nd.picked);return `<div style="display:flex;gap:6px">${r.map(nd=>{
      const safe=nd.name.replace(/'/g,"\\'");
      const oc=nd.fixed?'':` onclick="chooseParagonSkill('${nd.row}','${safe}')"`;
      return `<div class="node ${nd.picked?'on':''} ${any&&!nd.picked?'off':''}" title="${bpEsc(nd.name)}"${oc}><img src="${bpEsc(bpNodeSrc(nd))}" alt="${bpEsc(nd.name)}" onerror="this.replaceWith(document.createTextNode(this.alt))"></div>`;
    }).join('')}</div>`;}).join(''):'<div class="dim" style="font-size:12px;text-align:center;margin-top:20px">Pick a Paragon in Class Progression</div>'}
    <div class="dim" style="margin-top:auto;font-size:11.5px;line-height:1.45;text-align:center">Gold = pick</div>
  </div>`;

  // col 3: gear sets + team fit
  const gearSets=sets.filter(s=>s.slots.length);
  const setsHtml=gearSets.map(s=>`<div class="box" style="display:flex;flex-direction:column;gap:10px">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><div class="bh">${bpEsc(s.lbl)}</div>${s.tag?`<span class="tag tag-${s.tag}">${BP_TAG_TEXT[s.tag]}</span>`:''}</div>
    <div style="display:grid;grid-template-columns:repeat(${Math.min(Math.max(s.slots.length,3),4)},minmax(0,1fr));gap:10px">${s.slots.map(sl=>`<div style="display:flex;gap:8px;align-items:flex-start">${sl.img?bpImg(sl.img,sl.n,'width:46px;height:46px;object-fit:contain;flex-shrink:0'):'<div class="ph" style="width:46px;height:46px;flex-shrink:0">⬦</div>'}<div style="font-size:12px;line-height:1.4;min-width:0"><b>${bpEsc(sl.n)}</b>${sl.tag?` <span class="tag tag-${sl.tag}" style="font-size:10px">${BP_TAG_TEXT[sl.tag]}</span>`:''}${sl.why?`<br><span class="dim">${bpEsc(sl.why)}</span>`:''}</div></div>`).join('')}</div></div>`).join('');
  const fit=bpFit();
  const fitHtml=(bp.withTxt||bp.notWith)?`<div class="box" style="flex:1;display:flex;flex-direction:column;gap:8px">
    <div class="bh">${fit.head}</div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-size:12.5px;line-height:1.45">
      <div style="background:${fit.okBg};border-radius:6px;padding:10px"><b style="color:${fit.okC}">${fit.pvp?fit.ok:'With'}</b>${bpFitSub(fit.okSub)}<br>${bpEsc(bp.withTxt||'—')}</div>
      <div style="background:#241414;border-radius:6px;padding:10px"><b style="color:#f08a8a">${fit.pvp?fit.bad:'Not with'}</b>${bpFitSub(fit.badSub)}<br>${bpEsc(bp.notWith||'—')}</div>
    </div></div>`:'';
  const col3=`<div style="display:flex;flex-direction:column;gap:12px;min-width:0">${setsHtml||'<div class="box dim" style="font-size:12px">Add items under Equipment Sets.</div>'}${fitHtml}</div>`;

  // col 4: stat lines + hellfire
  const statRows=[...statCaps,...statPriority].filter(s=>s.n);
  const col4=`<div class="box" style="display:flex;flex-direction:column;gap:8px">
    <div class="bh">Stat lines</div>
    <div class="dim" style="font-size:11px">Weapon + Chaos/Abyss options not counted</div>
    <div style="display:flex;flex-direction:column;gap:6px;font-size:12.5px">${statRows.map(s=>`<div class="srow"><span>${bpEsc(s.n)}</span><b>${bpEsc(bpStatVal(s)||'~')}${s.lines?` <span class="dim" style="font-weight:400">(${s.lines})</span>`:''}</b></div>`).join('')}</div>
    ${bp.statNote?`<div class="dim" style="font-size:11.5px;line-height:1.4">${bpEsc(bp.statNote)}</div>`:''}
    ${bp.hellfire?`<div style="margin-top:auto;background:#1f1a12;border-radius:6px;padding:10px;font-size:12px;line-height:1.45"><b class="gold">Hellfire Tempering</b><br>${bpEsc(bp.hellfire)}</div>`:''}
  </div>`;

  html+=`<div style="display:grid;grid-template-columns:300px 300px minmax(0,1fr) 300px;gap:14px;flex:1">${col1}${col2}${col3}${col4}</div>`;

  // progression strip
  const st=[['CHAOS','#f0b45a','#1a1410',bp.stages.chaos],['ABYSS','#cbb6ff','#16141c',bp.stages.abyss],['AX21','#7fcf83','#141a16',bp.stages.ax21]].filter(s=>s[3]);
  if(st.length){
    html+=`<div style="display:grid;grid-template-columns:repeat(${st.length},minmax(0,1fr));border:1px solid #2f2838;border-radius:8px;overflow:hidden">${st.map((s,i)=>`<div style="padding:12px 16px;background:${s[2]};${i?'border-left:1px solid #2f2838;':''}font-size:12.5px;line-height:1.45"><b style="color:${s[1]}">${s[0]}</b> · ${bpEsc(s[3])}</div>`).join('')}</div>`;
  }
  const credit=bpCredit();
  if(bp.footNote||credit){
    html+=`<div style="display:flex;justify-content:space-between;gap:16px;font-size:11.5px;color:#8a8294"><span>${bpEsc(bp.footNote)}</span><span>${bpEsc(credit)}</span></div>`;
  }
  el.innerHTML=html;
}

// ── render scheduling: re-render the active new layout whenever anything changes ──
let bpPending=false;
function bpRender(){
  if(bpPending)return;
  bpPending=true;
  requestAnimationFrame(()=>{
    bpPending=false;
    if(bp.layout==='a')renderA();
    else if(bp.layout==='qg')renderQG();
    else if(bp.layout==='fm')renderFM();
    renderBpTreeCtrl();
    renderBpMrvCtrl();
  });
}
function bpActiveCardId(){return BP_LAYOUTS[bp.layout].card;}

function setLayout(key){
  if(key==='classic')key='a'; // old saves
  if(!BP_LAYOUTS[key])return;
  bp.layout=key;
  Object.entries(BP_LAYOUTS).forEach(([k,L])=>{
    const c=document.getElementById(L.card);
    if(c)c.style.display=k===key?'':'none';
  });
  document.querySelectorAll('#bp-switch .lbtn').forEach(b=>b.classList.toggle('on',b.dataset.l===key));
  bpRender();
  zFit();
}
function setClean(on){
  bp.clean=!!on;
  document.body.classList.toggle('bp-clean',bp.clean);
  document.getElementById('bp-clean-tog')?.classList.toggle('on',bp.clean);
  bpRender();
}

// ── control panel ──
function bpSet(path,val){
  const keys=path.split('.');let o=bp;
  while(keys.length>1)o=o[keys.shift()];
  o[keys[0]]=val;
  bpRender();
}
function bpField(label,path,ph,area){
  const v=path.split('.').reduce((o,k)=>o?.[k],bp)||'';
  const common=`placeholder="${bpEsc(ph)}" data-bp="${path}" oninput="bpSet('${path}',this.value)"`;
  return `<div><lbl>${label}</lbl>${area?`<textarea rows="2" ${common}>${bpEsc(v)}</textarea>`:`<input type="text" value="${bpEsc(v)}" ${common}>`}</div>`;
}
function bpStarSel(label,key){
  return `<div><lbl>${label}</lbl><select class="bp-sel" style="width:100%" onchange="bpSet('ratings.${key}',+this.value)">${[0,1,2,3,4,5].map(n=>`<option value="${n}" ${bp.ratings[key]===n?'selected':''}>${n?'★'.repeat(n):'— hide —'}</option>`).join('')}</select></div>`;
}
function renderBpCtrl(){
  const box=document.getElementById('bp-ctrl');
  if(!box)return;
  box.innerHTML=`
    <div class="bp-hint">Text for the card. Class, paragon tree, gear, stats, traits, mount, runes and virtue come from the sections below. All three layouts share everything, so fill it in once and switch layouts at the top. Blank fields are hidden on the card.</div>
    ${bpField('VERSION STAMP','version','v2 · Dec 2026')}
    ${bpField('TAGLINE (under the title)','tagline','Bosser that also fields. Abyss and up.')}
    ${bpField('TAGS (Classic+, comma separated)','chips','World Boss, Demon field, Stage: Abyss → Ax21')}
    ${bpField('GAME VERSION NOTE (Classic+)','patchNote','Game: post 2-unique update')}
    ${bpField('WHY RUN THIS / IN ONE LINE','oneLine','What makes this build worth running, in one or two sentences',true)}
    <div class="bp-stars">${bpStarSel('BOSS','boss')}${bpStarSel('FIELD','field')}${bpStarSel('COST','cost')}</div>
    <div><lbl>WHY THIS BUILD (Field Manual, numbered)</lbl><div id="bp-reasons" class="bp-sub"></div></div>
    <div><lbl>CLASS PATH NOTES (Quick Guide, one per tile)</lbl><div class="bp-sub">
      ${[0,1,2,3].map(i=>`<input type="text" value="${bpEsc(bp.pathNotes[i])}" placeholder="${['Base','2nd class: what it adds','3rd class: what it adds','Paragon: the payoff'][i]}" oninput="bp.pathNotes[${i}]=this.value;bpRender()">`).join('')}
    </div></div>
    ${bpField('PAIRS WELL WITH (PvP: TEAM UP WITH)','withTxt','PvE: HP tank + Oppositor on the same field · PvP: your teammates',true)}
    ${bpField('AVOID (PvP: COUNTERED BY)','notWith','PvE: Cyclone on the same field · PvP: enemy hunters that beat this',true)}
    <div><lbl>PROGRESSION STRIP (Field Manual, blank = hidden)</lbl><div class="bp-sub">
      <input type="text" value="${bpEsc(bp.stages.chaos)}" placeholder="Chaos: e.g. Don't build yet" oninput="bpSet('stages.chaos',this.value)">
      <input type="text" value="${bpEsc(bp.stages.abyss)}" placeholder="Abyss: e.g. Start here" oninput="bpSet('stages.abyss',this.value)">
      <input type="text" value="${bpEsc(bp.stages.ax21)}" placeholder="Ax21: e.g. Get the DL Crown" oninput="bpSet('stages.ax21',this.value)">
    </div></div>
    ${bpField('HELLFIRE TARGETS','hellfire','Justice x2 › crit dmg › boss dmg')}
    ${bpField('PARAGON TREE NOTE (Classic+)','treeNote','Why the last pick beats the other option',true)}
    ${bpField('STAT NOTE (small, under stats)','statNote','Lifesteal >40% when running Bloodfist')}
    ${bpField('FOOTER NOTE (left)','footNote','Traits and line counts: [GUILD CHECK]')}
    <div><lbl>SPRITE OVERRIDE (auto-picked from the Paragon; upload only to replace)</lbl><div class="bp-row">
      <button class="add" onclick="bpUploadSprite('m')">${bp.sprites.m?'✓ ':''}M sprite</button>
      <button class="add" onclick="bpUploadSprite('f')">${bp.sprites.f?'✓ ':''}F sprite</button>
      <button class="add" onclick="bp.sprites={m:null,f:null};renderBpCtrl();bpRender()">✕</button>
    </div></div>`;
  renderBpReasons();
}
function renderBpReasons(){
  const box=document.getElementById('bp-reasons');
  if(!box)return;
  box.innerHTML=bp.reasons.map((r,i)=>`<div class="bp-row"><input type="text" value="${bpEsc(r)}" placeholder="Reason ${i+1}" oninput="bp.reasons[${i}]=this.value;bpRender()"><button class="rb" onclick="bp.reasons.splice(${i},1);renderBpReasons();bpRender()">✕</button></div>`).join('')
    +(bp.reasons.length<8?`<button class="add" onclick="bp.reasons.push('');renderBpReasons()">+ ADD REASON</button>`:'');
}
function bpUploadSprite(which){
  const fi=document.createElement('input');
  fi.type='file';fi.accept='image/*';
  fi.onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=ev=>{bp.sprites[which]=ev.target.result;renderBpCtrl();bpRender();};
    r.readAsDataURL(f);
  };
  fi.click();
}

// ── Equipment Sets panel: adds set tag + per-item tag/"why" line + add/remove item buttons ──
// Replaces card-app.js's renderEqCtrl (studio only). Items can now be added from the panel,
// so the new layouts don't need the Classic card to be visible.
renderEqCtrl=function(){
  const sel=(opts,cur,on)=>`<select class="bp-sel" onchange="${on}">${opts.map(o=>`<option value="${o}" ${(cur||'')===o?'selected':''}>${o?BP_TAG_TEXT[o]:'— no tag —'}</option>`).join('')}</select>`;
  document.getElementById('eq-ctrl').innerHTML=sets.map((s,si)=>`
    <div style="border:1px solid var(--border2);margin-bottom:7px;background:rgba(0,0,0,.3)">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 7px;background:rgba(0,0,0,.3);border-bottom:1px solid var(--border2)">
        <span style="font-family:'Cinzel',serif;font-size:9px;color:var(--gold)">${bpEsc(s.lbl)}</span>
        <div style="display:flex;align-items:center;gap:5px">
          <span class="tl">BETTER</span>
          <div class="tog ${s.better?'on':''}" onclick="sets[${si}].better=!sets[${si}].better;this.classList.toggle('on');renderSets()"></div>
          ${sets.length>1?`<button class="rb" onclick="sets.splice(${si},1);renderEqCtrl();renderSets()">✕</button>`:''}
        </div>
      </div>
      <div style="padding:6px;display:flex;flex-direction:column;gap:5px">
        <div class="bp-row">
          <div style="flex:2"><lbl>SET LABEL</lbl><input type="text" value="${bpEsc(s.lbl)}" oninput="sets[${si}].lbl=this.value;renderSets()"></div>
          <div style="flex:1"><lbl>TAG</lbl>${sel(BP_SET_TAGS,s.tag,`sets[${si}].tag=this.value;renderSets()`)}</div>
        </div>
        ${s.slots.length?`<div class="bp-sub">${s.slots.map((sl,li)=>`<div class="bp-item">
          <div class="bp-item-name"><span>${bpEsc(sl.n)}</span><span style="display:flex;gap:4px;align-items:center">${sel(BP_ITEM_TAGS,sl.tag,`sets[${si}].slots[${li}].tag=this.value;renderSets()`)}<button class="rb" onclick="removeSetItem(${si},${li})">✕</button></span></div>
          <input type="text" value="${bpEsc(sl.why||'')}" placeholder="Why this item (short)" oninput="sets[${si}].slots[${li}].why=this.value;bpRender()">
        </div>`).join('')}</div>`:''}
        ${s.slots.length<SET_MAX_ITEMS?`<button class="add eq-special-ms" onclick="openSetItemPicker(${si},null,this)">+ ADD ITEM</button>`:''}
      </div>
    </div>`).join('');
};
// Keep the panel's item list in step when items are added/removed (from the panel or the card),
// without rebuilding it on every keystroke (that would steal focus from the input).
let bpEqSig='';
const bpOrigRenderSets=renderSets;
renderSets=function(){
  bpOrigRenderSets();
  const sig=sets.map(s=>s.slots.map(sl=>sl.n).join('|')).join('#')+'/'+sets.length;
  if(sig!==bpEqSig){bpEqSig=sig;renderEqCtrl();}
  bpRender();
};

// ── Classic redesign: drop the ~tildes~ around the title (studio only) ──
const bpOrigSync=sync;
sync=function(){
  bpOrigSync();
  const t=document.getElementById('c-titlecard');
  if(t){
    const f=t.firstChild,l=t.lastChild;
    if(f&&f.nodeType===3)f.textContent=f.textContent.replace(/^~/,'');
    if(l&&l.nodeType===3)l.textContent=l.textContent.replace(/~$/,'');
  }
};

// Background-art darkness slider: tint with the new violet-black instead of the old brown
setDark=function(v){
  const o=v/100;
  document.getElementById('cov').style.background=`linear-gradient(180deg,rgba(16,14,20,${o}) 0%,rgba(16,14,20,${Math.min(1,o*1.08)}) 100%)`;
};

// ── zoom + export follow the active layout ──
zFit=function(){
  const w=document.getElementById('pv').clientWidth-40;
  Z=Math.min(w/BP_LAYOUTS[bp.layout].w,.9);
  apZ();
};

// ── save / load: blueprint fields + set/item tags ride along in the same JSON ──
const bpOrigGetState=getBuildState;
getBuildState=function(){
  const st=bpOrigGetState();
  st.sets.forEach((s,si)=>{
    s.tag=sets[si].tag||'';
    s.slots.forEach((sl,li)=>{const src=sets[si].slots[li];sl.tag=src.tag||'';sl.why=src.why||'';});
  });
  st.bp=JSON.parse(JSON.stringify(bp));
  return st;
};
const bpOrigApplyState=applyBuildState;
applyBuildState=function(s){
  bpOrigApplyState(s);
  if(s.sets){
    s.sets.forEach((st,si)=>{
      if(!sets[si])return;
      sets[si].tag=st.tag||'';
      (st.slots||[]).forEach((sl,li)=>{if(sets[si].slots[li]){sets[si].slots[li].tag=sl.tag||'';sets[si].slots[li].why=sl.why||'';}});
    });
    bpEqSig='';renderSets();
  }
  const layout=bp.layout;
  bp=Object.assign(bpDefaults(),s.bp?JSON.parse(JSON.stringify(s.bp)):{});
  bp.ratings=Object.assign({boss:0,field:0,cost:0},bp.ratings);
  bp.stages=Object.assign({chaos:'',abyss:'',ax21:''},bp.stages);
  bp.sprites=Object.assign({m:null,f:null},bp.sprites);
  if(!s.bp)bp.layout=layout; // old JSONs keep whatever layout you're on
  if(bp.layout==='classic')bp.layout='a';
  renderBpCtrl();
  setClean(bp.clean);
  setSprites(bp.spritesOn!==false);
  setLayout(bp.layout);
};

// ── boot ──
(function bpInit(){
  // Watch the Classic card (it keeps updating while hidden) and the control panel.
  const card=document.getElementById('card');
  if(card)new MutationObserver(bpRender).observe(card,{subtree:true,childList:true,characterData:true,attributes:true});
  const ctrl=document.getElementById('ctrl');
  if(ctrl){['input','change','click'].forEach(ev=>ctrl.addEventListener(ev,()=>bpRender()));}
  // Click a section header to fold it away (keeps the long panel manageable)
  if(ctrl)ctrl.addEventListener('click',e=>{
    const h=e.target.closest('.cs-h');
    if(h&&ctrl.contains(h))h.parentElement.classList.toggle('collapsed');
  });
  document.addEventListener('click',()=>bpRender()); // pickers (item/virtue/rune) live outside #ctrl
  const prevOnload=window.onload;
  window.onload=function(){
    if(prevOnload)prevOnload.apply(this,arguments);
    renderBpCtrl();
    renderEqCtrl();
    setLayout('a');
  };
})();

// ── A: CLASSIC+ (1100 × 940) ──
function bpTitleHtml(){
  const colorMap={gold:'#d4a030',white:'#e8e2d4',red:'#f08a8a',green:'#7fcf83',blue:'#8fb8ff',purple:'#b79cf0',teal:'#7fd6d0',violet:'#b79cf0'};
  const words=bpTitle().split(/\s+/).filter(Boolean);
  const cols=(bpVal('c-colors')||'').split(',').map(c=>c.trim().toLowerCase());
  const t=bpType();
  // the first colour belongs to the type word if the user's colour list includes it (setType writes it there)
  const offset=cols.length>words.length?1:0;
  const ws=words.map((w,i)=>`<span style="color:${colorMap[cols[i+offset]]||'#e8e2d4'}">${bpEsc(w)}</span>`).join(' ');
  const sub=bpVal('c-sub').trim();
  return `<span style="color:${BP_TYPE_COLOR[t]||'#7fcf83'}">${bpEsc(t)}</span> ${ws}${sub?` <span style="color:#d4a030">${bpEsc(sub)}</span>`:''}`;
}
// ── Classic+ in the game's own UI style (Dec 14, 2026) ──
// Old card structure (left: hunter / middle: 4th class tree / right: equipment + stats),
// game panel frames, purple header bars, and the paragon tree drawn like the in-game Skill Tree.
const G={bg:'#1b1a17',band:'#1b1a17',band2:'#24231c',line:'#4d4b3e',edge:'#4a463f',dark:'#0c0b0a',lav:'#cbb6ff',pur:'#8b5cf6',txt:'#ece4d2',dim:'#a39b8a'};
function gCorners(){
  const c=`position:absolute;width:9px;height:9px;border-color:${G.corner||'#b8a47a'};border-style:solid;`;
  return `<span style="${c}left:-2px;top:-2px;border-width:2px 0 0 2px"></span><span style="${c}right:-2px;top:-2px;border-width:2px 2px 0 0"></span><span style="${c}left:-2px;bottom:-2px;border-width:0 0 2px 2px"></span><span style="${c}right:-2px;bottom:-2px;border-width:0 2px 2px 0"></span>`;
}
const G_HEAD={purple:['#5f4a8c','#3d2e5e','#f3eefc'],green:['#3f6b45','#24432a','#e3f7e5'],blue:['#3f5a86','#25375a','#e3ecff'],red:['#7a3a32','#4c211c','#fde8e4']};
function gPanel(title,body,o={}){
  const h=G_HEAD[o.color||'purple'];
  return `<div style="position:relative;background:${G.bg};border:2px solid ${G.edge};box-shadow:0 0 0 1px ${G.dark},inset 0 0 0 1px ${G.dark};border-radius:3px;display:flex;flex-direction:column;flex:${o.grow??1} 1 auto;min-height:0">
    ${gCorners()}
    ${title?`<div style="background:linear-gradient(180deg,${h[0]},${h[1]});color:${h[2]};font-weight:700;font-size:14px;letter-spacing:.3px;padding:5px 12px;border-bottom:1px solid ${G.dark};text-shadow:0 1px 0 #000;display:flex;justify-content:space-between;align-items:center;gap:8px">${title}</div>`:''}
    <div style="padding:${o.pad||'10px 12px'};display:flex;flex-direction:column;gap:${o.gap||8}px;flex:1;justify-content:${o.justify||'center'}">${body}</div></div>`;
}
function gTag(t){
  if(!t)return '';
  const bg={BEST:'#c27a2c',MUST:'#a83a1e',SWAP:'#3f6b9a',BUDGET:'#3f7a45',ALT:'#5a5448'}[t]||'#5a5448';
  return `<span style="display:inline-block;background:${bg};color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:3px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.28);letter-spacing:.4px;line-height:1.3">${BP_TAG_TEXT[t]||t}</span>`;
}
function gSlot(src,alt,size,hl){
  return `<div style="width:${size+8}px;height:${size+8}px;background:#2a2724;border:1px solid ${hl?'#c9a24a':'#5b544a'};box-shadow:inset 0 0 0 1px ${G.dark};border-radius:3px;display:flex;align-items:center;justify-content:center;flex-shrink:0">${src?bpImg(src,alt,`width:${size}px;height:${size}px;object-fit:contain`):`<span style="color:${G.dim};font-size:${Math.round(size/2)}px">⬦</span>`}</div>`;
}
function gIcons(items,size,badge){ // items: {src,name,badge?}
  return `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">${items.map(x=>`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:${size+26}px;text-align:center">
    <div style="position:relative">${gSlot(x.src,x.name,size)}${x.badge?bpBadge(x.badge):''}</div>
    <span style="font-size:11px;line-height:1.2;color:#d8d0bf">${bpEsc(x.name)}</span></div>`).join('')}</div>`;
}
// Paragon tree like the in-game "Skill Tree" view: alternating row bands, grey branches,
// purple line along the picked path, dimmed unpicked nodes, octagon frames on the stat rows.
function gTree(W,rowH,N,lbl){
  const rows=bpParagonRows();
  if(!rows.length)return `<div style="color:${G.dim};font-size:12px;text-align:center">Pick a Paragon in Class Progression</div>`;
  const S=Math.min(66,(W-N)/2),H=rows.length*rowH;
  const pos=rows.map((r,ri)=>r.map((nd,i)=>({nd,x:Math.round(W/2+(i-(r.length-1)/2)*S),y:Math.round(ri*rowH+rowH/2)})));
  const seg=(a,b,c,d)=>`M${a} ${b}L${c} ${d}`;
  let gray='',purple='';
  const pick=row=>row.find(p=>p.nd.picked)||(row.length===1?row[0]:null);
  for(let r=0;r<pos.length-1;r++){
    const up=pos[r],dn=pos[r+1],busY=(r+1)*rowH;
    const xs=[...up,...dn].map(p=>p.x);
    gray+=seg(Math.min(...xs),busY,Math.max(...xs),busY);
    up.forEach(p=>gray+=seg(p.x,p.y+N/2,p.x,busY));
    dn.forEach(p=>gray+=seg(p.x,busY,p.x,p.y-N/2));
    const pu=pick(up),pd=pick(dn);
    if(pu&&pd)purple+=seg(pu.x,pu.y+N/2,pu.x,busY)+seg(pu.x,busY,pd.x,busY)+seg(pd.x,busY,pd.x,pd.y-N/2);
  }
  const bands=rows.map((r,i)=>`<div style="position:absolute;left:0;right:0;top:${i*rowH}px;height:${rowH}px;background:${i%2?G.band2:G.band}"></div>`).join('');
  const c=Math.round(N*0.28);
  const oct=`M${c} 0L${N-c} 0L${N} ${c}L${N} ${N-c}L${N-c} ${N}L${c} ${N}L0 ${N-c}L0 ${c}Z`;
  const nodes=pos.flat().map(p=>{
    const nd=p.nd,on=nd.picked,isOct=nd.row==='row3'||nd.row==='row5';
    const band=(rows.findIndex(r=>r.includes(nd))%2)?G.band2:G.band;
    const frame=on?G.lav:'#4a4a3a';
    const img=`<img src="${bpEsc(bpNodeSrc(nd))}" alt="${bpEsc(nd.name)}" style="position:absolute;left:0;top:0;width:${N}px;height:${N}px;image-rendering:pixelated" onerror="this.style.visibility='hidden'">`;
    const dimmer=on?'':`<div style="position:absolute;left:0;top:0;width:${N}px;height:${N}px;background:rgba(12,11,9,.72)"></div>`;
    const octSvg=isOct?`<svg width="${N}" height="${N}" viewBox="0 0 ${N} ${N}" style="position:absolute;left:0;top:0"><path d="M0 0H${N}V${N}H0Z ${oct}" fill="${band}" fill-rule="evenodd"/><path d="${oct}" fill="none" stroke="${frame}" stroke-width="2.5"/></svg>`:'';
    const sq=isOct?'':`border:2px solid ${frame};box-sizing:border-box;`;
    const star=nd.row==='row1'?`<span style="position:absolute;right:-6px;bottom:-7px;color:#f2c14e;font-size:15px;text-shadow:0 0 3px #000,0 0 3px #000">✦</span>`:'';
    const nm=lbl&&on?`<div style="position:absolute;left:-60px;width:${N+120}px;top:${N+3}px;text-align:center;line-height:1"><span style="display:inline-block;font-size:10.5px;font-weight:700;color:#f3eefc;background:#14120f;border:1px solid ${G.pur};border-radius:3px;padding:2px 5px;white-space:nowrap">${bpEsc(nd.name)}</span></div>`:'';
    return `<div title="${bpEsc(nd.name)}" style="position:absolute;left:${p.x-N/2}px;top:${p.y-N/2-(lbl?8:0)}px;width:${N}px;height:${N}px;${sq}${on?`box-shadow:0 0 8px ${G.pur}88;`:''}">${img}${dimmer}${octSvg}${star}${nm}</div>`;
  }).join('');
  return `<div style="position:relative;width:${W}px;height:${H}px;margin:0 auto">${bands}
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;left:0;top:0"><path d="${gray}" stroke="${G.line}" stroke-width="2" fill="none"/><path d="${purple}" stroke="${G.pur}" stroke-width="3" fill="none"/></svg>
    ${nodes}</div>`;
}
// Stretch the tree rows so the 4th Class column has no empty band (it is often the shortest column)
function gFitTree(el){
  const tw=el.querySelector('#g-tree');
  if(!tw||!el.offsetParent&&el.style.display==='none')return;
  const body=tw.parentElement,rows=bpParagonRows().length;
  if(!rows||!body.clientHeight)return;
  const cs=getComputedStyle(body),gap=parseFloat(cs.rowGap||cs.gap)||0,pad=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
  const kids=[...body.children],used=kids.reduce((a,k)=>a+k.offsetHeight,0)+gap*(kids.length-1)+pad;
  const free=body.clientHeight-used;
  if(free<8)return;
  const rowH=Math.min(120,Math.floor(78+free/rows)),N=rowH>=92?50:44;
  tw.innerHTML=gTree(226,rowH,N);
}
// PvP emblem: crossed swords on a round badge (drawn here, not a game asset)
function gSwords(size){
  const c=G.corner,blade='#efe7da',dk='#1a0d08';
  const sword=f=>`<g transform="${f}"><polygon points="7,7 15,9 45,39 39,45 9,15" fill="${blade}" stroke="${dk}" stroke-width="1.5"/><line x1="35" y1="50" x2="50" y2="35" stroke="${c}" stroke-width="5" stroke-linecap="round"/><line x1="45" y1="45" x2="54" y2="54" stroke="#6b3a1f" stroke-width="5" stroke-linecap="round"/><circle cx="56.5" cy="56.5" r="3.5" fill="${c}" stroke="${dk}" stroke-width="1"/></g>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="flex-shrink:0"><circle cx="32" cy="32" r="30" fill="#2a120a" stroke="${c}" stroke-width="3"/>${sword('')}${sword('translate(64,0) scale(-1,1)')}</svg>`;
}
// In-game mode icons (cropped from PapaV's own game screen): icons/ui/Colosseum.png, icons/ui/B.o.V.png
function gModeIcon(n){
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:1px;flex-shrink:0">${bpImg(`icons/ui/${n}.png`,n,'height:58px;width:auto;image-rendering:pixelated')}<span style="font-size:10.5px;font-weight:700;color:#e8dccb;text-shadow:0 1px 0 #000">${n}</span></div>`;
}
// Square card: widen the inner layout until content height ~ width, then scale the whole card down to 1100x1100
function gSquare(el){
  const sq=el.querySelector('#g-sq');
  if(!sq||!el.offsetWidth)return;
  let w=1100;
  for(let i=0;i<10;i++){
    sq.style.width=w+'px';
    const h=sq.offsetHeight;
    if(h<=w+4)break;
    w=Math.round(w+(h-w)*0.55);
  }
  sq.style.width=w+'px';sq.style.minHeight=w+'px';
  gFitTree(el);
  sq.style.transform=w>1100?`scale(${(1100/w).toFixed(5)})`:'';
}
function renderA(){
  const el=document.getElementById('card-a');
  if(!el)return;
  const PVP=bpType()==='PVP';
  Object.assign(G,PVP?{pur:'#ec6a3c',lav:'#ffc29e',corner:'#c98a6f',edge:'#6b3527',barA:'#f28a4f',barB:'#b03a1f'}:{pur:'#8b5cf6',lav:'#cbb6ff',corner:'#b8a47a',edge:'#4a463f',barA:'#b06bff',barB:'#6a1fbf'});
  G_HEAD.purple=PVP?['#a5482f','#7a2b1a','#f6ede2']:['#5f4a8c','#3d2e5e','#f3eefc'];
  el.style.background=PVP?'radial-gradient(ellipse at 50% 0%,#2a120d 0%,#110d0b 55%)':'#100f0d';
  el.style.padding='0';el.style.gap='0';el.style.width='1100px';el.style.height='1100px';el.style.minHeight='0';el.style.overflow='hidden';
  el.style.fontFamily='Inter,system-ui,sans-serif';
  el.style.color=G.txt;
  const chips=bp.chips.split(',').map(c=>c.trim()).filter(Boolean).map(c=>`<span style="padding:3px 10px;background:#2a2724;border:1px solid #5b544a;border-radius:3px;color:#e7d9b5">${bpEsc(c)}</span>`);
  if(bp.ratings.cost>=4)chips.push(`<span style="padding:3px 10px;background:#3a1a16;border:1px solid #7a3a32;border-radius:3px;color:#f6b4a8">Expensive</span>`);
  else if(bp.ratings.cost>0&&bp.ratings.cost<=2)chips.push(`<span style="padding:3px 10px;background:#17301b;border:1px solid #3f6b45;border-radius:3px;color:#a8e0ae">Budget</span>`);

  // Header: old-card style ~TITLE~, centered
  let html=`<div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 0 10px;border-bottom:2px solid ${PVP?'#8c3421':G.edge}">
    ${PVP?`<div style="font-size:12.5px;font-weight:800;letter-spacing:3px;color:#f0a37a;text-shadow:0 1px 0 #000">PVP BLUEPRINT · COLOSSEUM / BOV</div>`:''}
    <div style="display:flex;align-items:center;justify-content:center;gap:16px">${PVP?gModeIcon('Colosseum'):''}<div class="cz" style="font-family:'Cinzel Decorative',Cinzel,serif;font-size:34px;font-weight:900;letter-spacing:1px;line-height:1.1;text-transform:uppercase;text-align:center;text-shadow:0 2px 0 #000">~${bpTitleHtml()}~</div>${PVP?gModeIcon('B.o.V'):''}</div>
    ${chips.length?`<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;font-size:12px;font-weight:600">${chips.join('')}</div>`:''}
    ${(bp.version||bp.patchNote)?`<div style="position:absolute;right:0;top:4px;text-align:right;font-size:11.5px;color:${G.dim};line-height:1.45">${bpEsc(bp.version)}${bp.version&&bp.patchNote?'<br>':''}${bpEsc(bp.patchNote)}</div>`:''}
  </div>`;

  // ── LEFT: hunter ──
  const char=bpVal('c-char');
  const spr=bpSpritePair(118);
  const hunter=gPanel('',`<div style="display:flex;justify-content:center;align-items:flex-end;min-height:${spr?132:0}px">${spr}</div>
    ${char?`<div style="text-align:center;font-size:13px"><span style="color:${G.dim}">Characteristic:</span> <b style="color:#7fd6d0">${bpEsc(char)}</b></div>`:''}`,{grow:0,pad:'12px'});
  const why=bp.oneLine||bpVal('c-desc').trim();
  const whyP=why?gPanel('Description',`<div style="font-size:13px;line-height:1.55">${bpEsc(why)}</div>`):'';
  const path=bpPath();
  const pathItems=path.map((n,i)=>({src:i===3?bpBadgeSrc():bpSkillSrc(n),name:n}));
  const pathRow=`<div style="display:flex;align-items:flex-start;justify-content:center;gap:4px">${pathItems.map((it,i)=>`${i?`<span style="color:#c9a24a;font-size:18px;font-weight:700;padding-top:18px">${i===3?'›':'+'}</span>`:''}<div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:62px;text-align:center">${gSlot(it.src,it.name,46,i===3)}<span style="font-size:10.5px;line-height:1.2;color:#d8d0bf">${bpEsc(it.name)}</span></div>`).join('')}</div>`;
  const pathNotes=path.map((n,i)=>bp.pathNotes[i]&&i>0?`<div><b style="color:#e8e2d4">${bpEsc(n)}:</b> ${bpEsc(bp.pathNotes[i])}</div>`:'').filter(Boolean).join('');
  const pathP=path.length?gPanel('Subclasses',`${pathRow}${pathNotes?`<div style="font-size:12px;line-height:1.45;color:#cfc7b6;display:flex;flex-direction:column;gap:2px">${pathNotes}</div>`:''}`):'';
  const mounts=bpMounts(),gear=bpMountGear();
  const mountP=(mounts.length||gear.length)?gPanel('Pet Mount',`${mounts.length?gIcons(mounts,38):''}${gear.length?`<div style="border-top:1px solid #2f2c27;padding-top:8px">${gIcons(gear.map(g=>({src:g.src,name:g.name||g.slot})),34)}</div>`:''}`):'';
  const traitsP=gPanel('Trait Combo',`<div style="display:flex;justify-content:center">${bpTraitIcons(38)}</div>`);
  const fa=bpFit();
  const fitP=(bp.withTxt||bp.notWith)?`<div style="display:grid;grid-template-columns:${bp.withTxt&&bp.notWith?'1fr 1fr':'1fr'};gap:12px">
    ${bp.withTxt?gPanel(`${fa.pvp?fa.ok:'Pairs well with'}${fa.pvp?`<span style="font-weight:400;font-size:11px;opacity:.8">${fa.okSub}</span>`:''}`,`<div style="font-size:12.5px;line-height:1.45">${bpEsc(bp.withTxt)}</div>`,{color:fa.pvp?'blue':'green',grow:0}):''}
    ${bp.notWith?gPanel(`${fa.pvp?fa.bad:'Avoid'}${fa.pvp?`<span style="font-weight:400;font-size:11px;opacity:.8">${fa.badSub}</span>`:''}`,`<div style="font-size:12.5px;line-height:1.45">${bpEsc(bp.notWith)}</div>`,{color:'red',grow:0}):''}</div>`:'';
  const left=`<div style="display:flex;flex-direction:column;gap:12px;min-width:0">${hunter}${whyP}${pathP}${mountP}${traitsP}</div>`;

  // ── MIDDLE: 4th class ──
  const badge=bpBadgeSrc();
  const tree=gTree(226,78,44);
  const mid=gPanel('4th Class',`<div style="display:flex;flex-direction:column;align-items:center;gap:6px">
      ${badge?gSlot(badge,classPick.paragon,62,true):''}
      <div style="font-size:16px;font-weight:700;color:#7fd6d0">${bpEsc(classPick.paragon||'')}</div>
      <div style="font-size:11.5px;color:${G.dim};text-align:center;line-height:1.4">Unlock all skills first (lv 5)<br><span style="color:#f2c14e">✦</span> Prio max level</div></div>
    <div id="g-tree" style="margin:6px -12px 0">${tree}</div>
    ${bp.treeNote?`<div style="font-size:11.5px;line-height:1.45;color:#cfc7b6;border-top:1px solid #2f2c27;padding-top:8px">${bpEsc(bp.treeNote)}</div>`:''}`,{justify:'space-between'});

  // ── RIGHT: equipment + runes/virtue + stats ──
  const setsHtml=sets.filter(s=>s.slots.length).map(s=>gPanel(`<span>${bpEsc(s.lbl)}</span>${gTag(s.tag)}`,
    `<div style="display:grid;grid-template-columns:repeat(${Math.max(3,s.slots.length)},minmax(0,1fr));gap:10px">${s.slots.map(sl=>`<div style="display:flex;flex-direction:column;gap:5px;align-items:center;text-align:center">
      ${gSlot(sl.img,sl.n,58,sl.tag==='MUST')}
      <b style="font-size:12px;line-height:1.25">${bpEsc(sl.n)}</b>${gTag(sl.tag)}
      ${sl.why?`<span style="font-size:11px;color:${G.dim};line-height:1.35">${bpEsc(sl.why)}</span>`:''}</div>`).join('')}</div>`,{grow:0})).join('');
  const runes=bpRuneSrcs(),virt=bpVirtueIcons(38);
  const runeP=runes.length?gPanel('Skill Rune',`<div style="display:flex;justify-content:center;gap:10px">${runes.map(r=>gSlot(r,'Rune',42)).join('')}</div><div style="font-size:11px;color:${G.dim};text-align:center">Weapon skill temper</div>`):'';
  const virtP=virt?gPanel('Virtue',`<div style="display:flex;justify-content:center">${virt}</div>`):'';
  const rvRow=(runeP||virtP)?`<div style="display:grid;grid-template-columns:${runeP&&virtP?'1fr 1.5fr':'1fr'};gap:12px">${runeP}${virtP}</div>`:'';
  const caps=statCaps.filter(s=>s.n),prio=statPriority.filter(s=>s.n);
  const bar=(w,a,b)=>`<div style="height:11px;background:#2b2826;border:1px solid ${G.dark};border-radius:2px;overflow:hidden"><div style="width:${w}%;height:100%;background:linear-gradient(180deg,${a},${b})"></div></div>`;
  const val=(main,sub)=>`<span style="text-align:right;font-weight:700">${main}${sub?`<br><span style="font-size:10.5px;font-weight:400;color:${G.dim}">${sub}</span>`:''}</span>`;
  // Dec 15: compact pips (1 pip = 1 gear piece with that line), count in bright text
  const cnt=s=>`<b style="color:#fff;font-size:13px">${s.lines?s.lines+'×':''}</b>`;
  const pv=(t,c)=>`<b style="text-align:right;color:${c?'#f2d38a':'#fff'};white-space:nowrap">${t}</b>`;
  const statRows=[
    ...caps.map(s=>`<span>${bpEsc(s.n)}</span>${cnt(s)}${bpPips(s.lines,1,16,3)}${pv(`${bpEsc(s.v||'~')} cap`,1)}`),
    ...prio.map(s=>`<span>${bpEsc(s.n)}</span>${cnt(s)}${bpPips(s.lines,0,16,3)}${pv(bpEsc(bpStatVal(s)||'rest'),0)}`),
  ].join('');
  const statsP=(caps.length||prio.length)?gPanel(`<span>Stat Lines</span><span style="font-weight:400;font-size:11px;opacity:.8">caps first, then top to bottom</span>`,
    `<div style="display:grid;grid-template-columns:minmax(0,1fr) 26px auto 78px;gap:8px 10px;align-items:center;align-content:space-evenly;flex:1;font-size:13.5px">${statRows}</div>
    ${bp.statNote?`<div style="font-size:11.5px;color:${G.dim};line-height:1.45">${bpEsc(bp.statNote)}</div>`:''}
    ${bp.hellfire?`<div style="font-size:12px;line-height:1.45;color:#cfc7b6;border-top:1px solid #2f2c27;padding-top:8px"><b style="color:#f2c14e">Hellfire Tempering:</b> ${bpEsc(bp.hellfire)}</div>`:''}`,{grow:1}):'';
  const right=`<div style="display:flex;flex-direction:column;gap:12px;min-width:0">${setsHtml||gPanel('Equipment',`<div style="font-size:12px;color:${G.dim}">Add items under Equipment Sets.</div>`)}${rvRow}${statsP}${fitP}</div>`;

  html+=`<div style="display:grid;grid-template-columns:318px 252px minmax(0,1fr);gap:14px;flex:1;align-items:stretch">${left}${mid}${right}</div>`;
  const credit=bpCredit();
  if(bp.footNote||credit)html+=`<div style="display:flex;justify-content:space-between;gap:16px;font-size:11.5px;color:#8a8294"><span>${bpEsc(bp.footNote)}</span><span>${bpEsc(credit)}</span></div>`;
  el.innerHTML=`<div id="g-sq" style="width:1100px;padding:22px 26px;display:flex;flex-direction:column;gap:14px;transform-origin:0 0;box-sizing:border-box">${html}</div>`;
  gSquare(el);
}

// ── Panel: paragon tree picks (under Class Progression) ──
function renderBpTreeCtrl(){
  const box=document.getElementById('bp-tree-ctrl');
  if(!box)return;
  const rows=bpParagonRows();
  if(!rows.length){box.innerHTML='';return;}
  box.innerHTML=`<lbl>PARAGON TREE PICKS</lbl><div class="bp-sub">${rows.map((r,i)=>`<div class="bp-tree-row"><span class="bp-tree-n">${i===0?'Start':i===rows.length-1?'Last':'Row '+(i+1)}</span><div class="bp-tree-opts">${r.map(nd=>{
    const safe=nd.name.replace(/'/g,"\\'");
    return `<button type="button" class="bp-chip ${nd.picked?'on':''}" ${nd.fixed?'disabled':`onclick="chooseParagonSkill('${nd.row}','${safe}')"`}><img src="${bpEsc(bpNodeSrc(nd))}" alt="" onerror="this.remove()">${bpEsc(nd.name)}</button>`;
  }).join('')}</div></div>`).join('')}</div>
  <div class="bp-hint">Click again to un-pick. Single-option rows still need a click to count as taken.</div>`;
}

// ── Panel: mount, mount gear, runes, virtue (these used to be clickable only on the old card) ──
let bpAnchor=null;
function bpPick(slot,btn){bpAnchor=btn;up(slot);}
function bpSlotImg(slot){return document.querySelector(`#card [onclick="up('${slot}')"] img`)?.getAttribute('src')||null;}
function renderBpMrvCtrl(){
  const box=document.getElementById('bp-mrv-ctrl');
  if(!box)return;
  const slot=(id,label,name)=>{
    const src=bpSlotImg(id);
    const pkCls=id.startsWith('rn')?'rune-ms':'mount-ms'; // these classes stop the picker's click-outside handler closing it straight away
    return `<button type="button" class="bp-slot ${pkCls} ${name||src?'set':''}" onclick="bpPick('${id}',this)">
      <span class="bp-slot-ic">${src?`<img src="${bpEsc(src)}" alt="">`:'+'}</span>
      <span class="bp-slot-t"><span class="bp-slot-l">${label}</span><span class="bp-slot-v">${bpEsc(name||'Choose')}</span></span></button>`;
  };
  const vNames=Object.keys(virtueCounts).filter(n=>virtueCounts[n]>0);
  box.innerHTML=`
    <div><lbl>MOUNT</lbl><div class="bp-slots">
      ${slot('m0','Skill',mountSlotPicked.m0)}${slot('m1','Trait',mountSlotPicked.m1)}${slot('m2','Optional',mountSlotPicked.m2)}
    </div></div>
    <div><lbl>MOUNT GEAR</lbl><div class="bp-slots">
      ${slot('st0','Horseshoe',mountEquipPicked.st0)}${slot('st1','Saddle',mountEquipPicked.st1)}${slot('st2','Rein',mountEquipPicked.st2)}
    </div></div>
    <div><lbl>SKILL RUNES</lbl><div class="bp-slots bp-slots-2">
      ${slot('rn0','Priority',bpSlotImg('rn0')?'Set':'')}${slot('rn1','Alternative',bpSlotImg('rn1')?'Set':'')}
    </div>${subs.length?'':'<div class="bp-hint">Pick a class first: runes use your class icons.</div>'}</div>
    <div><lbl>VIRTUE (${virtueTotal()}/${VIRTUE_MAX_SLOTS})</lbl><div class="bp-slots bp-slots-2">
      ${vNames.map(n=>`<button type="button" class="bp-slot set virtue-ms" onclick="openVirtueEdit('${n}',this)"><span class="bp-slot-ic">${virtueImgs[n]?`<img src="${bpEsc(virtueImgs[n])}" alt="">`:'⬦'}</span><span class="bp-slot-t"><span class="bp-slot-l">${virtueCounts[n]}x</span><span class="bp-slot-v">${n}</span></span></button>`).join('')}
      ${virtueTotal()<VIRTUE_MAX_SLOTS?`<button type="button" class="bp-slot virtue-ms" onclick="openVirtueAdd(this)"><span class="bp-slot-ic">+</span><span class="bp-slot-t"><span class="bp-slot-v">Add virtue</span></span></button>`:''}
    </div></div>`;
}

// Keep floating pickers next to the button that opened them and inside the window
function bpPlace(id,anchor){
  const pk=document.getElementById(id);
  if(!pk||pk.style.display==='none')return;
  const r=(anchor||bpAnchor)?.getBoundingClientRect();
  const w=pk.offsetWidth,h=pk.offsetHeight;
  if(r&&r.width){
    pk.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
    pk.style.top=(r.bottom+6+h>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+'px';
  }
}
(function bpWrapPickers(){
  const wrap=(fn,id,argAnchor)=>{const orig=window[fn];window[fn]=function(){orig.apply(this,arguments);bpPlace(id,argAnchor!=null?arguments[argAnchor]:null);};};
  wrap('openMountPicker','mount-picker');
  wrap('openRunePicker','rune-picker');
  wrap('openSetItemPicker','item-picker',2);
  wrap('openVirtueAdd','virtue-picker',0);
  wrap('openVirtueEdit','virtue-edit-picker',1);
  // the item picker grows when you choose a category: re-fit it
  const oc=window.chooseItemCategory;window.chooseItemCategory=function(c){oc(c);bpPlace('item-picker',bpItemAnchor);};
  const os=window.openSetItemPicker;window.openSetItemPicker=function(si,li,btn){bpItemAnchor=btn;os(si,li,btn);};
})();
var bpItemAnchor=null;

// ── Quick Guide in game style ("mix", Dec 14, 2026): game skin + stat bars + framed paragon chain, fitted to 1080x1350 ──
(function(){
  const css=`
  #card-qg{background:#100f0d;color:#ece4d2;font-family:Inter,system-ui,sans-serif}
  #card-qg.qg-pvp{background:radial-gradient(ellipse at 50% 0%,#2a120d 0%,#110d0b 55%)}
  #card-qg .sec{gap:0;position:relative}
  #card-qg .sec-h{position:relative;font-family:Inter,system-ui,sans-serif;font-size:15px;letter-spacing:.3px;color:#f3eefc;background:linear-gradient(180deg,#5f4a8c,#3d2e5e);padding:6px 14px;border:2px solid #4a463f;border-bottom:1px solid #0c0b0a;border-radius:3px 3px 0 0;text-shadow:0 1px 0 #000;box-shadow:0 0 0 1px #0c0b0a}
  #card-qg.qg-pvp .sec-h{background:linear-gradient(180deg,#a5482f,#7a2b1a);color:#f6ede2;border-color:#6b3527}
  #card-qg .sec>:not(.sec-h){flex:1;background:#1b1a17;border:2px solid #4a463f;border-top:0;border-radius:0 0 3px 3px;padding:12px;box-shadow:0 0 0 1px #0c0b0a}
  #card-qg.qg-pvp .sec>:not(.sec-h){border-color:#6b3527}
  #card-qg .sec-h::before,#card-qg .sec-h::after,#card-qg .sec::before,#card-qg .sec::after{content:'';position:absolute;width:9px;height:9px;border-color:#b8a47a;border-style:solid;z-index:2}
  #card-qg.qg-pvp .sec-h::before,#card-qg.qg-pvp .sec-h::after,#card-qg.qg-pvp .sec::before,#card-qg.qg-pvp .sec::after{border-color:#c98a6f}
  #card-qg .sec-h::before{left:-4px;top:-4px;border-width:2px 0 0 2px}
  #card-qg .sec-h::after{right:-4px;top:-4px;border-width:2px 2px 0 0}
  #card-qg .sec::before{left:-2px;bottom:-2px;border-width:0 0 2px 2px}
  #card-qg .sec::after{right:-2px;bottom:-2px;border-width:0 2px 2px 0}
  #card-qg .sec .panel{background:transparent;border-radius:0}
  #card-qg .sec>div>.panel{background:#22201c;border:1px solid #3a362f;border-radius:3px}
  #card-qg .tile{background:#22201c;border:1px solid #3a362f;border-radius:3px}
  #card-qg .tile.par{background:#262019;border:1px solid #c9a24a}
  #card-qg.qg-pvp .tile.par{border-color:#c98a6f}
  #card-qg .tile img,#card-qg .it img{background:#2a2724;border:1px solid #5b544a;padding:4px;border-radius:3px;box-sizing:content-box}
  #card-qg .tag{display:inline-block;color:#fff!important;padding:2px 6px;border-radius:3px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.28);background:#5a5448}
  #card-qg .tag-BEST{background:#c27a2c}#card-qg .tag-MUST{background:#a83a1e}#card-qg .tag-SWAP{background:#3f6b9a}#card-qg .tag-BUDGET{background:#3f7a45}
  #card-qg .pill{background:#2a2724;border:1px solid #5b544a;color:#e7d9b5;border-radius:3px}
  #card-qg .pill.cost{background:#3a1a16;border-color:#7a3a32;color:#f6b4a8}
  #card-qg>.panel,#card-qg>div>.panel{background:#1b1a17!important;border:2px solid #4a463f;border-radius:3px;box-shadow:0 0 0 1px #0c0b0a}
  #card-qg.qg-pvp>.panel,#card-qg.qg-pvp>div>.panel{border-color:#6b3527}
  #card-qg .qg-fit>div{border:2px solid #4a463f;border-radius:3px!important;box-shadow:0 0 0 1px #0c0b0a}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);


  // Fit to exactly 1080x1350: widen the inner layout until height ~ 1.25 x width, then scale down
  function qgFit(el){
    if(!el.offsetWidth)return;
    const cs=getComputedStyle(el);
    const inner=document.createElement('div');
    inner.style.cssText=`width:1080px;padding:36px 40px;display:flex;flex-direction:column;gap:18px;box-sizing:border-box;transform-origin:0 0`;
    while(el.firstChild)inner.appendChild(el.firstChild);
    el.appendChild(inner);
    el.style.padding='0';el.style.height='1350px';el.style.minHeight='0';el.style.overflow='hidden';
    let w=1080;
    for(let i=0;i<10;i++){inner.style.width=w+'px';const h=inner.offsetHeight;if(h<=w*1.25+4)break;w=Math.round(w+(h/1.25-w)*0.6);}
    inner.style.width=w+'px';inner.style.minHeight=Math.round(w*1.25)+'px';
    inner.style.transform=w>1080?`scale(${(1080/w).toFixed(5)})`:'';
  }
  const orig=window.renderQG;
  window.renderQG=function(){
    orig();
    const el=document.getElementById('card-qg');if(!el)return;
    const pvp=bpType()==='PVP';
    el.classList.toggle('qg-pvp',pvp);
    const kids=[...el.children];
    // team-fit row = the 2-column grid right after the paragon section
    kids.forEach(k=>{if(k.style&&k.style.gridTemplateColumns&&k.querySelector('b')&&/Team up|Pairs well|Countered|Avoid/.test(k.textContent))k.classList.add('qg-fit');});
    // PvP: mode banner + in-game icons under the title
    if(pvp){
      const head=kids[0],textCol=head&&head.children[1];
      if(textCol&&!textCol.querySelector('.qg-mode')){
        const row=document.createElement('div');row.className='qg-mode';
        row.style.cssText='display:flex;align-items:center;gap:10px;margin-top:4px;font-size:12.5px;font-weight:800;letter-spacing:2px;color:#f0a37a';
        row.innerHTML=`${bpImg('icons/ui/Colosseum.png','Colosseum','height:34px;width:auto;image-rendering:pixelated')}${bpImg('icons/ui/B.o.V.png','B.o.V','height:34px;width:auto;image-rendering:pixelated')}<span>COLOSSEUM / BOV</span>`;
        textCol.appendChild(row);
      }
    }
    
    const accent=pvp?'#ec6a3c':'#8b5cf6',lav=pvp?'#ffc29e':'#cbb6ff',barA=pvp?'#f28a4f':'#b06bff',barB=pvp?'#b03a1f':'#6a1fbf';
    const secBy=t=>[...el.querySelectorAll('.sec')].find(s=>s.querySelector('.sec-h')?.textContent.includes(t));
    // Stat bars
    const ss=secBy('Stat priority');
    if(ss){
      const caps=statCaps.filter(s=>s.n),prio=statPriority.filter(s=>s.n);
      const bar=(w,a,b)=>`<div style="height:10px;background:#2b2826;border:1px solid #0c0b0a;border-radius:2px;overflow:hidden"><div style="width:${w}%;height:100%;background:linear-gradient(180deg,${a},${b})"></div></div>`;
      const row=(n,w,a,b,v,sub)=>`<span>${bpEsc(n)}</span>${bar(w,a,b)}<span style="text-align:right"><b>${v}</b>${sub?` <span style="font-size:11px;color:#a39b8a">${sub}</span>`:''}</span>`;
      const rows=[...caps.map(s=>row(s.n,100,'#f0c55a','#a77a17',`${bpEsc(s.v||'~')} cap`,s.lines?`(${s.lines})`:'')),
                  ...prio.map((s,i)=>row(s.n,s.lines?Math.min(100,s.lines/8*100):Math.max(25,85-i*15),barA,barB,bpEsc(bpStatVal(s)||'rest'),s.lines?`(${s.lines})`:''))].join('');
      ss.lastElementChild.innerHTML=`<div style="display:grid;grid-template-columns:118px minmax(0,1fr) 92px;gap:6px 10px;align-items:center;font-size:13px">${rows}</div>${bp.statNote?`<div style="font-size:11.5px;color:#a39b8a;line-height:1.4;margin-top:6px">${bpEsc(bp.statNote)}</div>`:''}`;
    }
    // Paragon path with game node frames + connectors
    const ps=secBy('Paragon picks');
    if(ps){
      const picks=bpParagonRows().flat().filter(nd=>nd.picked);
      const node=(nd,i)=>`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;text-align:center"><div style="position:relative;width:46px;height:46px;border:2px solid ${lav};box-shadow:0 0 8px ${accent}88">${bpImg(bpNodeSrc(nd),nd.name,'width:42px;height:42px;image-rendering:pixelated;display:block')}${i===0?`<span style="position:absolute;right:-7px;bottom:-8px;color:#f2c14e;font-size:15px;text-shadow:0 0 3px #000">✦</span>`:''}</div><span style="font-size:11px;line-height:1.2;color:#d8d0bf">${bpEsc(nd.name)}</span></div>`;
      const line=`<div style="flex:1;height:3px;background:${accent};margin-top:23px;min-width:10px"></div>`;
      if(true){
        const sep=`<span style="color:${accent};font-size:20px;font-weight:700;padding:0 2px">›</span>`;
        const chip=(nd,i)=>`<div style="display:flex;align-items:center;gap:7px"><div style="position:relative;width:38px;height:38px;border:2px solid ${lav};box-shadow:0 0 6px ${accent}88;flex-shrink:0">${bpImg(bpNodeSrc(nd),nd.name,'width:34px;height:34px;image-rendering:pixelated;display:block')}${i===0?`<span style="position:absolute;right:-7px;bottom:-8px;color:#f2c14e;font-size:14px;text-shadow:0 0 3px #000">✦</span>`:''}</div><span style="font-size:13px${i===picks.length-1?';font-weight:700':''}">${bpEsc(nd.name)}</span></div>`;
        ps.lastElementChild.innerHTML=`<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 6px">${picks.map((nd,i)=>(i?sep:'')+chip(nd,i)).join('')}</div>`;
      } else ps.lastElementChild.innerHTML=`<div style="display:flex;align-items:flex-start">${picks.map((nd,i)=>(i?line:'')+node(nd,i)).join('')}</div>`;
    }
    qgFit(el);
  };
})();

// ── Dec 15, 2026: guild feedback round 1 ──
// Pips instead of stat bars (1 pip = 1 gear piece with that line), stage tags per item,
// and Field Manual v2 as the real layout. FM planner data lives in the build JSON (bp.plan),
// so every card can carry its own gear planner, target stats and mistakes. Quick Guide retired.
(function(){
  const _def=bpDefaults;
  bpDefaults=function(){const d=_def();d.plan={src:'',slots:[],targets:[],mistakes:[]};return d;};
  bp.plan=bp.plan||{src:'',slots:[],targets:[],mistakes:[]};
})();

// n filled pips out of 8; cap = gold (stop at the cap), else theme purple / PvP orange
function bpPips(n,cap,sz,gap){
  sz=sz||16;gap=gap==null?4:gap;n=Math.max(0,Math.min(8,+n||0));
  const on=cap?['#e0a93a','#ffd57a']:[G.barA||'#9b7be0',G.lav||'#c9b6f5'];
  let h='';for(let i=0;i<8;i++)h+=`<span style="display:inline-block;width:${sz}px;height:${sz}px;border-radius:3px;box-sizing:border-box;${i<n?`background:${on[0]};border:1px solid ${on[1]}`:'background:#2e2c28;border:1px solid #4a4740'}"></span>`;
  return `<span style="display:inline-flex;gap:${gap}px">${h}</span>`;
}

function bpPipsW(n,cap,h){
  n=Math.max(0,Math.min(8,+n||0));const on=cap?['#e0a93a','#ffd57a']:[G.barA||'#9b7be0',G.lav||'#c9b6f5'];
  let x='';for(let i=0;i<8;i++)x+=`<span style="flex:1;height:${h||18}px;border-radius:3px;box-sizing:border-box;${i<n?`background:${on[0]};border:1px solid ${on[1]}`:'background:#2e2c28;border:1px solid #4a4740'}"></span>`;
  return `<span style="display:flex;gap:5px;width:100%">${x}</span>`;
}
// Where an item comes from (PapaV, Dec 15, 2026). Blank = unknown (no tag shown).
const BP_STAGE_FIXED={"Dragon Lord's Crown":'Ax21+','Red Diadem':'PvP shop · 5v5','Blue Diadem':'PvP shop · 5v5',"Chaos' Belt":'Jealous Wisdom Tooth','Supreme Chaos\' Belt':'Jealous Wisdom Tooth','Supreme Abyssal Spear':'Ax21+'};
function bpStage(name,slot){
  if(!name)return '';
  const n=String(name).replace(/^Supreme /,'');
  if(BP_STAGE_FIXED[name])return BP_STAGE_FIXED[name];
  if(BP_STAGE_FIXED[n])return BP_STAGE_FIXED[n];
  if(/^(Truthful )?Glacial /.test(n))return 'Valiant WB · Yeti King';
  if(/^(Truthful )?Blaze /.test(n))return 'Valiant WB · Lava Dragon';
  if(/^(Truthful )?Venom /.test(n))return 'World Boss · Hydra';
  if(/^(Poseidon's Spear|Ares' Sword|Artemis' Bow|Helio's Hammer|Uranus' Staff|Omega )/.test(n))return 'PvP shop · 5v5';
  const u=(typeof ITEM_UNIQUE!=='undefined'?ITEM_UNIQUE:[]).find(x=>x.n===n);
  if(u){const tr=/^Truthful /.test(n),s=u.s;
    if(/Armor|Gloves|Boots/.test(s))return tr?'Ax1+':'Cx1+';
    if(/Necklace|Ring/.test(s))return tr?'Ax11+':'Cx11+';
    if(/Hat|Belt/.test(s))return tr?'Ax21+':'Cx21+';}
  if(/Abyssal/.test(n)){
    const s=slot||n;
    if(/Weapon|Spear|Sword|Staff|Bow|Hammer|Scythe/.test(s))return 'Ax21+';
    if(/Necklace|Ring/.test(s))return 'Ax11+';
    if(/Armor|Gloves|Boots/.test(s))return 'Ax1+';
    if(/Helmet|Hat/.test(s))return 'Dungeon · Field Boss';
    if(/Belt/.test(s))return 'Fang 100% · Jealous WT';
  }
  return '';
}
const bpStageTag=(t,sz)=>t?`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:3px;background:#173230;border:1px solid #3f8f86;color:#9fe6dc;font-size:${sz||10.5}px;font-weight:700;white-space:nowrap">⌖ ${bpEsc(t)}</span>`:'';

// ── C: FIELD MANUAL v2 (1600 × 1200) ──
(function(){
  const CH={Primate:'#a67cff',Racial:'#a67cff',Demon:'#a67cff','Crit Dmg':'#ee6a42',ATK:'#e0b040','ATK SPD':'#3fc0b0',Crit:'#f0d35a',Evasion:'#62c062',Lifesteal:'#e04a5e',MS:'#5a9cf0',HP:'#e07ab0','Boss Dmg':'#c45ad8','ATK/DEF/HP':'#e07ab0','Demon Lord':'#ffffff','Ignore DEF':'#7fa8c9','Monster dmg':'#a67cff'};
  const chip=t=>{if(t[0]==='!')return `<div style="display:flex;align-items:center;gap:6px;padding:3px 7px;border:1px solid #d8a23e;background:linear-gradient(90deg,#d8a23e40,#d8a23e14);border-radius:3px;font-size:11.5px;font-weight:700;color:#ffe2a3;white-space:nowrap"><span style="color:#f2c14e">★</span><span style="overflow:hidden;text-overflow:ellipsis">${bpEsc(t.slice(1))}</span></div>`;
    const opt=t.endsWith('*'),n=opt?t.slice(0,-1):t,c=CH[n]||CH[Object.keys(CH).sort((x,y)=>y.length-x.length).find(k=>n.startsWith(k))]||'#a39b8a';
    return `<div style="display:flex;align-items:center;gap:6px;padding:3px 7px;border:1px ${opt?'dashed':'solid'} ${c}88;background:${c}1f;border-radius:3px;font-size:11.5px;font-weight:600;color:#efe6d4;white-space:nowrap"><span style="width:7px;height:7px;border-radius:50%;background:${c};flex-shrink:0"></span>${bpEsc(n)}${opt?'<span style="font-weight:400;color:#a39b8a;margin-left:auto">option</span>':''}</div>`;};
  function findImg(name,slot){
    if(name==='Abyssal'||/^(Supreme )?Abyssal /.test(name)){
      const nm=name==='Abyssal'?`Abyssal ${slot}`:name;
      const hit=(ITEM_BOSS.abyss||[]).find(x=>x.n===nm||x.n==='Supreme '+nm);
      if(hit)return `icons/items/boss/abyss/${hit.n}.png`;
    }
    for(const s of sets)for(const sl of s.slots)if(sl.n===name&&sl.img)return sl.img;
    if(typeof ITEM_UNIQUE!=='undefined'&&ITEM_UNIQUE.some(x=>x.n===name))return `icons/items/unique/${name}.png`;
    return null;}
  function fitRatio(el,ratio){
    const inner=el.querySelector('#fm-in');if(!inner||!el.offsetWidth)return;
    let w=1600;for(let i=0;i<10;i++){inner.style.width=w+'px';const h=inner.offsetHeight;if(h<=w*ratio+4)break;w=Math.round(w+(h/ratio-w)*0.6);}
    inner.style.width=w+'px';
    const tw=el.querySelector('#g-tree'),rows=bpParagonRows().length,free=Math.round(w*ratio)-inner.offsetHeight;
    if(tw&&rows&&free>8){const rowH=Math.min(124,84+Math.floor(free/rows));tw.innerHTML=gTree(276,rowH,rowH>=100?50:46,true);tw.dataset.rowh=rowH;}
    inner.style.minHeight=Math.round(w*ratio)+'px';
    if(tw&&rows){ // grow the tree into any empty space left in the 4th Class panel
      let rowH=parseFloat(tw.dataset.rowh||84);
      for(let k=0;k<3;k++){
        const body=tw.parentElement,cs=getComputedStyle(body);
        const used=[...body.children].reduce((a,c)=>a+c.offsetHeight,0)+(body.children.length-1)*parseFloat(cs.rowGap||0)+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
        const free=body.clientHeight-used;if(free<6)break;
        rowH=Math.min(150,rowH+free/rows);tw.dataset.rowh=rowH;tw.innerHTML=gTree(276,rowH,Math.min(60,Math.round(rowH*0.5)),true);
      }
    }
    const h=inner.offsetHeight;if(h>w*ratio+4){inner.style.transform=`scale(${(1200/h).toFixed(5)})`;inner.style.marginLeft=Math.round((1600-w*1200/h)/2)+'px';return;}
    inner.style.transform=w>1600?`scale(${(1600/w).toFixed(5)})`:'';
  }
  window.renderFM=function(){
    const el=document.getElementById('card-fm');if(!el)return;
    const PVP=bpType()==='PVP';
    Object.assign(G,PVP?{pur:'#ec6a3c',lav:'#ffc29e',corner:'#c98a6f',edge:'#6b3527',barA:'#f28a4f',barB:'#b03a1f'}:{pur:'#8b5cf6',lav:'#cbb6ff',corner:'#b8a47a',edge:'#4a463f',barA:'#9b7be0',barB:'#6a1fbf'});
    G_HEAD.purple=PVP?['#a5482f','#7a2b1a','#f6ede2']:['#5f4a8c','#3d2e5e','#f3eefc'];
    const RATIO=0.75;
    el.style.cssText+=`;background:${PVP?'radial-gradient(ellipse at 50% 0%,#2a120d 0%,#110d0b 55%)':'#100f0d'};padding:0;gap:0;width:1600px;height:${1600*RATIO}px;min-height:0;overflow:hidden;color:${G.txt};font-family:Inter,system-ui,sans-serif`;
    const plan=bp.plan||{},slotsP=plan.slots||[];
    const chips=bp.chips.split(',').map(c=>c.trim()).filter(Boolean).map(c=>`<span style="padding:3px 10px;background:#2a2724;border:1px solid #5b544a;border-radius:3px;color:#e7d9b5">${bpEsc(c)}</span>`);
    let html=`<div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:4px 0 10px;border-bottom:2px solid ${PVP?'#8c3421':G.edge}">
      ${PVP?`<div style="font-size:12.5px;font-weight:800;letter-spacing:3px;color:#f0a37a">PVP FIELD MANUAL · COLOSSEUM / BOV</div>`:`<div style="font-size:12.5px;font-weight:800;letter-spacing:3px;color:#cbb6ff">PVE FIELD MANUAL</div>`}
      <div style="display:flex;align-items:center;gap:16px">${PVP?gModeIcon('Colosseum'):''}<div class="cz" style="font-family:'Cinzel Decorative',Cinzel,serif;font-size:36px;font-weight:900;text-transform:uppercase;text-shadow:0 2px 0 #000">~${bpTitleHtml()}~</div>${PVP?gModeIcon('B.o.V'):''}</div>
      ${chips.length?`<div style="display:flex;gap:8px;font-size:12px;font-weight:600">${chips.join('')}</div>`:''}
      ${bp.version?`<div style="position:absolute;right:0;top:4px;font-size:11.5px;color:${G.dim};text-align:right">${bpEsc(bp.version)}<br>${bpEsc(bp.patchNote)}</div>`:''}
    </div>`;
    const char=bpVal('c-char'),spr=bpSpritePair(100),path=bpPath();
    const pathRow=`<div style="display:flex;align-items:flex-start;justify-content:center;gap:4px">${path.map((n,i)=>`${i?`<span style="color:#c9a24a;font-size:18px;font-weight:700;padding-top:16px">${i===3?'›':'+'}</span>`:''}<div style="display:flex;flex-direction:column;align-items:center;gap:3px;width:60px;text-align:center">${gSlot(i===3?bpBadgeSrc():bpSkillSrc(n),n,42,i===3)}<span style="font-size:10.5px;color:#d8d0bf">${bpEsc(n)}</span></div>`).join('')}</div>`;
    const why=bp.oneLine||'';
    const left=`<div style="display:flex;flex-direction:column;gap:12px;min-width:0">
      ${gPanel('',`<div style="display:flex;justify-content:center">${spr}</div>${char?`<div style="text-align:center;font-size:13px"><span style="color:${G.dim}">Characteristic:</span> <b style="color:#7fd6d0">${bpEsc(char)}</b></div>`:''}`,{grow:0})}
      ${why?gPanel('Description',`<div style="font-size:13px;line-height:1.5">${bpEsc(why)}</div>`,{grow:0}):''}
      ${gPanel('Subclasses',pathRow,{grow:0})}
      ${gPanel('Pet Mount',(()=>{const it=(x,z,w,fs)=>`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:${w}px;text-align:center">${gSlot(x.src,x.name,z)}<span style="font-size:${fs}px;line-height:1.2;color:#d8d0bf">${bpEsc(x.name)}</span></div>`;
        const mg=bpMountGear();
        return `<div style="font-size:11px;color:${G.dim};text-align:center">Mount skills</div><div style="display:flex;justify-content:center;align-items:flex-start;gap:18px">${bpMounts().map(x=>it(x,52,90,12)).join('')}</div>${mg.length?`<div style="font-size:11px;color:${G.dim};text-align:center;border-top:1px solid #2f2c27;padding-top:8px">Mount equips</div><div style="display:flex;justify-content:center;align-items:flex-start;gap:8px">${mg.map(g=>it({src:g.src,name:(g.name||'')+(g.slot?` ${g.slot}`:'')},40,78,10.5)).join('')}</div>`:''}`;})(),{justify:'space-evenly',gap:6})}
      ${gPanel('Trait Combo',`<div style="display:flex;justify-content:center">${bpTraitIcons(40).replace('flex-wrap:wrap','flex-wrap:nowrap;justify-content:center')}</div>`,{grow:0})}</div>`;
    const mid=gPanel('4th Class',`<div style="display:flex;flex-direction:column;align-items:center;gap:4px">${bpBadgeSrc()?gSlot(bpBadgeSrc(),'',96,true):''}<div style="font-size:18px;font-weight:800;color:#7fd6d0">${bpEsc(classPick.paragon||'')}</div><div style="font-size:11px;color:${G.dim}">Unlock all (lv 5) · <span style="color:#f2c14e">✦</span> max first</div></div><div id="g-tree" style="margin:4px -12px 0">${gTree(276,84,44,true)}</div>${bp.treeNote?`<div style="font-size:11px;line-height:1.4;color:#cfc7b6;border-top:1px solid #2f2c27;padding-top:6px">${bpEsc(bp.treeNote)}</div>`:''}`,{justify:'space-between'});
    const setsHtml=sets.filter(s=>s.slots.length).map(s=>gPanel(`<span>${bpEsc(s.lbl)}</span>${gTag(s.tag)}`,`<div style="display:grid;grid-template-columns:repeat(${Math.max(3,s.slots.length)},minmax(0,1fr));gap:10px">${s.slots.map(sl=>`<div style="display:flex;flex-direction:column;gap:4px;align-items:center;text-align:center">${gSlot(sl.img,sl.n,50,sl.tag==='MUST')}<b style="font-size:12px">${bpEsc(sl.n)}</b><div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center">${gTag(sl.tag)}${bpStageTag(bpStage(sl.n,sl.s))}</div>${sl.why?`<span style="font-size:10.5px;color:${G.dim};line-height:1.3">${bpEsc(sl.why)}</span>`:''}</div>`).join('')}</div>`,{grow:0})).join('');
    const runes=bpRuneSrcs(),virt=bpVirtueIcons(34);
    const caps=statCaps.filter(s=>s.n),prio=statPriority.filter(s=>s.n);
    const val=(main,n)=>`<span style="text-align:left;line-height:1.1"><b style="font-size:14px;color:#fff">${main}</b>${n?`<br><b style="font-size:11.5px;color:#f2d38a">${n} of 8</b>`:''}</span>`;
    const rows=[...caps.map(s=>`<span>${bpEsc(s.n)}</span>${bpPipsW(s.lines,1,20)}${val(`${bpEsc(s.v||'~')} cap`,s.lines)}`),
                ...prio.map(s=>`<span>${bpEsc(s.n)}</span>${bpPipsW(s.lines,0,20)}${val(bpEsc(bpStatVal(s)||'rest'),s.lines)}`)].join('');
    const leg=`<div style="font-size:11px;color:${G.dim};border-top:1px solid #2f2c27;padding-top:6px;line-height:1.4">1 bar = 1 gear piece with that line (8 pieces). <b style="color:#f2c14e">Gold</b> = cap from gear + runes: stop there, extra lines are wasted (your hunter screen shows more from stat colour, characteristic and mount). <b style="color:${G.lav}">${PVP?'Orange':'Purple'}</b> = damage: fill top to bottom.</div>`;
    let side='';
    if(slotsP.length||(plan.targets||[]).length||(plan.mistakes||[]).length){
      const road=bp.stages||{};
      const step=(k,lbl,c)=>road[k]?`<div style="display:flex;gap:10px;align-items:flex-start"><span style="flex-shrink:0;min-width:58px;text-align:center;padding:3px 0;border-radius:3px;background:${c};color:#fff;font-size:11px;font-weight:800">${lbl}</span><span style="font-size:12.5px;line-height:1.4">${bpEsc(road[k])}</span></div>`:'';
      const roadP=(road.chaos||road.abyss||road.ax21)?gPanel('Upgrade Roadmap',`${step('chaos','CHAOS','#5a5448')}${step('abyss','ABYSS','#6a3fa0')}${step('ax21','AX21','#b9562a')}`):'';
      const tg=plan.targets||[];
      const tgtP=false&&tg.length?gPanel(`<span>Target Stats</span><span style="font-weight:400;font-size:11px;opacity:.85">hunter screen</span>`,`<div style="display:grid;grid-template-columns:repeat(${tg.length},1fr);gap:8px">${tg.map(([k,v])=>`<div style="background:#22201c;border:1px solid #3a362f;border-radius:3px;padding:8px;text-align:center"><div style="font-size:11px;color:${G.dim}">${bpEsc(k)}</div><div style="font-size:19px;font-weight:800;color:#f3eefc">${bpEsc(v)}</div></div>`).join('')}</div>`):'';
      const hl=plan.hellfireList||[];
      const tips=hl.length?[]:[bp.hellfire?`Hellfire: ${bp.hellfire}`:''].filter(Boolean);
      const hlHtml=hl.length?`<div style="display:flex;flex-direction:column;gap:6px;padding-bottom:8px;border-bottom:1px solid #3a2a26"><div style="font-size:12.5px;font-weight:700;color:#f2c14e">Hellfire keep list <span style="font-weight:400;color:${G.dim}">· rolls are random, keep the best you hit</span></div><div style="display:flex;flex-wrap:wrap;gap:5px">${hl.map((t,i)=>`<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 8px 3px 3px;border-radius:3px;background:${i<3?'#d8a23e26':'#2a2724'};border:1px solid ${i<3?'#d8a23e':'#4a453d'};font-size:12px;font-weight:600;color:#efe6d4"><b style="width:17px;height:17px;border-radius:50%;background:${i<3?'#d8a23e':'#5b544a'};color:#14120f;font-size:10.5px;display:flex;align-items:center;justify-content:center">${i+1}</b>${bpEsc(t)}</span>`).join('')}</div><div style="font-size:11.5px;color:#cfc7b6">Only temper 4/4 pieces you'll keep. Cheap trick: temper spare 4/4s and upgrade whichever rolls well. Skill dmg, cooldown and the jackpot don't stack: one of each.${hl.some(x=>/Justice/.test(x))?' Justice dmg bonus x2 = your Justice virtue\'s damage vs monsters counts twice (needs Justice pieces, PvE only).':''}</div></div>`:'';
      const oopsP=gPanel('Tips &amp; Mistakes',`<div style="display:flex;flex-direction:column;gap:8px">${hlHtml}${tips.map(t=>`<div style="display:flex;gap:8px;font-size:13px;line-height:1.4"><b style="color:#6fd08a">✓</b><span>${bpEsc(t)}</span></div>`).join('')}${(plan.mistakes||[]).map(t=>`<div style="display:flex;gap:8px;font-size:13px;line-height:1.4"><b style="color:#f06a5a">✕</b><span>${bpEsc(t)}</span></div>`).join('')}</div>`,{color:'red',justify:'space-evenly',gap:12});
      const pn=bp.pathNotes||[],steps=bpPath().map((n,i)=>({n,t:pn[i],src:i===3?bpBadgeSrc():bpSkillSrc(n)})).filter((x,i)=>i>0&&x.t&&x.t!=='Base');
      const playP=steps.length?gPanel('How It Plays',steps.map((x,i)=>`<div style="display:flex;gap:10px;align-items:center"><span style="flex-shrink:0;width:24px;height:24px;border-radius:50%;background:${G.pur};color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center">${i+1}</span>${gSlot(x.src,x.n,40)}<div style="font-size:13.5px;line-height:1.35"><b style="color:${G.lav}">${bpEsc(x.n)}</b><br>${bpEsc(x.t)}</div></div>`).join(''),{justify:'space-evenly',gap:12}):'';
      const sw=plan.swaps||[];
      const swapP=sw.length?gPanel(`<span>Don't have it yet?</span><span style="font-weight:400;font-size:11px;opacity:.85">use this meanwhile</span>`,`<div style="display:flex;flex-direction:column;gap:7px">${sw.map(t=>{const k=t.indexOf(':');return `<div style="display:flex;gap:8px;font-size:12.5px;line-height:1.4"><b style="color:#7fd6d0">↻</b><span>${k>0?`<b style="color:#9fe6dc">${bpEsc(t.slice(0,k))}:</b>${bpEsc(t.slice(k+1))}`:bpEsc(t)}</span></div>`;}).join('')}</div>`,{color:'blue'}):'';
      const top=[roadP,swapP].filter(Boolean);
      side=`${top.length?`<div style="display:grid;grid-template-columns:${top.length>1?'1fr 1.15fr':'1fr'};gap:12px">${top.join('')}</div>`:''}<div style="display:grid;grid-template-columns:${playP?'1fr 1fr':'1fr'};gap:12px;flex:1">${playP}${oopsP}</div>`;
    }
    const right=`<div style="display:flex;flex-direction:column;gap:12px;min-width:0">${setsHtml}
      <div style="display:grid;grid-template-columns:190px minmax(0,1fr);gap:12px">
        ${gPanel('Rune & Virtue',`<div style="display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:8px;flex:1">${runes.length?`<div style="font-size:11px;color:${G.dim}">Skill rune (weapon temper)</div><div style="display:flex;gap:6px">${runes.map(r=>gSlot(r,'',54)).join('')}</div>${plan.rune?`<div style="font-size:11.5px;line-height:1.35;text-align:center;color:#e8dccb">${bpEsc(plan.rune)}</div>`:''}`:''}${virt?`<div style="font-size:11px;color:${G.dim};border-top:1px solid #2f2c27;padding-top:6px;align-self:stretch;text-align:center">Virtue</div>${bpVirtueIcons(46)}${plan.virtue?`<div style="font-size:11.5px;line-height:1.35;text-align:center;color:#e8dccb">${bpEsc(plan.virtue)}</div>`:''}`:''}</div>`)}
        ${gPanel(`<span>Stat Lines</span><span style="font-weight:400;font-size:11px;opacity:.85">caps first, then top to bottom</span>`,`<div style="display:flex;gap:16px;align-items:stretch"><div style="display:grid;grid-template-columns:150px minmax(0,1fr) 92px;gap:6px 16px;align-items:center;font-size:13.5px;flex:1">${rows}</div>${(plan.targets||[]).length?`<div style="display:flex;flex-direction:column;gap:6px;justify-content:center;border-left:1px solid #34302a;padding-left:16px;width:220px;flex-shrink:0;gap:10px"><div style="font-size:12px;color:${G.dim};text-align:center;line-height:1.35;margin-bottom:2px">Caps from<br>gear + runes</div>${plan.targets.map(([k,v])=>`<div style="background:#22201c;border:1px solid #3a362f;border-radius:3px;padding:9px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px"><span style="font-size:13px;color:${G.dim}">${bpEsc(k)}</span><b style="font-size:21px;color:#f3eefc">${bpEsc(v)}</b></div>`).join('')}</div>`:''}</div>${leg}`)}
      </div>${side}</div>`;
    html+=`<div style="display:grid;grid-template-columns:290px 300px minmax(0,1fr);gap:14px;align-items:stretch">${left}${mid}${right}</div>`;
    if(slotsP.length){
      const cell=p=>{
        const img=findImg(p.item,p.slot),stg=p.stage||bpStage(p.item==='Abyssal'?'Abyssal':p.item,p.slot);
        return `<div style="display:flex;flex-direction:column;gap:6px;background:#22201c;border:1px solid #3a362f;border-radius:3px;padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="font-size:12.5px;color:#f3eefc">${bpEsc(p.slot)}</b>${bpStageTag(stg,10)}</div>
          <div style="display:flex;align-items:center;gap:8px">${gSlot(img,p.item,30,!!img)}<span style="font-size:11px;line-height:1.25;color:#d8d0bf">${bpEsc(p.item)}</span></div>
          <div style="display:flex;flex-direction:column;gap:4px">${(p.lines||[]).map(chip).join('')}</div>
          ${p.note?`<div style="font-size:10.5px;line-height:1.35;color:#ffe2a3;background:#d8a23e14;border-left:2px solid #d8a23e;padding:3px 6px">${bpEsc(p.note)}</div>`:''}
          <div style="margin-top:auto;display:flex;flex-direction:column;gap:3px;border-top:1px solid #34302a;padding-top:5px">
          ${p.temper?`<div style="font-size:10.5px;color:#f2c14e">Temper: <span style="color:#e8dccb">${bpEsc(p.temper)}</span></div>`:''}
          ${p.hellfire?`<div style="font-size:10.5px;font-weight:700;color:#ff8a4c">🔥 Hellfire: <span style="color:#ffd9c2">${bpEsc(p.hellfire)}</span></div>`:''}</div></div>`;};
      html+=gPanel(`<span>Gear Planner</span><span style="font-weight:400;font-size:11px;opacity:.85">★ unique effect + 4 lines per piece · dashed = chaos option · ⌖ where it drops · 🔥 ideal Hellfire roll (one of each, any piece)${plan.src?` · from ${bpEsc(plan.src)}`:''}</span>`,`<div style="display:grid;grid-template-columns:repeat(${slotsP.length},minmax(0,1fr));gap:10px">${slotsP.map(cell).join('')}</div>`,{grow:0});
    }
    const credit=bpCredit();
    if(bp.footNote||credit)html+=`<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#8a8294"><span>${bpEsc(bp.footNote)}</span><span>${bpEsc(credit)}</span></div>`;
    el.innerHTML=`<div id="fm-in" style="width:1600px;padding:22px 26px;display:flex;flex-direction:column;gap:14px;box-sizing:border-box;transform-origin:0 0">${html}</div>`;
    fitRatio(el,RATIO);
  };
})();

// Quick Guide retired (guild vote Dec 14): old saves on 'qg' open as Classic+.
(function(){
  const _sl=setLayout;
  setLayout=function(k){if(k==='qg')k='a';return _sl(k);};
  const hideQG=()=>document.querySelector('#bp-switch .lbtn[data-l="qg"]')?.remove();
  if(document.readyState!=='loading')hideQG();else document.addEventListener('DOMContentLoaded',hideQG);
})();

// Field Manual plan editor (control panel): targets, mistakes, gear planner JSON
(function(){
  const _rc=renderBpCtrl;
  renderBpCtrl=function(){
    _rc();
    const box=document.getElementById('bp-ctrl');if(!box)return;
    const p=bp.plan||(bp.plan={src:'',slots:[],targets:[],mistakes:[]});
    box.insertAdjacentHTML('beforeend',`<div><lbl>FIELD MANUAL: TARGET STATS (one per line, Name = value)</lbl><textarea rows="3" oninput="bp.plan.targets=this.value.split('\\n').map(l=>l.split('=')).filter(a=>a.length>1).map(a=>[a[0].trim(),a.slice(1).join('=').trim()]);bpRender()">${bpEsc((p.targets||[]).map(t=>t.join(' = ')).join('\n'))}</textarea></div>
      <div><lbl>FIELD MANUAL: MISTAKES (one per line)</lbl><textarea rows="3" oninput="bp.plan.mistakes=this.value.split('\\n').map(s=>s.trim()).filter(Boolean);bpRender()">${bpEsc((p.mistakes||[]).join('\n'))}</textarea></div>
      ${bpField('FIELD MANUAL: PLANNER SOURCE','plan.src','#1 colosseum DK (Dec 13, 2026)')}
      <div><lbl>FIELD MANUAL: GEAR PLANNER (JSON; lines: "!X" = unique effect, "X*" = chaos option)</lbl><textarea rows="6" style="font-family:monospace;font-size:11px" onchange="try{bp.plan.slots=JSON.parse(this.value);this.style.outline='';bpRender()}catch(e){this.style.outline='2px solid #e04a5e'}">${bpEsc(JSON.stringify(p.slots||[],null,1))}</textarea></div>`);
  };
})();
