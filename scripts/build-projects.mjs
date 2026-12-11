import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={window:{}};vm.createContext(context);
const scriptUrls={};
for(const file of ['covers.js','project-data.js','project.js']){
 const source=await readFile(path.join(root,file),'utf8');
 vm.runInContext(source,context);
 scriptUrls[file]=`${file}?v=${createHash('sha256').update(source).digest('hex').slice(0,12)}`;
}
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ps=context.window.PROJECT_DETAILS;await mkdir(path.join(root,'projects'),{recursive:true});
const projectStyle=`project.css?v=${createHash('sha256').update(await readFile(path.join(root,'project.css'))).digest('hex').slice(0,12)}`;
for(let i=0;i<ps.length;i++){
 const p=ps[i];const html=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f5f5ef"><meta name="description" content="${e(p.intro.zh)}"><meta property="og:title" content="${e(p.title.zh)} · 胡哲瀚"><meta property="og:description" content="${e(p.summary.zh)}"><title>${e(p.title.zh)} · 胡哲瀚的作品集</title><link rel="icon" type="image/svg+xml" href="../assets/icon.svg"><script src="../theme.js"></script><link rel="stylesheet" href="../style.css"><link rel="stylesheet" href="../${projectStyle}"><link rel="stylesheet" href="../fox-guide.css?v=1"></head>
<body data-project="${e(p.id)}"><canvas id="ambient" class="ambient-layer" aria-hidden="true"></canvas><div id="case-app">${context.window.renderProject(p,ps[(i+1)%ps.length],'zh')}</div><dialog id="image-dialog" class="image-dialog" aria-labelledby="lightbox-caption"><div class="lightbox-toolbar"><span id="lightbox-count"></span><button type="button" id="lightbox-close" aria-label="关闭图片">×</button></div><img id="lightbox-image" alt=""><p id="lightbox-caption"></p><div class="lightbox-nav"><button id="lightbox-prev" type="button" aria-label="上一张图片">←</button><button id="lightbox-next" type="button" aria-label="下一张图片">→</button></div></dialog><script src="../${scriptUrls['covers.js']}" defer></script><script src="../${scriptUrls['project-data.js']}" defer></script><script src="../${scriptUrls['project.js']}" defer></script><script src="../ambient.js" defer></script><script defer src="../fox-trail.js?v=1"></script><script defer src="../fox-perch.js?v=1"></script><script defer src="../fox-guide.js?v=1"></script></body></html>`;
 await writeFile(path.join(root,'projects',p.slug+'.html'),html);
}
console.log(`Generated ${ps.length} static case-study pages.`);
