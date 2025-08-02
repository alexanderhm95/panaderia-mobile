export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success?: boolean;
}

export interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  cedula?: string;
  notas?: string;
  fecha_registro?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  created_at?: string;
  updated_at?: string;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria_id: number;
  categoria_nombre?: string;
  stock_actual?: number;
  created_at?: string;
  updated_at?: string;
}

export interface InventarioMovimiento {
  id: number;
  producto_id: number;
  producto_nombre?: string;
  tipo_movimiento: 'entrada' | 'salida' | 'ajuste';
  cantidad: number;
  precio_unitario?: number;
  motivo?: string;
  usuario_id?: number;
  usuario_nombre?: string;
  fecha: string;
  created_at?: string;
  updated_at?: string;
}

// Alias for compatibility
export type MovimientoInventario = InventarioMovimiento;

export interface VentaDetalle {
  id: number;
  venta_id: number;
  producto_id: number;
  producto_nombre: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Venta {
  id: number;
  cliente_id?: number;
  cliente_nombre?: string;
  usuario_id: number;
  usuario_nombre?: string;
  fecha: string;
  total: number;
  estado: 'pendiente' | 'completada' | 'cancelada';
  notas?: string;
  detalles?: VentaDetalle[];
  created_at?: string;
  updated_at?: string;
}

export interface Usuario {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_staff: boolean;
  date_joined: string;
  groups?: string[];
}

export interface DashboardStats {
  total_productos: number;
  total_clientes: number;
  ventas_hoy: number;
  ingresos_hoy: number;
  productos_bajo_stock: number;
  ventas_mes: number;
  ingresos_mes: number;
}

export interface VentasPorDia {
  fecha: string;
  total: number;
  cantidad_ventas: number;
}

export interface ProductosTop {
  producto_id: number;
  producto_nombre: string;
  total_vendido: number;
  ingresos_total: number;
}

export interface LoginResponse {
  token: string;
  user: Usuario;
  expires_in?: number;
}

// Alias for compatibility
export type AuthResponse = LoginResponse;

export interface ReportePorPeriodo {
  inicio: string;
  fin: string;
  total_ventas: number;
  total_ingresos: number;
  productos_vendidos: number;
  clientes_activos: number;
}

export interface StockBajo {
  producto_id: number;
  producto_nombre: string;
  categoria_nombre: string;
  stock_actual: number;
  stock_minimo: number;
  precio: number;
}
