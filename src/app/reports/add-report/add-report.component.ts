import { LoginService } from 'src/app/core/services/login.service';
import { ChildService } from 'src/app/core/services/child.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { ChildReport } from 'src/app/core/paginationsModel/comman.model';
import { TranslateService } from '@ngx-translate/core';
import { CameraService } from 'src/app/core/services/camera.service';
import { compressImage, fileToBase64 } from 'src/app/shared/utils/image-utils';

@Component({
  selector: 'app-add-report',
  templateUrl: './add-report.component.html',
  styleUrls: ['./add-report.component.scss'],
})
export class AddReportComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  ionSegment = "nap";
  childId: string = '';
  activityForm: FormGroup;
  base64Image: string = '';
  childReportData: any = new ChildReport();
  loggedInUser: any;
  childProfile: any;
  isLoading: boolean = false;
  imageFile: File | null = null;

  constructor(
    private childService: ChildService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
    private loginService: LoginService,
    private activatedRoute: ActivatedRoute,
    private toastController: ToastController,
    private router: Router,
    private translate: TranslateService,
    private alertController: AlertController,
    private actionSheetCtrl: ActionSheetController,
    private cameraService: CameraService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    this.activityForm = this.formBuilder.group({
      childPic: [''],
      activityDescription: [''],
      lunchDetails: [''],
      napHours: [''],
      napMinutes: [''],
      wetTime: ['00:00'],
      dryTime: ['00:00'],
      snackDetails: ['']
    });

  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();

    this.activatedRoute.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.childId = params.get('id') || '';
      this.getChildProfileById();
    });
  }

  navigateTo(segment: string) {
    this.ionSegment = segment;
  }

  getChildProfileById() {
    this.childService.getChildProfileById(this.childId, this.loggedInUser.orgId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.childProfile = res;
        },
        error: (err) => console.error('Error fetching child profile:', err)
      });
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
              this.imageFile = this.cameraService.base64ToFile(this.base64Image, 'post.jpg');

              if (this.imageFile.size > 1 * 1024 * 1024) {
                await this.showAlert('Image Too Large , Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(this.imageFile);
              this.imageFile = compressedFile;

              const base64Compressed = await fileToBase64(compressedFile);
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
              this.imageFile = this.cameraService.base64ToFile(this.base64Image, 'post.jpg');

              if (this.imageFile.size > 1 * 1024 * 1024) { // 1MB check
                await this.showAlert('Image Too Large, Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(this.imageFile);
              this.imageFile = compressedFile;

              const base64Compressed = await fileToBase64(compressedFile);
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


  async generateReport() {
    if (this.activityForm.invalid) {
      this.activityForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const dateTransform: any = this.datePipe.transform(new Date(), "yyyy-MM-dd") || '';

    this.childReportData = {
      orgId: this.loggedInUser.orgId,
      childId: this.childId,
      childFirstName: this.childProfile?.firstName,
      childMiddleName: this.childProfile?.middleName,
      childLastName: this.childProfile?.lastName,
      supervisorId: this.loggedInUser.id,
      supervisorFirstName: this.loggedInUser.firstName,
      supervisorMiddleName: this.loggedInUser.middleName,
      supervisorLastName: this.loggedInUser.lastName,
      date: dateTransform,
      emotionExpression: this.activityForm.value.activityDescription,
      lunch: this.activityForm.value.lunchDetails,
      napHours: this.activityForm.value.napHours,
      napMinutes: this.activityForm.value.napMinutes,
      diaperingWet: this.activityForm.value.wetTime,
      diaperingBM: this.activityForm.value.dryTime,
      snack: this.activityForm.value.snackDetails
    };

    const fileToSend: any = this.imageFile || new Blob([], { type: 'application/octet-stream' });

    this.childService.addChildReport(this.childReportData, fileToSend)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res) => {
          this.isLoading = false
          this.activityForm.reset();
          this.presentToast(`${this.capitalizeName(res.childFirstName + ' ' + res.childLastName)} report added successfully`, 'light');
        },
        error: async () => {
          this.isLoading = false
          this.showAlert("Failed to add the report. Please try again.");
        },
        complete: () => (this.isLoading = false),
      });
  }

  capitalizeName(name: string): string {
    return name ? name.toLowerCase().replace(/\b\w/g, char => char.toUpperCase()) : '';
  }

  async showAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Alert',
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }


  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 8000,
      color,
      position: 'top',
      buttons: [{ text: 'Dismiss', role: 'cancel' }]
    });
    toast.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
