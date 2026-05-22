import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardPageComponent } from './dashboard-page.component';
import { HeroStoreService } from '../../core/services/hero-store.service';

describe('DashboardPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<DashboardPageComponent>;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [DashboardPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardPageComponent);
    store = TestBed.inject(HeroStoreService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders quick actions and recent history', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Quick Actions');
    expect(text).toContain('Recent History');
  });

  it('updates hero state when action buttons are clicked', () => {
    const before = store.hero().attributes.health.current;
    const healButton = fixture.nativeElement.querySelectorAll('button')[0] as HTMLButtonElement;

    healButton.click();
    fixture.detectChanges();

    expect(store.hero().attributes.health.current).toBe(
      Math.min(before + 4, store.hero().attributes.health.max)
    );
  });
});
