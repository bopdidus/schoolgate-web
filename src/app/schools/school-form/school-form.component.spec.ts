import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolFormComponent } from './school-form.component';
import { provideTestDefaults } from '../../../testing/test-providers';

describe('SchoolFormComponent', () => {
  let fixture: ComponentFixture<SchoolFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchoolFormComponent],
      providers: [
        ...provideTestDefaults(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SchoolFormComponent);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('asks which cycles the school teaches before anything is saved', () => {
    const cycles = fixture.componentInstance.form.controls.cycles;
    expect(cycles.hasError('required')).toBeTrue();
    cycles.setValue(['secondary']);
    expect(cycles.valid).toBeTrue();
  });

  it('calls a nursery or primary school an "école", otherwise an "établissement"', () => {
    const component = fixture.componentInstance;
    expect(component.kind()).toBe('SCHOOL_KIND.ESTABLISHMENT');
    component.form.controls.cycles.setValue(['nursery', 'primary']);
    expect(component.kind()).toBe('SCHOOL_KIND.SCHOOL');
    component.form.controls.cycles.setValue(['primary', 'secondary']);
    expect(component.kind()).toBe('SCHOOL_KIND.ESTABLISHMENT');
  });
});
