import { ParentsService } from 'src/app/core/services/parents.service';
import { LoginService } from 'src/app/core/services/login.service';
import { CreateParentProfile } from 'src/app/core/paginationsModel/comman.model';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { CameraService } from 'src/app/core/services/camera.service';
import { Subject, takeUntil } from 'rxjs';
import { compressImage, fileToBase64 } from 'src/app/shared/utils/image-utils';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-add-edit-sec-guar',
  templateUrl: './add-edit-sec-guar.component.html',
  styleUrls: ['./add-edit-sec-guar.component.scss'],
})
export class AddEditSecGuarComponent implements OnInit, OnDestroy {

  secondaryGuardianForm: FormGroup;
  base64Image: string = '';
  imageFile: File | null = null;

  isLoading: boolean = false;
  createParentProfile: CreateParentProfile = new CreateParentProfile();

  private unSubscribe = new Subject<void>();
  loggedInUser: any;
  secondaryGuardian:any;

  constructor(
    private alertController: AlertController,
    private translate: TranslateService,
    private actionSheetCtrl: ActionSheetController,
    private cameraService: CameraService,
    private fb: FormBuilder,
    private loginService: LoginService,
    private parentsService: ParentsService,
    private toastController: ToastController,
    private router: Router,
    private location: Location
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    this.secondaryGuardianForm = this.fb.group({
      firstName: [''],
      middleName: [''],
      lastName: [''],
      occupation: [''],
      contactNo: ['', [this.optionalValidator(Validators.pattern('[0-9]{10}'))]],
      emailId: ['', [this.optionalValidator(Validators.email)]],
      // firstLine: [''],
      // country: [''],
      // state: [''],
      // district: [''],
      // pin: ['', this.optionalValidator(Validators.pattern('^[a-zA-Z0-9]{6}$'))],
      profilePic: ['']
    });
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.secondaryGuardian = this.parentsService.getGuardianSessionStorage('secondaryGuardian');
    if(this.secondaryGuardian) {
      this.secondaryGuardianForm.patchValue({
        firstName: this.secondaryGuardian.firstName,
        middleName: this.secondaryGuardian.middleName,
        lastName: this.secondaryGuardian.lastName,
        occupation: this.secondaryGuardian.occupation,
        contactNo: this.secondaryGuardian.contactNo,
        emailId: this.secondaryGuardian.emailId,
      });
    }
  }

  optionalValidator(validator: ValidatorFn): ValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) {
        return null;
      }
      return validator(control);
    };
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
    const formValue = this.secondaryGuardianForm.value;
  
    // Check if all fields are empty
    const isFormEmpty = Object.values(formValue).every(value => value === null || value === '');
  
    if (isFormEmpty) {
      // Form is empty, skip API and go to next page
      this.router.navigate(['setting/add-children-details/child-info']);
      return;
    }
  
    // If form has any data, validate it
    if (this.secondaryGuardianForm.invalid) {
      this.secondaryGuardianForm.markAllAsTouched();
      this.presentAlert('Please fill all required fields correctly.');
      return;
    }
  
    // Proceed to API call if form is filled and valid
    this.isLoading = true;
    this.populatesecondaryGuardianData();
  
    if (this.secondaryGuardian && this.secondaryGuardian.id) {
      this.createParentProfile.id = this.secondaryGuardian.id;
      this.parentsService.updateParentProfile(this.createParentProfile).pipe(takeUntil(this.unSubscribe)).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.msg === 'success') {
            this.parentsService.guardianSessionStorage('secondaryGuardian', res.parentsProfile);
            this.router.navigate(['setting/add-children-details/child-info']);
          } else {
            this.presentAlert(res.msg);
          }
        },
        error: () => {
          this.isLoading = false;
          this.presentAlert('Failed to create secondary guardian profile. Please try again.');
        }
      });
    } else {
      this.parentsService.createParentProfile(this.createParentProfile).pipe(takeUntil(this.unSubscribe)).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.msg === 'success') {
            this.parentsService.guardianSessionStorage('secondaryGuardian', res.parentsProfile);
            this.router.navigate(['setting/add-children-details/child-info']);
          } else {
            this.presentAlert(res.msg);
          }
        },
        error: () => {
          this.isLoading = false;
          this.presentAlert('Failed to create secondary guardian profile. Please try again.');
        }
      });
    }

  }
  

  private async populatesecondaryGuardianData() {

    this.createParentProfile.firstName = this.secondaryGuardianForm.get('firstName')?.value;
    this.createParentProfile.middleName = this.secondaryGuardianForm.get('middleName')?.value;
    this.createParentProfile.lastName = this.secondaryGuardianForm.get('lastName')?.value;
    this.createParentProfile.occupation = this.secondaryGuardianForm.get('occupation')?.value;
    this.createParentProfile.contactNo = this.secondaryGuardianForm.get('contactNo')?.value.toString();
    this.createParentProfile.role = "guardian";
    this.createParentProfile.relation = "Secondary Guardian";
    this.createParentProfile.emailId = this.secondaryGuardianForm.get('emailId')?.value;
    // this.createParentProfile.address.firstLine = this.secondaryGuardianForm.get('firstLine')?.value;
    // this.createParentProfile.address.country = this.secondaryGuardianForm.get('country')?.value;
    // this.createParentProfile.address.state = this.secondaryGuardianForm.get('state')?.value;
    // this.createParentProfile.address.dist = this.secondaryGuardianForm.get('district')?.value;
    // this.createParentProfile.address.pin = this.secondaryGuardianForm.get('pin')?.value.toString();
    this.createParentProfile.orgId = this.loggedInUser.orgId;
    this.createParentProfile.orgName = this.loggedInUser.orgName;
    this.createParentProfile.agreementAccepted = false;

  }

  back() {
    this.location.back();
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
