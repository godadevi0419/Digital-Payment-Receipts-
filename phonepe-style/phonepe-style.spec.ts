import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhonepeStyle } from './phonepe-style';

describe('PhonepeStyle', () => {
  let component: PhonepeStyle;
  let fixture: ComponentFixture<PhonepeStyle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhonepeStyle]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PhonepeStyle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
