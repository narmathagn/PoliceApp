import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DistrictsRoutingModule } from './districts-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { DistrictsComponent } from './components/districts/districts.component';
import { DistrictDialogComponent } from './components/district-dialog/district-dialog.component';

@NgModule({
  declarations: [
    DistrictsComponent,
    DistrictDialogComponent
  ],
  imports: [
    CommonModule,
    DistrictsRoutingModule,
    SharedModule
  ]
})
export class DistrictsModule { }
