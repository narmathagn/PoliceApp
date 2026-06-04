import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SosRoutingModule } from './sos-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { SosComponent } from './components/sos/sos.component';
import { SosDetailDialogComponent } from './components/sos-detail-dialog/sos-detail-dialog.component';

@NgModule({
  declarations: [SosComponent, SosDetailDialogComponent],
  imports: [CommonModule, SosRoutingModule, SharedModule]
})
export class SosModule { }
