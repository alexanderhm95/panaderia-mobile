import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, search, eye, calendar, cash, person, bag } from 'ionicons/icons';
import { PanaderiaApiService } from '../../services/panaderia-api.service';
import { Venta } from '../../models/panaderia.model';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-ventas',
  templateUrl: './ventas.page.html',
  styleUrls: ['./ventas.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class VentasPage implements OnInit {
  ventas: Venta[] = [];
  filteredVentas: Venta[] = [];
  isLoading = false;
  searchTerm = '';

  constructor(
    private panaderiaService: PanaderiaApiService,
    private toastController: ToastController
  ) {
    addIcons({ add, search, eye, calendar, cash, person, bag });
  }

  ngOnInit() {
    this.loadVentas();
  }

  async loadVentas() {
    this.isLoading = true;
    try {
      const response = await this.panaderiaService.getVentas().toPromise();
      this.ventas = response || [];
      this.applyFilters();
    } catch (error) {
      console.error('Error loading ventas:', error);
      const toast = await this.toastController.create({
        message: 'Error al cargar ventas',
        duration: 2000,
        color: 'danger'
      });
      await toast.present();
    } finally {
      this.isLoading = false;
    }
  }

  applyFilters() {
    if (!this.searchTerm) {
      this.filteredVentas = this.ventas;
    } else {
      this.filteredVentas = this.ventas.filter(venta => 
        venta.cliente_nombre?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        venta.id.toString().includes(this.searchTerm)
      );
    }
  }

  doRefresh(event: any) {
    this.loadVentas().then(() => {
      event.target.complete();
    });
  }

  onSearchChange(event: any) {
    this.searchTerm = event.target.value;
    this.applyFilters();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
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

  getStatusColor(status: string): string {
    switch (status) {
      case 'completada': return 'success';
      case 'pendiente': return 'warning';
      case 'cancelada': return 'danger';
      default: return 'medium';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'completada': return 'Completada';
      case 'pendiente': return 'Pendiente';
      case 'cancelada': return 'Cancelada';
      default: return status;
    }
  }

  getProductosDetalle(venta: Venta): string {
    if (!venta.detalles || venta.detalles.length === 0) {
      return 'Sin detalles';
    }
    
    return venta.detalles.map(detalle => 
      detalle.cantidad + 'x ' + detalle.producto_nombre
    ).join(', ');
  }
}
