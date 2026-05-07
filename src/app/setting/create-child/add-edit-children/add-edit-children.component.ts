import { ChildService, CreateChildResponse } from 'src/app/core/services/child.service';
import { ParentsService } from 'src/app/core/services/parents.service';
import { LoginService } from 'src/app/core/services/login.service';
import { CreateChildProfile } from 'src/app/core/paginationsModel/comman.model';
import { CameraService } from 'src/app/core/services/camera.service';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActionSheetController, AlertController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { compressImage, fileToBase64 } from 'src/app/shared/utils/image-utils';
import { DatePipe, Location } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-add-edit-children',
  templateUrl: './add-edit-children.component.html',
  styleUrls: ['./add-edit-children.component.scss'],
})
export class AddEditChildrenComponent implements OnInit, OnDestroy {

  createChildForm!: FormGroup;
  base64Images: string[] = [];
  sendingFiles: any[] = [];
  createChildProfile: CreateChildProfile = new CreateChildProfile();
  fileInfos: { fileSize: string, filename: string, fileType: string, profilePic: string }[] = [];

  isSubmitting: boolean = false;
  private unSubscribe = new Subject<void>();
  loggedInUser: any;

  constructor(
    private alertController: AlertController,
    private translate: TranslateService,
    private cameraService: CameraService,
    private actionSheetCtrl: ActionSheetController,
    private fb: FormBuilder,
    private location: Location,
    private router: Router,
    private loginService: LoginService,
    private datePipe: DatePipe,
    private parentsService: ParentsService,
    private childService: ChildService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    this.createChildForm = this.fb.group({
      children: this.fb.array([this.addChildrenInfo()]),
    });
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();

  }

  get formArray(): FormArray {
    return this.createChildForm.get('children') as FormArray;
  }

  addChildrenInfo() {
    return this.fb.group({
      firstName: ['', [Validators.required]],
      middleName: [''],
      lastName: ['', [Validators.required]],
      dob: ['', [Validators.required]],
      allergy: [false],
      allergyDesc: [''],
      photoAllowed: [false],
      photoDesc: [''],
      foodAllergy: [false],
      foodDesc: [''],
      otherPermission: [false],
      otherPermissionDesc: [''],
      profilePic: [],
      filename: [],
      fileType: [],
      fileSize: [],
    });
  }

  addMore() {
    if (this.formArray.length < 3) {
      this.formArray.push(this.addChildrenInfo());
    }
  }

  removeChild(index: number): void {
    if (this.formArray.length > 1) {
      this.formArray.removeAt(index);

      // Remove the corresponding image info and base64 image
      if (this.fileInfos && this.fileInfos.length > index) {
        this.fileInfos.splice(index, 1);
      }
      if (this.base64Images && this.base64Images.length > index) {
        this.base64Images.splice(index, 1);
      }
    }
  }


  onFileSelected(file: File, base64Compressed: string, index: number) {
    // You can store filename, size, and type separately if needed per child.
    const fileInfo = {
      fileSize: file.size.toString(),
      filename: file.name,
      fileType: file.type,
      profilePic: base64Compressed
    };

    // Example if you want to save fileInfo separately for each child:
    this.fileInfos[index] = fileInfo;
  }

