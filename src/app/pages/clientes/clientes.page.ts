import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, search, create, trash, personAdd, close, checkmark } from 'ionicons/icons';
import { PanaderiaApiService } from '../../services/panaderia-api.service';
import { Cliente } from '../../models/panaderia.model';
import { ToastController, AlertController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule]
})
export class ClientesPage implements OnInit {
  clientes: Cliente[] = [];
  filteredClientes: Cliente[] = [];
  isLoading = false;
  searchTerm = '';
  filterBy = 'todos';
  isCreateModalOpen = false;
  isEditModalOpen = false;
  isDetailModalOpen = false;
  selectedCliente: Cliente | null = null;
  clienteForm: FormGroup;

  constructor(
    private panaderiaService: PanaderiaApiService,
    private toastController: ToastController,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private formBuilder: FormBuilder
  ) {
    addIcons({ add, search, create, trash, personAdd, close, checkmark });
    
    this.clienteForm = this.formBuilder.group({
      nombre: ['', [Validators.required]],
      apellido: ['', [Validators.required]],
      email: ['', [Validators.email]],
      telefono: [''],
      cedula: ['']
    });
  }

  ngOnInit() {
    this.loadClientes();
  }

  async loadClientes() {
    this.isLoading = true;
    try {
      const response = await this.panaderiaService.getClientes().toPromise();
      this.clientes = response || [];
      this.applyFilters();
    } catch (error) {
      console.error('Error loading clientes:', error);
      const toast = await this.toastController.create({
        message: 'Error al cargar clientes',
        duration: 2000,
        color: 'danger'
      });
      await toast.present();
    } finally {
      this.isLoading = false;
    }
  }

  applyFilters() {
    let filtered = this.clientes;
    
    if (this.searchTerm) {
      filtered = filtered.filter(cliente => 
        cliente.nombre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        cliente.apellido.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        cliente.email.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
    
    if (this.filterBy !== 'todos') {
      filtered = filtered.filter(cliente => {
        switch (this.filterBy) {
          case 'con_email':
            return cliente.email && cliente.email.length > 0;
          case 'con_telefono':
            return cliente.telefono && cliente.telefono.length > 0;
          default:
            return true;
        }
      });
    }
    
    this.filteredClientes = filtered;
  }

  doRefresh(event: any) {
    this.loadClientes().then(() => {
      event.target.complete();
    });
  }

  onSearchChange(event: any) {
    this.searchTerm = event.target.value;
    this.applyFilters();
  }

  onFilterChange(event: any) {
    this.filterBy = event.target.value;
    this.applyFilters();
  }

  openCreateModal() {
    this.isCreateModalOpen = true;
    this.clienteForm.reset();
  }

  openEditModal(cliente: Cliente) {
    this.selectedCliente = cliente;
    this.isEditModalOpen = true;
    this.clienteForm.patchValue({
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      email: cliente.email,
      telefono: cliente.telefono,
      cedula: (cliente as any).cedula || ''
    });
  }

  openDetailModal(cliente: Cliente) {
    this.selectedCliente = cliente;
    this.isDetailModalOpen = true;
  }

  closeModal() {
    this.isCreateModalOpen = false;
    this.isEditModalOpen = false;
    this.isDetailModalOpen = false;
    this.selectedCliente = null;
    this.clienteForm.reset();
  }

  closeModals() {
    this.closeModal();
  }

  hasContactInfo(cliente: Cliente): boolean {
    return !!(cliente.email || cliente.telefono);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.clienteForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string, controlName?: string): string {
    const field = this.clienteForm.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched)) {
      if (field.errors['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors['email']) {
        return 'Email inválido';
      }
    }
    return '';
  }

  async createCliente() {
    if (this.clienteForm.valid) {
      try {
        const clienteData = this.clienteForm.value;
        await this.panaderiaService.createCliente(clienteData).toPromise();
        
        const toast = await this.toastController.create({
          message: 'Cliente creado exitosamente',
          duration: 2000,
          color: 'success'
        });
        await toast.present();
        
        this.closeModal();
        this.loadClientes();
      } catch (error) {
        console.error('Error creating cliente:', error);
        const toast = await this.toastController.create({
          message: 'Error al crear cliente',
          duration: 2000,
          color: 'danger'
        });
        await toast.present();
      }
    }
  }

  async updateCliente() {
    if (this.clienteForm.valid && this.selectedCliente) {
      try {
        const clienteData = this.clienteForm.value;
        await this.panaderiaService.updateCliente(this.selectedCliente.id, clienteData).toPromise();
        
        const toast = await this.toastController.create({
          message: 'Cliente actualizado exitosamente',
          duration: 2000,
          color: 'success'
        });
        await toast.present();
        
        this.closeModal();
        this.loadClientes();
      } catch (error) {
        console.error('Error updating cliente:', error);
        const toast = await this.toastController.create({
          message: 'Error al actualizar cliente',
          duration: 2000,
          color: 'danger'
        });
        await toast.present();
      }
    }
  }

  async confirmDelete(cliente: Cliente) {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: 'Estas seguro de que quieres eliminar a ' + cliente.nombre + ' ' + cliente.apellido + '?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.deleteCliente(cliente.id);
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteCliente(id: number) {
    try {
      await this.panaderiaService.deleteCliente(id).toPromise();
      
      const toast = await this.toastController.create({
        message: 'Cliente eliminado exitosamente',
        duration: 2000,
        color: 'success'
      });
      await toast.present();
      
      this.loadClientes();
    } catch (error) {
      console.error('Error deleting cliente:', error);
      const toast = await this.toastController.create({
        message: 'Error al eliminar cliente',
        duration: 2000,
        color: 'danger'
      });
      await toast.present();
    }
  }

  formatDate(date: string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  }
}
