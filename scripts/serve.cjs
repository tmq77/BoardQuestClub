const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const root=path.resolve(__dirname,'../web');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.png':'image/png'};
const server=http.createServer(async(req,res)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  try{
    const u=new URL(req.url,'http://localhost');
    const name=decodeURIComponent(u.pathname);
    if(name!=='/'&&!/^\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+$/i.test(name))throw new Error('invalid path');
    const file=path.resolve(root,name==='/'?'index.html':'.'+name);
    const contentType=types[path.extname(file)];
    if(!file.startsWith(root+path.sep)||!contentType)throw new Error('unsupported path');
    const data=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':contentType,'Content-Length':data.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Not found');}
});
if(require.main===module){
  const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||4173);
  server.listen(port,host,()=>console.log('Board Quest Club: http://'+host+':'+server.address().port));
}
module.exports=server;
