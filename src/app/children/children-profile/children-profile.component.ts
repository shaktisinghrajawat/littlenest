import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ActionSheetController, AlertController, LoadingController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ChildService } from 'src/app/core/services/child.service';
import { LoginService } from './../../core/services/login.service';

@Component({
  selector: 'app-children-profile',
  templateUrl: './children-profile.component.html',
  styleUrls: ['./children-profile.component.scss'],
})
export class ChildrenProfileComponent implements OnInit, OnDestroy {
  isLoading: boolean = false;
  selectedSegment: string = 'Primary Guardian';

  childProfile: any;
  supervisorDetails: any;
  loggedInUser: any;
  childId: string = '';

  isEditingPermissions: boolean = false;


  private unsubscribe$ = new Subject<void>();
  childPermissions = {
    hasAllergy: false,
    allergyDetails: '',
    canTakePhoto: false,
    photoConsentDetails: '',
    foodAllergy: false,
    foodAllergyDetails: '',
    other: false,
    otherDetails: ''
  };

  constructor(
    private childService: ChildService,
    private loginService: LoginService,
    private activatedRoute: ActivatedRoute,
    private loadingController: LoadingController,
    private translate: TranslateService,
    private alertController: AlertController
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.activatedRoute.paramMap.pipe(takeUntil(this.unsubscribe$)).subscribe(params => {
      this.childId = params.get('id') || '';
      this.getChildProfileById(this.childId);
    });
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.translate.use(localStorage.getItem('language') || 'en');
      this.getChildProfileById(this.childId);
      event.target.complete();
    }, 2000);
  }

  async getChildProfileById(childId: string) {
    const loading = await this.showLoading();

    this.childService.getChildProfileById(childId, this.loggedInUser.orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.childProfile = res;
          this.handleSupervisor(res.supervisorId);
        },
        error: async (err: any) => {
          console.error('Error fetching child profile:', err);
          await loading.dismiss();
        },
        complete: async () => await loading.dismiss(),
      });
  }

  handleSupervisor(supervisorId: string) {
    if (this.loggedInUser.id === supervisorId) {
      this.supervisorDetails = this.loggedInUser;
    } else {
      this.getSupervisorProfileById(supervisorId);
    }
  }

  async getSupervisorProfileById(supervisorId: string) {
    const loading = await this.showLoading();

    this.loginService.getSupervisorProfileById(supervisorId, this.loggedInUser.orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.supervisorDetails = res;
        } ,
        error: async (err: any) => {
          console.error('Error fetching supervisor profile:', err);
          await loading.dismiss();
        },
        complete: async () => await loading.dismiss(),
      });
  }

  toggleEditPermissions() {
    this.isEditingPermissions = !this.isEditingPermissions;
  }

  savePermissions() {
    this.childService.createChildProfile(this.childProfile).pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: (res) => {
        if (res.message === 'success') {
          this.isEditingPermissions = false;
          this.getChildProfileById(this.childId);
        } else {
          this.presentAlert(res.message);
        }
      },
      error: () => {
        this.presentAlert("Error while updating children profile.");
      }
    });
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
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
