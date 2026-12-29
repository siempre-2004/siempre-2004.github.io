import {cp,mkdir,rm} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const dist=new URL('dist/',root);
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for(const path of ['index.html','src','assets','vendor','data','docs','licenses','LICENSE','THIRD_PARTY_NOTICES.md','README.md','scripts']) {
  await cp(new URL(path,root),new URL(path,dist),{
    recursive:true,
    filter:source=>!source.split('/').includes('__pycache__')&&!source.endsWith('.pyc')
  });
}
console.log('Packaged unchanged atlas assets, source data, image credits and license notices.');
