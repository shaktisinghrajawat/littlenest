import { LegalDocumentService } from './../services/legal-document.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AnimationController, LoadingController, ModalController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-daycare-page',
  templateUrl: './little-nest.component.html',
  styleUrls: ['./little-nest.component.scss'],
})
export class LittleNestComponent implements OnInit, OnDestroy {

  lang: string = 'en';
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private translate: TranslateService,
    private toastController: ToastController,
    private loadingController: LoadingController,
  ) {
    this.translate.setDefaultLang('en');
    this.lang = localStorage.getItem('language') || 'en';
    this.translate.use(this.lang);
  }

  async ngOnInit() {

  }
  

  signIn() {
    this.router.navigate(['/login']);
  }

  register() {
    this.router.navigate(['/owner-registeration']);
  }

  async showLoading(message: string) {
    const loading = await this.loadingController.create({
      message,
      spinner: 'lines',
    });
    await loading.present();
    return loading;
  }

  async hideLoading(loading: any) {
    if (loading) await loading.dismiss();
  }

  async changeLanguage(isFrench: boolean) {
    const loading = await this.showLoading('Changing language...');
    setTimeout(async () => {
      this.lang = isFrench ? 'fr' : 'en';
      this.translate.use(this.lang);
      localStorage.setItem('language', this.lang);
      await this.hideLoading(loading);
      this.showToast(this.lang === 'fr' ? 'Changez votre clavier en français.' : 'Switch your keyboard to English.', 'warning');
    }, 3000);
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 5000,
      position: 'top',
      color: color,
      layout:'stacked',
      buttons: [{
        text: 'Cancel',
        role: 'cancel'
      }],
    });
    await toast.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
