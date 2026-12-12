const T=require('node:test');const A=require('node:assert/strict');const fs=require('node:fs');const p=require('node:path');
const web=p.join(__dirname,'../web');
const read=name=>fs.readFileSync(p.join(web,name),'utf8');
T('安装清单有独立显示、同目录启动以及可用的两种尺寸图标',()=>{
 const f=p.join(web,'manifest.webmanifest');A.ok(fs.existsSync(f),'首版安装清单还未生成');
 const m=JSON.parse(read('manifest.webmanifest'));A.equal(m.display,'standalone');A.equal(m.scope,'./');A.equal(m.start_url,'./');
 for(const size of [192,512]){const src=m.icons.find(v=>v.sizes===size+'x'+size&&v.type==='image/png')?.src;A.ok(src);const image=fs.readFileSync(p.join(web,src));A.equal(image.readUInt32BE(16),size);A.equal(image.readUInt32BE(20),size);}
});
T('界面不依赖在线脚本，所有必需资源列入离线缓存',()=>{
 const html=read('index.html');A.match(html,/rel="manifest"/);A.match(html,/apple-touch-icon/);
 const files=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(x=>!x.startsWith('#'));
 const sw=read('sw.js');for(const f of files){A.ok(!/^https?:/.test(f));A.ok(fs.existsSync(p.join(web,f)),f);A.ok(sw.includes(JSON.stringify(f)),f);}
});
