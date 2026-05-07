import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LoadingController, ViewWillEnter } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { ChildService } from './../../core/services/child.service';
import { LoginService } from './../../core/services/login.service';

@Component({
  selector: 'app-my-children-list',
  templateUrl: './my-children-list.component.html',
  styleUrls: ['./my-children-list.component.scss'],
})
export class MyChildrenListComponent implements OnInit, OnDestroy, ViewWillEnter {
  childrenListArray: any[] = [];
  isAlertOpen: boolean = false;
  loggedInUser: any;
  private unsubscribe$ = new Subject<void>();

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
  }

  ionViewWillEnter(): void {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
    this.loadChildrenList();
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.translate.use(localStorage.getItem('language') || 'en');
      this.loadChildrenList();
      event.target.complete();
    }, 2000);
  }

  async loadChildrenList() {
    const loading = await this.showLoading();

    let fetchChildren$;
    if (this.loggedInUser?.role === 'supervisor') {
      fetchChildren$ = this.childService.getChildrenListBySupervisorId(this.loggedInUser.id, this.loggedInUser.orgId);
    } else if (this.loggedInUser.role === 'owner') {
      fetchChildren$ = this.childService.getAllChildrenList(this.loggedInUser.orgId);
    } else {
      fetchChildren$ = this.childService.getChildrenListByGuardianId(this.loggedInUser.id, this.loggedInUser.orgId);
    }

    fetchChildren$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: async (res) => {
        await loading.dismiss();
        this.childrenListArray = res;
      } ,
      error: async (err: any) => {
        console.error('Error fetching children list:', err);
        this.isAlertOpen = true;
        await loading.dismiss();
      },
      complete: async () => await loading.dismiss(),
    });
  }

  async showLoading() {
    const loading = await this.loadingController.create({
      message: 'Loading...',
      spinner: 'lines',
    });
    await loading.present();
    return loading;
  }

  onClickList(childId: string, event: Event) {
    event.preventDefault();
    this.router.navigate(['little-home/my-children/profile/' + childId]);
  }

  onClickAddMore() {
    this.router.navigate(['little-home/my-children/add-children-by-guardian']);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
