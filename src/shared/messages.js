// Message types and enums shared by the popup, options page and service worker.

export const MSG = {
	GET_STATE: 'GET_STATE',
	START_JOB: 'START_JOB',
	STOP_JOB: 'STOP_JOB',
	RESET_STATE: 'RESET_STATE',
	STATE_CHANGED: 'STATE_CHANGED',
	WHOAMI: 'WHOAMI',
	LIST_FRIENDS: 'LIST_FRIENDS',
	FRIENDS_CHUNK: 'FRIENDS_CHUNK',
	GET_USER_CARDS: 'GET_USER_CARDS',
	RESOLVE_USERNAMES: 'RESOLVE_USERNAMES',
	SAVE_SETTINGS: 'SAVE_SETTINGS',
	SAVE_KEEP_LIST: 'SAVE_KEEP_LIST',
	LIST_BLOCKED: 'LIST_BLOCKED',
	SAVE_BLACKLIST: 'SAVE_BLACKLIST',
	CLEAR_LOG: 'CLEAR_LOG',
};

export const JOB = {
	ACCEPT: 'accept',
	UNFRIEND: 'unfriend',
	// Unblock everyone except the blacklist, then make sure the blacklist is blocked.
	// See background/jobs/unblock.js.
	UNBLOCK: 'unblock',
	// Started by the extension itself, not the popup: on a timer and after an accept
	// run. See background/jobs/auto-trim.js.
	AUTO_TRIM: 'auto-trim',
};

export const STATUS = {
	IDLE: 'idle',
	SCANNING: 'scanning',
	AWAITING_CONFIRM: 'awaiting-confirm',
	RUNNING: 'running',
	PAUSED: 'paused',
	DONE: 'done',
	ERROR: 'error',
};

/** Jobs that scan first and wait for an explicit yes before changing anything. */
export const CONFIRM_JOBS = [JOB.UNFRIEND, JOB.UNBLOCK];

export const ACTIVE_STATUSES = [STATUS.SCANNING, STATUS.RUNNING];
