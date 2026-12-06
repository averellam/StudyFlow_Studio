import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
export const model=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validate(m){
 const ids=new Set();
 for(const a of m.audiences){if(!/^[a-z0-9-]+$/.test(a.id)||ids.has(a.id)||!a.proof||!a.value||!a.keyword)throw Error('Invalid audience or missing proof');readFileSync(resolve(a.proof));ids.add(a.id);}
 const campaigns=new Set();
 for(const c of m.campaigns){if(Object.keys(c).some(k=>!['id','audience','channel','medium','headline','description','cta','offer','kpi'].includes(k))||!ids.has(c.audience)||!/^search-[a-z0-9-]+$/.test(c.id)||campaigns.has(c.id)||c.channel!=='google'||c.medium!=='cpc'||c.headline.length>m.limits.headline||c.description.length>m.limits.description)throw Error('Invalid campaign');campaigns.add(c.id);}
}
export function utm(c,base='http://localhost:3000'){const u=new URL('/campaign-'+c.id+'.html',base);for(const [k,v] of Object.entries({utm_source:c.channel,utm_medium:c.medium,utm_campaign:c.id,campaign_id:c.id}))u.searchParams.set(k,v.toLowerCase());return u.href;}
export function render(a,c=null,base=''){
 const path=c?'campaign-'+c.id+'.html':'audience-'+a.id+'.html';
 const title=c?c.headline:a.title,description=c?c.description:a.description;
 const canonical=base?'<link rel="canonical" href="'+escape(base+'/'+(c?'audience-'+a.id+'.html':path))+'">':'';
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,description,about:{'@type':'SoftwareApplication',name:model.product}}).replace(/</g,'\\u003c');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'"><meta name="robots" content="'+(c||!base?'noindex,follow':'index,follow')+'">'+canonical+'<meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:type" content="website"><script type="application/ld+json">'+schema+'</script><style>body{font:18px/1.7 system-ui;background:#f8f9f7;color:#273a35;max-width:800px;margin:40px auto;padding:24px}a{color:#315b45}h1{line-height:1.2}a:focus-visible{outline:3px solid #315b45}</style></head><body><header><a href="/about.html">StudyFlow</a></header><main><h1>'+escape(c?c.headline:a.h1)+'</h1><p>'+escape(description)+'</p><h2>How it helps</h2><p>'+escape(a.value)+'</p><p>'+escape(c?c.offer:model.pricing)+'</p><a href="/">'+escape(c?c.cta:'Open your workspace')+'</a><h2>What to know</h2><p>'+escape(model.legal)+'</p></main><footer><a href="/about.html">About StudyFlow</a> · <a href="/growth-help.html">Help</a></footer><script src="/growth-metrics.js" defer></script></body></html>\n';
}
export function generate(out='public',base=process.env.PUBLIC_URL||''){
 validate(model);base=/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?\/?$/.test(base)?base.replace(/\/$/,''):'';
 mkdirSync(out,{recursive:true});
 for(const a of model.audiences)writeFileSync(resolve(out,'audience-'+a.id+'.html'),render(a,null,base));
 for(const c of model.campaigns)writeFileSync(resolve(out,'campaign-'+c.id+'.html'),render(model.audiences.find(a=>a.id===c.audience),c,base));
 if(base)writeFileSync(resolve(out,'growth-sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['about.html','growth-help.html',...model.audiences.map(a=>'audience-'+a.id+'.html')].map(p=>'<url><loc>'+escape(base+'/'+p)+'</loc></url>').join('')+'</urlset>');
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname))generate();
