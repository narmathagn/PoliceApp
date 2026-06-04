import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject, switchMap } from 'rxjs';
import { SearchService } from '../../../../core/services/search.service';
import { District } from '../../../../core/models/district.model';
import { Station } from '../../../../core/models/station.model';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  query = '';
  isLoading = false;
  districts: District[] = [];
  stations: Station[] = [];
  searched = false;

  districtColumns = ['districtName', 'createdAt'];
  stationColumns = ['district', 'stationName', 'address', 'primaryOfficer'];

  private searchSubject = new Subject<string>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.query = params['q'];
        this.doSearch(this.query);
      }
    });

    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(q => {
      if (q.trim()) {
        this.router.navigate([], { queryParams: { q }, replaceUrl: true });
        this.doSearch(q);
      }
    });
  }

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.query = val;
    this.searchSubject.next(val);
  }

  doSearch(q: string): void {
    if (!q.trim()) return;
    this.isLoading = true;
    this.searched = true;
    this.searchService.globalSearch(q).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.districts = res.districts || [];
        this.stations = res.stations || [];
      },
      error: () => { this.isLoading = false; }
    });
  }

  getDistrictName(districtId: any): string {
    return districtId && typeof districtId === 'object' ? districtId.districtName : 'Unknown';
  }

  get totalResults(): number {
    return this.districts.length + this.stations.length;
  }
}
