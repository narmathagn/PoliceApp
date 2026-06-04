import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StationsRoutingModule } from './stations-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { StationsComponent } from './components/stations/stations.component';
import { StationDialogComponent } from './components/station-dialog/station-dialog.component';

@NgModule({
  declarations: [
    StationsComponent,
    StationDialogComponent
  ],
  imports: [
    CommonModule,
    StationsRoutingModule,
    SharedModule
  ]
})
export class StationsModule { }
