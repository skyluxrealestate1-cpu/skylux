import {getAnalytics} from "../src/db/queries/period-report";
import {db} from "../src/db";
import {sql} from "drizzle-orm";
import assert from "node:assert/strict";
import {getSkyLuxDealsFull} from "../src/db/queries/skylux";
import {getFinanceDashboardData} from "../src/db/queries/finance";
import {getSalesAgentPersonalSummary} from "../src/db/queries/hr";
async function main(){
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
 console.log("Own leads:",deals.leads.length,"earned",summary.totalEarnedCommissions);
 }
 const finance=await getFinanceDashboardData();
 assert.ok(!finance.contracts.some(c=>c.status==="CANCELLED"||c.dealStage==="CANCELLED"));
 console.log("Contracts",finance.contracts.length,"broker links",finance.contracts.filter(c=>c.brokerId).length,"company revenue",finance.summary.totalCollectedRevenue);
}
main().then(()=>process.exit(0)).catch(e=>{console.error(e.message);process.exit(1)});

