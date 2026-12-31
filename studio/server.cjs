const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const {join,extname}=require('node:path');
const types={'.png':'image/png','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.jpg':'image/jpeg','.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.vcf':'text/vcard'};
const files=new Set(['assets/type1.ttf','edition.js','jagathkrishnan_resume_final.docx','assets/share.jpg','index.html','studio.js','content.js','studio.css','assets/Serif.ttf','assets/Italic.ttf','assets/side-profile.png','assets/gallery.jpg','assets/lake.jpg','assets/structure.jpg','assets/exposure.jpg','assets/stair.jpg','assets/passage.jpg','jagath.vcf','assets/type0.ttf','assets/type3.ttf']);
const server=createServer(async(req,res)=>{
 function send(code,type,data){
  res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(data);
 }
 const file=req.url.split('?')[0].slice(1)||'index.html';
 if(req.method==='GET'&&files.has(file)){
  try{
   let data=await readFile(join(__dirname,file));
   if(extname(file)==='.docx')res.setHeader('Content-Disposition','attachment; filename="'+file+'"');
   if(file==='index.html'){
    const image=new URL('assets/share.jpg',process.env.SITE_URL||'http://127.0.0.1:'+(process.env.PORT||5175)+'/');
    data=data.toString().replace('content="assets/share.jpg"','content="'+image.href+'"');
   }
   return send(200,types[extname(file)],data);
  }catch{}
 }
 send(404,'text/plain','Not found');
});
server.listen(Number(process.env.PORT||5175),'127.0.0.1',()=>console.log('Portfolio at http://127.0.0.1:'+server.address().port));
