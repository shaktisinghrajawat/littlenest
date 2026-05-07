import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, BehaviorSubject, EMPTY, from } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { LoginService } from 'src/app/core/services/login.service';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(
    private loginService: LoginService,
    private router: Router,
    private toastController: ToastController
  ) { }

  // get access token from storage
  private async getAccessToken(): Promise<string | null> {
    return await this.loginService.GET_ACCESS_TOKEN_FROM_SESSION_STORAGE();
  }

  // get refresh token from storage
  private async getRefreshToken(): Promise<string | null> {
    return await this.loginService.GET_REFRESH_TOKEN_FROM_SESSION_STORAGE();
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return from(this.getAccessToken()).pipe(
      switchMap(token => {
        let authReq = req;
        if (token) {
          authReq = this.addToken(req, token);
        }

        return next.handle(authReq).pipe(
          catchError(error => {
            if (error instanceof HttpErrorResponse && (error.status === 401 || error.status === 403)) {
              return this.handle401Error(req, next);
            }
            throw error;
          })
        );
      })
    );
  }

  private handle401Error(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      return from(this.getRefreshToken()).pipe(
        switchMap(refreshToken => {
          if (!refreshToken) {
            this.logout();
            return EMPTY;
          }

          return this.loginService.refreshAccessToken(refreshToken).pipe(
            switchMap((res: any) => {
              const newAccess = res?.accessToken;
              const newRefresh = res?.refreshToken || refreshToken;

              if (!newAccess || typeof newAccess !== 'string' ||
                !newRefresh || typeof newRefresh !== 'string') {
                this.logout();
                return EMPTY;
              }

              // Save new tokens
              this.loginService.SET_ACCESS_TOKEN_INTO_SESSION_STORAGE(newAccess);
              this.loginService.SET_REFRESH_TOKEN_INTO_SESSION_STORAGE(newRefresh);

              this.refreshTokenSubject.next(newAccess);
              this.isRefreshing = false;

              // Retry the failed request with new token
              return next.handle(this.addToken(req, newAccess));
            }),
            catchError(() => {
              this.isRefreshing = false;
              this.logout();
              return EMPTY;
            })
          );
        })
      );
    } else {
      // Wait until refreshing finishes, then retry request
      return this.refreshTokenSubject.pipe(
        filter(token => token !== null),
        take(1),
        switchMap(token => next.handle(this.addToken(req, token!)))
      );
    }
  }

  private addToken(req: HttpRequest<any>, token: string): HttpRequest<any> {
    return req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  private logout() {
    this.presentSessionExpiredToast();
    sessionStorage.clear();
    localStorage.removeItem('subscriptionEndDate');
    this.loginService.REMOVE_USER_DETAIL_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_USER_PERMISSIONS_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_ACCESS_TOKEN_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_REFRESH_TOKEN_FROM_SESSION_STORAGE();
    this.router.navigate(['/little-nest']);
  }

  private async presentSessionExpiredToast() {
    const toast = await this.toastController.create({
      message: 'Your session has expired, please sign in again.',
      duration: 3000,
      position: 'top',
      color: 'light'
    });
    await toast.present();
  }

}
