/**
 * Fixed sample numbers for the product mockups. They have the same shape as the API's link stats
 * (`total`, `daily`, `by_hour`, `by_weekday`, `countries`, `devices`, `referrers`), so the panels render exactly as in apps/web.
 */

const DAYS = 30;
const LAST_DAY = Date.UTC(2026, 10, 30);
const DAY_MS = 24 * 60 * 60 * 1000;

/** A smooth, deterministic curve: no randomness, so the server and the browser render the same chart. */
const wave = (index: number) => Math.round(820 + 260 * Math.sin(index / 3.1) + 180 * Math.cos(index / 1.7) + index * 14);

export const sampleDaily = Array.from({ length: DAYS }, (_, index) => ({
	clicks: wave(index),
	date: new Date(LAST_DAY - (DAYS - 1 - index) * DAY_MS).toISOString().slice(0, 10),
}));

export const sampleRange = { from: sampleDaily[0].date, to: sampleDaily[DAYS - 1].date };

export const sampleTotal = sampleDaily.reduce((sum, day) => sum + day.clicks, 0);
export const samplePreviousTotal = Math.round(sampleTotal / 1.18);

export const sampleByHour = [120, 84, 61, 48, 52, 90, 210, 480, 820, 1040, 1180, 1260, 1310, 1220, 1190, 1240, 1300, 1380, 1290, 1120, 940, 720, 430, 240];

/** Index 0 is Sunday, as in the API. */
export const sampleByWeekday = [2140, 4380, 4710, 4620, 4890, 4300, 2600];

export const sampleCountries = [
	{ clicks: 6840, name: 'US' },
	{ clicks: 3920, name: 'PE' },
	{ clicks: 3110, name: 'MX' },
	{ clicks: 2480, name: 'BR' },
	{ clicks: 2150, name: 'ES' },
	{ clicks: 1720, name: 'DE' },
	{ clicks: 1490, name: 'GB' },
	{ clicks: 1230, name: 'CO' },
	{ clicks: 980, name: 'AR' },
	{ clicks: 860, name: 'CA' },
	{ clicks: 740, name: 'FR' },
	{ clicks: 610, name: 'IN' },
	{ clicks: 520, name: 'CL' },
	{ clicks: 430, name: 'JP' },
	{ clicks: 390, name: 'AU' },
	{ clicks: 240, name: 'unknown' },
];

export const sampleDevices = [
	{ clicks: 15420, name: 'Mobile' },
	{ clicks: 9870, name: 'Desktop' },
	{ clicks: 1630, name: 'Tablet' },
];

export const sampleReferrers = [
	{ clicks: 9210, name: 'Direct' },
	{ clicks: 5480, name: 'x.com' },
	{ clicks: 4120, name: 'www.linkedin.com' },
	{ clicks: 2870, name: 'news.ycombinator.com' },
	{ clicks: 1940, name: 'www.google.com' },
	{ clicks: 1360, name: 'www.reddit.com' },
	{ clicks: 890, name: 'github.com' },
	{ clicks: 540, name: 'mail.google.com' },
];
