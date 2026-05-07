import { LegalDocumentService } from './../core/services/legal-document.service';
import { ParentsService } from 'src/app/core/services/parents.service';
import { Router } from '@angular/router';
import { LoginService } from '../core/services/login.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActionSheetController, AlertController, LoadingController, ModalController, ToastController, ViewWillEnter } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom, Subject, takeUntil } from 'rxjs';
import { CameraService } from '../core/services/camera.service';
import { AgreementPolicyModalComponent } from './agreement-policy-modal/agreement-policy-modal.component';
import { Location } from '@angular/common';
import { CommunicationService } from '../core/services/communication.service';

@Component({
  selector: 'app-my-profile',
  templateUrl: './my-profile.component.html',
  styleUrls: ['./my-profile.component.scss'],
})
export class MyProfileComponent implements OnInit, OnDestroy, ViewWillEnter {

  LoggedInUser: any;
  selectedLanguage: string;
  private destroy$ = new Subject<void>();
  profilePreview: string | null = null;
  selectedFile: File | null = null;

  userAgreement: string = '';
  privacyPolicy: string = '';
  PERMISSIONS: any[] = [];

  constructor(
    private loginService: LoginService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private translate: TranslateService,
    private parentsService: ParentsService,
    private actionSheetCtrl: ActionSheetController,
    private cameraService: CameraService,
    private modalController: ModalController,
    private legalDocumentService: LegalDocumentService,
    private location: Location,
    private communicationService: CommunicationService,
  ) {
    this.selectedLanguage = localStorage.getItem('language') || 'en';
    this.translate.use(this.selectedLanguage);
  }

  async ngOnInit() {
    this.LoggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.PERMISSIONS = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
  }

  async ionViewWillEnter(): Promise<void> {
    this.PERMISSIONS = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
    this.fetchLoggedInUser();
  }

