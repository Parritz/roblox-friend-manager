# Roblox Friend Manager

A Chrome/Edge extension for bulk-accepting friend requests and bulk-unfriending on
Roblox.

## Installing

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and pick this folder (`roblox-friend-manager`).
4. Pin the extension so the icon is visible.

## Using it

The extension never reads, copies or stores your `.ROBLOSECURITY` cookie. It sends requests directly to Roblox using your existing signed-in session.

- **Start accepting friend requests** - a toggle. Accepts requests that pass your
  filters, paced, then stays armed: it keeps re-checking and accepts new requests as they arrive.
  Press it again (or **Stop**) to disarm. While idle it checks every 30s, easing out
  to every 3 minutes if nothing turns up, and snapping back the moment someone does.
- **Unfriend everyone** - scans your friends list first, shows *"remove N, keep M"*,
  and waits for you to confirm before removing anything.
- **Unblock everyone** - reads your blocked list, shows *"unblock N, keep M
  blacklisted"*, and waits for you to confirm. Use it when you hit Roblox's block
  limit. Anyone on your **blacklist** stays blocked, and blacklisted people who
  aren't blocked yet (e.g. added by username) get blocked at the end of the run.
- **Stop** - halts immediately. Progress is checkpointed, so restarting picks up
  where it left off rather than starting over.

Set up the **keep-list** first, from Settings. It loads your friends list
automatically; tick anyone who should survive the post-stream cleanup and it saves
as you go. People who aren't current friends can be added by username and show up
in the same list with a "not a friend" tag.

### Blacklist

Settings → **Blacklist** lists everyone you currently have blocked. Tick the
recurring griefers you want blocked permanently, or add someone by username. The
blacklist is stored by user id, so renaming doesn't get anyone off it. Friend
requests from blacklisted users are always declined while accepting is on,
regardless of your accept filters.

## Tuning

Settings → **Pacing**. If you see rate-limit pauses in the log, raise the starting
delay. If runs feel slow and the log is clean, lower the floor. The extension
adapts within those bounds on its own.

---

Made with ❤️ by [Parritz](https://github.com/parritz/)