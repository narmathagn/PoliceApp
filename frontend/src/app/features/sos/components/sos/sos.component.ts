import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SosService } from '../../../../core/services/sos.service';
import { SOSRequest } from '../../../../core/models/sos.model';
import { SosDetailDialogComponent } from '../sos-detail-dialog/sos-detail-dialog.component';

@Component({
  selector: 'app-sos',
  templateUrl: './sos.component.html',
  styleUrls: ['./sos.component.scss']
})
export class SosComponent implements OnInit {
  displayedColumns = ['name', 'phone', 'message', 'latitude', 'longitude', 'createdAt', 'status', 'actions'];
  dataSource = new MatTableDataSource<SOSRequest>([]);
  isLoading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private sosService: SosService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSos();
  }

  loadSos(): void {
    this.isLoading = true;
    this.sosService.getAllSos().subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.sosRequests) {
          this.dataSource.data = res.sosRequests;
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open(err.error?.message || 'Error fetching SOS requests', 'Close', { duration: 3000 });
      }
    });
  }

  applyFilter(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.dataSource.filter = val.trim().toLowerCase();
    if (this.dataSource.paginator) this.dataSource.paginator.firstPage();
  }

  openDetails(sos: SOSRequest): void {
    const dialogRef = this.dialog.open(SosDetailDialogComponent, {
      width: '560px',
      data: sos
    });
    dialogRef.afterClosed().subscribe(updated => {
      if (updated) {
        // Update the item in place
        const idx = this.dataSource.data.findIndex(s => s._id === updated._id);
        if (idx !== -1) {
          const data = [...this.dataSource.data];
          data[idx] = updated;
          this.dataSource.data = data;
        }
      }
    });
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return '';
    return status.toLowerCase().replace(' ', '-');
  }
}
