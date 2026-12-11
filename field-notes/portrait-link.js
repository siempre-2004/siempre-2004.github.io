'use strict';
(()=>{
 const a=document.getElementById('portrait-atlas');if(!a)return;
 function sync(){const en=document.documentElement.lang.startsWith('en');a.href='./field-notes/?lang='+(en?'en':'zh');a.setAttribute('aria-label',en?'Open Zhehan’s personal journal and travel atlas':'打开哲瀚的个人手记与足迹地图');}
 sync();window.addEventListener('portfolio-language',sync);
})();
