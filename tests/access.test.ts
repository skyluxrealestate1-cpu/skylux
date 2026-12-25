import assert from "node:assert/strict";
import { canAccessModule } from "../src/lib/rbac-shared";
for (const role of ["ADMIN","MANAGER","SALES","AGENT","FINANCE","HR"]) {
  assert.equal(canAccessModule(role,"staff"),["ADMIN","MANAGER"].includes(role),role+" staff");
  assert.equal(canAccessModule(role,"settings"),role==="ADMIN",role+" settings");
  assert.equal(canAccessModule(role,"analytics"),["ADMIN","MANAGER"].includes(role),role+" analytics");
}
