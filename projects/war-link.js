window.addEventListener('portfolio-language',()=>{
 const top=document.querySelector('.case-top')
 if(!top||document.getElementById('war-link'))return
 const en=document.documentElement.lang==='en'
 const line=document.createElement('div')
 line.id='war-link';line.style.cssText='display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:24px 0'
 line.innerHTML='<a style="display:inline-flex;padding:13px 22px;background:#bfe3ce;color:#132d24;border-radius:6px;font-weight:600;text-decoration:none" href="./war/index.html">'+(en?'Play against 3 computers · 中文 ↗':'进入四人对局　↗')+'</a><a style="color:inherit" href="#ford">'+(en?'Learn the rules ↓':'先学渡河 ↓')+'</a><small>'+(en?'Chinese board · auto-saves here':'你执一国，三国由电脑操控 · 本机自动存档')+'</small>'
 top.append(line)
})