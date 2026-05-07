import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { LoadingController } from '@ionic/angular';
import { Observable, throwError } from 'rxjs';
import { finalize, catchError } from 'rxjs/operators';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {

  private loading: HTMLIonLoadingElement | null = null;
  private requests: HttpRequest<any>[] = [];

  constructor(private loadingController: LoadingController) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    this.requests.push(req);

    // Show loading spinner when the first request is made
    if (this.requests.length === 1) {
      this.loadingController.create({
        spinner: 'circles',
        backdropDismiss: false,
      }).then((loading) => {
        this.loading = loading; // Store the loading instance
        this.loading?.present(); // Show the loading spinner

        // Ensure that aria-hidden is not set on the loading spinner
        if (this.loading && this.loading.hasAttribute('aria-hidden')) {
          this.loading.removeAttribute('aria-hidden');
        }

        // Optionally, set inert attribute to prevent focus
        this.loading?.setAttribute('inert', 'true');
      });
    }

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle errors if needed (e.g., logging)
        console.error('API call failed:', error);
        return throwError(error); // Re-throw the error after handling it
      }),
      finalize(() => {
        // Remove the request from the array
        this.requests = this.requests.filter(r => r !== req);

        // Dismiss the loading spinner when all requests are completed
        if (this.requests.length === 0 && this.loading) {
          this.loading.dismiss();
          this.loading = null; // Reset the loading instance
        }
      })
    );
  }
}
