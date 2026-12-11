const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [l,w] of [['Phone',460],['Desktop',1500]]){const p=await b.newPage({viewport:{width:w,height:900}});await p.goto('file://'+process.cwd()+'/shots/fig-'+l+'.html');await p.waitForTimeout(300);await p.screenshot({path:'shots/figcheck-'+l+'.png',fullPage:true});console.log(l,await p.evaluate(()=>document.documentElement.scrollWidth))}
await b.close()})()
