import {createServerClient} from "@supabase/ssr";
import {config} from "dotenv";
import assert from "node:assert/strict";
config({path:".env.local"});
const base="http://127.0.0.1:3159";
for (const name of ["admin","manager","sales","operations","agent","hr","finance"]) {
  const jar=new Map();
  const supabase=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{
    cookies:{getAll:()=>Array.from(jar,([name,value])=>({name,value})), setAll:items=>items.forEach(({name,value})=>jar.set(name,value))}
  });
  const {error}=await supabase.auth.signInWithPassword({email:name+"@enterprise-demo.com",password:process.env.TEST_DEMO_PASSWORD});
  assert.ifError(error);
  try {
    const headers={cookie:Array.from(jar,([k,v])=>k+"="+v).join("; ")};
    const admin=name==="admin", manager=admin||name==="manager";
    for (const [path,allow] of [["/api/settings",admin],["/admin/settings",admin],["/admin/staff-permissions",manager],["/admin/analytics",manager],...(name==="finance"?[["/admin/units",true]]:[])]) {
      const r=await fetch(base+path,{headers,redirect:"manual"});
      const html=await r.text();
      const redirect=r.headers.get("location")||html.match(/NEXT_REDIRECT;replace;([^;]+)/)?.[1];
      if(allow) {
        assert.equal(r.status,200,name+" "+path);
        assert.ok(!redirect && !html.includes("Click Available Unit to Mark Sold"),name+" "+path+" "+redirect);
      } else if(path.startsWith("/api")) assert.equal(r.status,403);
      else assert.match(redirect||"",/\/admin\/(dashboard|finance-installments)/,name+" "+path+" "+r.status);
    }
    console.log("PASS authenticated HTTP",name);
  } finally {await supabase.auth.signOut({scope:"local"})}
}
