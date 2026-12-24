// Run alongside the local Next server. Each invocation uses the configured database.
if (!process.env.CRON_SECRET) throw Error("Set CRON_SECRET in .env.local first");
const port = Number(process.env.PORT || 3000);
async function tick() {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/cron/operations`, {
      headers: { authorization: "Bearer " + process.env.CRON_SECRET },
      redirect: "error",
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) throw Error("Operations endpoint returned " + response.status);
    console.log(new Date().toISOString(), (await response.json()).counts);
  } catch (error) {
    console.error("Operations failed", error.message);
  }
}
await tick();
setInterval(tick, 10 * 60 * 1000);
