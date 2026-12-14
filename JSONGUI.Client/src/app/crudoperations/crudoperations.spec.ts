import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Crudoperations } from './crudoperations';

describe('Crudoperations', () => {
  let component: Crudoperations;
  let fixture: ComponentFixture<Crudoperations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Crudoperations],
    }).compileComponents();

    fixture = TestBed.createComponent(Crudoperations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
