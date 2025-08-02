import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, search, eye, create, bag, pricetag } from 'ionicons/icons';
import { PanaderiaApiService } from '../../services/panaderia-api.service';
import { Producto } from '../../models/panaderia.model';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.page.html',
  styleUrls: ['./productos.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class ProductosPage implements OnInit {
  productos: Producto[] = [];
  filteredProductos: Producto[] = [];
  isLoading = false;
  searchTerm = '';

  constructor(
    private panaderiaService: PanaderiaApiService,
    private toastController: ToastController
  ) {
    addIcons({ add, search, eye, create, bag, pricetag });
  }

  ngOnInit() {
    this.loadProductos();
  }

  async loadProductos() {
    this.isLoading = true;
    try {
      const response = await this.panaderiaService.getProductos().toPromise();
      this.productos = response || [];
      this.applyFilters();
    } catch (error) {
      console.error('Error loading productos:', error);
      const toast = await this.toastController.create({
        message: 'Error al cargar productos',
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
      this.filteredProductos = this.productos;
    } else {
      this.filteredProductos = this.productos.filter(producto => 
        producto.nombre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        producto.descripcion.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }

  doRefresh(event: any) {
    this.loadProductos().then(() => {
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

  getStockColor(stock: number): string {
    if (stock <= 5) return 'danger';
    if (stock <= 10) return 'warning';
    return 'success';
  }

  getStockText(stock: number): string {
    if (stock <= 0) return 'Sin stock';
    if (stock <= 5) return 'Bajo stock';
    if (stock <= 10) return 'Stock limitado';
    return 'En stock';
  }
}
