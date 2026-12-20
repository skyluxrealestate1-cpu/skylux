import { normalizeToSkyLuxStage } from "./skylux-stages";

export function salesPerformance(
  filteredLeads: { status: string; assignedTo: string | null; replyMinutes: number | null; siteVisitAt: Date | null }[],
  allUsers: { id: string; name: string; role: string }[],
  allContracts: { agentUserId: string | null; dealStage: string | null }[],
) {
  const total = Math.max(filteredLeads.length, 1);

  const stageReachOrder: Record<string, number> = {
    NEW: 1,
    CONTACTED: 2,
    QUALIFIED: 3,
    SITE_VISIT_BOOKED: 4,
    OFFER_EOI: 5,
    RESERVED: 6,
    CONTRACT_SIGNED: 7,
    COMMISSION_COLLECTED: 8,
    LOST: 2,
  };

  const reachedAtLeast = (minOrder: number) =>
    Math.round(
      (filteredLeads.filter((l) => {
        const st = normalizeToSkyLuxStage(l.status);
        return (stageReachOrder[st] || 1) >= minOrder;
      }).length /
        total) *
        100
    );

  const funnel = {
    contactedPct: reachedAtLeast(2),
    qualifiedPct: reachedAtLeast(3),
    visitPct: reachedAtLeast(4),
    offerPct: reachedAtLeast(5),
    reservedPct: reachedAtLeast(6),
    contractPct: reachedAtLeast(7),
    wonPct: reachedAtLeast(8),
  };

  const agentStats = allUsers
    .filter((u) => u.role !== "DEV_ADMIN")
    .map((u) => {
      const uLeads = filteredLeads.filter((l) => l.assignedTo === u.id);
      const replies = uLeads
        .map((l) => l.replyMinutes)
        .filter((m): m is number => typeof m === "number" && m > 0);
      const avgReplyMin =
        replies.length > 0
          ? Math.round(replies.reduce((a, b) => a + b, 0) / replies.length)
          : null;
      const visits = uLeads.filter(
        (l) => normalizeToSkyLuxStage(l.status) === "SITE_VISIT_BOOKED" || Boolean(l.siteVisitAt)
      ).length;
      const deals = allContracts.filter(
        (c) => c.agentUserId === u.id && c.dealStage !== "CANCELLED"
      ).length;
      return {
        id: u.id,
        name: u.name.split(" (")[0],
        role: u.role,
        leadsCount: uLeads.length,
        avgReplyMin,
        visitsCount: visits,
        dealsCount: deals,
        conversionPct: uLeads.length > 0 ? Math.round((deals / uLeads.length) * 100) : 0,
      };
    });

  return { funnel, agentStats };
}
