import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { AuthResponse, Admin } from '../models/admin.model';

interface DecodedToken {
  adminId: string;
  iat: number;
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api/admin';
  private tokenKey = 'police_admin_token';
  private adminKey = 'police_admin_info';
  
  private currentAdminSubject = new BehaviorSubject<Admin | null>(null);
  public currentAdmin$ = this.currentAdminSubject.asObservable();
  
  private logoutTimeout: any;

  constructor(private http: HttpClient, private router: Router) {
    this.loadSession();
  }

  private loadSession() {
    const token = this.getToken();
    const adminInfo = localStorage.getItem(this.adminKey);
    
    if (token && adminInfo) {
      if (this.isTokenExpired(token)) {
        this.logout();
      } else {
        this.currentAdminSubject.next(JSON.parse(adminInfo));
        this.setAutoLogoutTimer(token);
      }
    }
  }

  public login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        if (res.success && res.token && res.admin) {
          localStorage.setItem(this.tokenKey, res.token);
          localStorage.setItem(this.adminKey, JSON.stringify(res.admin));
          this.currentAdminSubject.next(res.admin);
          this.setAutoLogoutTimer(res.token);
        }
      })
    );
  }

  public forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  public verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-otp`, { email, otp });
  }

  public resetPassword(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, data);
  }

  public changePassword(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/change-password`, data);
  }

  public getProfile(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/profile`);
  }

  public logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.adminKey);
    this.currentAdminSubject.next(null);
    
    if (this.logoutTimeout) {
      clearTimeout(this.logoutTimeout);
    }
    
    this.router.navigate(['/auth/login']);
  }

  public getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  public isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  private isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      if (!decoded.exp) return false;
      
      const expiryTime = decoded.exp * 1000;
      return Date.now() >= expiryTime;
    } catch (e) {
      return true; // If decoding fails, treat it as expired
    }
  }

  private setAutoLogoutTimer(token: string) {
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      if (!decoded.exp) return;
      
      const expiryTime = decoded.exp * 1000;
      const delay = expiryTime - Date.now();
      
      if (this.logoutTimeout) {
        clearTimeout(this.logoutTimeout);
      }
      
      if (delay > 0) {
        this.logoutTimeout = setTimeout(() => {
          this.logout();
          alert('Session expired. Please log in again.');
        }, delay);
      } else {
        this.logout();
      }
    } catch (e) {
      this.logout();
    }
  }
}
