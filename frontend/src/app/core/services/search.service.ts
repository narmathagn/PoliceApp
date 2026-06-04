import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { District } from '../models/district.model';
import { Station } from '../models/station.model';

export interface GlobalSearchResponse {
  success: boolean;
  districts: District[];
  stations: Station[];
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private apiUrl = '/api/search';

  constructor(private http: HttpClient) {}

  public globalSearch(query: string): Observable<GlobalSearchResponse> {
    return this.http.get<GlobalSearchResponse>(`${this.apiUrl}?q=${encodeURIComponent(query)}`);
  }
}
