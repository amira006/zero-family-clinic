/* ---------- données semelle (fiche ZFC-0417) : date, h portées, pas, min, longueur de pas cm, vitesse m/s ---------- */
const STEPS_FILE="ZFC-0417";
/* ---------- seuils des règles : ajustables, à valider par le diététicien ---------- */
const T={lossPct:5, stepsDropPct:30, minValidDays:10, minWearH:6, proteinWeek:7, meals:2};

const $=id=>document.getElementById(id);
/* thème : clair par défaut, au choix de la personne, mémorisé si le navigateur le permet */
function setTheme(t,save){
  document.documentElement.setAttribute("data-theme",t);
  $("theme").textContent=t==="dark"?"Mode clair":"Mode sombre";
  if(save){try{localStorage.setItem("zfc-theme",t)}catch(e){}}
}
(function(){let t="light";try{t=localStorage.getItem("zfc-theme")==="dark"?"dark":"light"}catch(e){}setTheme(t,false)})();
$("theme").onclick=()=>setTheme(document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark",true);
const FIELDS=["name","dob","file","lives","visit","height","wNow","w6","meals","eggs","meat","fish","legumes","dairy","water","chewNote","supp","walking","fallCount","meds","outside"];
const NUM=new Set(["height","wNow","w6","meals","eggs","meat","fish","legumes","dairy","water","fallCount"]);
const RADIOS=["unplanned","appetite","chew","fall","insole"];
const EXAMPLE={name:"Hedi Mansour",dob:"1955-03-14",file:"ZFC-0417",lives:"Sa fille",visit:"2026-11-25",height:172,wNow:68,w6:74,unplanned:"yes",meals:2,appetite:"less",eggs:2,meat:1,fish:0,legumes:3,dairy:1,water:3,chew:"yes",chewNote:"Les prothèses dentaires font mal",supp:"Aucun",walking:"Marche moins depuis la chute d'octobre",fall:"yes",fallCount:1,insole:"yes",meds:"Pour la tension",outside:"rare"};

/* ---------- état et stockage ---------- */
let local={}, decisions={}, current=null;
const all=()=>Object.assign({},{[EXAMPLE.file]:EXAMPLE},local);
function setMsg(el,t,c){el.textContent=t;el.className="msg"+(c?" "+c:"")}
function load(){
  try{local=JSON.parse(localStorage.getItem("zfc-intakes")||"{}");decisions=JSON.parse(localStorage.getItem("zfc-decisions")||"{}")}catch(e){}
}
function persist(){
  try{localStorage.setItem("zfc-intakes",JSON.stringify(local));localStorage.setItem("zfc-decisions",JSON.stringify(decisions))}catch(e){}
}

/* ---------- formulaire ---------- */
function readForm(){
  const r={};
  FIELDS.forEach(k=>{const v=$(k).value.trim();r[k]=NUM.has(k)?(v===""?null:Number(v)):v});
  RADIOS.forEach(k=>{const e=document.querySelector(`input[name=${k}]:checked`);r[k]=e?e.value:""});
  return r;
}
function fillForm(r){
  FIELDS.forEach(k=>{$(k).value=r&&r[k]!=null?r[k]:""});
  RADIOS.forEach(k=>document.querySelectorAll(`input[name=${k}]`).forEach(e=>e.checked=!!r&&r[k]===e.value));
  toggles();
}
function toggles(){
  const v=n=>{const e=document.querySelector(`input[name=${n}]:checked`);return e?e.value:""};
  $("chewWrap").hidden=v("chew")!=="yes";
  $("fallWrap").hidden=v("fall")!=="yes";
}
document.querySelectorAll("#f input[type=radio]").forEach(e=>e.addEventListener("change",toggles));
function today(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
$("btn-new").onclick=()=>{fillForm({visit:today()});$("ex-note").textContent="Nouvelle fiche.";setMsg($("msg"),"");$("name").focus()};

function validate(r){
  const errs=[];const bad=new Set();
  const need=(k,t)=>{if(r[k]===""||r[k]==null){errs.push(t);bad.add(k)}};
  need("name","le nom");need("dob","la date de naissance");need("file","le n° de dossier");need("visit","la date de la visite");need("height","la taille");need("wNow","le poids");
  if(r.file&&!/^[A-Za-z0-9_-]{2,40}$/.test(r.file)){errs.push("un n° de dossier sans espace ni caractère spécial");bad.add("file")}
  if(r.dob&&r.visit&&r.dob>=r.visit){errs.push("une date de naissance avant la visite");bad.add("dob")}
  if(r.height!=null&&(r.height<100||r.height>230)){errs.push("une taille entre 100 et 230 cm");bad.add("height")}
  if(r.wNow!=null&&(r.wNow<20||r.wNow>250)){errs.push("un poids entre 20 et 250 kg");bad.add("wNow")}
  if(r.w6!=null&&(r.w6<20||r.w6>250)){errs.push("un poids à 6 mois entre 20 et 250 kg");bad.add("w6")}
  return {errs,bad};
}
$("f").addEventListener("submit",ev=>{
  ev.preventDefault();
  FIELDS.forEach(k=>$(k).classList.remove("err-field"));
  const r=readForm(),{errs,bad}=validate(r);
  if(errs.length){bad.forEach(k=>$(k).classList.add("err-field"));setMsg($("msg"),"À corriger : "+errs.join(", ")+".","err");return}
  r.savedAt=new Date().toISOString();
  local[r.file]=r;persist();current=r.file;
  setMsg($("msg"),"Fiche enregistrée dans ce navigateur. Elle apparaît dans la vue diététicien.","ok");
});

/* ---------- données semelle ---------- */
function stepStats(){
  const valid=STEPS.filter(x=>x[2]!=null&&x[1]>=T.minWearH);
  const base=valid.filter(x=>x[0]<"2026-10-01"), last=valid.slice(-14);
  const m=(L,i)=>L.reduce((a,x)=>a+x[i],0)/L.length;
  return {rows:STEPS,valid,total:STEPS.length,notWorn:STEPS.filter(x=>x[1]===0).length,short:STEPS.filter(x=>x[1]>0&&x[1]<T.minWearH).length,
    baseSteps:m(base,2),lastSteps:m(last,2),baseGait:m(base,5),lastGait:m(last,5),nLast:last.length,lastFrom:last[0][0],lastTo:last[last.length-1][0]};
}
const ST=STEPS.length?stepStats():null;
const fmt=(n,d=0)=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:d,minimumFractionDigits:d});
const fdate=s=>new Date(s+"T00:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});
const fshort=s=>new Date(s+"T00:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"short"});

/* ---------- règles : l'app propose, le diététicien décide ---------- */
function evaluate(r){
  const st=r.file===STEPS_FILE?ST:null;
  const loss=(r.w6>0&&r.wNow>0)?(r.w6-r.wNow)/r.w6*100:null;
  const flags=[];
  // R1 perte de poids
  {const on=r.unplanned==="yes"&&loss!=null&&loss>=T.lossPct, why=[];
   if(loss!=null)why.push(`Poids ${fmt(r.w6,1)} → ${fmt(r.wNow,1)} kg en 6 mois : ${fmt(r.w6-r.wNow,1)} kg perdus (${fmt(loss,1)} %).`);
   else why.push("Poids d'il y a 6 mois non renseigné : règle non évaluable.");
   why.push(r.unplanned==="yes"?"Le patient indique une perte non voulue.":"Pas de perte non voulue déclarée.");
   flags.push({id:"r1",title:"Perte de poids non voulue",rule:`Perte non voulue déclarée et au moins ${T.lossPct} % du poids en 6 mois.`,on,why,
     hint:"À évaluer : confirmer par une pesée, chercher la cause (appétit, dents, mobilité, humeur, médicaments), estimer le risque de dénutrition."});}
  // R2 apport probablement insuffisant
  {const prot=["eggs","meat","fish","legumes"].reduce((a,k)=>a+(r[k]||0),0), why=[];
   const c=[];
   if(r.meals!=null&&r.meals<=T.meals)c.push(`${r.meals} repas par jour`);
   if(r.chew==="yes")c.push("difficultés à mâcher"+(r.chewNote?` (${r.chewNote.toLowerCase()})`:""));
   if(prot<T.proteinWeek)c.push(`${prot} aliments riches en protéines par semaine`);
   const on=r.appetite==="less"&&c.length>0;
   why.push(r.appetite==="less"?"Appétit moins bon qu'avant.":"Appétit déclaré normal.");
   if(c.length)why.push("Et : "+c.join(" ; ")+".");
   flags.push({id:"r2",title:"Apport alimentaire probablement insuffisant",rule:`Appétit réduit et au moins un de : ${T.meals} repas ou moins par jour, difficultés à mâcher, moins de ${T.proteinWeek} aliments riches en protéines par semaine.`,on,why,
     hint:"À évaluer : apport en énergie et en protéines, état de la bouche et des prothèses, nombre et texture des repas."});}
  // R3 mobilité
  {const why=[];let drop=null;
   if(r.fall==="yes")why.push(`Chute dans les 6 derniers mois${r.fallCount?` (${r.fallCount})`:""}.`);
   if(st&&st.nLast>=T.minValidDays){drop=(1-st.lastSteps/st.baseSteps)*100;
     why.push(`Pas par jour : ${fmt(st.baseSteps)} en septembre → ${fmt(st.lastSteps)} sur les ${st.nLast} derniers jours portés (${fshort(st.lastFrom)} au ${fshort(st.lastTo)}), soit −${fmt(drop)} %.`);
     why.push(`Vitesse de marche : ${fmt(st.baseGait,2)} → ${fmt(st.lastGait,2)} m/s.`);}
   else if(r.insole==="yes")why.push("Semelle utilisée, mais pas assez de jours exploitables pour comparer.");
   const on=r.fall==="yes"||(drop!=null&&drop>=T.stepsDropPct);
   if(!why.length)why.push("Aucune chute déclarée, pas de données de semelle.");
   flags.push({id:"r3",title:"Baisse de mobilité",rule:`Chute dans les 6 derniers mois, ou pas par jour en baisse d'au moins ${T.stepsDropPct} % par rapport à septembre.`,on,why,
     hint:"À évaluer : risque de perte de muscle avec le médecin ou le kiné. Seule, l'alimentation n'y suffira pas."});}
  const n=flags.filter(f=>f.on).length, by=id=>flags.find(f=>f.id===id).on;
  const level=n===0?"none":(by("r1")&&n>=2)?"high":"mid";
  return {flags,n,level,loss};
}

/* ---------- graphique des pas ---------- */
function chart(st){
  const W=700,H=270,L=48,R=14,Tp=18,B=36,iw=W-L-R,ih=H-Tp-B,N=st.rows.length,Y=6000;
  const x=i=>L+i/(N-1)*iw, y=v=>Tp+ih-(v/Y)*ih;
  const idx=d=>st.rows.findIndex(r=>r[0]===d);
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pas par jour, moyenne par semaine, de septembre à fin novembre">`;
  for(const v of [0,2000,4000,6000]){s+=`<line class="ax" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text class="tx" x="${L-8}" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`}
  st.rows.forEach((r,i)=>{if(r[2]!=null&&r[1]>=T.minWearH)s+=`<circle class="dot" cx="${x(i).toFixed(1)}" cy="${y(r[2]).toFixed(1)}" r="2.6"/>`});
  const wk=[];for(let b=0;b*7<N;b++){const a=st.rows.slice(b*7,b*7+7).filter(r=>r[2]!=null&&r[1]>=T.minWearH);if(a.length>=3)wk.push([b*7+3,a.reduce((t,r)=>t+r[2],0)/a.length])}
  s+=`<line class="base" x1="${L}" x2="${W-R}" y1="${y(st.baseSteps)}" y2="${y(st.baseSteps)}"/><text class="tx s" x="${W-R}" y="${y(st.baseSteps)-6}" text-anchor="end">moyenne de septembre ${fmt(st.baseSteps)}</text>`;
  s+=`<polyline class="line" points="${wk.map(p=>x(p[0]).toFixed(1)+","+y(p[1]).toFixed(1)).join(" ")}"/>`;
  wk.forEach(p=>s+=`<circle class="pt2" cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="4"/>`);
  const f=idx("2026-10-01");if(f>=0)s+=`<line class="fall" x1="${x(f)}" x2="${x(f)}" y1="${Tp}" y2="${Tp+ih}"/><text class="fallt" x="${x(f)+6}" y="${Tp+12}">Chute · 1 oct.</text>`;
  for(const d of ["2026-09-01","2026-10-01","2026-11-01","2026-11-29"]){const i=idx(d);if(i>=0)s+=`<text class="tx" x="${x(i)}" y="${H-12}" text-anchor="${i===0?"start":i===N-1?"end":"middle"}">${fshort(d)}</text>`}
  return s+"</svg>";
}

/* ---------- vue diététicien ---------- */
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let draft={}; // décisions en cours pour le patient affiché
function ageAt(dob,visit){const a=new Date(dob),b=new Date(visit);let n=b.getFullYear()-a.getFullYear();if(b.getMonth()<a.getMonth()||(b.getMonth()===a.getMonth()&&b.getDate()<a.getDate()))n--;return n}
function renderDiet(){
  const IN=all(),sel=$("pick"),keys=Object.keys(IN).sort();
  const prev=sel.value;
  sel.innerHTML=keys.map(k=>`<option value="${esc(k)}">${esc(IN[k].name)} · ${esc(k)}</option>`).join("");
  if(!keys.length){$("diet-body").innerHTML=`<div class="empty">Aucune fiche enregistrée pour l'instant. Remplissez le formulaire puis enregistrez-le : le patient apparaît ici.</div>`;return}
  if(!current||!IN[current])current=keys.includes(prev)?prev:keys[0];
  sel.value=current;
  const r=IN[current],ev=evaluate(r),dec=decisions[current]||{};
  if(draft.file!==current)draft={file:current,flags:Object.assign({},dec.flags),note:dec.note||"",by:dec.by||""};
  const bmi=r.height&&r.wNow?r.wNow/Math.pow(r.height/100,2):null;
  const prot=["eggs","meat","fish","legumes"].reduce((a,k)=>a+(r[k]||0),0);
  const pr={high:["high","Prioritaire"],mid:["mid","À revoir"],none:["none","Aucun signal"]}[ev.level];
  let h=`<div class="pt"><h1>${esc(r.name)}</h1><span class="meta">${r.dob&&r.visit?ageAt(r.dob,r.visit)+" ans · ":""}dossier ${esc(r.file)} · visite du ${r.visit?fdate(r.visit):"—"}${r.lives?" · vit avec : "+esc(r.lives.toLowerCase()):""}</span></div>`;
  h+=`<div class="prio ${pr[0]}"><span>${pr[1]}</span><small>${ev.n} règle${ev.n>1?"s":""} sur 3 déclenchée${ev.n>1?"s":""}. L'application propose, vous décidez.</small></div>`;
  const ordered=[...ev.flags.filter(f=>f.on),...ev.flags.filter(f=>!f.on)];
  for(const f of ordered){
    if(!f.on){h+=`<div class="flag quiet"><span><b>${esc(f.title)}</b> · règle non déclenchée</span><span class="pill off">Aucun signal</span></div>`;continue}
    const d=draft.flags[f.id];
    h+=`<section class="flag" aria-label="${esc(f.title)}"><header><h2>${esc(f.title)}</h2><span class="pill ${d==="kept"?"kept":d==="drop"?"drop":""}">${d==="kept"?"Retenu":d==="drop"?"Écarté":"À décider"}</span></header>
    <ul>${f.why.map(w=>`<li>${esc(w)}</li>`).join("")}</ul><p class="hintline">${esc(f.hint)}<br>Règle : ${esc(f.rule)}</p>
    <div class="seg" role="group" aria-label="Décision"><button type="button" data-fl="${f.id}" data-v="kept" aria-pressed="${d==="kept"}">Retenir</button> <button type="button" data-fl="${f.id}" data-v="drop" aria-pressed="${d==="drop"}">Écarter</button></div></section>`;
  }
  h+=`<div class="facts">
    <div class="fact"><b>${r.w6!=null?fmt(r.w6,1)+" → ":""}${fmt(r.wNow,1)} kg</b><span>poids, 6 mois → aujourd'hui${ev.loss!=null?` (−${fmt(ev.loss,1)} %)`:""}</span></div>
    <div class="fact"><b>${bmi?fmt(bmi,1):"—"}</b><span>IMC (kg/m²), à lire avec la perte de poids</span></div>
    <div class="fact"><b>${r.meals??"—"} repas</b><span>par jour · appétit ${r.appetite==="less"?"réduit":r.appetite==="normal"?"normal":"—"}</span></div>
    <div class="fact"><b>${prot} / semaine</b><span>œufs ${r.eggs??"—"}, viande ${r.meat??"—"}, poisson ${r.fish??"—"}, légumineuses ${r.legumes??"—"}</span></div>
    <div class="fact"><b>${r.dairy??"—"} laitier · ${r.water??"—"} verres</b><span>par jour</span></div>
    <div class="fact"><b>${({rare:"Rarement",lt30:"< 30 min",ge30:"≥ 30 min"})[r.outside]||"—"}</b><span>temps dehors en journée</span></div></div>`;
  h+=`<div class="card"><h2>Autres informations de la fiche</h2><ul style="margin:0;padding-left:18px;font-size:16px">
    <li>Mâcher : ${r.chew==="yes"?"difficultés"+(r.chewNote?" — "+esc(r.chewNote):""):r.chew==="no"?"pas de difficulté":"—"}</li>
    <li>Marche : ${esc(r.walking||"—")}</li><li>Médicaments : ${esc(r.meds||"—")}</li><li>Compléments : ${esc(r.supp||"—")}</li></ul></div>`;
  if(r.file===STEPS_FILE&&ST){
    h+=`<div class="card"><h2>Semelle connectée : pas par jour</h2><div class="chartbox">${chart(ST)}</div>
    <p class="note">Points : jours exploitables. Ligne : moyenne par semaine. ${ST.valid.length} jours exploitables sur ${ST.total} : ${ST.notWorn} jours sans semelle et ${ST.short} jours portés moins de ${T.minWearH} h sont écartés, car ils fausseraient le nombre de pas. Données jusqu'au ${fdate(ST.rows[ST.rows.length-1][0])}.</p></div>`;
  }else{h+=`<div class="card"><h2>Semelle connectée</h2><p class="note" style="margin:0">Pas de données de semelle pour ce dossier. La règle « baisse de mobilité » s'appuie alors sur la seule déclaration de chute.</p></div>`}
  h+=`<details><summary>Rapport ADN GeneStep apporté par le patient : non utilisé</summary>
    <p>Ce rapport est un document de bien-être, pas un examen médical, et son niveau de preuve est limité à modéré. Les règles ci-dessus ne s'en servent pas et rien n'en est enregistré dans la fiche.</p>
    <ul><li><b>ACTN3 « +30 % de protéines »</b> : ce gène concerne la performance musculaire à l'effort, pas les besoins en protéines. Un pourcentage unique, sans lien avec le poids, l'âge ou les reins, n'a pas de base.</li>
    <li><b>MTHFR rs1801133 (CT)</b> : variante très fréquente, sans conséquence en soi. Le folate se juge sur une prise de sang.</li>
    <li><b>VDR (Ff)</b> : preuve limitée. La vitamine D se juge sur une prise de sang, et ce dossier donne déjà de meilleures raisons de la demander : le patient sort rarement et mange peu de poisson.</li>
    <li>Le rapport ne porte que « Hedi M. » : l'identité n'est pas vérifiée. Des données génétiques ne se rangent au dossier qu'avec un consentement explicite.</li></ul></details>`;
  h+=`<div class="card"><h2>Décision du diététicien</h2><div class="grid">
    <label class="f span2">Notes<textarea id="d-note" placeholder="Conclusion, plan, ce qui reste à vérifier…">${esc(draft.note)}</textarea></label>
    <label class="f">Nom du diététicien<input id="d-by" value="${esc(draft.by)}" autocomplete="off"></label></div>
    <div class="actions"><button type="button" class="primary" id="d-save">Enregistrer la décision</button><span class="msg" id="d-msg" role="status" aria-live="polite">${dec.savedAt?"Dernier enregistrement : "+new Date(dec.savedAt).toLocaleString("fr-FR",{dateStyle:"long",timeStyle:"short"}):""}</span></div>
    <p class="note">Les données restent dans ce navigateur (localStorage).</p></div>`;
  $("diet-body").innerHTML=h;
  document.querySelectorAll("[data-fl]").forEach(b=>b.onclick=()=>{draft.note=$("d-note").value;draft.by=$("d-by").value;draft.flags[b.dataset.fl]=b.dataset.v;renderDiet()});
  $("d-save").onclick=async()=>{
    draft.note=$("d-note").value;draft.by=$("d-by").value.trim();
    const m=$("d-msg");
    if(!draft.by){setMsg(m,"Indiquez votre nom avant d'enregistrer.","err");return}
    const rec={flags:draft.flags,note:draft.note,by:draft.by,savedAt:new Date().toISOString()};
    decisions[current]=rec;persist();setMsg(m,"Décision enregistrée dans ce navigateur.","ok");
  };
}
$("pick").onchange=e=>{current=e.target.value;renderDiet()};

/* ---------- routage par hash ---------- */
function render(){
  const diet=location.hash==="#dieteticien";
  $("v-form").hidden=diet;$("v-diet").hidden=!diet;
  $("t-form").setAttribute("aria-current",diet?"false":"page");$("t-diet").setAttribute("aria-current",diet?"page":"false");
  if(diet){
    // ne pas reconstruire la vue pendant que la personne écrit une note
    const a=document.activeElement;if(a&&(a.id==="d-note"||a.id==="d-by"))return;
    renderDiet();
  }
}
addEventListener("hashchange",()=>{render();scrollTo(0,0)});
fillForm(EXAMPLE);
current=EXAMPLE.file;
load();render();
