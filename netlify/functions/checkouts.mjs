import {getStore} from '@netlify/blobs';
import {randomUUID,timingSafeEqual,createHash} from 'node:crypto';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const digest=s=>createHash('sha256').update(s).digest();
function authorized(req){const secret=process.env.MANAGE_PASSWORD;return !!secret&&timingSafeEqual(digest(secret),digest(req.headers.get('X-Manage-Password')||''));}
export default async function(req){try{
const method=req.method;if(!['GET','POST','DELETE'].includes(method))return json({error:'Method not allowed'},405);
let body={};if(method!=='GET'){if(!req.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required'},415);try{const raw=await req.text();if(raw.length>4096)return json({error:'Request too large'},413);body=JSON.parse(raw);if(!body||typeof body!=='object')throw Error();}catch{return json({error:'Invalid request'},400);}}
if(method==='DELETE'||body.action==='authenticate'){if(!process.env.MANAGE_PASSWORD)return json({error:'Management password has not been configured.'},503);if(!authorized(req))return json({error:'Incorrect management password.'},401);if(body.action==='authenticate'&&method==='POST')return json({ok:true});}
const store=getStore({name:'golf-cart-checkouts',consistency:'strong'});
if(method==='GET'){const {blobs}=await store.list();const entries=(await Promise.all(blobs.map(({key})=>store.get(key,{type:'json'})))).filter(Boolean).sort((a,b)=>b.time.localeCompare(a.time));return json({entries});}
if(method==='DELETE'){if(typeof body.id!=='string'||! /^[0-9a-f-]{36}$/.test(body.id))return json({error:'Invalid entry ID'},400);await store.delete(body.id);return json({ok:true});}
const name=typeof body.name==='string'?body.name.trim():'',phone=typeof body.phone==='string'?body.phone.trim():'',cart=String(body.cart);if(!name||name.length>100||phone.length>40||phone.replace(/\D/g,'').length<7||!['1','2'].includes(cart))return json({error:'Enter a valid name, phone number and cart.'},400);
const entry={id:randomUUID(),name,phone,cart,time:new Date().toISOString()};await store.setJSON(entry.id,entry);return json({entry},201);
}catch(e){console.error('Checkout database operation failed',e);return json({error:'Database unavailable. Please try again.'},500);}}
