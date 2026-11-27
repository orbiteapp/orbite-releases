/* The built-in link always works, including without JavaScript or on API failure.
   Releases use versioned installer names and may be marked prerelease, so the
   GitHub /releases/latest shortcut cannot be used for Orbite. */
(() => {
  'use strict';
  const link = document.getElementById('download');
  const compare = (a,b) => a.map((v,i)=>v-b[i]).find(v=>v!==0) || 0;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  fetch('https://api.github.com/repos/orbiteapp/orbite-releases/releases?per_page=30', {
    signal: controller.signal, credentials: 'omit', headers: {Accept:'application/vnd.github+json'}
  }).then(response => {
    if (!response.ok) throw new Error('Release list unavailable');
    return response.json();
  }).then(releases => {
    if (!Array.isArray(releases)) return;
    const candidates = releases.filter(r => !r.draft && r.published_at && /^v\d+\.\d+\.\d+$/.test(r.tag_name))
      .map(r => ({release:r,version:r.tag_name.slice(1).split('.').map(Number)}))
      .filter(r => compare(r.version,[0,6,50])>=0)
      .sort((a,b)=>compare(b.version,a.version));
    for (const {release} of candidates) {
      const name = `Orbite-Installation-${release.tag_name.slice(1)}-x64.exe`;
      const expected = `https://github.com/orbiteapp/orbite-releases/releases/download/${release.tag_name}/${name}`;
      const asset = release.assets?.find(a => a.name===name && a.browser_download_url===expected && a.size>0 && a.state==='uploaded');
      if (asset) { link.href=expected; link.download=name; break; }
    }
  }).catch(() => {}).finally(() => clearTimeout(timeout));
})();