  hasPermission(permissionName: string): boolean {
    return this.PERMISSIONS?.some(permission => permission.permissionName === permissionName);
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.fetchLoggedInUser();
      event.target.complete()
    }, 2000);
  }

  onClickEdit() {
    this.router.navigate(['little-home/profile/edit-my-profile/' + this.LoggedInUser.id], {
      queryParams: { tab: this.LoggedInUser.role }
    });
  }

  async fetchLoggedInUser() {
    const loading = await this.loadingController.create({ message: 'Loading...', spinner: 'lines' });
    await loading.present();

    if (this.LoggedInUser.role === 'owner' || this.LoggedInUser.role === 'supervisor') {
      this.loginService.getSupervisorProfileById(this.LoggedInUser.id, this.LoggedInUser.orgId).pipe(takeUntil(this.destroy$)).subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.LoggedInUser = res;
          this.profilePreview = res?.profilePic;
        },
        error: async () => await loading.dismiss()
      });
    } else {
      this.parentsService.getParentProfile(this.LoggedInUser.id, this.LoggedInUser.orgId).pipe(takeUntil(this.destroy$)).subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.LoggedInUser = res;
          this.profilePreview = res?.profilePic;
        },
        error: async () => await loading.dismiss()
      });
    }
  }

  async selectProfileImage() {
    const permissionGranted = await this.cameraService.ensurePermission();

    if (!permissionGranted) {
      this.presentAlert("Camera or gallery permission denied. Please allow access in your device settings.");
      return;
    }

    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Choose Profile Picture',
      buttons: [
        {
          text: 'Take a Photo',
          icon: 'camera',
          handler: async () => {
            const image = await this.cameraService.takePhoto();
            if (image) {
              this.profilePreview = image;
              const file = this.cameraService.base64ToFile(image, 'profile-pic.jpg');
              this.uploadProfilePicture(file);
            }
          },
        },
        {
          text: 'Choose from Gallery',
          icon: 'image',
          handler: async () => {
            const image = await this.cameraService.pickImage();
            if (image) {
              this.profilePreview = image;
              const file = this.cameraService.base64ToFile(image, 'profile-pic.jpg');
              this.uploadProfilePicture(file);
            }
          },
        },
        {
          text: 'Update User Details',
          icon: 'pencil',
          handler: async () => this.onClickEdit(),
        },
        {
          text: 'Change Password',
          icon: 'lock-closed',
          handler: async () => this.changePassword(),
        },
        {
          text: 'Cancel',
          icon: 'close',
          role: 'cancel',
        },
      ],
    });

    await actionSheet.present();
  }


  async uploadProfilePicture(file: File) {
    const loading = await this.loadingController.create({ message: 'Loading...', spinner: 'lines' });
    await loading.present();

    this.LoggedInUser.fileSize = file.size; // File size in bytes
    this.LoggedInUser.fileType = file.type; // MIME type
    this.LoggedInUser.filename = file.name; // File name
    this.LoggedInUser.profilePic = this.profilePreview;

    if (this.LoggedInUser.role === 'owner' || this.LoggedInUser.role === 'supervisor') {
      this.loginService.updateSupervisorProfile(this.LoggedInUser).pipe(takeUntil(this.destroy$)).subscribe({
        next: async (res) => {
          if (res.msg === 'success') {
            this.fetchLoggedInUser();
            this.communicationService.updateProfilePic(this.profilePreview!);
            await loading.dismiss();
          } else {
            await loading.dismiss();
            this.presentAlert(res.msg);
          }
        },
        error: async () => {
          await loading.dismiss();
          this.presentToast('Error uploading profile picture.', 'danger');
        },
      });
    } else {
      this.parentsService.updateParentProfile(this.LoggedInUser).pipe(takeUntil(this.destroy$)).subscribe({
        next: async (res) => {
          if (res.msg === 'success') {
            this.fetchLoggedInUser();
            await loading.dismiss();
          } else {
            await loading.dismiss();
            this.presentAlert(res.msg);
          }
        },
        error: async () => {
          await loading.dismiss();
          this.presentToast('Error uploading profile picture.', 'danger');
        },
      });
    }

  }

  changePassword() {
    this.router.navigate(['little-home/profile/change-password']);
  }

  async showLanguageChangeToast(lang: string) {
    const message = lang === 'fr'
      ? 'Vous devrez peut-être changer votre clavier en français dans les paramètres de votre appareil.'
      : 'You may need to switch your keyboard to English in your device settings.';

    const toast = await this.toastController.create({
      message,
      duration: 5000,
      position: 'top',
      color: 'warning',
    });

    await toast.present();
  }

  async changeLanguage(lang: string) {
    this.selectedLanguage = lang;
    localStorage.setItem('language', lang);
    this.translate.use(lang);

    const loading = await this.loadingController.create({
      message: 'Changing language...',
      duration: 3000,
      spinner: 'crescent'
    });

    await loading.present();
    setTimeout(async () => {
      await loading.dismiss();
      this.showLanguageChangeToast(lang);
    }, 3000);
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
      buttons: [{ text: 'Dismiss', role: 'cancel' }]
    });

    await toast.present();
  }


  //// PRIVACY POLICY AND USER AGREEMENT CODE

  async verifyPasswordBeforeView() {
    const alert = await this.alertController.create({
      header: this.translate.instant('Enter Your Password'),
      inputs: [
        {
          name: 'password',
          type: 'password',
          placeholder: '••••••••',
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: "Verify Password",
          handler: async (data) => {
            const password = data.password;
            if (!password) return false;

            const isValid = await this.verifyPassword(password);

            if (isValid) {
              this.getUserAgreementByUserId();
              return true;
            } else {
              const toast = await this.toastController.create({
                message: "Incorrect password. Please try again.",
                duration: 2000,
                color: 'danger',
                position: 'top'
              });
              toast.present();
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async verifyPassword(password: string): Promise<boolean> {
    try {
      const res: any = await firstValueFrom(
        this.loginService.verifyPassword(this.LoggedInUser.userName, password)
      );
      return res?.message === 'success';
    } catch (error) {
      return false;
    }
  }

  async getUserAgreementByUserId() {
    this.legalDocumentService.getUserAgreementByUserId(this.LoggedInUser.id, this.LoggedInUser.orgId).pipe(takeUntil(this.destroy$)).subscribe({
      next: async (res: any) => {

        if (res.id == null) {
          const alert = await this.alertController.create({
            header: 'Alert',
            message: "You have no agreement and privacy policy,contact to your organization",
            buttons: ['OK']
          });
          alert.present();
          return;
        }

        const modal = await this.modalController.create({
          component: AgreementPolicyModalComponent,
          componentProps: {
            agreementText: res?.userAgreement,
          },
          backdropDismiss: false,
          animated: true
        });
        return await modal.present();
      },
      error: (err) => console.log(err)
    });
  }

  logOut(event: Event) {
    event.preventDefault();

    // Clear all relevant data from storage
    sessionStorage.clear();
    localStorage.removeItem('subscriptionEndDate');
    this.loginService.REMOVE_USER_DETAIL_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_USER_PERMISSIONS_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_ACCESS_TOKEN_FROM_SESSION_STORAGE();
    this.loginService.REMOVE_REFRESH_TOKEN_FROM_SESSION_STORAGE();

    // Navigate to login or root route
    this.router.navigate(['/little-nest']).then(() => {
      this.location.replaceState('/little-nest');

      // Reload the whole page to ensure fresh initialization
      window.location.reload();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
