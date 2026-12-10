import {NextRequest,NextResponse} from 'next/server';
import {API_BASE_URL} from '@/lib/config';
async function proxy(req:NextRequest,ctx:{params:Promise<{path?:string[]}>}){
 const session=req.cookies.get('backend_session')?.value;
 if(!session)return NextResponse.json({detail:'Please sign in'},{status:401});
 const path=(await ctx.params).path||[];
 if(path.some(p=>!/^[-a-zA-Z0-9]+$/.test(p)))return NextResponse.json({detail:'Invalid path'},{status:400});
 if(req.method!=='GET'){
  const origin=process.env.NODE_ENV==='production'?'https://www.contractpros.co.uk':`http://${req.headers.get('host')}`;
  if(req.headers.get('origin')!==origin)return NextResponse.json({detail:'Invalid request origin'},{status:403});
 }
 try{
  const callback=path.join('/')==='quickbooks/callback';
  const headers:Record<string,string>={Cookie:decodeURIComponent(session)};
  let body:BodyInit|undefined;
  if(req.method!=='GET'){
   if(req.headers.get('content-type')?.startsWith('multipart/form-data')){
    if(!/^timesheets\/\d+\/contractor-invoices$/.test(path.join('/')))return NextResponse.json({detail:'Invalid upload path'},{status:400});
    if(Number(req.headers.get('content-length')||0)>4500000)return NextResponse.json({detail:'PDF must be under 4 MB'},{status:413});
    const form=await req.formData(),file=form.get('file');
    if(!(file instanceof File)||file.size>4*1024*1024)return NextResponse.json({detail:'Choose a PDF under 4 MB'},{status:422});
    body=form;
   }else{headers['Content-Type']='application/json';body=await req.text();}
  }
  const response=await fetch(`${API_BASE_URL}/work-billing${path.length?'/'+path.join('/'):''}${callback?req.nextUrl.search:''}`,{method:req.method,headers,body,cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(60000)});
  if(callback&&response.status===303)return NextResponse.redirect(new URL('/dashboard/timesheets?connected=1',req.url),303);
  if(response.ok&&response.headers.get('content-type')?.includes('application/pdf'))return new NextResponse(await response.arrayBuffer(),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="contractor-invoice.pdf"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':'sandbox'}});
  return NextResponse.json(await response.json(),{status:response.status,headers:{'Cache-Control':'private, no-store'}});
 }catch{return NextResponse.json({detail:'Unable to confirm the result. Reload before trying again.'},{status:503});}
}
async function privateProxy(req:NextRequest,ctx:{params:Promise<{path?:string[]}>}){
 const response=await proxy(req,ctx);
 response.headers.set('Cache-Control','no-store, no-cache');
 response.headers.set('Referrer-Policy','no-referrer');
 return response;
}
export const GET=privateProxy;export const POST=privateProxy;export const PUT=privateProxy;export const PATCH=privateProxy;
