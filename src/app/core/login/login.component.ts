import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, AnimationController, LoadingController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { LoginResponse, LoginService } from './../services/login.service';
import { MetadataService } from './../services/metadata.service';
import { Keyboard } from '@capacitor/keyboard';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PeopleAndLegalDocument } from '../paginationsModel/comman.model';
import { LegalDocumentService } from '../services/legal-document.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;
  showPassword: boolean = false;
  private unsubscribe$ = new Subject<void>();
  lang: string = 'en';

  modalTitle: string = '';
  privacyPolicy: any;
  userAgreement: any;

  peopleAndLegalDocument: PeopleAndLegalDocument = new PeopleAndLegalDocument();
  showTermsCard = false;
  acceptedTerms = false
  currentUser: any;

  constructor(
    private loginService: LoginService,
    private fb: FormBuilder,
    private router: Router,
    private metadataService: MetadataService,
    private toastController: ToastController,
    private translate: TranslateService,
    private loadingController: LoadingController,
    private legalDocumentService: LegalDocumentService,
    private alertController: AlertController
  ) {
    this.translate.setDefaultLang('en');
    this.lang = localStorage.getItem('language') || 'en';
    this.translate.use(this.lang);
    this.loginForm = this.fb.group({
      userName: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit() {
    this.policyAndAgreement();
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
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

  async changeLanguage(lang: string) {
    const loading = await this.showLoading('Changing language...');
    setTimeout(async () => {
      this.translate.use(lang);
      localStorage.setItem('language', lang);
      await this.hideLoading(loading);
      this.showToast(lang === 'fr' ? 'Changez votre clavier en français.' : 'Switch your keyboard to English.');
    }, 3000);
  }

  async presentAlertForOwner(message: string) {
    const toast = await this.alertController.create({
      header: 'Alert',
      message: message,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Renew',
          handler: () => this.router.navigate(['/plan-selection'])
        }
      ],
    });
    await toast.present();
  }

  async showToast(message: string, buttons: any[] = []) {
    const toast = await this.toastController.create({
      message,
      duration: 5000,
      position: 'top',
      color: 'warning',
    });
    await toast.present();
  }

  async presentAlert(errorMessage: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: errorMessage,
      buttons: ['OK'],
    });

    await alert.present();
  }

  validateEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  }

  async login() {
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    sessionStorage.clear(); // Remove any old/bad tokens
    this.loginService.REMOVE_ACCESS_TOKEN_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_REFRESH_TOKEN_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_USER_DETAIL_FROM_SESSION_STORAGE();

    const loading = await this.showLoading('Logging in...');
    const { userName, password } = this.loginForm.value;

    this.loginService.loginRequest({ userName, password })
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          await this.hideLoading(loading);

          if (res.success === false) {
            this.handleResponseMessage(res);
            return;
          }

          this.handleSubscriptionMessages(res);
          localStorage.setItem('subscriptionEndDate', new Date(res.subscriptionEndDate).toISOString());

          if (!res.userProfile?.agreementAccepted) {
            // Do NOT save tokens or user details in storage yet
            this.currentUser = res.userProfile;
            this.showTermsPopup(res.userProfile);
            return;
          }
          // Save tokens and user profile only after agreement is accepted
          this.loginService.SET_USER_DETAIL_INTO_SESSION_STORAGE(res.userProfile);
          if (res.accessToken) {
            this.loginService.SET_ACCESS_TOKEN_INTO_SESSION_STORAGE(res.accessToken);
          }
          if (res.refreshToken) {
            this.loginService.SET_REFRESH_TOKEN_INTO_SESSION_STORAGE(res.refreshToken);
          }

          this.handleSuccessfulLogin();
        },
        error: async () => {
          await this.hideLoading(loading);
          this.presentAlert('Login failed. Please try again.');
        }
      });
  }


  handleResponseMessage(res: LoginResponse) {
    if (res.message === "Fail - Password does not match") {
      this.presentAlert("Incorrect password. Please try again.");
    } else if (res.message === "Fail - No user found with the given email") {
      this.presentAlert("No account found with this username.");
    } else {
      this.handleSubscriptionMessages(res);
    }
  }

  handleSubscriptionMessages(res: LoginResponse) {
    if (!res.subscriptionEndDate) return;
    const subscriptionEndDate = new Date(res.subscriptionEndDate);
    const daysUntilExpiry = Math.floor((subscriptionEndDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    let message = '';

    if (daysUntilExpiry < -5) {
      message = `Your subscription has expired on ${subscriptionEndDate.toDateString()}. Please renew.`;
    }

    if (message) {
      if (res.userType === 'owner') {
        this.presentAlertForOwner(message);
      } else {
        this.presentAlert(message);
      }
    }
  }

  async handleSuccessfulLogin() {
    const currentUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    if (currentUser) {
      this.getPermissionListByRole(currentUser?.role);
      if (!currentUser?.agreementAccepted) {
        this.showTermsPopup(currentUser);
      } else {
        this.router.navigate(['little-home']);
      }
    }
  }

  getPermissionListByRole(roleName: string) {
    this.metadataService.getPermissionListByRoleName(roleName)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res) => {
        this.loginService.SET_USER_PERMISSIONLIST_INTO_SESSION_STORAGE(res);
      });
  }

  register(event: Event) {
    event.preventDefault();
    this.router.navigate(['/owner-registeration']);
  }

  forgotPassword(event: Event, tab: string) {
    event.preventDefault();
    this.router.navigate(['forgot-password'], { queryParams: { page: tab } });
  }

  async forgotUserName(event: Event) {
    event.preventDefault();

    const alert = await this.alertController.create({
      header: this.translate.instant('FORGOT_USERNAME_TITLE'),
      message: this.translate.instant('ENTER_EMAIL_TO_RECOVER'),
      inputs: [
        {
          name: 'email',
          type: 'email',
          placeholder: this.translate.instant('EMAIL'),
        },
      ],
      buttons: [
        {
          text: this.translate.instant('CANCEL'),
          role: 'cancel',
        },
        {
          text: this.translate.instant('SEND'),
          handler: (data) => {
            if (data.email && this.validateEmail(data.email)) {
              this.sendForgotUsernameEmail(data.email); // Implement this logic
              return true;
            } else {
              this.presentAlert(this.translate.instant('INVALID_EMAIL'));
              return false; // Keeps alert open
            }
          },
        },
      ],
    });

    await alert.present();
  }

  sendForgotUsernameEmail(email: string) {
    // Call your backend API here
    this.loginService.forgotUserName(email)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: () => {
          this.showToast(this.translate.instant('USERNAME_SENT_TO_EMAIL'));
        },
        error: () => {
          this.presentAlert(this.translate.instant('EMAIL_NOT_FOUND'));
        }
      });
  }

  //// PRIVACY POLICY AND USER AGREEMENT CONTENT HERE ON FIRST TIME LOGIN

  showTermsPopup(user: any) {
    this.acceptedTerms = false;
    this.showTermsCard = true;
    this.currentUser = user;
  }

  dismissTerms() {
    this.showTermsCard = false;
  }

  confirmTerms() {
    this.iAccept(this.currentUser);
  }

  policyAndAgreement() {
    this.legalDocumentService.getPrivacyPolicy()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => this.privacyPolicy = res,
        error: () => console.warn("Failed to load privacy policy")
      });

    this.legalDocumentService.getUserAgreement()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => this.userAgreement = res,
        error: () => console.warn("Failed to load user agreement")
      });
  }

  async iAccept(user: any) {
    this.peopleAndLegalDocument.orgId = user?.orgId;
    this.peopleAndLegalDocument.userId = user?.id;
    this.peopleAndLegalDocument.username = user?.userName;
    this.peopleAndLegalDocument.privacyPolicyId = this.privacyPolicy.id;
    this.peopleAndLegalDocument.privacyPolice = this.privacyPolicy.content;
    this.peopleAndLegalDocument.userAgreementId = this.userAgreement.id;
    this.peopleAndLegalDocument.userAgreement = this.userAgreement.content;

    this.legalDocumentService.PeopleAndLegalDocumentMapping(this.peopleAndLegalDocument)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async () => {
          // After saving the agreement, re-trigger login to get tokens
          this.reLoginAfterAgreement();
        },
        error: () => {
          this.presentAlert("User Agreement and policy not found in Preferences");
        }
      });
  }

  reLoginAfterAgreement() {
    const { userName, password } = this.loginForm.value;

    const loadingPromise = this.showLoading('Finalizing login...');

    this.loginService.loginRequest({ userName, password })
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          const loading = await loadingPromise;
          await this.hideLoading(loading);

          if (res.success === false) {
            this.presentAlert('Login failed after agreement. Please try again.');
            return;
          }

          this.handleSubscriptionMessages(res);
          localStorage.setItem('subscriptionEndDate', new Date(res.subscriptionEndDate).toISOString());

          this.loginService.SET_USER_DETAIL_INTO_SESSION_STORAGE(res.userProfile);
          if (res.accessToken) {
            this.loginService.SET_ACCESS_TOKEN_INTO_SESSION_STORAGE(res.accessToken);
          }
          if (res.refreshToken) {
            this.loginService.SET_REFRESH_TOKEN_INTO_SESSION_STORAGE(res.refreshToken);
          }

          this.showTermsCard = false;

          // ✅ FIX: Call this to trigger permission fetching
          this.handleSuccessfulLogin();
        },
        error: async () => {
          const loading = await loadingPromise;
          await this.hideLoading(loading);
          this.presentAlert('Login failed after agreement. Please try again.');
        }
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
