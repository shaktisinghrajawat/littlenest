import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ChildService } from '../core/services/child.service';
import { LoginService } from '../core/services/login.service';
import { Router } from '@angular/router';
import { LoadingController, ViewWillEnter } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit, OnDestroy, ViewWillEnter {
  private destroy$ = new Subject<void>();

  childrenListArray: any[] = [];
  isAlertOpen = false;
  loggedInUser: any;
  permissions: any[] = [];

  constructor(
    private childService: ChildService,
    private loginService: LoginService,
    private router: Router,
    private loadingController: LoadingController,
    private translate: TranslateService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
  }

  async ionViewWillEnter() {
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    this.fetchChildrenList();
    
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      const lang = localStorage.getItem('language') || 'en';
      this.translate.use(lang);
     this.fetchChildrenList();
      event.target.complete();
    }, 2000);
  }

  hasPermission(permissionName: string): boolean {
    return this.permissions.some(permission => permission.permissionName === permissionName);
  }

  async fetchChildrenList() {
    const loading = await this.loadingController.create({
      message: 'Loading...',
      spinner: 'lines',
    });
    await loading.present();

    if (this.loggedInUser.role === 'supervisor') {
        this.childService.getChildrenListBySupervisorId(this.loggedInUser.id, this.loggedInUser.orgId).pipe(takeUntil(this.destroy$))
        .subscribe({
          next: async (res) => {
            await loading.dismiss();
            this.childrenListArray = res;
          },
          error: async (err: any) => {
            console.error('Error fetching children list:', err);
            this.isAlertOpen = true;
            await loading.dismiss();
          },
          complete: async () => {
            await loading.dismiss();
          },
        });
    } else if (this.loggedInUser.role === 'owner') {
       this.childService.getAllChildrenList(this.loggedInUser.orgId).pipe(takeUntil(this.destroy$))
       .subscribe({
         next: async (res) => {
           await loading.dismiss();
           this.childrenListArray = res;
         },
         error: async (err: any) => {
           console.error('Error fetching children list:', err);
           this.isAlertOpen = true;
           await loading.dismiss();
         },
         complete: async () => {
           await loading.dismiss();
         },
       });
    } else {
        this.childService.getChildrenListByGuardianId(this.loggedInUser.id, this.loggedInUser.orgId).pipe(takeUntil(this.destroy$))
        .subscribe({
          next: async (res) => {
            await loading.dismiss();
            this.childrenListArray = res;
          },
          error: async (err: any) => {
            console.error('Error fetching children list:', err);
            this.isAlertOpen = true;
            await loading.dismiss();
          },
          complete: async () => {
            await loading.dismiss();
          },
        });
    }
      
  }

  onClickList(childId: string, event: Event) {
    event.preventDefault();
    this.router.navigate(['reports/generate-monthly-reports/' + childId], { replaceUrl: true });
  }

  onClickAddReport(childId: string) {
    this.router.navigate(['reports/add-daily-report/' + childId], { replaceUrl: true });
  }

  onClickViewReport(childId: string) {
    this.router.navigate(['reports/view-daily-report/' + childId], { replaceUrl: true });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
