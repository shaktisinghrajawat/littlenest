import { CameraService } from 'src/app/core/services/camera.service';
import { NotificationService } from './core/services/notification.service';
import { LoginService } from './core/services/login.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { AlertController, Platform, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {

  private unSubscribe = new Subject<void>();

  constructor(
    private loginService: LoginService,
    private platform: Platform,
    private router: Router,
    private alertController: AlertController
  ) {
    const lang = localStorage.getItem('language') || 'en';
    localStorage.setItem('language', lang);

  }

  async ngOnInit() {
    this.initializeApp();
    this.platform.resume.subscribe(async () => {
      const refreshToken = await this.loginService.GET_REFRESH_TOKEN_FROM_SESSION_STORAGE();
      if (refreshToken) {
        this.validateTokenOnResume();
      } else {
        this.logoutUser();
      }
    });
  }

  async initializeApp() {
    this.platform.ready().then(async () => {
      const user = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();

      if (user) {
        console.log('User from storage on app start:', user);
      } else {
        this.logoutUser();
      }
    });
  }

  async validateTokenOnResume() {
    const refreshToken: any = await this.loginService.GET_REFRESH_TOKEN_FROM_SESSION_STORAGE();

    this.loginService.refreshAccessToken(refreshToken).pipe(takeUntil(this.unSubscribe)).subscribe({
      next: (res: any) => {
        if (res?.accessToken) {
          this.loginService.SET_ACCESS_TOKEN_INTO_SESSION_STORAGE(res.accessToken);
          console.log('Access token refreshed successfully on app resume.');
        } else {
          this.showAlert('Invalid response while refreshing token. Logging out...');
          this.logoutUser();
        }
      }, error: (err: Error) => {
        this.showAlert('Invalid response while refreshing token. Logging out...');
        this.logoutUser();
      }
    });

  }

  async showAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Alert',
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }


  private logoutUser() {
    this.loginService.REMOVE_ACCESS_TOKEN_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_REFRESH_TOKEN_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_USER_DETAIL_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_USER_PERMISSIONS_FROM_SESSION_STORAGE();
    this.router.navigate(['/little-nest']);
  }

  ngOnDestroy(): void {
    this.unSubscribe.next();
    this.unSubscribe.complete();
  }

}
