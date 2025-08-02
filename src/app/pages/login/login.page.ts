import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
  IonIcon,
  LoadingController,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personOutline, lockClosedOutline, mailOutline } from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/user.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent, 
    IonCardHeader, IonCardTitle, IonItem, IonLabel, IonInput, IonButton, 
    IonText, IonSpinner, IonIcon, CommonModule, FormsModule, ReactiveFormsModule
  ]
})
export class LoginPage implements OnInit {
  loginForm: FormGroup;
  isLoading = false;
  showRegister = false;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ personOutline, lockClosedOutline, mailOutline });
    
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      name: [''], // Solo para registro
      phone: [''] // Solo para registro
    });
  }

  ngOnInit() {
    // Si ya está autenticado, redirigir al dashboard
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  async onLogin() {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      const loading = await this.loadingController.create({
        message: 'Iniciando sesión...',
        spinner: 'crescent'
      });
      await loading.present();

      const credentials: LoginRequest = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password
      };

      this.authService.login(credentials).subscribe({
        next: async (response) => {
          await loading.dismiss();
          this.isLoading = false;
          
          const toast = await this.toastController.create({
            message: `¡Bienvenido, ${response.user.name}!`,
            duration: 2000,
            color: 'success',
            position: 'top'
          });
          await toast.present();

          this.router.navigate(['/dashboard']);
        },
        error: async (error) => {
          await loading.dismiss();
          this.isLoading = false;
          
          const alert = await this.alertController.create({
            header: 'Error de autenticación',
            message: error.message || 'Credenciales incorrectas',
            buttons: ['OK']
          });
          await alert.present();
        }
      });
    }
  }

  async onRegister() {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      const loading = await this.loadingController.create({
        message: 'Creando cuenta...',
        spinner: 'crescent'
      });
      await loading.present();

      const userData = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password,
        name: this.loginForm.value.name,
        phone: this.loginForm.value.phone
      };

      this.authService.register(userData).subscribe({
        next: async (response) => {
          await loading.dismiss();
          this.isLoading = false;
          
          const toast = await this.toastController.create({
            message: `¡Cuenta creada exitosamente! Bienvenido, ${response.user.name}!`,
            duration: 3000,
            color: 'success',
            position: 'top'
          });
          await toast.present();

          this.router.navigate(['/dashboard']);
        },
        error: async (error) => {
          await loading.dismiss();
          this.isLoading = false;
          
          const alert = await this.alertController.create({
            header: 'Error al crear cuenta',
            message: error.message || 'No se pudo crear la cuenta',
            buttons: ['OK']
          });
          await alert.present();
        }
      });
    }
  }

  toggleMode() {
    this.showRegister = !this.showRegister;
    
    if (this.showRegister) {
      this.loginForm.get('name')?.setValidators([Validators.required]);
    } else {
      this.loginForm.get('name')?.clearValidators();
    }
    
    this.loginForm.get('name')?.updateValueAndValidity();
    this.loginForm.reset();
  }

  getErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName === 'email' ? 'Email' : fieldName === 'password' ? 'Contraseña' : 'Nombre'} es requerido`;
      }
      if (field.errors['email']) {
        return 'Email inválido';
      }
      if (field.errors['minlength']) {
        return 'La contraseña debe tener al menos 6 caracteres';
      }
    }
    return '';
  }
}
