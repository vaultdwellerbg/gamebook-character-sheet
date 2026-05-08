import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsPageComponent } from './settings-page.component';

describe('SettingsPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<SettingsPageComponent>;
  let component: SettingsPageComponent;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [SettingsPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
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
});
