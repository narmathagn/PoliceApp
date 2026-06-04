import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DistrictService } from '../../../../core/services/district.service';
import { District } from '../../../../core/models/district.model';
import { DistrictDialogComponent } from '../district-dialog/district-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-districts',
  templateUrl: './districts.component.html',
  styleUrls: ['./districts.component.scss']
})
export class DistrictsComponent implements OnInit {
  displayedColumns: string[] = ['districtName', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<District>([]);
  isLoading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private districtService: DistrictService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadDistricts();
  }

  loadDistricts(): void {
    this.isLoading = true;
    this.districtService.getDistricts().subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.districts) {
          this.dataSource.data = res.districts;
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open(err.error?.message || 'Error fetching districts', 'Close', { duration: 3000 });
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(DistrictDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(name => {
      if (name) {
        this.isLoading = true;
        this.districtService.createDistrict(name).subscribe({
          next: (res) => {
            this.isLoading = false;
            this.snackBar.open(res.message || 'District created successfully', 'Close', { duration: 3000 });
            this.loadDistricts();
          },
          error: (err) => {
            this.isLoading = false;
            this.snackBar.open(err.error?.message || 'Error creating district', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  openEditDialog(district: District): void {
    const dialogRef = this.dialog.open(DistrictDialogComponent, {
      width: '400px',
      data: { district }
    });

    dialogRef.afterClosed().subscribe(name => {
      if (name) {
        this.isLoading = true;
        this.districtService.updateDistrict(district._id, { districtName: name }).subscribe({
          next: (res) => {
            this.isLoading = false;
            this.snackBar.open(res.message || 'District updated successfully', 'Close', { duration: 3000 });
            this.loadDistricts();
          },
          error: (err) => {
            this.isLoading = false;
            this.snackBar.open(err.error?.message || 'Error updating district', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  deleteDistrict(district: District): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete District',
        message: `Are you sure you want to delete the district "${district.districtName}"? This action cannot be undone.`,
        confirmText: 'Delete',
        isDestructive: true
      }
    });

    dialogRef.afterClosed().subscribe(confirm => {
      if (confirm) {
        this.isLoading = true;
        this.districtService.deleteDistrict(district._id).subscribe({
          next: (res) => {
            this.isLoading = false;
            this.snackBar.open(res.message || 'District deleted successfully', 'Close', { duration: 3000 });
            this.loadDistricts();
          },
          error: (err) => {
            this.isLoading = false;
            this.snackBar.open(err.error?.message || 'Error deleting district', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }
}
