import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Cliente, Producto, Venta, InventarioMovimiento,
  DashboardStats, VentasPorDia, ProductosTop, ApiResponse
} from '../models/panaderia.model';

@Injectable({
  providedIn: 'root'
})
export class PanaderiaApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Métodos para clientes
  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.apiUrl}/clientes/`, {
      headers: this.getHeaders()
    });
  }

  getCliente(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/clientes/${id}/`, {
      headers: this.getHeaders()
    });
  }

  createCliente(cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/clientes/`, cliente, {
      headers: this.getHeaders()
    });
  }

  updateCliente(id: number, cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.apiUrl}/clientes/${id}/`, cliente, {
      headers: this.getHeaders()
    });
  }

  deleteCliente(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/clientes/${id}/`, {
      headers: this.getHeaders()
    });
  }

  // Métodos para productos
  getProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/productos/`, {
      headers: this.getHeaders()
    });
  }

  getProducto(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/productos/${id}/`, {
      headers: this.getHeaders()
    });
  }

  createProducto(producto: Partial<Producto>): Observable<Producto> {
    return this.http.post<Producto>(`${this.apiUrl}/productos/`, producto, {
      headers: this.getHeaders()
    });
  }

  updateProducto(id: number, producto: Partial<Producto>): Observable<Producto> {
    return this.http.put<Producto>(`${this.apiUrl}/productos/${id}/`, producto, {
      headers: this.getHeaders()
    });
  }

  deleteProducto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/productos/${id}/`, {
      headers: this.getHeaders()
    });
  }

  // Métodos para ventas
  getVentas(): Observable<Venta[]> {
    return this.http.get<Venta[]>(`${this.apiUrl}/ventas/`, {
      headers: this.getHeaders()
    });
  }

  getVenta(id: number): Observable<Venta> {
    return this.http.get<Venta>(`${this.apiUrl}/ventas/${id}/`, {
      headers: this.getHeaders()
    });
  }

  createVenta(venta: Partial<Venta>): Observable<Venta> {
    return this.http.post<Venta>(`${this.apiUrl}/ventas/`, venta, {
      headers: this.getHeaders()
    });
  }

  updateVenta(id: number, venta: Partial<Venta>): Observable<Venta> {
    return this.http.put<Venta>(`${this.apiUrl}/ventas/${id}/`, venta, {
      headers: this.getHeaders()
    });
  }

  deleteVenta(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/ventas/${id}/`, {
      headers: this.getHeaders()
    });
  }

  // Métodos para dashboard y estadísticas
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard-stats/`, {
      headers: this.getHeaders()
    });
  }

  getVentasPorDia(dias: number = 30): Observable<VentasPorDia[]> {
    return this.http.get<VentasPorDia[]>(`${this.apiUrl}/ventas-por-dia/?dias=${dias}`, {
      headers: this.getHeaders()
    });
  }

  getProductosTop(limite: number = 10): Observable<ProductosTop[]> {
    return this.http.get<ProductosTop[]>(`${this.apiUrl}/productos-top/?limite=${limite}`, {
      headers: this.getHeaders()
    });
  }

  // Métodos para inventario
  getMovimientosRecientes(): Observable<InventarioMovimiento[]> {
    return this.http.get<InventarioMovimiento[]>(`${this.apiUrl}/movimientos-recientes/`, {
      headers: this.getHeaders()
    });
  }

  getProductosStockBajo(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/productos-stock-bajo/`, {
      headers: this.getHeaders()
    });
  }

  createMovimientoInventario(movimiento: any): Observable<InventarioMovimiento> {
    return this.http.post<InventarioMovimiento>(`${this.apiUrl}/movimientos/`, movimiento, {
      headers: this.getHeaders()
    });
  }
}
