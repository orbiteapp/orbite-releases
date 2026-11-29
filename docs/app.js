'use strict';
(() => {
  const choice=document.getElementById('class-choice'),button=document.getElementById('download'),label=document.getElementById('download-label'),status=document.getElementById('status'),summary=document.getElementById('selection-summary'),title=document.getElementById('package-title'),size=document.getElementById('package-size'),version=document.getElementById('version');
  let classes=[];
  const text=(value,max)=>typeof value==='string'&&value.trim()&&value.length<=max&&!/[\u0000-\u001f\u007f]/.test(value);
  function url(value){try{const parsed=new URL(value);return parsed.protocol==='https:'&&parsed.hostname==='github.com'&&!parsed.port&&!parsed.username&&!parsed.password&&!parsed.search&&!parsed.hash&&/^\/orbiteapp\/orbite-releases\/releases\/download\/[A-Za-z0-9._-]+\/[A-Za-z0-9._%+-]+\.exe$/.test(parsed.pathname);}catch{return false;}}
  function validCatalog(data){
    if(!data||data.schema!==1||!text(data.version,40)||!Array.isArray(data.classes)||data.classes.length>100)throw new Error('catalog');
    const seen=new Set();
    for(const row of data.classes){if(!row||!text(row.id,86)||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,85}$/.test(row.id)||seen.has(row.id)||!text(row.label,160)||!/^bundle-[a-f0-9-]{36}$/.test(row.bundleId)||!url(row.downloadUrl)||!Number.isSafeInteger(row.size)||row.size<1||row.size>2147483647||Object.keys(row).some(key=>!['id','label','bundleId','downloadUrl','size'].includes(key)))throw new Error('catalog');seen.add(row.id);}
    return data;
  }
  function formatSize(bytes){return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(bytes/1000000)+' Mo';}
  function selectClass(){
    const row=classes.find(item=>item.id===choice.value);
    summary.hidden=!row;
    if(!row){button.removeAttribute('href');button.setAttribute('aria-disabled','true');button.tabIndex=-1;label.textContent='Choisis une classe pour télécharger';status.textContent=classes.length?'Sélectionne ta classe pour afficher le téléchargement.':'Aucune classe n’est disponible au téléchargement pour le moment.';return;}
    title.textContent='Orbite + ressources de '+row.label;size.textContent=formatSize(row.size)+' · Application et contenus inclus';
    button.href=row.downloadUrl;button.setAttribute('aria-disabled','false');button.tabIndex=0;label.textContent='Télécharger Orbite — '+row.label;
    status.textContent='Un seul fichier à télécharger, puis à ouvrir pour installer Orbite.';status.classList.remove('error');
  }
  choice.addEventListener('change',selectClass);
  button.addEventListener('click',event=>{if(button.getAttribute('aria-disabled')==='true'){event.preventDefault();return;}status.textContent='Le téléchargement va démarrer dans ton navigateur. Attends sa fin, puis ouvre le fichier pour installer Orbite.';});
  async function load(){
    try{
      const response=await fetch('./catalog.json',{cache:'no-store',credentials:'omit'});if(!response.ok)throw new Error('network');
      const body=await response.text();if(body.length>100000)throw new Error('size');const data=validCatalog(JSON.parse(body));classes=data.classes;version.textContent='Version '+data.version;
      choice.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=classes.length?'Sélectionne ta classe':'Aucune classe disponible';choice.append(placeholder);
      for(const row of classes){const option=document.createElement('option');option.value=row.id;option.textContent=row.label;choice.append(option);}
      choice.disabled=!classes.length;selectClass();
    }catch{
      choice.disabled=true;choice.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Classes indisponibles';choice.append(placeholder);
      button.removeAttribute('href');button.setAttribute('aria-disabled','true');button.tabIndex=-1;summary.hidden=true;status.textContent='La liste des téléchargements est indisponible. Actualise cette page dans quelques instants.';status.classList.add('error');
    }
  }
  void load();
})();
