import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import Sheet from "@/components/pearl/Sheet";
import Toggle from "@/components/pearl/Toggle";
import { acceptInvite, inviteFriend, removeFriend, setSharing as saveSharing } from "@/lib/server-fns";

const field =
  "flex-1 rounded-2xl border border-[#4A3E30]/12 bg-white/75 px-3.5 py-2 text-[13px] text-[#262320] placeholder:text-[#B0A493] focus:border-[#4A3E30]/30 focus:outline-none";

export default function FriendsSheet({ open, onClose, friends }) {
  const [data, setData] = useState(friends);
  const [sharing, setIsSharing] = useState(friends.sharing);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const router = useRouter();
  const invite = useServerFn(inviteFriend);
  const accept = useServerFn(acceptInvite);
  const share = useServerFn(saveSharing);
  const unfriend = useServerFn(removeFriend);

  useEffect(() => setData(friends), [friends]);
  useEffect(() => setIsSharing(friends.sharing), [friends.sharing]);

  const toggleSharing = async (value) => {
    setIsSharing(value);
    try {
      await share({ data: { enabled: value } });
      await router.invalidate();
      toast.success(value ? "Sharing turned on" : "Sharing off");
    } catch (error) {
      setIsSharing(!value);
      toast.error(error?.message || "That didn't work");
    }
  };

  const run = async (action, message) => {
    setBusy(true);
    try {
      await action();
      await router.invalidate();
      if (message) toast.success(message);
    } catch (error) {
      toast.error(error?.message || "That didn't work");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Friends"
      description="Off by default. Friends only ever see the percentage of a goal you've reached — never balances or transactions."
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/60 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[13px] text-[#262320]">Share goal progress</p>
            <p className="text-[11px] leading-relaxed text-[#A89C8B]">
              {sharing ? "On — friends see percentages only" : "Only you see your money"}
            </p>
          </div>
          <Toggle checked={sharing} onChange={toggleSharing} label="Share goal progress" />
        </div>

        <div className="flex items-center gap-2">
          <input
            className={field}
            placeholder="friend@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await invite({ data: { email } });
                setEmail("");
              }, "Invite saved")
            }
            className="press rounded-full bg-[#C1A9BD] px-4 py-2 text-[12.5px] font-medium text-[#2A2621] disabled:opacity-50"
          >
            Invite
          </button>
        </div>

        {data.invites.length ? (
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Invited you</p>
            <ul className="mt-2 space-y-2">
              {data.invites.map((item) => (
                <li key={item.id} className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-2.5">
                  <span className="text-[13px] text-[#3A342C]">{item.name}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(() => accept({ data: { id: item.id } }), "You're connected")}
                    className="press rounded-full bg-[#C1A9BD] px-3.5 py-1.5 text-[11.5px] font-medium text-[#2A2621]"
                  >
                    Accept
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {data.pending.length ? (
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Waiting on them</p>
            <ul className="mt-2 space-y-2">
              {data.pending.map((item) => (
                <li key={item.id} className="flex items-center justify-between rounded-2xl bg-white/50 px-4 py-2.5">
                  <span className="truncate text-[12.5px] text-[#6B6156]">{item.email}</span>
                  <span className="text-[11px] text-[#A89C8B]">Invited</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {data.friends.length ? (
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Friends</p>
            <ul className="mt-2 space-y-2">
              {data.friends.map((item) => (
                <li key={item.id} className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-2.5">
                  <span className="text-[13px] text-[#3A342C]">{item.name}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(() => unfriend({ data: { id: item.id } }), "Friend removed")}
                    className="text-[11px] text-[#B4735A]"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {data.sharedWithMe.length ? (
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Shared with you</p>
            <ul className="mt-2 space-y-2">
              {data.sharedWithMe.map((item) => (
                <li key={item.id} className="rounded-2xl bg-white/60 px-4 py-3">
                  <p className="text-[13px] text-[#262320]">{item.name}</p>
                  <p className="num mt-1 text-[11.5px] leading-relaxed text-[#8A8378]">
                    Budget {item.budget}% · Emergency {item.emergency}% · Debt {item.debt}% · Invested{" "}
                    {item.investments}%
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <p className="text-[11px] leading-relaxed text-[#A89C8B]">
          Friends need a Pearl account with that email to connect. Balances, account names and transactions are never
          shared.
        </p>
      </div>
    </Sheet>
  );
}