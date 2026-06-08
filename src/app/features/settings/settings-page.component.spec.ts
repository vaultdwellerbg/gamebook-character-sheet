import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { SettingsPageComponent } from './settings-page.component';

describe('SettingsPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  const manualSavesStorageKey = 'gamebook-character-sheet.manual-saves';
  let fixture: ComponentFixture<SettingsPageComponent>;
  let component: SettingsPageComponent;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
    await TestBed.configureTestingModule({
      imports: [SettingsPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsPageComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(HeroStoreService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
  });

  it('shows parse error for malformed import JSON', () => {
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    textarea.value = '{';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    component['importFromText']();
    fixture.detectChanges();

    expect(component['importText']()).toBe('{');
    expect(component['message']()).toContain('could not be parsed');
    expect(getStatusMessage().textContent).toContain('could not be parsed');
  });

  it('clears import text and message', () => {
    component['importText'].set('{"name":"hero"}');
    component['message'].set('anything');

    component['clearImport']();

    expect(component['importText']()).toBe('');
    expect(component['message']()).toBe('');
  });

  it('exports hero JSON in browser mode', () => {
    const createObjectURLSpy = spyOn(URL, 'createObjectURL').and.returnValue('blob:test-url');
    const revokeObjectURLSpy = spyOn(URL, 'revokeObjectURL');
    const linkClickSpy = jasmine.createSpy('click');
    const createElementSpy = spyOn(document, 'createElement').and.returnValue({
      href: '',
      download: '',
      click: linkClickSpy
    } as unknown as HTMLAnchorElement);

    component['downloadExport']();

    expect(createObjectURLSpy).toHaveBeenCalled();
    expect(createElementSpy).toHaveBeenCalledWith('a');
    expect(linkClickSpy).toHaveBeenCalled();
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:test-url');
    expect(component['message']()).toContain('exported');
  });

  it('creates a manual save from the name input', () => {
    const input = getManualSaveNameInput();
    input.value = 'Before the boss';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    getButtonByText('Create manual save').click();
    fixture.detectChanges();

    expect(store.manualSaves().map((save) => save.name)).toEqual(['Before the boss']);
    expect(component['message']()).toContain('created');
  });

  it('uses a fallback hero name in manual save rows when the saved name is blank', () => {
    store.updateHeroName('');
    const saveResult = store.createManualSave('Nameless run');

    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Unnamed Hero · Traveller');
  });

  it('includes career names in manual save rows', () => {
    expect(store.setCareer({ name: 'Field Medic', abilityIds: ['heal'] })).toBeTrue();
    const saveResult = store.createManualSave('Career run');

    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Unnamed Hero · Traveller / Field Medic');
  });

  it('overwrites a duplicate manual save name without increasing the count', () => {
    component['manualSaveName'].set('Camp');
    component['createManualSave']();
    store.setGold(17);
    component['manualSaveName'].set(' camp ');
    component['createManualSave']();

    expect(store.manualSaves().length).toBe(1);
    expect(store.manualSaves()[0]?.name).toBe('camp');
    expect(store.manualSaves()[0]?.hero.gold).toBe(17);
    expect(component['message']()).toContain('updated');
  });

  it('disables unique manual saves at max capacity', () => {
    for (let index = 1; index <= store.maxManualSaves; index += 1) {
      store.createManualSave(`Save ${index}`);
    }
    component['manualSaveName'].set('Save 6');
    fixture.detectChanges();

    expect(getButtonByText('Create manual save').disabled).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain(
      'Delete a manual save before creating another unique checkpoint.'
    );

    component['manualSaveName'].set('save 1');
    fixture.detectChanges();

    expect(getButtonByText('Create manual save').disabled).toBeFalse();
  });

  it('loads a manual save into the current state', () => {
    const saveResult = store.createManualSave('Clean start');

    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    store.setGold(22);
    fixture.detectChanges();

    getButtonByText('Load and replace current state').click();
    fixture.detectChanges();

    expect(store.hero().gold).toBe(0);
    expect(component['message']()).toContain('loaded');
  });

  it('deletes a manual save from the settings list', () => {
    const saveResult = store.createManualSave('Old camp');

    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    fixture.detectChanges();

    getButtonByText('Delete').click();
    fixture.detectChanges();

    expect(store.manualSaves()).toEqual([]);
    expect(component['message']()).toContain('deleted');
  });

  function getManualSaveNameInput(): HTMLInputElement {
    const input = fixture.nativeElement.querySelector(
      '#manual-save-name'
    ) as HTMLInputElement | null;

    if (!input) {
      throw new Error('Expected the manual save name input to render.');
    }

    return input;
  }

  function getButtonByText(text: string): HTMLButtonElement {
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button')
    ) as HTMLButtonElement[];
    const button = buttons.find((candidate) => candidate.textContent?.trim() === text);

    if (!button) {
      throw new Error(`Expected to find button with text "${text}".`);
    }

    return button;
  }

  function getStatusMessage(): HTMLElement {
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement | null;

    if (!status) {
      throw new Error('Expected the settings status message to render.');
    }

    return status;
  }
});
