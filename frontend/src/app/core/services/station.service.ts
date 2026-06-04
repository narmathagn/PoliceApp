import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Station, StationResponse } from '../models/station.model';

@Injectable({
  providedIn: 'root'
})
export class StationService {
  private apiUrl = '/api/stations';

  constructor(private http: HttpClient) {}

  public getStations(): Observable<StationResponse> {
    return this.http.get<StationResponse>(this.apiUrl);
  }

  public getStationById(id: string): Observable<StationResponse> {
    return this.http.get<StationResponse>(`${this.apiUrl}/${id}`);
  }

  public getStationsByDistrict(districtId: string): Observable<StationResponse> {
    return this.http.get<StationResponse>(`${this.apiUrl}/district/${districtId}`);
  }

  public createStation(station: Station): Observable<StationResponse> {
    return this.http.post<StationResponse>(this.apiUrl, station);
  }

  public updateStation(id: string, station: Station): Observable<StationResponse> {
    return this.http.put<StationResponse>(`${this.apiUrl}/${id}`, station);
  }

  public deleteStation(id: string): Observable<StationResponse> {
    return this.http.delete<StationResponse>(`${this.apiUrl}/${id}`);
  }
}
