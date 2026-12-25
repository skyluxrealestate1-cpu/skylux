import {config} from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
config({path:'.env.local'});
for(const name of ['anon','admin','manager','sales','operations','agent','hr','finance']){
 const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 if(name!=='anon'){
 const {error}=await client.auth.signInWithPassword({email:name+'@enterprise-demo.com',password:process.env.TEST_DEMO_PASSWORD});
 if(error){console.log(name,error.message);process.exitCode=1;continue}
 }
 for(const table of ['user','business_requests','finance_contracts','skylux_settings','re_units']){
 const {status,error}=await client.from(table).select('*',{head:true}).limit(1);
 assert.ok([401,403].includes(status),name+' '+table+' '+status+' '+error?.message);
 }
 console.log('PASS direct access denied',name)
 if(name!=='anon')await client.auth.signOut({scope:'local'});
}
