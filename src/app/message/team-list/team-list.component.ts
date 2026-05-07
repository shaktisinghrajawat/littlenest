import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController, ViewWillEnter } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LoginService } from 'src/app/core/services/login.service';
import { MessagingService } from 'src/app/core/services/messaging.service';

@Component({
  selector: 'app-team-list',
  templateUrl: './team-list.component.html',
  styleUrls: ['./team-list.component.scss'],
})
export class TeamListComponent implements OnInit, OnDestroy {
  peopleList: any[] = [];
  LOGGED_IN_USER: any;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private messagingService: MessagingService,
    private router: Router,
    private loadingController: LoadingController,
    private loginService: LoginService,
    private translate: TranslateService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.fetchPeopleList();
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.fetchPeopleList();
      event.target.complete();
    }, 2000);
  }

  async fetchPeopleList() {
    const loading = await this.showLoading();

    const LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();

    if (LOGGED_IN_USER.role === 'supervisor') {
      this.messagingService.getPeopleListBySupervisorId(LOGGED_IN_USER.id, LOGGED_IN_USER.orgId).pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.peopleList = res;
        },
        error: async (err: any) => {
          console.error('Error fetching people list:', err);
          await loading.dismiss();
        },
        complete: async () => await loading.dismiss(),
      });
    } else if (LOGGED_IN_USER.role === 'guardian') {
      this.messagingService.getPeopleListByGuardianId(LOGGED_IN_USER.id, LOGGED_IN_USER.orgId).pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.peopleList = res;
        },
        error: async (err: any) => {
          console.error('Error fetching people list:', err);
          await loading.dismiss();
        },
        complete: async () => await loading.dismiss(),
      });;
    } else {
      this.messagingService.peopleListForMessaging(LOGGED_IN_USER.orgId).pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.peopleList = res;
        },
        error: async (err: any) => {
          console.error('Error fetching people list:', err);
          await loading.dismiss();
        },
        complete: async () => await loading.dismiss(),
      });;
    }

  }

  onClickList(receiverId: string, event: Event) {
    event.preventDefault();
    this.router.navigate(['little-home', 'message', 'view-message', receiverId]);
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
