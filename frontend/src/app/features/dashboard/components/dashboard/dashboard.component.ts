import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DistrictService } from '../../../../core/services/district.service';
import { StationService } from '../../../../core/services/station.service';
import { SosService } from '../../../../core/services/sos.service';
import { District } from '../../../../core/models/district.model';
import { Station } from '../../../../core/models/station.model';
import { SOSRequest } from '../../../../core/models/sos.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  isLoading = true;
  totalDistricts = 0;
  totalStations = 0;
  totalSos = 0;
  
  latestSos: SOSRequest[] = [];
  latestStations: Station[] = [];
  
  sosColumns: string[] = ['name', 'phone', 'message', 'createdAt', 'status'];
  stationColumns: string[] = ['district', 'stationName', 'address', 'primaryOfficer'];

  constructor(
    private districtService: DistrictService,
    private stationService: StationService,
    private sosService: SosService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    forkJoin({
      districtsRes: this.districtService.getDistricts(),
      stationsRes: this.stationService.getStations(),
      sosRes: this.sosService.getAllSos()
    }).subscribe({
      next: ({ districtsRes, stationsRes, sosRes }) => {
        this.isLoading = false;
        
        const districts = districtsRes.districts || [];
        const stations = stationsRes.stations || [];
        const sosRequests = sosRes.sosRequests || [];
        
        this.totalDistricts = districts.length;
        this.totalStations = stations.length;
        this.totalSos = sosRequests.length;
        
        this.latestSos = sosRequests.slice(0, 5);
        this.latestStations = [...stations]
          .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
          .slice(0, 5);
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  getDistrictName(districtId: any): string {
    if (districtId && typeof districtId === 'object') {
      return districtId.districtName;
    }
    return 'Unknown';
  }
}
