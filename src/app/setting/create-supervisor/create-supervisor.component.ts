import { CreateSupervisor } from './../../core/paginationsModel/comman.model';
import { DatePipe, Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CameraService } from 'src/app/core/services/camera.service';
import { LoginService } from 'src/app/core/services/login.service';
import { compressImage, fileToBase64 } from 'src/app/shared/utils/image-utils';

@Component({
  selector: 'app-create-supervisor',
  templateUrl: './create-supervisor.component.html',
  styleUrls: ['./create-supervisor.component.scss'],
})
export class CreateSupervisorComponent implements OnInit, OnDestroy {
  createSupervisorForm: FormGroup;
  createSupervisorProfile: CreateSupervisor = new CreateSupervisor();
  base64Image: string = '';
  imageFile: File | null = null;

  LOGGED_IN_USER: any;
  isLoading: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private loginService: LoginService,
    private toastController: ToastController,
    private alertController: AlertController,
    private router: Router,
    private translate: TranslateService,
    private actionSheetCtrl: ActionSheetController,
    private cameraService: CameraService,
    private location: Location
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    this.createSupervisorForm = this.fb.group({
      firstName: ['', Validators.required],
      middleName: [''],
      lastName: ['', Validators.required],
      contactNo: ['', [Validators.required, Validators.pattern('[0-9]+')]],
      emailId: ['', [Validators.required, Validators.email]],
      // firstLine: ['', Validators.required],
      // dist: ['', Validators.required],
      // state: ['', Validators.required],
      // country: ['', Validators.required],
      // pin: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9]{6}$')]],
      profilePic: [''],
    });
  }

  async ngOnInit() {
    this.LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
  }

  onFileSelected(file: File) {
    let fileSize: number = file.size;
    this.createSupervisorProfile.fileSize = fileSize.toString();
    this.createSupervisorProfile.filename = file.name;
    this.createSupervisorProfile.fileType = file.type;
  }

  async selectImageSource() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Choose Image Source',
      buttons: [
        {
          text: 'Take a Photo',
          icon: 'camera',
          handler: async () => {
            const image = await this.cameraService.takePhoto();
            if (image) {
              this.base64Image = image;
              this.imageFile = this.cameraService.base64ToFile(this.base64Image, 'supervisor-pic');

              if (this.imageFile.size > 1 * 1024 * 1024) {
                await this.presentAlert('Image Too Large, Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(this.imageFile);
              this.imageFile = compressedFile;
              this.onFileSelected(this.imageFile);

              const base64Compressed = await fileToBase64(compressedFile);
              this.createSupervisorProfile.profilePic = base64Compressed;
            }
          },
        },
        {
          text: 'Choose from Gallery',
          icon: 'image',
          handler: async () => {
            const image = await this.cameraService.pickImage();
            if (image) {
              this.base64Image = image;
              this.imageFile = this.cameraService.base64ToFile(this.base64Image, 'supervisor-pic');

              if (this.imageFile.size > 1 * 1024 * 1024) {
                await this.presentAlert('Image Too Large, Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(this.imageFile);
              this.imageFile = compressedFile;
              this.onFileSelected(this.imageFile);

              const base64Compressed = await fileToBase64(compressedFile);
              this.createSupervisorProfile.profilePic = base64Compressed;

              console.log(this.createSupervisorProfile, 'supervisor profile');
            }
          },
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

  onSubmit() {
    if (this.createSupervisorForm.invalid) {
      this.createSupervisorForm.markAllAsTouched();
      this.presentAlert('Please fill all required fields correctly.');
      return;
    }

    this.isLoading = true;
    this.populateSupervisorData();

    this.loginService.createSupervisorProfile(this.createSupervisorProfile)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.msg === 'success') {
            this.isLoading = false;
            this.createSupervisorForm.reset();
            this.location.back();
          } else {
            this.presentAlert(res.msg);
          }
        },
        error: () => {
          this.isLoading = false;
          this.presentAlert('Failed to create supervisor profile. Please try again.');
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }

  private populateSupervisorData() {

    this.createSupervisorProfile.firstName = this.createSupervisorForm.get('firstName')?.value;
    this.createSupervisorProfile.middleName = this.createSupervisorForm.get('middleName')?.value;
    this.createSupervisorProfile.lastName = this.createSupervisorForm.get('lastName')?.value;
    this.createSupervisorProfile.contactNo = this.createSupervisorForm.get('contactNo')?.value.toString();
    this.createSupervisorProfile.role = "supervisor";
    this.createSupervisorProfile.emailId = this.createSupervisorForm.get('emailId')?.value;
    // this.createSupervisorProfile.address.firstLine = this.createSupervisorForm.get('firstLine')?.value;
    // this.createSupervisorProfile.address.country = this.createSupervisorForm.get('country')?.value;
    // this.createSupervisorProfile.address.state = this.createSupervisorForm.get('state')?.value;
    // this.createSupervisorProfile.address.dist = this.createSupervisorForm.get('dist')?.value;
    // this.createSupervisorProfile.address.pin = this.createSupervisorForm.get('pin')?.value.toString();
    this.createSupervisorProfile.orgId = this.LOGGED_IN_USER.orgId;
    this.createSupervisorProfile.orgName = this.LOGGED_IN_USER.orgName;
    this.createSupervisorProfile.agreementAccepted = false;

  }

  async presentAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Alert',
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color: 'light',
      position: 'top',
    });
    await toast.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
