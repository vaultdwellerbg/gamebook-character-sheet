import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ManualHeroSave } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { getControlValue } from '../../core/utils/dom-event-value';
import { JsonImportConfirmationDialogComponent } from './json-import-confirmation-dialog.component';
import { PendingJsonImport } from './settings-page.models';

@Component({
  selector: 'app-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonImportConfirmationDialogComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.css'
})
export class SettingsPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly importText = signal('');
  protected readonly pendingFileImport = signal<PendingJsonImport | null>(null);
  protected readonly manualSaveName = signal('');
  protected readonly message = signal('');
  protected readonly manualSaveNameMatchesExisting = computed(() => {
    const normalizedName = this.manualSaveName().trim().toLowerCase();

    if (!normalizedName) {
      return false;
    }

    return this.store
      .manualSaves()
      .some((save) => save.name.trim().toLowerCase() === normalizedName);
  });
  protected readonly manualSaveCreateDisabled = computed(() => {
    const hasName = Boolean(this.manualSaveName().trim());
    const hasCapacity = this.store.manualSaveSlotsRemaining() > 0;

    return !hasName || (!hasCapacity && !this.manualSaveNameMatchesExisting());
  });

  protected updateImportText(event: Event): void {
    this.importText.set(getControlValue(event));
  }

  protected updateManualSaveName(event: Event): void {
    this.manualSaveName.set(getControlValue(event));
  }

  protected downloadExport(): void {
    const json = this.store.exportHero();

    if (typeof document === 'undefined') {
      this.message.set('Export is only available in the browser.');
      return;
    }

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hero-sheet.json';
    link.click();
    URL.revokeObjectURL(url);
    this.message.set('Hero JSON exported.');
  }

  protected importFromText(): void {
    this.importJson(this.importText());
  }

  protected openFilePicker(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  protected async prepareFileImport(event: Event): Promise<void> {
    const fileInput = event.target;

    if (!(fileInput instanceof HTMLInputElement)) {
      return;
    }

    const file = fileInput.files?.item(0);
    fileInput.value = '';

    if (!file) {
      return;
    }

    try {
      this.pendingFileImport.set({
        fileName: file.name || 'selected JSON file',
        content: await file.text()
      });
    } catch {
      this.pendingFileImport.set(null);
      this.message.set('The selected JSON file could not be read.');
    }
  }

  protected confirmFileImport(): void {
    const pendingImport = this.pendingFileImport();

    if (!pendingImport) {
      return;
    }

    this.pendingFileImport.set(null);
    this.importJson(pendingImport.content);
  }

  protected cancelFileImport(): void {
    this.pendingFileImport.set(null);
  }

  private importJson(json: string): void {
    const result = this.store.importHero(json);
    this.message.set(result.ok ? 'Hero JSON imported successfully.' : result.message);
  }

  protected clearImport(): void {
    this.importText.set('');
    this.message.set('');
  }

  protected createManualSave(): void {
    const result = this.store.createManualSave(this.manualSaveName());

    if (!result.ok) {
      this.message.set(result.message);
      return;
    }

    this.manualSaveName.set('');
    this.message.set(
      result.overwritten
        ? `Manual save "${result.save.name}" updated.`
        : `Manual save "${result.save.name}" created.`
    );
  }

  protected loadManualSave(save: ManualHeroSave): void {
    const result = this.store.loadManualSave(save.id);
    this.message.set(
      result.ok ? `Manual save "${save.name}" loaded into the current state.` : result.message
    );
  }

  protected deleteManualSave(save: ManualHeroSave): void {
    const result = this.store.deleteManualSave(save.id);
    this.message.set(result.ok ? `Manual save "${save.name}" deleted.` : result.message);
  }

  protected describeManualSave(save: ManualHeroSave): string {
    const path = this.titleCase(save.hero.path);
    const careerName = save.hero.career?.name;

    return careerName ? `${path} / ${careerName}` : path;
  }

  protected formatDateTime(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString();
  }

  private titleCase(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }
}
