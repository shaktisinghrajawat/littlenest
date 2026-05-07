import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe, Location } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { PostfeedService } from './../../core/services/postfeed.service';
import { LoginService } from './../../core/services/login.service';
import { POST_DTO } from './../../core/paginationsModel/comman.model';
import { CameraService } from 'src/app/core/services/camera.service';
import { compressImage, fileToBase64 } from 'src/app/shared/utils/image-utils';

@Component({
  selector: 'app-add-post',
  templateUrl: './add-post.component.html',
  styleUrls: ['./add-post.component.scss'],
})
export class AddPostComponent implements OnInit, OnDestroy {
  addPostForm: FormGroup;
  POST_DTO: POST_DTO = new POST_DTO();

  base64Image: string = '';
  imageFile: File | null = null;

  loggedInUser: any;
  isLoading: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private datePipe: DatePipe,
    private postfeedService: PostfeedService,
    private toastController: ToastController,
    private alertController: AlertController,
    private router: Router,
    private translate: TranslateService,
    private cameraService: CameraService,
    private actionSheetCtrl: ActionSheetController,
    private location:Location
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    this.addPostForm = this.fb.group({
      img: [''],
      title: ['', Validators.required],
      desc: ['']
    });
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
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
              this.imageFile = this.cameraService.base64ToFile(this.base64Image, 'post');

              if (this.imageFile.size > 1 * 1024 * 1024) {
                await this.presentAlert('Image Too Large, Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(this.imageFile);
              this.imageFile = compressedFile;

              const base64Compressed = await fileToBase64(compressedFile);
              this.addPostForm.patchValue({ img: base64Compressed });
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
              this.imageFile = this.cameraService.base64ToFile(this.base64Image, 'post');

              if (this.imageFile.size > 1 * 1024 * 1024) {
                await this.presentAlert('Image Too Large, Please select an image smaller than 1 MB.');
                return;
              }

              const compressedFile = await compressImage(this.imageFile);
              this.imageFile = compressedFile;

              const base64Compressed = await fileToBase64(compressedFile);
              this.addPostForm.patchValue({ img: base64Compressed });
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

  onPost() {
    if (this.addPostForm.invalid) {
      this.presentAlert('Please enter post title and description before posting.');
      return;
    }

    this.isLoading = true;
    this.POST_DTO.orgId = this.loggedInUser.orgId;
    this.POST_DTO.postedById = this.loggedInUser.id;
    this.POST_DTO.firstName = this.loggedInUser.firstName;
    this.POST_DTO.middleName = this.loggedInUser.middleName;
    this.POST_DTO.lastName = this.loggedInUser.lastName;
    this.POST_DTO.title = this.addPostForm.get('title')?.value;
    this.POST_DTO.description = this.addPostForm.get('desc')?.value;

    const fileToSend: any = this.imageFile || new Blob([], { type: 'application/octet-stream' });

    this.postfeedService.addNewPost(this.POST_DTO, fileToSend)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.addPostForm.reset();
          this.router.navigate(['/little-home']);
        },
        error: () => {
          this.isLoading = false;
          this.presentAlert('Failed to post. Please try again.');
        },
        complete: () => {
          this.isLoading = false;
        }
      });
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
      duration: 5000,
      position: 'top',
      color: 'light',
      buttons: [{ text: 'Dismiss', role: 'cancel' }],
    });
    await toast.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
