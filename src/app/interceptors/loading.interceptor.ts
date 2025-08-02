import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoadingController } from '@ionic/angular';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  private loadingCount = 0;
  private loadingElement: HTMLIonLoadingElement | null = null;

  constructor(private loadingController: LoadingController) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Incrementar contador y mostrar loading
    this.loadingCount++;
    this.showLoading();

    return next.handle(request).pipe(
      finalize(() => {
        // Decrementar contador y ocultar loading si es necesario
        this.loadingCount--;
        if (this.loadingCount === 0) {
          this.hideLoading();
        }
      })
    );
  }

  private async showLoading() {
    if (!this.loadingElement) {
      this.loadingElement = await this.loadingController.create({
        message: 'Cargando...',
        spinner: 'crescent',
        translucent: true,
        backdropDismiss: false
      });
      await this.loadingElement.present();
    }
  }

  private async hideLoading() {
    if (this.loadingElement) {
      await this.loadingElement.dismiss();
      this.loadingElement = null;
    }
  }
}
