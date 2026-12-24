import assert from "node:assert/strict";
import test from "node:test";
import { getCairoParts, parseCairoLocalToDate, isPastInCairo } from "../src/lib/cairo-time";
import { canonicalPhoneKey, validateEgyptOrIntlPhone } from "../src/lib/phone-validation";
import { checkStageGate } from "../src/lib/stage-gates";
import { canAccessModule, assertSeparationOfDuties } from "../src/lib/rbac-shared";
import { validSignature } from "../src/lib/meta/lead-ads";
import { reportRange } from "../src/db/queries/period-report";

test("canonical phones agree across local and international formats", () => {
  for (const number of ["01012345678", "+201012345678", "00201012345678", "010 1234 5678"]) {
    assert.equal(validateEgyptOrIntlPhone(number).valid, true);
    assert.equal(canonicalPhoneKey(number), "201012345678");
  }
  assert.equal(validateEgyptOrIntlPhone("abc").valid, false);
  assert.equal(validateEgyptOrIntlPhone("+971501234567").valid, true);
});
test("Cairo winter and summer appointments round trip", () => {
  for (const date of ["2026-01-10T09:15", "2026-07-10T16:45"]) {
    assert.equal(getCairoParts(parseCairoLocalToDate(date)).dateTimeLocal, date);
  }
  assert.ok(isPastInCairo("2020-01-01T10:00"));
});
test("dates cannot invert, include an impossible day or add an eighth day", () => {
  assert.equal(reportRange({ from: "2026-12-05", to: "2026-12-01" }), null);
  assert.equal(reportRange({ from: "2026-02-30", to: "2026-12-31" }), null);
  const r = reportRange({ range: "7d" })!;
  assert.equal(Date.parse(r.to) - Date.parse(r.from), 6 * 86400000);
});
test("skip requires management, reason and actual deposit", () => {
  const params = {
    currentStatus: "NEW",
    targetStage: "OFFER_EOI" as const,
    actorRole: "SALES",
    unitId: 1,
    eoiAmount: 1,
  };
  assert.equal(checkStageGate(params).ok, false);
  params.actorRole = "MANAGER";
  assert.equal(checkStageGate(params).ok, false);
  assert.ok(checkStageGate({ ...params, overrideReason: "Prequalified" }).usedOverride);
  assert.equal(checkStageGate({ ...params, overrideReason: "Prequalified", eoiAmount: 0 }).ok, false);
});
test("role boundaries and self approval", () => {
  for (const role of ["SALES", "HR", "AGENT", "MANAGER"]) assert.equal(canAccessModule(role, "finance"), false);
  assert.equal(canAccessModule("AGENT", "hr"), false);
  assert.equal(canAccessModule("FINANCE", "audit"), false);
  assert.throws(() =>
    assertSeparationOfDuties({ actorId: "1", beneficiaryUserId: "1", operationLabel: "payroll" }),
  );
});
test("unsigned lead ads rejected", () => assert.equal(validSignature("{}", null), false));
