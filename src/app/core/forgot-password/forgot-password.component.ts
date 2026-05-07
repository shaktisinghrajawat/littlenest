import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AlertController, AnimationController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { LoginService } from 'src/app/core/services/login.service';
import { ForgotPasswordModel } from '../paginationsModel/comman.model';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {

  forgotPasswordForm: FormGroup;
  showPassword = false;
  confirmPasswordVisible = false;
  isLoading = false;
  isSubmit = false;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private loginService: LoginService,
    private alertController: AlertController,
    private toastController: ToastController,
    private activatedRoute: ActivatedRoute,
    private animationCtrl: AnimationController,
    private translate: TranslateService
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      userName: ['', Validators.required],
      otp: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]],
      newPassword: ['', [
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,20}$/),
      ]],
      confirmPassword: ['', Validators.required],
    }, { validators: this.passwordMatchValidator });
  }

  get email() { return this.forgotPasswordForm.get('email'); }
  get userName() { return this.forgotPasswordForm.get('userName'); }
  get otp() { return this.forgotPasswordForm.get('otp'); }
  get newPassword() { return this.forgotPasswordForm.get('newPassword'); }
  get confirmPassword() { return this.forgotPasswordForm.get('confirmPassword'); }

  ngOnInit() {
    this.translate.use(localStorage.getItem('language') || 'en');

  }

  passwordMatchValidator: ValidatorFn = (control: AbstractControl) => {
    return control.get('newPassword')?.value === control.get('confirmPassword')?.value
      ? null : { passwordMismatch: true };
  };

  async sendOtp() {
    if (!this.email?.value || !this.userName?.value) {
      return this.presentAlert("Enter a valid email address and username!");
    }

    this.isLoading = true;
    this.loginService.sendOtpForForgotePassword(this.email.value, this.userName.value)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.handleResponse(res, "OTP sent.")
        },
        error: (err) => {
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }

  async submit() {
    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    this.isSubmit = true;
    const forgotPassword: ForgotPasswordModel = {
      emailId: this.email?.value,
      userName: this.userName?.value,
      otp: this.otp?.value,
      password: this.newPassword?.value,
      confirmPassword: this.confirmPassword?.value,
    };

    const serviceCall = this.loginService.forgotPassword(forgotPassword);

    serviceCall.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: (res: any) => {
        this.isSubmit = false;
        this.handleResponse(res, res?.message || "Your password has been successfully changed.");
      },
      error: (err) => {
        this.isSubmit = false;
      },
      complete: () => {
        this.isSubmit = false;
      }
    });
  }

  private async handleResponse(response: any, successMessage: string) {
    if (response?.message === 'your password successfully changed') {
      await this.presentToast(successMessage);
      this.router.navigate(['login']);
    } else {
      await this.presentAlert(response?.message || "An error occurred.");
    }
  }

  async presentAlert(message: string) {
    const alert = await this.alertController.create({ header: 'Error', message, buttons: ['OK'] });
    await alert.present();
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({ message, color: 'light', duration: 5000, position: 'top' });
    await toast.present();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
