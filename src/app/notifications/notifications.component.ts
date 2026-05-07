import { LoginService } from './../core/services/login.service';
import { NotificationService } from './../core/services/notification.service';
import { Subject, takeUntil } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommanPaginationModel } from '../core/paginationsModel/comman.model';
import { InfiniteScrollCustomEvent, LoadingController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { ViewWillEnter } from '@ionic/angular';
@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
})
export class NotificationsComponent implements OnInit, OnDestroy {
  notifications: any[] = [];
  paginationModel: CommanPaginationModel = new CommanPaginationModel();
  private destroy$ = new Subject<void>();
  loggedInUser: any;

  expandedDescriptions: { [key: string]: boolean } = {};
  textLength = 60;
  totalElements: number = 0;

  constructor(
    private notificationService: NotificationService,
    private loginService: LoginService,
    private loadingController: LoadingController,
    private translate: TranslateService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
  }

  async ionViewWillEnter() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();

    if (this.notificationService.notifications.length > 0) {
      // ✅ Restore old state (LinkedIn style)
      this.notifications = this.notificationService.notifications;
      this.totalElements = this.notificationService.totalElements;
      this.paginationModel.pageNo = this.notificationService.pageNo;
    } else {
      // ✅ First time loading
      this.paginationModel.pageNo = 0;
      this.getNotificationByEmpId(this.loggedInUser.id);
    }
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.translate.use(localStorage.getItem('language') || 'en');
      this.getNotificationByEmpId(this.loggedInUser.id);
      event.target.complete();
    }, 2000);
  }

  async showLoading(message: string = 'Loading...') {
    const loading = await this.loadingController.create({
      message,
      spinner: 'lines',
    });
    await loading.present();
    return loading;
  }

  async getNotificationByEmpId(personId: string) {
    const loading = await this.showLoading();

    this.notificationService
      .getNotificationByEmpId(personId, this.loggedInUser.orgId, this.paginationModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.totalElements = res.totalElements;
          this.notifications = res?.content || [];

          // ✅ Save state
          this.notificationService.notifications = this.notifications;
          this.notificationService.totalElements = this.totalElements;
          this.notificationService.pageNo = this.paginationModel.pageNo;
        },
        error: async () => await loading.dismiss(),
        complete: async () => await loading.dismiss(),
      });
  }

  isNew(dateString: string): boolean {
    if (!dateString) return false;

    const createdDate = new Date(dateString).getTime();
    const now = new Date().getTime();
    const twentyFourHours = 24 * 60 * 60 * 1000;

    return now - createdDate <= twentyFourHours;
  }

  getDisplayDate(dateString: string): string {
    if (!dateString) return 'Unknown';

    const createdDate = new Date(dateString);
    const today = new Date();

    const isToday =
      createdDate.getDate() === today.getDate() &&
      createdDate.getMonth() === today.getMonth() &&
      createdDate.getFullYear() === today.getFullYear();

    return isToday
      ? createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
      : createdDate.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
  }


  onIonInfinite(ev: InfiniteScrollCustomEvent) {
    this.paginationModel.pageNo++;

    this.notificationService
      .getNotificationByEmpId(this.loggedInUser.id, this.loggedInUser.orgId, this.paginationModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notifications = [...this.notifications, ...res?.content];

          // ✅ Save state
          this.notificationService.notifications = this.notifications;
          this.notificationService.totalElements = this.totalElements;
          this.notificationService.pageNo = this.paginationModel.pageNo;

          if (res?.content?.length < this.paginationModel.pageSize) {
            ev.target.disabled = true;
          }

          ev.target.complete();
        },
        error: () => ev.target.complete(),
      });
  }

  toggleDescription(notificationId: string) {
    this.expandedDescriptions[notificationId] = !this.expandedDescriptions[notificationId];
  }

  getNotificationIcon(type: string): string {
    const icons: { [key: string]: string } = {
      report: 'document-text',
      'New Child Added': 'person-add',
      'post': 'camera',
      'message': 'chatbox-ellipses'
    };
    return icons[type] || 'notifications';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
