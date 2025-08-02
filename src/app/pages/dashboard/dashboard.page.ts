import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonItem,
  IonLabel,
  IonButton,
  IonIcon,
  IonText,
  IonBadge,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  statsChartOutline, 
  bagHandleOutline, 
  peopleOutline, 
  timeOutline,
  logOutOutline,
  refreshOutline,
  addOutline,
  listOutline
} from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonGrid, IonRow, IonCol,
    IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, IonLabel,
    IonButton, IonIcon, IonText, IonBadge, IonSpinner, IonRefresher,
    IonRefresherContent, CommonModule, FormsModule
  ]
})
export class DashboardPage implements OnInit {
  currentUser: User | null = null;
  dashboardStats: any = {};
  isLoading = true;
  
  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ 
      statsChartOutline, 
      bagHandleOutline, 
      peopleOutline, 
      timeOutline,
      logOutOutline,
      refreshOutline,
      addOutline,
      listOutline
    });
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;
    
    // Simulando datos del dashboard si la API no está disponible
    setTimeout(() => {
      this.dashboardStats = {
        totalOrders: 156,
        todayOrders: 23,
        totalProducts: 45,
        pendingOrders: 8,
        totalRevenue: 15420.50,
        todayRevenue: 1250.00
      };
      this.isLoading = false;
    }, 1000);

    // Descomenta esto cuando tengas la API funcionando:
    /*
    this.apiService.getDashboardStats().subscribe({
      next: (stats) => {
        this.dashboardStats = stats;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard stats:', error);
        this.isLoading = false;
        this.showErrorToast('Error al cargar las estadísticas');
      }
    });
    */
  }

  async onLogout() {
    const alert = await this.alertController.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que quieres cerrar sesión?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Cerrar Sesión',
          handler: () => {
            this.authService.logout();
          }
        }
      ]
    });

    await alert.present();
  }

  doRefresh(event: any) {
    this.loadDashboardData();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  navigateToProducts() {
    this.router.navigate(['/tabs/tab1']); // Asumiendo que tab1 es productos
  }

  navigateToOrders() {
    this.router.navigate(['/tabs/tab2']); // Asumiendo que tab2 es órdenes
  }

  navigateToSettings() {
    this.router.navigate(['/tabs/tab3']); // Asumiendo que tab3 es configuración
  }

  private async showErrorToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color: 'danger',
      position: 'top'
    });
    await toast.present();
  }

  getRoleDisplayName(): string {
    switch (this.currentUser?.role) {
      case 'admin':
        return 'Administrador';
      case 'employee':
        return 'Empleado';
      case 'customer':
        return 'Cliente';
      default:
        return 'Usuario';
    }
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }
}
