import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { LoadingController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LoginService } from 'src/app/core/services/login.service';
import { ParentsService } from 'src/app/core/services/parents.service';

@Component({
  selector: 'app-secondary-guardian',
  templateUrl: './secondary-guardian.component.html',
  styleUrls: ['./secondary-guardian.component.scss'],
})
export class SecondaryGuardianComponent implements OnInit, OnDestroy {
  @Input() secondaryGuardianId: string = '';

  parentProfile: any;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private parentsService: ParentsService,
    private loadingController: LoadingController,
    private loginService: LoginService
  ) { }

  async ngOnInit() {
    const LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    if (this.secondaryGuardianId) {
      this.getSecondaryGuardianProfile(LOGGED_IN_USER.orgId);
    }
  }

  async getSecondaryGuardianProfile(orgId: string) {
    const loading = await this.showLoading();

    this.parentsService
      .getParentProfile(this.secondaryGuardianId, orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.parentProfile = res;
        },
        error: async (err: any) => {
          console.error('Error fetching secondary guardian profile:', err);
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
