import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, search, eye, analytics, warning, checkmark } from 'ionicons/icons';
import { PanaderiaApiService } from '../../services/panaderia-api.service';
import { InventarioMovimiento, Producto } from '../../models/panaderia.model';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-inventario',
  templateUrl: './inventario.page.html',
  styleUrls: ['./inventario.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class InventarioPage implements OnInit {
  movimientos: InventarioMovimiento[] = [];
  productos: Producto[] = [];
  isLoading = false;
  searchTerm = '';
  selectedTab = 'movimientos';

  constructor(
    private panaderiaService: PanaderiaApiService,
    private toastController: ToastController
  ) {
    addIcons({ add, search, eye, analytics, warning, checkmark });
  }

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    this.isLoading = true;
    try {
      // Cargar movimientos recientes
      const movimientosResponse = await this.panaderiaService.getMovimientosRecientes().toPromise();
      this.movimientos = movimientosResponse || [];

      // Cargar productos con stock bajo
      const productosResponse = await this.panaderiaService.getProductosStockBajo().toPromise();
      this.productos = productosResponse || [];

    } catch (error) {
      console.error('Error loading inventory data:', error);
      const toast = await this.toastController.create({
        message: 'Error al cargar datos del inventario',
        duration: 2000,
        color: 'danger'
      });
      await toast.present();
    } finally {
      this.isLoading = false;
    }
  }

  async doRefresh(event: any) {
    await this.loadData();
    event.target.complete();
  }

  onSearchChange(event: any) {
    this.searchTerm = event.target.value;
  }

  segmentChanged(event: any) {
    this.selectedTab = event.detail.value;
  }

  formatDate(date: string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  }

  getMovimientoColor(tipo: string): string {
    switch (tipo) {
      case 'entrada': return 'success';
      case 'salida': return 'danger';
      case 'ajuste': return 'warning';
      default: return 'medium';
    }
  }

  getStockColor(stock: number): string {
    if (stock <= 0) return 'danger';
    if (stock <= 5) return 'warning';
    return 'success';
  }
}