  async openImagePicker(index: number) {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Select Image',
      buttons: [
        {
          text: 'Take Photo',
          icon: 'camera',
          handler: async () => {
            const imageBase64 = await this.cameraService.takePhoto();
            if (imageBase64) {
              const imageFile = this.cameraService.base64ToFile(imageBase64, `child${index}-pic`);

              if (imageFile.size > 1 * 1024 * 1024) {
                await this.presentAlert('Image Too Large, Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(imageFile);
              const base64Compressed = await fileToBase64(compressedFile);

              // Update base64Images array for this specific child index
              this.base64Images[index] = base64Compressed;

              // If you also want to update file details (filename, size, type) for each child, you can store them per child index too:
              this.onFileSelected(compressedFile, base64Compressed, index);

            }
          },
        },
        {
          text: 'Choose from Gallery',
          icon: 'image',
          handler: async () => {
            const imageBase64 = await this.cameraService.pickImage();
            if (imageBase64) {
              const imageFile = this.cameraService.base64ToFile(imageBase64, `child${index}-pic`);

              if (imageFile.size > 1 * 1024 * 1024) {
                await this.presentAlert('Image Too Large, Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(imageFile);
              const base64Compressed = await fileToBase64(compressedFile);

              // Update base64Images array for this specific child index
              this.base64Images[index] = base64Compressed;

              // If you also want to update file details (filename, size, type) for each child, you can store them per child index too:
              this.onFileSelected(compressedFile, base64Compressed, index);

              console.log(this.fileInfos);
            }
          },
        },
        {
          text: 'Cancel',
          role: 'cancel',
          icon: 'close',
        },
      ],
    });

    await actionSheet.present();
  }

  back() {
    this.location.back();
  }

  submit() {
    if (this.formArray.invalid) {
      this.formArray.markAllAsTouched();
      this.presentAlert('Please fill all required fields correctly.');
      return;
    }
  
    this.isSubmitting = true;
    let successCount = 0;
    let errorOccurred = false;
  
    const totalChildren = this.formArray.length;
  
    for (let i = 0; i < totalChildren; i++) {
      const childGroup = this.formArray.at(i) as FormGroup;
      const childProfile = this.populateChildData(childGroup, i);
  
      if (!childProfile) {
        this.isSubmitting = false;
        return;
      }
  
      this.childService.createChildProfile(childProfile).pipe(takeUntil(this.unSubscribe)).subscribe({
        next: (res) => {
        this.isSubmitting = false;
          if (res.message === 'success') {
            successCount++;
          } else {
            errorOccurred = true;
          }
  
          this.finalizeSubmission(successCount, totalChildren, errorOccurred);
        },
        error: () => {
          this.isSubmitting = false;
          errorOccurred = true;
          this.finalizeSubmission(successCount, totalChildren, errorOccurred);
        }
      });
    }
  }

  private finalizeSubmission(successCount: number, totalChildren: number, errorOccurred: boolean) {
    // when all API calls (success or error) are completed
    if (successCount + (errorOccurred ? 1 : 0) >= totalChildren) {
      this.isSubmitting = false;
  
      if (successCount === totalChildren) {
        this.parentsService.removeGuardianSessionStorage("primaryGuardian");
        this.parentsService.removeGuardianSessionStorage("secondaryGuardian");
        this.router.navigate(['/little-home']);
      } else if (errorOccurred) {
        this.presentAlert('Some or all child profiles could not be created. Please try again.');
      }
    }
  }
  

  private populateChildData(childGroup: FormGroup, index: number) {
    const primaryGuardian: any = this.parentsService.getGuardianSessionStorage('primaryGuardian');
    const secondaryGuardian: any = this.parentsService.getGuardianSessionStorage('secondaryGuardian');

    if (!primaryGuardian || !primaryGuardian.id) {
      this.presentAlert('Primary guardian information is missing.');
      return null;
    }

    if (!childGroup.get('firstName')?.value || !childGroup.get('dob')?.value) {
      this.presentAlert('Child\'s First Name and Date of Birth are required.');
      return null;
    }

    const profile: any = {}; // fresh object

    profile.orgId = this.loggedInUser.orgId;
    profile.firstName = childGroup.get('firstName')?.value;
    profile.middleName = childGroup.get('middleName')?.value;
    profile.lastName = childGroup.get('lastName')?.value;
    profile.dob = this.datePipe.transform(childGroup.get('dob')?.value, "yyyy-MM-dd");
    profile.role = "children";

    profile.childOtherPermission = {
      allergy: childGroup.get('allergy')?.value,
      allergyDesc: childGroup.get('allergyDesc')?.value,
      photoAllowed: childGroup.get('photoAllowed')?.value,
      photoDesc: childGroup.get('photoDesc')?.value,
      foodAllergy: childGroup.get('foodAllergy')?.value,
      foodDesc: childGroup.get('foodDesc')?.value,
      otherPermission: childGroup.get('otherPermission')?.value,
      otherPermissionDesc: childGroup.get('otherPermissionDesc')?.value,
    };

    profile.supervisorId = this.loggedInUser.id;
    profile.primaryGuardianId = primaryGuardian.id;
    profile.primaryGuardianContactNo = primaryGuardian.contactNo;
    if (secondaryGuardian && secondaryGuardian.id) {
      profile.secondaryGuardianId = secondaryGuardian.id;
      profile.secondaryGuardianContactNo = secondaryGuardian.contactNo;
    }

    profile.profilePic = this.fileInfos[index]?.profilePic || null;
    profile.filename = this.fileInfos[index]?.filename || null;
    profile.fileType = this.fileInfos[index]?.fileType || null;
    profile.fileSize = this.fileInfos[index]?.fileSize || null;

    return profile;
  }


  async presentAlert(errorMessage: string) {
    const alert = await this.alertController.create({
      header: 'Alert',
      message: errorMessage,
      buttons: ['OK'],
    });

    await alert.present();
  }


  ngOnDestroy(): void {
  }

}
