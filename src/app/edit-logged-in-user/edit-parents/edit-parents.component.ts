import { ParentsService } from 'src/app/core/services/parents.service';
import { Location } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { Subject, takeUntil } from 'rxjs';
import { LoginService } from 'src/app/core/services/login.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-parents',
  templateUrl: './edit-parents.component.html',
  styleUrls: ['./edit-parents.component.scss'],
})
export class EditParentsComponent implements OnInit {

  guardianForm: FormGroup;
  private destroy$ = new Subject<void>();
  editUserInfo: any;

  @Input()
  userId: string = '';
  loggedInUser: any;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private location: Location,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private parentsService: ParentsService,
    private translate: TranslateService,
    private alertController: AlertController
  ) {
    this.guardianForm = this.fb.group({
      firstName: ['', [Validators.required]],
      middleName: [''],
      lastName: ['', [Validators.required]],
      contactNo: ['', [Validators.required, Validators.pattern('[0-9]+')]],
      emailId: ['', [Validators.required, Validators.email]],
      relation: [''],
      occupation: [''],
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
      this.fetchGuardian(this.userId);
    }
  }

  async fetchGuardian(id: string) {
    const loading = await this.showLoading();
    this.parentsService.getParentProfile(id, this.loggedInUser.orgId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res) => {
          this.editUserInfo = res;
          this.guardianForm.patchValue({
            firstName: res?.firstName,
            middleName: res?.middleName,
            lastName: res?.lastName,
            contactNo: res?.contactNo,
            emailId: res?.emailId,
            relation: res?.relation,
            occupation: res?.occupation,
            firstLine: res?.address?.firstLine,
            dist: res?.address?.dist,
            state: res?.address?.state,
            country: res?.address?.country,
            pin: res?.address?.pin,
          });
          this.guardianForm.get('emailId')?.disable();
          this.guardianForm.get('relation')?.disable();
          await loading.dismiss();
        }
      });
  }

  async onSubmit() {
    if (this.guardianForm.valid) {
      const loading = await this.showLoading();

      this.updateUserInfo();

      this.parentsService.updateParentProfile(this.editUserInfo)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: async (res) => {
            if (res.msg === 'success') {
              await loading.dismiss();
              this.guardianForm.reset();
              this.location.back();
            } else {
              await loading.dismiss();
              this.presentAlert(res.msg);
            }
          },
          error: async () => {
            await loading.dismiss();
            this.presentAlert("Error while updating parent profile.");
          } 
        });
    } else {
      this.guardianForm.markAllAsTouched();
    }
  }

  updateUserInfo() {
    this.editUserInfo.firstName = this.guardianForm.get('firstName')?.value;
    this.editUserInfo.middleName = this.guardianForm.get('middleName')?.value;
    this.editUserInfo.lastName = this.guardianForm.get('lastName')?.value;
    this.editUserInfo.emailId = this.guardianForm.get('emailId')?.value;
    this.editUserInfo.contactNo = this.guardianForm.get('contactNo')?.value.toString();
    this.editUserInfo.relation = this.guardianForm.get('relation')?.value;
    this.editUserInfo.occupation = this.guardianForm.get('occupation')?.value;
    this.editUserInfo.address.firstLine = this.guardianForm.get('firstLine')?.value;
    this.editUserInfo.address.country = this.guardianForm.get('country')?.value;
    this.editUserInfo.address.state = this.guardianForm.get('state')?.value;
    this.editUserInfo.address.dist = this.guardianForm.get('dist')?.value;
    this.editUserInfo.address.pin = this.guardianForm.get('pin')?.value.toString();
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 8000,
      position: 'top',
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
