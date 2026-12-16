import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { clearSubscriptionCache, summarize, syncSubscriptions } from "@/lib/subscriptions.server";

export const getSubscriptions = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const rows = await syncSubscriptions(base, context.user.id);
    return summarize(rows);
  });

export const setSubscriptionStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), status: z.enum(["active", "ignored"]) }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    await base.entities.Subscription.update(data.id, { status: data.status });
    clearSubscriptionCache(context.user.id);
    return { ok: true };
  });