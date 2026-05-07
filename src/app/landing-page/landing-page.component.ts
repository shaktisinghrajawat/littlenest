import { Router } from '@angular/router';
import { AttendanceService } from './../core/services/attendance.service';
import { DatePipe } from '@angular/common';
import { ChildService } from './../core/services/child.service';
import { LoginService } from './../core/services/login.service';
import { CommanPaginationModel } from './../core/paginationsModel/comman.model';
import { forkJoin, Subject, takeUntil } from 'rxjs';
import { PostfeedService } from './../core/services/postfeed.service';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { AlertController, InfiniteScrollCustomEvent, LoadingController, ToastController } from '@ionic/angular';
import { NotificationService } from '../core/services/notification.service';
import { TranslateService } from '@ngx-translate/core';
import { ViewWillEnter } from '@ionic/angular';
import { resizeBase64Image } from '../shared/utils/image-utils';
import { PermissionResponse } from '../core/services/metadata.service';
import { CommunicationService } from '../core/services/communication.service';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class LandingPageComponent implements OnInit, OnDestroy, ViewWillEnter {

  private unsubscribe$ = new Subject<void>();
  DESC_LENGTH = 40;

  posts: any[] = [];
  paginationModel: CommanPaginationModel = new CommanPaginationModel();
  totalElements: number = 0;

  LOGGED_IN_USER: any;
  PERMISSIONS: PermissionResponse[] = [];

  todaysReports: any[] = [];
  childList: any[] = [];
  todayAttendances: any[] = [];

  expandedPosts: Set<string> = new Set(); // Track which posts are expanded
  isImageModalOpen = false;
  selectedImage: string = '';

  constructor(
    private postService: PostfeedService,
    private loginService: LoginService,
    private childService: ChildService,
    private datePipe: DatePipe,
    private attendanceService: AttendanceService,
    private loadingController: LoadingController,
    private toastController: ToastController,
    private notificationService: NotificationService,
    private translate: TranslateService,
    private router: Router,
    private alertController: AlertController,
    private communicationService: CommunicationService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.PERMISSIONS = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();

  }

  async ionViewWillEnter() {
    this.LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.PERMISSIONS = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();

    const isFirstVisit = sessionStorage.getItem('isFirstVisit');
    if (!isFirstVisit) {
      // First time visiting the app
      const subscriptionEndDate = localStorage.getItem('subscriptionEndDate');
      this.handleSubscriptionMessages(subscriptionEndDate);
      // Set the flag to mark that the user has visited the app
      sessionStorage.setItem('isFirstVisit', 'true');
    }
    this.refreshData();
  }

  private async refreshData() {
    this.LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.PERMISSIONS = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();

    if (this.communicationService.posts.length > 0) {
      this.posts = this.communicationService.posts;
      this.totalElements = this.communicationService.totalElements;
      this.paginationModel.pageNo = this.communicationService.pageNo;
    } else {
      this.paginationModel.pageNo = 0;
      this.getAllPosts();
    }
    if (this.LOGGED_IN_USER.role !== 'supervisor' && this.LOGGED_IN_USER.role !== 'owner') {
      this.getAttendanceByGuardian(this.LOGGED_IN_USER.id);
      this.getChildrenListByGuardian(this.LOGGED_IN_USER.id);
    }
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.translate.use(localStorage.getItem('language') || 'en');
      this.refreshData();
      event.target.complete();
    }, 2000);
  }

  hasPermission(permissionName: string): boolean {
    return this.PERMISSIONS?.some(permission => permission.permissionName === permissionName);
  }

  hasNapReports(reports: any[]): boolean {
    return reports && reports.some(report => report.napHours || report.napMinutes);
  }

  hasDiaperingReports(reports: any[]): boolean {
    return reports && reports.some(report => report.diaperingWet !== '00:00' || report.diaperingBM !== '00:00');
  }

  handleSubscriptionMessages(subscriptionEndDate: any) {
    if (!subscriptionEndDate) return;
    const subscription = new Date(subscriptionEndDate);
    const daysUntilExpiry = Math.floor((subscription.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    let message = '';

    if (daysUntilExpiry < 0 && daysUntilExpiry >= -5) {
      message = `Your subscription ended on ${subscription.toDateString()}, but you have a 5-day grace period.`;
    } else if (daysUntilExpiry < -5) {
      message = `Your subscription ended on ${subscription.toDateString()}. Please renew.`;
    }

    if (message) {
      if (this.LOGGED_IN_USER?.role === 'owner') {
        this.subscriptionShowAlert(message);
      } else {
        this.ShowAlert(message);
      }
    }
  }

  async showLoading(message: string) {
    const loading = await this.loadingController.create({
      message,
      spinner: 'lines'
    });
    await loading.present();
    return loading;
  }

  async subscriptionShowAlert(message: string) {
    const toast = await this.alertController.create({
      header: "Alert",
      message: message,
      buttons: [{ text: 'Renew', handler: () => this.router.navigate(['/plan-selection']) }],
    });
    await toast.present();
  }

  async ShowAlert(message: string) {
    const toast = await this.alertController.create({
      header: "Alert",
      message: message,
      buttons: ['OK'],
    });
    await toast.present();
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 6000,
      position: 'top',
      color: 'light',
      buttons: [{ text: 'Dismiss', role: 'cancel' }],
    });
    await toast.present();
  }

  getAttendanceByGuardian(id: string) {
    const dateTransform: any = this.datePipe.transform(new Date(), "yyyy-MM-dd");
    this.attendanceService.getAttendanceByDateAndGuardianId(dateTransform, id, this.LOGGED_IN_USER.orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.todayAttendances = res.filter((m) => m.status === 'present');
        },
        error: (err) => console.error('Error fetching attendance:', err),
      });
  }

  async getChildrenListByGuardian(guardianId: string) {
    const loading = await this.showLoading('Loading...');

    this.childService.getChildrenListByGuardianId(guardianId, this.LOGGED_IN_USER.orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (children) => {
          await loading.dismiss();
          this.childList = children;
          if (children.length > 0) {
            await this.getReportsForChildren(children);
          }
        },
        error: async (err: any) => {
          console.error('Error fetching children:', err);
          await loading.dismiss();
        }
      });
  }

  private async getReportsForChildren(children: any[]) {
    const dateTransform: any = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    const reportRequests = children.map(child =>
      this.childService.getRecordChildIdAndDate(child.id, dateTransform, this.LOGGED_IN_USER.orgId)
    );

    forkJoin(reportRequests)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports) => {
          this.todaysReports = children.map((child, index) => ({
            childId: child.id,
            childName: `${child.firstName} ${child.lastName}`,
            reports: reports[index],
          }));
        },
        error: (err) => console.error('Error fetching reports:', err),
      });
  }

  async getAllPosts() {
    const loading = await this.showLoading('Loading...');

    this.postService.getAllPosts(this.paginationModel, this.LOGGED_IN_USER.orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.posts = res?.content || [];
          this.totalElements = res?.totalElements;

          // save state
          this.communicationService.posts = this.posts;
          this.communicationService.totalElements = this.totalElements;
          this.communicationService.pageNo = this.paginationModel.pageNo;
        },
        error: async (err: any) => {
          console.error('Error fetching posts:', err);
          await loading.dismiss();
        }
      });
  }

  toggleDescription(postId: string) {
    if (this.expandedPosts.has(postId)) {
      this.expandedPosts.delete(postId);
    } else {
      this.expandedPosts.add(postId);
    }
  }

  isExpanded(postId: string): boolean {
    return this.expandedPosts.has(postId);
  }

  async onIonInfinite(ev: InfiniteScrollCustomEvent) {
    const loading = await this.showLoading('Loading...');

    this.paginationModel.pageNo++;
    this.postService.getAllPosts(this.paginationModel, this.LOGGED_IN_USER.orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.posts = [...this.posts, ...res?.content];

          // save state
          this.communicationService.posts = this.posts;
          this.communicationService.totalElements = this.totalElements;
          this.communicationService.pageNo = this.paginationModel.pageNo;

          if (res?.content?.length < this.paginationModel.pageSize) {
            ev.target.disabled = true;
          }
          ev.target.complete();
        },
        error: async (err: any) => {
          console.error('Error in infinite scroll:', err);
          ev.target.complete();
          await loading.dismiss();
        },
        complete: async () => {
          ev.target.complete();
          await loading.dismiss();
        },
      });
  }

  openImageModal(base64Image: string) {
    this.selectedImage = 'data:image/jpeg;base64,' + base64Image;
    this.isImageModalOpen = true;
  }

  closeImageModal() {
    this.isImageModalOpen = false;
    this.selectedImage = '';
  }

  enhanceAndOpenImage(base64Image: string) {
    resizeBase64Image(base64Image, 1024, 1024).then((resizedImage: string) => {
      this.selectedImage = resizedImage;
      this.isImageModalOpen = true;
    }).catch(err => {
      console.error('Image enhancement failed:', err);
      this.selectedImage = 'data:image/jpeg;base64,' + base64Image; // fallback
      this.isImageModalOpen = true;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
