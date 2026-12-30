import assert from 'node:assert/strict';
import test from 'node:test';
import {
	defaultSettings,
	parseBackground,
	parseColor,
	parseScale,
	parseSettings,
	parseSettingsJson,
	toCssVariables,
} from '../src/settings.ts';

test('colors: only hex is accepted and normalized', () => {
	assert.equal(parseColor(' #AbC '), '#aabbcc');
	assert.equal(parseColor('#A1B2C3'), '#a1b2c3');
	assert.equal(parseColor('#a1b2c380'), '#a1b2c380');
	for (const bad of ['', 'red', '#12', '#12345', '#ggg', 'var(--x)', '#fff;}', 'url(http://x)', 'transparent']) {
		assert.equal(parseColor(bad), null, bad);
	}
	assert.equal(parseBackground('Transparent'), 'transparent');
});

test('scale: limited to 0.8-2.5', () => {
	assert.equal(parseScale(0.8), 0.8);
	assert.equal(parseScale(2.5), 2.5);
	assert.equal(parseScale(1.1500000000000001), 1.15);
	for (const bad of [0.79, 2.51, NaN, Infinity]) assert.equal(parseScale(bad), null);
});

test('export and import round-trip', () => {
	const settings = defaultSettings();
	settings.headings.h1 = { colorLight: '#112233', backgroundDark: 'transparent', scale: 1.8, divider: true };
	settings.headings.h6 = { divider: false };
	assert.deepEqual(parseSettingsJson(JSON.stringify(settings)), { settings, errors: [] });
});

test('import rejects malformed input', () => {
	const bad = [
		'',
		'{',
		'null',
		'[]',
		'{}',
		'{"version":2,"headings":{}}',
		'{"version":1}',
		'{"version":1,"headings":[]}',
		'{"version":1,"headings":{},"css":"x"}',
		'{"version":1,"headings":{"h7":{}}}',
		'{"version":1,"headings":{"h1":null}}',
		'{"version":1,"headings":{"h1":{"font":"x"}}}',
		'{"version":1,"headings":{"h1":{"toString":"x"}}}',
		'{"version":1,"headings":{"h1":{"__proto__":{"x":1}}}}',
		'{"version":1,"headings":{"h1":{"colorLight":"red"}}}',
		'{"version":1,"headings":{"h1":{"colorLight":"transparent"}}}',
		'{"version":1,"headings":{"h1":{"scale":"1.8"}}}',
		'{"version":1,"headings":{"h1":{"scale":9}}}',
		'{"version":1,"headings":{"h1":{"divider":1}}}',
	];
	for (const json of bad) assert.ok(parseSettingsJson(json).errors.length > 0, json);
});

test('loading keeps valid values and drops invalid ones', () => {
	const { settings, errors } = parseSettings({
		version: 1,
		headings: { h1: { scale: 1.5, colorLight: 'red' }, h2: { divider: true } },
	});
	assert.equal(errors.length, 1);
	assert.deepEqual(settings.headings.h1, { scale: 1.5 });
	assert.deepEqual(settings.headings.h2, { divider: true });
});

test('css variables: unset values are null and the name set is constant', () => {
	const empty = toCssVariables(defaultSettings());
	assert.equal(empty.size, 36);
	assert.ok([...empty.values()].every((value) => value === null));

	const settings = defaultSettings();
	settings.headings.h2 = { scale: 1.5, divider: false, colorDark: '#ffffff' };
	const variables = toCssVariables(settings);
	assert.deepEqual([...variables.keys()], [...empty.keys()]);
	assert.equal(variables.get('--gonimal-h2-size'), '1.5em');
	assert.equal(variables.get('--gonimal-h2-divider-width'), '0px');
	assert.equal(variables.get('--gonimal-h2-color-dark'), '#ffffff');
	assert.equal(variables.get('--gonimal-h2-color-light'), null);
});
