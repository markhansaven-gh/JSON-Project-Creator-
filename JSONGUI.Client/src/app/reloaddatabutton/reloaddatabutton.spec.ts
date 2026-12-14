import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Reloaddatabutton } from './reloaddatabutton';

describe('Reloaddatabutton', () => {
  let component: Reloaddatabutton;
  let fixture: ComponentFixture<Reloaddatabutton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reloaddatabutton],
    }).compileComponents();

    fixture = TestBed.createComponent(Reloaddatabutton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
