// Package an additive prototype alongside the existing main-branch website.
import fs from 'node:fs/promises';
import path from 'node:path';
const [publishedSource,output]=process.argv.slice(2);
if(!publishedSource||!output)throw new Error('Provide the main-branch source directory and output directory.');
const destination=path.resolve(output);
async function copyTree(source,target){
 await fs.mkdir(target,{recursive:true});
 for(const item of await fs.readdir(source,{withFileTypes:true})){
  const from=path.join(source,item.name),to=path.join(target,item.name);
  if(item.isDirectory())await copyTree(from,to);
  else if(/\.(html|css|js|png|jpg|jpeg|webp|svg|glb)$/i.test(item.name))await fs.copyFile(from,to);
 }
}
await fs.mkdir(destination,{recursive:true});
for(const item of await fs.readdir(publishedSource)){
 if(/\.(html|css)$/.test(item))await fs.copyFile(path.join(publishedSource,item),path.join(destination,item));
}
for(const folder of ['js','素材','assets'])await copyTree(path.join(publishedSource,folder),path.join(destination,folder));
const prototype=path.join(destination,'prototype3d');await copyTree('prototype3d',prototype);
const runtime=path.join(prototype,'runtime');await fs.mkdir(path.join(runtime,'js'),{recursive:true});
for(const file of ['audio','workshop','notebook','inventory','campaign','levels','circuit'])await fs.copyFile('js/'+file+'.js',path.join(runtime,'js',file+'.js'));
for(const file of ['style.css','interactions.css'])await fs.copyFile(file,path.join(runtime,file));
await copyTree('素材',path.join(runtime,'素材'));await copyTree('assets/interactions',path.join(runtime,'assets/interactions'));
let html=await fs.readFile(path.join(prototype,'index.html'),'utf8');
html=html.replace('<base href="../">','<base href="runtime/">').replaceAll('prototype3d/','../').replace('href="index.html"','href="../../index.html"');
await fs.writeFile(path.join(prototype,'index.html'),html);
let main=await fs.readFile(path.join(prototype,'main.js'),'utf8');main=main.replaceAll("'../js/","'./runtime/js/");await fs.writeFile(path.join(prototype,'main.js'),main);
await fs.copyFile('prototype3d/vendor/LICENSE',path.join(prototype,'vendor/LICENSE'));
console.log('Packaged existing main site and isolated /prototype3d/ runtime.');
