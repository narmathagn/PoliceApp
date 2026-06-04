import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SOSResponse } from '../models/sos.model';

@Injectable({
  providedIn: 'root'
})
export class SosService {
  private apiUrl = '/api/sos';

  constructor(private http: HttpClient) {}

  public getAllSos(): Observable<SOSResponse> {
    return this.http.get<SOSResponse>(this.apiUrl);
  }

  public getSosById(id: string): Observable<SOSResponse> {
    return this.http.get<SOSResponse>(`${this.apiUrl}/${id}`);
  }

  public updateSosStatus(id: string, status: 'Pending' | 'In Progress' | 'Resolved'): Observable<SOSResponse> {
    return this.http.put<SOSResponse>(`${this.apiUrl}/${id}/status`, { status });
  }
}
