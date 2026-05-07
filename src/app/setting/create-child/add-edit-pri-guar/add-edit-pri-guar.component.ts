import { ParentsService } from './../../../core/services/parents.service';
import { LoginService } from './../../../core/services/login.service';
import { CreateParentProfile } from './../../../core/paginationsModel/comman.model';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { CameraService } from 'src/app/core/services/camera.service';
import { compressImage, fileToBase64 } from 'src/app/shared/utils/image-utils';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-edit-pri-guar',
  templateUrl: './add-edit-pri-guar.component.html',
  styleUrls: ['./add-edit-pri-guar.component.scss'],
})
export class AddEditPriGuarComponent implements OnInit, OnDestroy {

  primaryGuardianForm: FormGroup;
  base64Image: string = '';
  imageFile: File | null = null;
  isLoading: boolean = false;

  createParentProfile: CreateParentProfile = new CreateParentProfile();
  private unSubscribe = new Subject<void>();
  loggedInUser: any;
  primaryGuardian:any;

  constructor(
    private translate: TranslateService,
    private actionSheetCtrl: ActionSheetController,
    private cameraService: CameraService,
    private fb: FormBuilder,
    private alertController: AlertController,
    private toastController: ToastController,
    private loginService: LoginService,
    private parentsService: ParentsService,
    private router: Router
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    this.primaryGuardianForm = this.fb.group({
      firstName: ['', Validators.required],
      middleName: [''],
      lastName: ['', Validators.required],
      occupation: [''],
      contactNo: ['', [Validators.required, Validators.pattern('[0-9]{10}')]],
      emailId: ['', [Validators.required, Validators.email]],
      // firstLine: ['', Validators.required],
      // country: ['', Validators.required],
      // state: ['', Validators.required],
      // district: ['', Validators.required],
      // pin: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9]{6}$')]],
      profilePic: ['']
    });
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
     this.primaryGuardian = this.parentsService.getGuardianSessionStorage('primaryGuardian');
if(this.primaryGuardian) {
  this.primaryGuardianForm.patchValue({
    firstName: this.primaryGuardian.firstName,
    middleName: this.primaryGuardian.middleName,
    lastName: this.primaryGuardian.lastName,
    occupation: this.primaryGuardian.occupation,
    contactNo: this.primaryGuardian.contactNo,
    emailId: this.primaryGuardian.emailId,
  });
}
  }

  onFileSelected(file: File) {
    let fileSize: number = file.size;
    this.createParentProfile.fileSize = fileSize.toString();
    this.createParentProfile.filename = file.name;
    this.createParentProfile.fileType = file.type;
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
              this.createParentProfile.profilePic = base64Compressed;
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
              this.createParentProfile.profilePic = base64Compressed;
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

  next() {

    if (this.primaryGuardianForm.invalid) {
      this.primaryGuardianForm.markAllAsTouched();
      this.presentAlert('Please fill all required fields correctly.');
      return;
    }

    this.isLoading = true;
    this.populatePrimaryGuardianData();

    if (this.primaryGuardian && this.primaryGuardian.id) {
      this.createParentProfile.id = this.primaryGuardian.id;
      this.parentsService.updateParentProfile(this.createParentProfile).pipe(takeUntil(this.unSubscribe)).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.msg === 'success') {
            this.parentsService.guardianSessionStorage('primaryGuardian', res?.parentsProfile);
            this.router.navigate(['setting/add-children-details/secondary-guardian-info']);
          } else {
            this.presentAlert(res.msg);
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.presentAlert('Failed to create primary guardian profile. Please try again.');
        }
      });
    } else {
      this.parentsService.createParentProfile(this.createParentProfile).pipe(takeUntil(this.unSubscribe)).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.msg === 'success') {
            this.parentsService.guardianSessionStorage('primaryGuardian', res?.parentsProfile);
            this.router.navigate(['setting/add-children-details/secondary-guardian-info']);
          } else {
            this.presentAlert(res.msg);
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.presentAlert('Failed to create primary guardian profile. Please try again.');
        }
      });
    }
    
  }

  private populatePrimaryGuardianData() {

    this.createParentProfile.firstName = this.primaryGuardianForm.get('firstName')?.value;
    this.createParentProfile.middleName = this.primaryGuardianForm.get('middleName')?.value;
    this.createParentProfile.lastName = this.primaryGuardianForm.get('lastName')?.value;
    this.createParentProfile.occupation = this.primaryGuardianForm.get('occupation')?.value;
    this.createParentProfile.contactNo = this.primaryGuardianForm.get('contactNo')?.value.toString();
    this.createParentProfile.role = "guardian";
    this.createParentProfile.relation = "Primary Guardian";
    this.createParentProfile.emailId = this.primaryGuardianForm.get('emailId')?.value;
    // this.createParentProfile.address.firstLine = this.primaryGuardianForm.get('firstLine')?.value;
    // this.createParentProfile.address.country = this.primaryGuardianForm.get('country')?.value;
    // this.createParentProfile.address.state = this.primaryGuardianForm.get('state')?.value;
    // this.createParentProfile.address.dist = this.primaryGuardianForm.get('district')?.value;
    // this.createParentProfile.address.pin = this.primaryGuardianForm.get('pin')?.value.toString();
    this.createParentProfile.orgId = this.loggedInUser.orgId;
    this.createParentProfile.orgName = this.loggedInUser.orgName;
    this.createParentProfile.agreementAccepted = false;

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
    this.unSubscribe.next();
    this.unSubscribe.complete();
  }

}
