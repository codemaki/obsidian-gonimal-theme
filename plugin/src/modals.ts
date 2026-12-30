import { Modal, Notice, Setting, TextAreaComponent, type App } from 'obsidian';
import { parseSettingsJson, type GonimalSettings } from './settings.ts';

function addJsonArea(modal: Modal, label: string): TextAreaComponent {
	const area = new TextAreaComponent(modal.contentEl);
	area.inputEl.addClass('gonimal-json');
	area.inputEl.rows = 14;
	area.inputEl.spellcheck = false;
	area.inputEl.ariaLabel = label;
	return area;
}

export class ExportModal extends Modal {
	constructor(app: App, settings: GonimalSettings) {
		super(app);
		this.setTitle('설정 내보내기');
		const area = addJsonArea(this, '설정 JSON').setValue(JSON.stringify(settings, null, 2));
		area.inputEl.readOnly = true;
		new Setting(this.contentEl).addButton((button) =>
			button
				.setButtonText('복사')
				.setCta()
				.onClick(async () => {
					try {
						await navigator.clipboard.writeText(area.getValue());
						new Notice('gonimal: 설정 JSON을 복사했습니다.');
					} catch {
						area.inputEl.select();
						new Notice('gonimal: 복사하지 못했습니다. 선택된 텍스트를 직접 복사하세요.');
					}
				}),
		);
	}
}

export class ImportModal extends Modal {
	constructor(app: App, onImport: (settings: GonimalSettings) => void) {
		super(app);
		this.setTitle('설정 가져오기');
		this.contentEl.createEl('p', {
			text: '내보낸 JSON을 붙여 넣으세요. 현재 설정은 모두 바뀌며, JSON에 없는 항목은 기본값이 됩니다.',
		});
		const area = addJsonArea(this, '가져올 설정 JSON');
		const errorsEl = this.contentEl.createEl('ul', { cls: 'gonimal-errors', attr: { role: 'alert' } });
		new Setting(this.contentEl).addButton((button) =>
			button
				.setButtonText('가져오기')
				.setCta()
				.onClick(() => {
					const { settings, errors } = parseSettingsJson(area.getValue());
					errorsEl.empty();
					if (errors.length > 0) {
						for (const error of errors) errorsEl.createEl('li', { text: error });
						return;
					}
					onImport(settings);
					this.close();
					new Notice('gonimal: 설정을 가져왔습니다.');
				}),
		);
	}
}
