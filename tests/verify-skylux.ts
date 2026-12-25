import {getAnalytics} from "../src/db/queries/period-report";
import {db} from "../src/db";
import {sql} from "drizzle-orm";
import assert from "node:assert/strict";
import {getSkyLuxDealsFull} from "../src/db/queries/skylux";
import {getFinanceDashboardData} from "../src/db/queries/finance";
import {getSalesAgentPersonalSummary} from "../src/db/queries/hr";
async function main(){
 const access=await db.execute(sql`select relname,relrowsecurity,
   has_table_privilege('anon',oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') as anon_access,
   has_table_privilege('authenticated',oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') as user_access
   from pg_class where relnamespace='public'::regnamespace and relkind in ('r','p')`);
 assert.ok(access.rows.length>0);
 assert.deepEqual(access.rows.filter(t=>!t.relrowsecurity||t.anon_access||t.user_access),[]);
 console.log("RLS and grants verified:",access.rows.length,"tables");
 const report=await getAnalytics("2026-12-01","2026-12-05",null);
 const count=await db.execute(sql`select count(*) n from business_requests where not is_archived and (created_at at time zone 'UTC' at time zone 'Africa/Cairo')::date between '2026-12-01' and '2026-12-05'`);
 const n=Number(count.rows[0].n);
 assert.equal(report.kpi.totalLeads,n);
 for(const series of [report.heatmap,report.statusDistribution,report.volume,report.sources])assert.equal(series.reduce((n,x)=>n+x.count,0),n);
 console.log("Cairo Dec 1–5:",n,"all series agree");
 const users=(await db.execute(sql`select id,email from "user" where role='SALES' and is_active`)).rows;
 for(const staff of users){
 const deals=await getSkyLuxDealsFull([String(staff.id)],false,false);
 assert.ok(deals.leads.every(l=>l.assignedTo===staff.id));
 assert.ok(deals.deals.every(l=>l.agentUserId===staff.id));
 assert.ok(!deals.availableUnits.some(u=>u.unitCode==="U-101"||u.unitCode==="B12-102"));
 const summary=await getSalesAgentPersonalSummary(String(staff.id),String(staff.email));
 for(const d of deals.deals.filter(d=>["CONTRACT_SIGNED","COMMISSION_COLLECTED"].includes(d.dealStage))){
   const c=summary.dealCommissions.find(c=>c.unit===d.unitCode);
   assert.ok(c);
   assert.deepEqual([c.rate,c.amount,c.share,c.payout],[d.commRate,d.totalCommission,d.agentSharePct,d.agentCommission]);
 }
 console.log("Own leads:",deals.leads.length,"earned",summary.totalEarnedCommissions);
 }
 const finance=await getFinanceDashboardData();
 assert.ok(!finance.contracts.some(c=>c.status==="CANCELLED"||c.dealStage==="CANCELLED"));
 assert.ok(finance.contracts.every(c=>["CONTRACT_SIGNED","COMMISSION_COLLECTED"].includes(c.dealStage)));
 const mismatches=await db.execute(sql`select c.id from finance_contracts c
 left join business_requests l on c.lead_id=l.id left join re_units u on c.unit_id=u.id
 left join re_developers d on u.developer_id=d.id
 where c.status<>'CANCELLED' and (l.id is null or u.id is null or l.linked_unit_id is distinct from c.unit_id
 or c.unit_code is distinct from u.unit_code or c.developer_id is distinct from u.developer_id
 or c.deal_stage is distinct from l.status or c.commission_amount<>round(c.unit_price*c.commission_rate/100)
 or (c.deal_stage in ('RESERVED','OFFER_EOI') and c.commission_rate is distinct from d.commission_rate))`);
 assert.deepEqual(mismatches.rows,[]);
 console.log("Commission review", finance.contracts.filter(c=>c.needsCommissionReview).map(c=>c.unitCode));
 console.log("Contracts",finance.contracts.length,"broker links",finance.contracts.filter(c=>c.brokerId).length,"company revenue",finance.summary.totalCollectedRevenue);
}
main().then(()=>process.exit(0)).catch(e=>{console.error(e.message);process.exit(1)});

