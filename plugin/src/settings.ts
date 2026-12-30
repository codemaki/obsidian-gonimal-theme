/** 설정 데이터의 구조와 검증. Obsidian에 의존하지 않는다. */

export const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;
export type Heading = (typeof HEADINGS)[number];

export const SCALE = { min: 0.8, max: 2.5, step: 0.05 } as const;

/** 지정하지 않은 항목은 키 자체가 없으며, 테마 기본값을 따른다는 뜻이다. */
export interface HeadingSettings {
	colorLight?: string;
	colorDark?: string;
	backgroundLight?: string;
	backgroundDark?: string;
	scale?: number;
	divider?: boolean;
}
export type SettingKey = keyof HeadingSettings;

export interface GonimalSettings {
	version: 1;
	headings: Record<Heading, HeadingSettings>;
}

export function defaultSettings(): GonimalSettings {
	return { version: 1, headings: { h1: {}, h2: {}, h3: {}, h4: {}, h5: {}, h6: {} } };
}

/** `#rgb`, `#rrggbb`, `#rrggbbaa`만 허용하고 소문자 6자리 또는 8자리로 통일한다. */
export function parseColor(input: string): string | null {
	const hex = input.trim().toLowerCase();
	if (/^#[0-9a-f]{3}$/.test(hex)) return hex.replace(/[0-9a-f]/g, '$&$&');
	return /^#([0-9a-f]{6}|[0-9a-f]{8})$/.test(hex) ? hex : null;
}

export function parseBackground(input: string): string | null {
	return input.trim().toLowerCase() === 'transparent' ? 'transparent' : parseColor(input);
}

export function parseScale(value: number): number | null {
	if (!Number.isFinite(value) || value < SCALE.min || value > SCALE.max) return null;
	return Math.round(value * 100) / 100;
}

const COLOR_ERROR = '#rgb, #rrggbb, #rrggbbaa 형식이어야 합니다';
const BACKGROUND_ERROR = `transparent 또는 ${COLOR_ERROR}`;
const SCALE_ERROR = `${SCALE.min}~${SCALE.max} 사이의 숫자여야 합니다`;

type Parser = { parse: (value: unknown) => unknown; error: string };
const color: Parser = { parse: (v) => (typeof v === 'string' ? parseColor(v) : null), error: COLOR_ERROR };
const background: Parser = {
	parse: (v) => (typeof v === 'string' ? parseBackground(v) : null),
	error: BACKGROUND_ERROR,
};

export const FIELDS: Record<SettingKey, Parser> = {
	colorLight: color,
	colorDark: color,
	backgroundLight: background,
	backgroundDark: background,
	scale: { parse: (v) => (typeof v === 'number' ? parseScale(v) : null), error: SCALE_ERROR },
	divider: { parse: (v) => (typeof v === 'boolean' ? v : null), error: 'true 또는 false여야 합니다' },
};

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 신뢰할 수 없는 데이터에서 허용된 키와 유효한 값만 새 객체로 옮긴다.
 * 문제가 있으면 `errors`에 담는다. 저장된 설정을 읽을 때는 유효한 부분만 쓰고,
 * JSON을 가져올 때는 오류가 하나라도 있으면 전체를 거부한다.
 */
export function parseSettings(data: unknown): { settings: GonimalSettings; errors: string[] } {
	const settings = defaultSettings();
	const errors: string[] = [];

	if (!isObject(data)) return { settings, errors: ['최상위 값은 객체여야 합니다'] };
	for (const key of Object.keys(data)) {
		if (key !== 'version' && key !== 'headings') errors.push(`${key}: 알 수 없는 항목입니다`);
	}
	if (data.version !== 1) errors.push('version: 지원하는 값은 1입니다');
	if (!isObject(data.headings)) {
		errors.push('headings: 객체여야 합니다');
		return { settings, errors };
	}

	for (const [heading, values] of Object.entries(data.headings)) {
		if (!(HEADINGS as readonly string[]).includes(heading)) {
			errors.push(`headings.${heading}: 알 수 없는 항목입니다`);
			continue;
		}
		if (!isObject(values)) {
			errors.push(`headings.${heading}: 객체여야 합니다`);
			continue;
		}
		const target = settings.headings[heading as Heading];
		for (const [key, value] of Object.entries(values)) {
			const path = `headings.${heading}.${key}`;
			if (!Object.hasOwn(FIELDS, key)) {
				errors.push(`${path}: 알 수 없는 항목입니다`);
				continue;
			}
			const field = FIELDS[key as SettingKey];
			const parsed = field.parse(value);
			if (parsed === null) errors.push(`${path}: ${field.error}`);
			else Object.assign(target, { [key]: parsed });
		}
	}
	return { settings, errors };
}

export function parseSettingsJson(json: string): { settings: GonimalSettings; errors: string[] } {
	let data: unknown;
	try {
		data = JSON.parse(json);
	} catch {
		return { settings: defaultSettings(), errors: ['올바른 JSON이 아닙니다'] };
	}
	return parseSettings(data);
}

/** 설정을 gonimal 테마가 읽는 CSS 변수로 바꾼다. 지정하지 않은 항목은 null이다. */
export function toCssVariables(settings: GonimalSettings): Map<string, string | null> {
	const variables = new Map<string, string | null>();
	for (const heading of HEADINGS) {
		const s = settings.headings[heading];
		const prefix = `--gonimal-${heading}`;
		variables.set(`${prefix}-color-light`, s.colorLight ?? null);
		variables.set(`${prefix}-color-dark`, s.colorDark ?? null);
		variables.set(`${prefix}-background-light`, s.backgroundLight ?? null);
		variables.set(`${prefix}-background-dark`, s.backgroundDark ?? null);
		variables.set(`${prefix}-size`, s.scale === undefined ? null : `${s.scale}em`);
		variables.set(`${prefix}-divider-width`, s.divider === undefined ? null : s.divider ? '1px' : '0px');
	}
	return variables;
}
