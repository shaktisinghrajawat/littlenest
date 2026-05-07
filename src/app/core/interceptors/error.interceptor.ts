import { Injectable } from '@angular/core';
import {
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
    HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastController } from '@ionic/angular';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

    constructor(private toastController: ToastController) {}

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                let errorMessage = 'An unexpected error occurred';
                
                switch (error.status) {
                    case 400:
                        errorMessage = 'Bad Request. Please check your input.';
                        break;
                    case 401:
                        errorMessage = 'Unauthorized. Please check your credentials.';
                        break;
                    case 403:
                        errorMessage = 'Forbidden. You do not have access to this resource.';
                        break;
                    case 404:
                        errorMessage = 'Resource not found.';
                        break;
                    case 500:
                        errorMessage = 'Internal Server Error. Please try again later.';
                        break;
                    default:
                        errorMessage = `Error: ${error.statusText} (${error.status})`;
                        break;
                }

                console.error(`HTTP Error: ${errorMessage}`);
                this.presentToast(errorMessage);
                
                return throwError(() => new Error(errorMessage));
            })
        );
    }

    async presentToast(errorMessage: string) {
        const toast = await this.toastController.create({
            message: errorMessage,
            color: 'danger',
            duration: 8000, // Show the toast for 5 seconds
            position: 'top',
            layout:'stacked',
            buttons: [
                {
                    text: 'Dismiss',
                    role: 'cancel'
                }
            ]
        });

        await toast.present();
    }
}
