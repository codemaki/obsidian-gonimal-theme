import {
	ConfirmationModal,
	Notice,
	PluginSettingTab,
	type App,
	type ColorComponent,
	type ExtraButtonComponent,
	type Setting,
	type SettingDefinitionItem,
	type SettingDefinitionRender,
	type SliderComponent,
	type TextComponent,
	type ToggleComponent,
} from 'obsidian';
import type GonimalSettingsPlugin from './main.ts';
import { ExportModal, ImportModal } from './modals.ts';
import {
	defaultSettings,
	FIELDS,
	HEADINGS,
	parseBackground,
	parseColor,
	parseScale,
	SCALE,
	type Heading,
	type HeadingSettings,
	type SettingKey,
} from './settings.ts';

const INHERITED = '기본값 사용 중';

type ColorKey = 'colorLight' | 'colorDark' | 'backgroundLight' | 'backgroundDark';

export class GonimalSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly gonimal: GonimalSettingsPlugin,
	) {
		super(app, gonimal);
		this.icon = 'lucide-heading';
	}

	override getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'gonimal 테마가 적용되어 있지 않습니다',
				desc: '여기서 바꾼 설정은 저장되지만, 설정 → 외형에서 gonimal 테마를 선택해야 화면에 나타납니다.',
				searchable: false,
				visible: () => !this.gonimal.isThemeActive(),
			},
			this.preview(HEADINGS),
			{
				type: 'group',
				heading: '헤딩',
				items: HEADINGS.map((heading) => ({
					type: 'page' as const,
					name: heading.toUpperCase(),
					displayValue: () => this.summary(heading),
					items: this.headingPage(heading),
				})),
			},
			{
				type: 'group',
				heading: '설정 관리',
				items: [
					{
						name: '설정 내보내기',
						desc: '현재 설정을 JSON 텍스트로 표시합니다.',
						action: () => new ExportModal(this.app, this.gonimal.settings).open(),
					},
					{
						name: '설정 가져오기',
						desc: 'JSON 텍스트로 전체 설정을 바꿉니다.',
						action: () =>
							new ImportModal(this.app, (settings) => {
								this.gonimal.replaceSettings(settings);
								this.update();
							}).open(),
					},
					{
						name: '전체 설정 초기화',
						desc: 'H1~H6의 모든 지정값을 지우고 테마 기본값으로 되돌립니다.',
						action: () => this.confirmResetAll(),
					},
				],
			},
		];
	}

	private headingPage(heading: Heading): SettingDefinitionItem[] {
		const label = heading.toUpperCase();
		return [
			this.preview([heading]),
			{
				type: 'group',
				heading: '글자색',
				items: [
					this.colorRow(heading, 'colorLight', `${label} 글자색 (라이트 모드)`),
					this.colorRow(heading, 'colorDark', `${label} 글자색 (다크 모드)`),
				],
			},
			{
				type: 'group',
				heading: '배경색',
				items: [
					this.colorRow(heading, 'backgroundLight', `${label} 배경색 (라이트 모드)`),
					this.colorRow(heading, 'backgroundDark', `${label} 배경색 (다크 모드)`),
				],
			},
			{
				type: 'group',
				heading: '크기와 구분선',
				items: [this.scaleRow(heading), this.dividerRow(heading)],
			},
			{
				type: 'group',
				items: [
					{
						name: `${label} 기본값 복원`,
						desc: `${label}의 모든 지정값을 지웁니다.`,
						action: () => {
							this.gonimal.settings.headings[heading] = {};
							this.gonimal.settingsChanged();
							this.update();
						},
					},
				],
			},
		];
	}

	private summary(heading: Heading): string {
		const count = Object.keys(this.gonimal.settings.headings[heading]).length;
		return count === 0 ? '기본값' : `${count}개 지정`;
	}

	/**
	 * 한 항목의 값을 읽고 쓰고, 값이 바뀔 때마다 컨트롤을 다시 맞추는 공통 처리.
	 * 화면 전체를 다시 그리지 않으므로 입력 중인 컨트롤의 포커스가 유지된다.
	 */
	private bind<K extends SettingKey>(
		setting: Setting,
		heading: Heading,
		key: K,
		sync: (value: HeadingSettings[K] | undefined) => void,
		describe: (value: NonNullable<HeadingSettings[K]>) => string,
	): { set: (value: HeadingSettings[K] | undefined) => void; refresh: () => void } {
		let resetButton: ExtraButtonComponent | undefined;
		const refresh = (): void => {
			const value = this.gonimal.settings.headings[heading][key];
			const inherited = value === undefined;
			setting.setDesc(value === undefined ? INHERITED : `사용자 지정: ${describe(value)}`);
			setting.setErrorMessage(null);
			setting.settingEl.toggleClass('gonimal-is-inherited', inherited);
			resetButton?.setDisabled(inherited);
			sync(value);
		};
		const set = (value: HeadingSettings[K] | undefined): void => {
			const target = this.gonimal.settings.headings[heading];
			if (value === undefined) delete target[key];
			else target[key] = value;
			this.gonimal.settingsChanged();
			refresh();
		};
		setting.addExtraButton((button) => {
			resetButton = button;
			button
				.setIcon('lucide-rotate-ccw')
				.setTooltip('기본값으로 되돌리기')
				.onClick(() => set(undefined));
		});
		return { set, refresh };
	}

	private colorRow(heading: Heading, key: ColorKey, name: string): SettingDefinitionRender {
		const isBackground = key === 'backgroundLight' || key === 'backgroundDark';
		const parse = isBackground ? parseBackground : parseColor;
		return {
			name,
			aliases: ['색상', 'color', ...(isBackground ? ['투명', 'background'] : [])],
			render: (setting) => {
				let text!: TextComponent;
				let picker!: ColorComponent;
				// ColorComponent.setValue는 onChange도 호출하므로 동기화 중에는 무시한다.
				let syncing = false;

				setting.addText((component) => {
					text = component;
					text.setPlaceholder(isBackground ? '#rrggbb, transparent' : '#rrggbb');
					text.inputEl.addClass('gonimal-color-input');
					text.inputEl.ariaLabel = name;
				});
				setting.addColorPicker((component) => (picker = component));
				if (isBackground) {
					setting.addExtraButton((button) =>
						button
							.setIcon('lucide-droplet-off')
							.setTooltip('투명으로 지정')
							.onClick(() => set('transparent')),
					);
				}
				const { set, refresh } = this.bind(
					setting,
					heading,
					key,
					(value) => {
						syncing = true;
						text.setValue(value ?? '');
						picker.setValue(value?.startsWith('#') ? value.slice(0, 7) : '#808080');
						syncing = false;
					},
					(value) => (value === 'transparent' ? '투명' : value),
				);

				picker.onChange((hex) => {
					if (syncing) return;
					// 선택기는 투명도를 다루지 못하므로 직접 입력해 둔 투명도를 유지한다.
					const current = this.gonimal.settings.headings[heading][key];
					set(hex + (current?.startsWith('#') ? current.slice(7) : ''));
				});
				// 입력 도중의 미완성 값이 오류로 표시되지 않도록 입력을 마쳤을 때 검사한다.
				text.inputEl.addEventListener('change', () => {
					const input = text.getValue();
					if (input.trim() === '') return set(undefined);
					const color = parse(input);
					if (color === null) setting.setErrorMessage(`적용하지 않았습니다. ${FIELDS[key].error}.`);
					else set(color);
				});
				refresh();
			},
		};
	}

	private scaleRow(heading: Heading): SettingDefinitionRender {
		const name = `${heading.toUpperCase()} 크기 배율`;
		return {
			name,
			aliases: ['폰트', '글자 크기', 'font size', 'scale'],
			render: (setting) => {
				let text!: TextComponent;
				let slider!: SliderComponent;
				let syncing = false;

				setting.addSlider((component) => {
					slider = component;
					// 값은 옆의 숫자 입력란에 표시한다.
					slider.setLimits(SCALE.min, SCALE.max, SCALE.step).setInstant(true).setDisplayFormat(() => '');
				});
				setting.addText((component) => {
					text = component;
					text.setPlaceholder('기본값');
					text.inputEl.type = 'number';
					text.inputEl.inputMode = 'decimal';
					text.inputEl.min = String(SCALE.min);
					text.inputEl.max = String(SCALE.max);
					text.inputEl.step = String(SCALE.step);
					text.inputEl.addClass('gonimal-scale-input');
					text.inputEl.ariaLabel = name;
				});
				const { set, refresh } = this.bind(
					setting,
					heading,
					'scale',
					(value) => {
						syncing = true;
						slider.setValue(value ?? 1);
						text.setValue(value === undefined ? '' : String(value));
						syncing = false;
					},
					(value) => `본문의 ${value}배`,
				);

				slider.onChange((value) => {
					if (!syncing) set(parseScale(value) ?? undefined);
				});
				text.inputEl.addEventListener('change', () => {
					// 숫자가 아닌 입력도 값이 ''로 읽히므로 빈 입력과 구분한다.
					if (text.getValue() === '' && !text.inputEl.validity.badInput) return set(undefined);
					const scale = parseScale(text.inputEl.valueAsNumber);
					if (scale === null) setting.setErrorMessage(`적용하지 않았습니다. ${FIELDS.scale.error}.`);
					else set(scale);
				});
				refresh();
			},
		};
	}

	private dividerRow(heading: Heading): SettingDefinitionRender {
		return {
			name: `${heading.toUpperCase()} 하단 구분선`,
			aliases: ['밑줄', 'divider', 'border'],
			render: (setting) => {
				let toggle!: ToggleComponent;
				let syncing = false;
				setting.addToggle((component) => (toggle = component));
				const { set, refresh } = this.bind(
					setting,
					heading,
					'divider',
					(value) => {
						syncing = true;
						toggle.setValue(value ?? false);
						syncing = false;
					},
					(value) => (value ? '표시' : '숨김'),
				);
				toggle.onChange((value) => {
					if (!syncing) set(value);
				});
				refresh();
			},
		};
	}

	/** 라이트/다크 미리보기. 노트와 같은 CSS 변수를 읽으므로 설정이 즉시 반영된다. */
	private preview(headings: readonly Heading[]): SettingDefinitionRender {
		return {
			name: '미리보기',
			searchable: false,
			render: (setting) => {
				const el = setting.settingEl;
				el.empty();
				el.addClass('gonimal-preview');
				for (const [mode, label] of [
					['light', '라이트'],
					['dark', '다크'],
				] as const) {
					const pane = el.createDiv(`gonimal-preview-pane theme-${mode}`);
					pane.createDiv({ cls: 'gonimal-preview-label', text: label });
					for (const heading of headings) {
						const line = pane.createDiv({
							cls: 'gonimal-preview-heading',
							text: `${heading.toUpperCase()} 제목`,
						});
						line.setCssProps({
							'--preview-color': `var(--gonimal-${heading}-color, var(--${heading}-color))`,
							'--preview-background': `var(--gonimal-${heading}-background, transparent)`,
							'--preview-size': `var(--gonimal-${heading}-size, var(--${heading}-size))`,
							'--preview-weight': `var(--${heading}-weight)`,
							'--preview-line-height': `var(--${heading}-line-height)`,
							'--preview-divider-width': `var(--gonimal-${heading}-divider-width, 0)`,
						});
					}
					pane.createDiv({ text: '본문 텍스트입니다.' });
				}
			},
		};
	}

	private confirmResetAll(): void {
		new ConfirmationModal(this.app)
			.setTitle('전체 설정을 초기화할까요?')
			.setContent('H1~H6의 모든 지정값이 지워집니다. 되돌릴 수 없으니 필요하면 먼저 내보내세요.')
			.addButton((button) =>
				button
					.setButtonText('초기화')
					.setDestructive()
					.setCta()
					.onClick(() => {
						this.gonimal.replaceSettings(defaultSettings());
						this.update();
						new Notice('gonimal: 전체 설정을 초기화했습니다.');
					}),
			)
			.addCancelButton('취소')
			.open();
	}
}
