import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BackpackPageComponent } from './backpack-page.component';

describe('BackpackPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<BackpackPageComponent>;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [BackpackPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BackpackPageComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders five backpack slots and capacity info', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const slots = nativeElement.querySelectorAll('.slot');
    const text = nativeElement.textContent ?? '';

    expect(slots.length).toBe(5);
    expect(text).toContain('slots used');
    expect(text).toContain('slots remaining');
  });
});
