import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { PanaderiaApiService } from './panaderia-api.service';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private panaderiaApi: PanaderiaApiService,
    private router: Router
  ) {
    // Verificar si hay un usuario guardado al inicializar
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        this.currentUserSubject.next(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('currentUser');
      }
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.panaderiaApi.login(credentials.email, credentials.password).pipe(
      map((response: any) => {
        if (response && response.token) {
          // Guardar token y usuario
          localStorage.setItem('access_token', response.token);
          if (response.refresh) {
            localStorage.setItem('refresh_token', response.refresh);
          }

          // Asegurar que el usuario tenga la estructura correcta
          const user: User = {
            id: response.user.id,
            name: response.user.name || response.user.username || response.user.email,
            email: response.user.email,
            phone: response.user.phone,
            role: response.user.role || 'customer',
            isActive: response.user.isActive !== false,
            dateJoined: response.user.dateJoined,
            lastLogin: response.user.lastLogin
          };

          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);

          return {
            token: response.token,
            refresh: response.refresh,
            user: user,
            message: response.message
          };
        } else {
          throw new Error('Respuesta inválida del servidor');
        }
      }),
      catchError((error) => {
        console.error('Login error:', error);
        return throwError(() => ({
          message: error.error?.message || 'Error de autenticación'
        }));
      })
    );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.panaderiaApi.register(userData).pipe(
      map((response: any) => {
        if (response && response.token) {
          // Auto-login después del registro
          const user: User = {
            id: response.user.id,
            name: response.user.name || userData.name,
            email: response.user.email || userData.email,
            phone: response.user.phone || userData.phone,
            role: response.user.role || 'customer',
            isActive: true,
            dateJoined: response.user.dateJoined || new Date().toISOString()
          };

          localStorage.setItem('access_token', response.token);
          if (response.refresh) {
            localStorage.setItem('refresh_token', response.refresh);
          }
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);

          return {
            token: response.token,
            refresh: response.refresh,
            user: user,
            message: response.message || 'Registro exitoso'
          };
        } else {
          throw new Error('Respuesta inválida del servidor');
        }
      }),
      catchError((error) => {
        console.error('Register error:', error);
        return throwError(() => ({
          message: error.error?.message || 'Error en el registro'
        }));
      })
    );
  }

  logout(): void {
    // Limpiar datos locales
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('currentUser');

    // Actualizar el subject
    this.currentUserSubject.next(null);

    // Llamar al logout del API si existe
    try {
      this.panaderiaApi.logout().subscribe({
        next: () => console.log('Logout successful'),
        error: (error) => console.log('Logout API call failed:', error)
      });
    } catch (error) {
      console.log('Logout API method not available');
    }

    // Redirigir al login
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('access_token');
    const user = this.currentUserSubject.value;

    if (!token || !user) {
      return false;
    }

    // Aquí podrías agregar validación adicional del token
    // Por ejemplo, verificar expiración
    return true;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  // Método para refrescar el token si es necesario
  refreshToken(): Observable<AuthResponse> {
    return this.panaderiaApi.refreshToken().pipe(
      map((response: any) => {
        if (response && response.token) {
          localStorage.setItem('access_token', response.token);
          return response;
        }
        throw new Error('Invalid refresh response');
      }),
      catchError((error) => {
        console.error('Token refresh failed:', error);
        this.logout();
        return throwError(() => error);
      })
    );
  }
}
