'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';

type Status={role:string;issuing_enabled:boolean;quickbooks?:{connected:boolean}};
export default function QuickBooksDisconnect(){
 const [status,setStatus]=useState<Status|null>(null);
 const [error,setError]=useState('');
 const [confirm,setConfirm]=useState(false);
 const [busy,setBusy]=useState(false);
 const [done,setDone]=useState(false);
 useEffect(()=>{let active=true;fetch('/api/work-billing',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Sign in with your RMC administrator account to manage this connection.');return r.json();}).then(d=>{if(active)setStatus(d);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[]);
 async function disconnect(){setBusy(true);setError('');try{
  const r=await fetch('/api/work-billing/quickbooks/disconnect',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  const d=await r.json();if(!r.ok)throw Error(typeof d.detail==='string'?d.detail:'Disconnection could not be confirmed.');
  setDone(true);setConfirm(false);
 }catch(e){setError(e instanceof Error?e.message:'Disconnection could not be confirmed.');}finally{setBusy(false);}}
 return <main className="mx-auto max-w-2xl px-6 py-16"><p className="text-sm font-semibold text-purple-700">CONTRACTPROS · RMC ENGINEERING &amp; AUTOMATION</p><section className="mt-5 space-y-5 rounded-3xl border border-purple-100 bg-white p-8 shadow-sm"><h1 className="text-3xl font-semibold">QuickBooks connection</h1><p>Manage ContractPros’ access to RMC’s QuickBooks account. Opening this page does not disconnect anything.</p>{error&&<p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}{done?<p role="status" className="rounded-xl bg-green-50 p-4 text-green-900">QuickBooks is disconnected. Automatic invoicing remains off. Existing invoices and timesheets have been kept.</p>:status?.role==='admin'?<>{status.issuing_enabled?<p className="rounded-xl bg-amber-50 p-4">Turn automatic invoicing off before disconnecting. Contact the platform administrator to pause issuing.</p>:!status.quickbooks?.connected?<p>No QuickBooks connection is stored in ContractPros.</p>:<><p>Disconnecting revokes this app’s QuickBooks access and clears its saved connection. It does not delete invoices or cancel subscriptions.</p>{confirm?<div className="space-y-4 rounded-xl bg-amber-50 p-4"><p>Disconnect RMC QuickBooks now? Reconnecting will require authorisation in Intuit.</p><button disabled={busy} onClick={()=>void disconnect()} className="rounded-xl bg-purple-700 px-5 py-3 text-white disabled:opacity-50">{busy?'Disconnecting…':'Confirm disconnect'}</button><button disabled={busy} onClick={()=>setConfirm(false)} className="ml-4 underline">Keep connected</button></div>:<button onClick={()=>setConfirm(true)} className="rounded-xl border border-purple-700 px-5 py-3 text-purple-700">Disconnect QuickBooks</button>}</>}</>:status?<p>Only an RMC administrator can manage this connection.</p>:!error?<p>Checking connection…</p>:null}<div className="flex flex-wrap gap-5"><Link href="/dashboard/timesheets" className="text-purple-700 underline">Return to timesheets</Link><Link href="/login" className="text-purple-700 underline">Sign in</Link></div></section></main>;
}
