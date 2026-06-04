import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DistrictResponse } from '../models/district.model';

@Injectable({
  providedIn: 'root'
})
export class DistrictService {
  private apiUrl = '/api/districts';

  constructor(private http: HttpClient) {}

  public getDistricts(): Observable<DistrictResponse> {
    return this.http.get<DistrictResponse>(this.apiUrl);
  }

  public createDistrict(districtName: string): Observable<DistrictResponse> {
    return this.http.post<DistrictResponse>(this.apiUrl, { districtName });
  }

  public updateDistrict(id: string, data: { districtName?: string; isActive?: boolean }): Observable<DistrictResponse> {
    return this.http.put<DistrictResponse>(`${this.apiUrl}/${id}`, data);
  }

  public deleteDistrict(id: string): Observable<DistrictResponse> {
    return this.http.delete<DistrictResponse>(`${this.apiUrl}/${id}`);
  }
}
