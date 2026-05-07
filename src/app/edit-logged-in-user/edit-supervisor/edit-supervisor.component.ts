import { DatePipe, Location } from '@angular/common';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { LoginService } from 'src/app/core/services/login.service';

@Component({
  selector: 'app-edit-supervisor',
  templateUrl: './edit-supervisor.component.html',
  styleUrls: ['./edit-supervisor.component.scss'],
})
export class EditSupervisorComponent implements OnInit, OnDestroy {

  createSupervisorForm: FormGroup;
  private destroy$ = new Subject<void>();
  editUserInfo: any;

  @Input()
  userId: string = '';
  loggedInUser: any;

  constructor(
    private fb: FormBuilder,
    private alertController: AlertController,
    private loginService: LoginService,
    private location: Location,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private translate: TranslateService
  ) {
    this.createSupervisorForm = this.fb.group({
      firstName: ['', [Validators.required]],
      middleName: [''],
      lastName: ['', [Validators.required]],
      contactNo: ['', [Validators.required, Validators.pattern('[0-9]+')]],
      emailId: ['', [Validators.required, Validators.email]],
      dob: [''],
      firstLine: ['', [Validators.required]],
      dist: ['', [Validators.required]],
      state: ['', [Validators.required]],
      country: ['', [Validators.required]],
      pin: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9]{6}$')]],
    });
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();

    if (this.userId !== '') {
      this.getLoggedInUserById(this.userId);
    }
  }

  async getLoggedInUserById(id: string) {
    const loading = await this.showLoading();
    this.loginService.getSupervisorProfileById(id, this.loggedInUser.orgId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res) => {
          this.editUserInfo = res;
          this.createSupervisorForm.patchValue({
            firstName: res?.firstName,
            middleName: res?.middleName,
            lastName: res?.lastName,
            contactNo: res?.contactNo,
            emailId: res?.emailId,
            dob: res?.dob,
            firstLine: res?.address?.firstLine,
            dist: res?.address?.dist,
            state: res?.address?.state,
            country: res?.address?.country,
            pin: res?.address?.pin,
          });
          this.createSupervisorForm.get('emailId')?.disable();
          await loading.dismiss();
        }
      });
  }

  async onSubmit() {
    if (this.createSupervisorForm.valid) {
      const loading = await this.showLoading();

      this.updateUserInfo();

      this.loginService.updateSupervisorProfile(this.editUserInfo)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: async (res) => {
            if (res.msg === 'success') {
              await loading.dismiss();
              this.createSupervisorForm.reset();
              this.location.back();
            } else {
              await loading.dismiss();
              this.presentAlert(res.msg);
            }
          },
          error: async () => {
            await loading.dismiss();
            this.presentAlert("Error while updating supervisor profile.");
          }
        });
    } else {
      this.createSupervisorForm.markAllAsTouched();
    }
  }

  updateUserInfo() {
    this.editUserInfo.firstName = this.createSupervisorForm.get('firstName')?.value;
    this.editUserInfo.middleName = this.createSupervisorForm.get('middleName')?.value;
    this.editUserInfo.lastName = this.createSupervisorForm.get('lastName')?.value;
    this.editUserInfo.emailId = this.createSupervisorForm.get('emailId')?.value;
    this.editUserInfo.contactNo = this.createSupervisorForm.get('contactNo')?.value.toString();
    this.editUserInfo.dob = this.createSupervisorForm.get('dob')?.value;
    this.editUserInfo.address.firstLine = this.createSupervisorForm.get('firstLine')?.value;
    this.editUserInfo.address.country = this.createSupervisorForm.get('country')?.value;
    this.editUserInfo.address.state = this.createSupervisorForm.get('state')?.value;
    this.editUserInfo.address.dist = this.createSupervisorForm.get('dist')?.value;
    this.editUserInfo.address.pin = this.createSupervisorForm.get('pin')?.value.toString();
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 8000,
      position: 'top',
      layout: 'stacked',
      color: 'light',
      buttons: [{ text: 'Dismiss', role: 'cancel' }]
    });
    toast.present();
  }

  async presentAlert(errorMessage: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: errorMessage,
      buttons: ['OK'],
    });

    await alert.present();
  }

  async showLoading() {
    const loading = await this.loadingController.create({
      message: 'Loading...',
      spinner: 'lines',
    });
    await loading.present();
    return loading;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
