// Unblock everyone, minus a permanent blacklist.
//
// Roblox caps how many people one account can block, so a long-running block
// list eventually fills up and has to be cleared. Recurring griefers shouldn't be
// freed along with everyone else, so the blacklist is the opposite of the
// keep-list: anyone on it is never unblocked, and if they aren't blocked right
// now (added by username, or unblocked by hand on the website) this job blocks
// them. Unblocks run first, so the slots they free are there for those blocks.
//
// Same scan -> confirm -> drain shape as unfriend.js: nothing changes until the
// popup shows "unblock N, keep M" and the user says yes.

import { STATUS } from '../../shared/messages.js';
import { AbortError, isAbort } from '../errors.js';

const idSet = (list) => new Set(list.map((entry) => Number(entry.id)));

/** Builds state.queue. Does not unblock or block anyone. */
export async function scanUnblockTargets(ctx) {
	const { api, state, blacklist, signal, log, commit } = ctx;

	state.status = STATUS.SCANNING;
	state.message = 'Reading your blocked list...';
	await commit();

	const blocked = await api.getBlockedUserIds(signal);
	const permanent = idSet(blacklist);
	const blockedSet = new Set(blocked);

	const unblock = blocked
		.filter((id) => !permanent.has(id))
		.map((id) => ({ id, name: '', action: 'unblock' }));
	const block = blacklist
		.filter((entry) => !blockedSet.has(Number(entry.id)))
		.map((entry) => ({ id: Number(entry.id), name: entry.name || '', action: 'block' }));

	// The blocked list is ids only. Names are for the log; failing to get them
	// costs labels, not the run.
	if (unblock.length) {
		state.message = 'Looking up usernames...';
		await commit();
		try {
			await api.fillMissingNames(unblock, signal);
		} catch (err) {
			if (isAbort(err) || err.kind === 'auth') throw err;
		}
	}

	state.queue = [...unblock, ...block];
	state.total = state.queue.length;
	state.keptCount = blocked.length - unblock.length;
	state.blockCount = block.length;
	state.done = 0;
	state.skipped = 0;
	state.failed = 0;
	state.status = STATUS.AWAITING_CONFIRM;
	state.message =
		`Unblock ${unblock.length}, keep ${state.keptCount} blacklisted` +
		(block.length ? `, block ${block.length}.` : '.');
	await commit();

	log(
		'info',
		`Scan complete: ${blocked.length} blocked, ${unblock.length} to unblock, ` +
			`${state.keptCount} blacklisted kept` +
			(block.length ? `, ${block.length} blacklisted not blocked yet.` : '.')
	);
	return state;
}

/** Works through state.queue. Checkpointed after every item. */
export async function drainUnblockQueue(ctx) {
	const { api, state, signal, log, commit } = ctx;

	while (state.queue && state.queue.length > 0) {
		if (signal.aborted) throw new AbortError();

		const target = state.queue[0];
		const label = target.name || `User ${target.id}`;
		const blocking = target.action === 'block';

		try {
			if (blocking) await api.blockUser(target.id, signal);
			else await api.unblockUser(target.id, signal);
			state.done++;
			log('info', `${blocking ? 'Blocked' : 'Unblocked'} ${label}`);
		} catch (err) {
			if (isAbort(err) || err.kind === 'auth') throw err;
			if (err.kind === 'terminal') {
				state.skipped++;
				log('warn', `Skipped ${blocking ? 'blocking' : 'unblocking'} ${label}: ${err.message}`);
			} else {
				state.failed++;
				log('error', `Failed to ${blocking ? 'block' : 'unblock'} ${label}: ${err.message}`);
			}
		}

		// Dropped only once resolved, so an eviction mid-request costs at most one
		// repeated call - and unblocking someone already unblocked is harmless.
		state.queue = state.queue.slice(1);
		await commit();
	}
}
