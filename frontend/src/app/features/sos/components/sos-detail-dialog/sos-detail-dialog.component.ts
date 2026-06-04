import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SosService } from '../../../../core/services/sos.service';
import { SOSRequest } from '../../../../core/models/sos.model';

@Component({
  selector: 'app-sos-detail-dialog',
  templateUrl: './sos-detail-dialog.component.html',
  styleUrls: ['./sos-detail-dialog.component.scss']
})
export class SosDetailDialogComponent {
  isUpdating = false;
  statuses: Array<'Pending' | 'In Progress' | 'Resolved'> = ['Pending', 'In Progress', 'Resolved'];

  constructor(
    public dialogRef: MatDialogRef<SosDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public sos: SOSRequest,
    private sosService: SosService,
    private snackBar: MatSnackBar
  ) {}

  updateStatus(status: 'Pending' | 'In Progress' | 'Resolved'): void {
    if (status === this.sos.status) return;
    this.isUpdating = true;
    this.sosService.updateSosStatus(this.sos._id, status).subscribe({
      next: (res) => {
        this.isUpdating = false;
        if (res.sos) {
          this.sos = res.sos;
        }
        this.snackBar.open('SOS status updated', 'Close', { duration: 3000, panelClass: ['snackbar-success'] });
        this.dialogRef.close(this.sos);
      },
      error: (err) => {
        this.isUpdating = false;
        this.snackBar.open(err.error?.message || 'Error updating status', 'Close', { duration: 3000 });
      }
    });
  }

  getMapUrl(): string {
    return `https://www.google.com/maps?q=${this.sos.latitude},${this.sos.longitude}`;
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return '';
    return status.toLowerCase().replace(' ', '-');
  }
}
