import { Location } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { ForgotPasswordModel } from 'src/app/core/paginationsModel/comman.model';
import { LoginService } from 'src/app/core/services/login.service';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss'],
})
export class ChangePasswordComponent implements OnInit, OnDestroy {

  changePasswordForm: FormGroup;
  private destroy$ = new Subject<void>();

  showPassword: boolean = false;
  confirmPasswordVisible: boolean = false;
  isLoading: boolean = false;
  isSubmit: boolean = false;

  constructor(
    private router: Router,
    private formbuilder: FormBuilder,
    private loginService: LoginService,
    private alertController: AlertController,
    private toastController: ToastController,
    private location: Location
  ) {
    this.changePasswordForm = this.formbuilder.group({
      email: ['', [Validators.required, Validators.email]],
      userName: ['', Validators.required],
      otp: ['', [Validators.required, Validators.pattern('[0-9]{6}$')]],
      newPassword: ['', [Validators.required, Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,20}$/)]],
      conformPassword: ['', [Validators.required, this.confirmValidator]],
    })
  }

  confirmValidator: ValidatorFn = (control: AbstractControl) => {
    if (!control.value) {
      return { error: true, required: true };
    } else if (control.value !== this.changePasswordForm.controls['newPassword']?.value) {
      return { confirm: true, error: true };
    }
    return {};
  };

  ngOnInit() { }

  sendOtp() {
    if (this.changePasswordForm.get("email")?.value !== '' && this.changePasswordForm.get("userName")?.value !== '') {
      this.isLoading = true;
      this.loginService.sendOtpForChangePassword(
        this.changePasswordForm.get("email")?.value,
        this.changePasswordForm.get("userName")?.value
      )
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            this.isLoading = false;
            if (res === "success") {
              this.presentToast("OTP sent", 'light');
            } else {
              this.presentAlert("Provided email address is not valid, provide a valid email address!.");
            }
          },
          error: () => this.isLoading = false,
        });
    } else {
      this.presentAlert("Enter a valid email address!");
    }
  }

  submit() {
    if (this.changePasswordForm.valid) {
      this.isSubmit = true;
      const changePassword: ForgotPasswordModel = new ForgotPasswordModel();

      changePassword.emailId = this.changePasswordForm.get("email")?.value;
      changePassword.userName = this.changePasswordForm.get("userName")?.value;
      changePassword.otp = this.changePasswordForm.get("otp")?.value;
      changePassword.password = this.changePasswordForm.get("newPassword")?.value;
      changePassword.confirmPassword = this.changePasswordForm.get("conformPassword")?.value;

      this.loginService.changePassword(changePassword, "change password")
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            this.isSubmit = false;
            this.presentToast(res?.message, res?.message === 'your password successfully changed' ? 'light' : 'danger');
            if (res?.message === 'your password successfully changed') {
              this.location.back();
            }
          },
          error: () => this.isSubmit = false,
        });
    } else {
      this.changePasswordForm.markAllAsTouched();
    }
  }

  async presentAlert(errorMessage: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: errorMessage,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      color,
      duration: 8000,
      position: 'top',
      layout: 'stacked',
      buttons: [{ text: 'Dismiss', role: 'cancel' }],
    });
    await toast.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
