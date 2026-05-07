import { Component, OnDestroy, OnInit } from '@angular/core';
import { LoginService } from '../core/services/login.service';
import { Subject, takeUntil } from 'rxjs';
import { LoadingController } from '@ionic/angular';
import { ParentsService } from '../core/services/parents.service';
import { Router } from '@angular/router';
import { CommunicationService } from '../core/services/communication.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {

  loggedInUser: any;
  permissions: any[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private loginService: LoginService,
    private loadingController: LoadingController,
    private parentsService: ParentsService,
    private router: Router,
    private communicationService: CommunicationService
  ) {
  }

  ngOnInit() {
    this.initializeUser();

    this.communicationService.profilePicUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe((newPic) => {
        if (newPic) {
          this.fetchloggedInUser();
        }
      });
  }

  private async initializeUser() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
  }


  hasPermission(permissionName: string): boolean {
    return this.permissions.some(permission => permission.permissionName === permissionName);
  }

  onTabChange(event: any) {
    const selectedTab = event.detail.value;
    this.router.navigate([`/${selectedTab}`]); // Navigate to the selected tab route
  }


  async fetchloggedInUser() {
    const loading = await this.loadingController.create({ message: 'Loading...', spinner: 'lines' });
    await loading.present();

    if (this.loggedInUser.role === 'owner' || this.loggedInUser.role === 'supervisor') {
      this.loginService.getSupervisorProfileById(this.loggedInUser.id, this.loggedInUser.orgId).pipe(takeUntil(this.destroy$)).subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.loggedInUser = res;
        },
        error: async () => await loading.dismiss()
      });
    } else {
      this.parentsService.getParentProfile(this.loggedInUser.id, this.loggedInUser.orgId).pipe(takeUntil(this.destroy$)).subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.loggedInUser = res;
        },
        error: async () => await loading.dismiss()
      });
    }

  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
