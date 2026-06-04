import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { StationService } from '../../../../core/services/station.service';
import { DistrictService } from '../../../../core/services/district.service';
import { Station } from '../../../../core/models/station.model';
import { District } from '../../../../core/models/district.model';
import { StationDialogComponent } from '../station-dialog/station-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-stations',
  templateUrl: './stations.component.html',
  styleUrls: ['./stations.component.scss']
})
export class StationsComponent implements OnInit {
  displayedColumns: string[] = [
    'district',
    'stationName',
    'address',
    'primaryOfficer',
    'secondaryOfficer',
    'actions'
  ];
  
  dataSource = new MatTableDataSource<Station>([]);
  isLoading = true;
  districts: District[] = [];
  selectedDistrictFilter = '';
  searchQuery = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private stationService: StationService,
    private districtService: DistrictService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.isLoading = true;
    
    this.districtService.getDistricts().subscribe({
      next: (res) => {
        if (res.success && res.districts) {
          this.districts = res.districts;
        }
      }
    });

    this.loadStations();
  }

  loadStations(): void {
    this.isLoading = true;
    this.stationService.getStations().subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.stations) {
          this.dataSource.data = res.stations;
          
          this.dataSource.filterPredicate = (data: Station, filter: string) => {
            const searchTerms = JSON.parse(filter);
            
            let matchesDistrict = true;
            if (searchTerms.districtId) {
              const dataDistId = typeof data.districtId === 'object' ? data.districtId._id : data.districtId;
              matchesDistrict = dataDistId === searchTerms.districtId;
            }
            
            let matchesText = true;
            if (searchTerms.text) {
              const text = searchTerms.text.toLowerCase();
              const distName = typeof data.districtId === 'object' ? data.districtId.districtName.toLowerCase() : '';
              matchesText = 
                data.stationName.toLowerCase().includes(text) ||
                data.address.toLowerCase().includes(text) ||
                data.primaryOfficerName.toLowerCase().includes(text) ||
                (data.nightOfficerName && data.nightOfficerName.toLowerCase().includes(text)) ||
                distName.includes(text);
            }
            
            return matchesDistrict && matchesText;
          };

          this.dataSource.paginator = this.paginator;
          
          this.dataSource.sortingDataAccessor = (item: Station, property: string) => {
            switch(property) {
              case 'district': 
                return typeof item.districtId === 'object' ? item.districtId.districtName : '';
              default: 
                return (item as any)[property];
            }
          };
          this.dataSource.sort = this.sort;
          
          this.applyCombinedFilter();
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open(err.error?.message || 'Error fetching stations', 'Close', { duration: 3000 });
      }
    });
  }

  applyTextFilter(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.applyCombinedFilter();
  }

  applyDistrictFilter(): void {
    this.applyCombinedFilter();
  }

  applyCombinedFilter(): void {
    const filterObj = {
      districtId: this.selectedDistrictFilter,
      text: this.searchQuery
    };
    this.dataSource.filter = JSON.stringify(filterObj);

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getDistrictName(districtId: any): string {
    if (districtId && typeof districtId === 'object') {
      return districtId.districtName;
    }
    return 'Unknown';
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(StationDialogComponent, {
      width: '600px'
    });

    dialogRef.afterClosed().subscribe(payload => {
      if (payload) {
        this.isLoading = true;
        this.stationService.createStation(payload).subscribe({
          next: (res) => {
            this.isLoading = false;
            this.snackBar.open(res.message || 'Station created successfully', 'Close', { duration: 3000 });
            this.loadStations();
          },
          error: (err) => {
            this.isLoading = false;
            this.snackBar.open(err.error?.message || 'Error creating station', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  openEditDialog(station: Station): void {
    const dialogRef = this.dialog.open(StationDialogComponent, {
      width: '600px',
      data: { station }
    });

    dialogRef.afterClosed().subscribe(payload => {
      if (payload) {
        this.isLoading = true;
        this.stationService.updateStation(station._id!, payload).subscribe({
          next: (res) => {
            this.isLoading = false;
            this.snackBar.open(res.message || 'Station updated successfully', 'Close', { duration: 3000 });
            this.loadStations();
          },
          error: (err) => {
            this.isLoading = false;
            this.snackBar.open(err.error?.message || 'Error updating station', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  deleteStation(station: Station): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Station',
        message: `Are you sure you want to delete the station "${station.stationName}"? This action cannot be undone.`,
        confirmText: 'Delete',
        isDestructive: true
      }
    });

    dialogRef.afterClosed().subscribe(confirm => {
      if (confirm) {
        this.isLoading = true;
        this.stationService.deleteStation(station._id!).subscribe({
          next: (res) => {
            this.isLoading = false;
            this.snackBar.open(res.message || 'Station deleted successfully', 'Close', { duration: 3000 });
            this.loadStations();
          },
          error: (err) => {
            this.isLoading = false;
            this.snackBar.open(err.error?.message || 'Error deleting station', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }
}
