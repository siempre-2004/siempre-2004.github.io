(() => {
  function addMedia() {
    const top = document.querySelector('.case-top');
    if (!top || document.getElementById('project-clip')) return;
    const en = document.documentElement.lang.startsWith('en');
    const limbo = document.body.dataset.project === 'limbo';
    const label = limbo ? (en ? 'Vespers · Movement' : '晚祷 · 移动实录') :
      (en ? 'Collision detection · Demo' : '碰撞检测 · 演示');
    const clip = document.createElement('section');
    clip.id = 'project-clip';
    if (limbo) clip.className = 'wrap';
    clip.style.marginBlock = '2rem';
    clip.innerHTML = '<h2>' + label + '</h2>';
    const video = document.createElement('video');
    video.controls = video.playsInline = true;
    video.preload = 'metadata';
    video.style.cssText = 'display:block;width:100%;max-height:75vh;background:#111;border-radius:12px';
    video.setAttribute('aria-label', label);
    video.src = '../assets/videos/' + (limbo ? 'vespers' : en ? 'collision-en' : 'collision-zh') + '.mp4#t=0.1';
    clip.append(video);
    const links = document.createElement('div');
    links.className = 'project-links';
    links.style.marginTop = '1rem';
    function link(url, title, download) {
      const a = document.createElement('a');
      a.href = url;
      a.textContent = title;
      if (download) a.download = '';
      links.append(a);
    }
    if (!limbo) link('../orbit-sentinel.html', en ? 'Download Orbit Sentinel · Offline web demo ↓' : '下载 Orbit Sentinel 离线网页版 ↓', true);
    link('#project-clip', (en ? 'Watch ' : '观看') + label + ' ↓');
    top.append(links);
    if (limbo) top.after(clip);
    else (document.getElementById('collision') || document.querySelector('.case-content')).prepend(clip);
  }
  window.addEventListener('portfolio-language', addMedia);
  addMedia();
})();