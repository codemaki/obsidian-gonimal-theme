import { debounce, Notice, Plugin } from 'obsidian';
import { defaultSettings, parseSettings, toCssVariables, type GonimalSettings } from './settings.ts';
import { GonimalSettingTab } from './tab.ts';

export default class GonimalSettingsPlugin extends Plugin {
	settings: GonimalSettings = defaultSettings();

	private tab!: GonimalSettingTab;
	private saving: Promise<void> = Promise.resolve();

	/** 슬라이더를 끄는 동안 매번 파일에 쓰지 않도록 모아서 저장한다. */
	private readonly requestSave = debounce(() => this.save(), 300, true);

	async onload(): Promise<void> {
		await this.loadSettings();
		this.tab = new GonimalSettingTab(this.app, this);
		this.addSettingTab(this.tab);
		// 테마가 바뀌면 설정 화면의 '테마 미적용' 안내를 갱신한다.
		this.registerEvent(this.app.workspace.on('css-change', () => this.tab.refreshDomState()));
	}

	/** Sync 등이 data.json을 바꾸면 Obsidian이 호출한다. */
	override async onExternalSettingsChange(): Promise<void> {
		this.requestSave.cancel();
		await this.loadSettings();
		this.tab.update();
	}

	onunload(): void {
		this.requestSave.run();
		for (const name of toCssVariables(this.settings).keys()) document.body.style.removeProperty(name);
	}

	/** 설정이 바뀔 때마다 호출한다. 화면에는 즉시, 파일에는 잠시 뒤에 반영한다. */
	settingsChanged(): void {
		this.apply();
		this.requestSave();
	}

	replaceSettings(settings: GonimalSettings): void {
		this.settings = settings;
		this.settingsChanged();
	}

	/** gonimal 테마가 현재 적용되어 있는지. 테마가 body에 선언한 표식으로 확인한다. */
	isThemeActive(): boolean {
		return getComputedStyle(document.body).getPropertyValue('--gonimal-theme').trim() === '1';
	}

	/**
	 * body에 `--gonimal-*` 변수만 쓴다. 이 변수는 gonimal 테마만 읽으므로 다른 테마에는
	 * 영향이 없다. 팝아웃 창에는 Obsidian이 body의 변수를 복제해 준다.
	 */
	private apply(): void {
		for (const [name, value] of toCssVariables(this.settings)) {
			if (value === null) document.body.style.removeProperty(name);
			else document.body.style.setProperty(name, value);
		}
	}

	/** loadData는 파일이 없으면 null, 읽거나 해석하지 못하면 예외 없이 undefined를 돌려준다. */
	private async loadSettings(): Promise<void> {
		const data: unknown = await this.loadData();
		if (data === undefined) {
			new Notice('gonimal: 설정 파일(data.json)을 읽지 못했습니다. 설정을 바꾸면 파일을 새로 씁니다.', 10000);
		} else if (data === null) {
			this.settings = defaultSettings();
		} else {
			const { settings, errors } = parseSettings(data);
			this.settings = settings;
			if (errors.length > 0) {
				new Notice(`gonimal: 저장된 설정에서 잘못된 값을 무시했습니다.\n${errors.join('\n')}`, 10000);
			}
		}
		this.apply();
	}

	/** saveData는 쓰기에 실패해도 알려 주지 않으므로 다시 읽어 확인한다. */
	private save(): void {
		this.saving = this.saving.then(async () => {
			const expected = JSON.stringify(this.settings);
			await this.saveData(this.settings);
			if (JSON.stringify(await this.loadData()) !== expected) {
				new Notice('gonimal: 설정을 저장하지 못했습니다. 다시 시작하면 변경 내용이 사라질 수 있습니다.', 10000);
			}
		});
	}
}
