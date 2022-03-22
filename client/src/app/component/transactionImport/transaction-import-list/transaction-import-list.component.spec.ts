import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionImportListComponent } from './transaction-import-list.component';

describe('TransactionImportListComponent', () => {
  let component: TransactionImportListComponent;
  let fixture: ComponentFixture<TransactionImportListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionImportListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TransactionImportListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
