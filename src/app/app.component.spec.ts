import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';

describe('AppComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders banner and navigation links', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const text = nativeElement.textContent ?? '';

    expect(text).toContain('DestinyQuest Tracker');
    expect(text).toContain('Dashboard');
    expect(text).toContain('Character');
    expect(text).toContain('Settings');
  });
});
