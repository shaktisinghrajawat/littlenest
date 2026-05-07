import { LoginService } from 'src/app/core/services/login.service';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { AttendanceService } from './../../core/services/attendance.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CheckOutModel } from 'src/app/core/paginationsModel/comman.model';
import { AlertController, LoadingController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-present',
  templateUrl: './present.component.html',
  styleUrls: ['./present.component.scss'],
})
export class PresentComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  date = new Date();
  presentAttendanceArray: any[] = [];
  checkOutModel: CheckOutModel = new CheckOutModel();
  maxDate: string = '';
  isAlertOpen: boolean = false;
  LOGGED_IN_USER: any;

  constructor(
    private attendanceService: AttendanceService,
    private datePipe: DatePipe,
    private loginService: LoginService,
    private loadingController: LoadingController,
    private translate: TranslateService,
    private alertController:AlertController
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.LOGGED_IN_USER = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.maxDate = this.date.toISOString().split('T')[0];
    this.fetchAttendance(this.date);
  }

  async fetchAttendance(date: any) {

    if (!date) {
      this.presentAlert();
      return;
    }

    const loading = await this.loadingController.create({ message: 'Loading...', spinner: 'lines' });
    await loading.present();

    const dateTransform: any = this.datePipe.transform(new Date(date), 'yyyy-MM-dd');
    let attendanceObservable;

    if (this.LOGGED_IN_USER.role === 'owner') {
      attendanceObservable = this.attendanceService.getAttendanceByDate(dateTransform, this.LOGGED_IN_USER.orgId);
    } else if (this.LOGGED_IN_USER.role === 'supervisor') {
      attendanceObservable = this.attendanceService.getAttendanceByDateAndSupervisorId(dateTransform, this.LOGGED_IN_USER.id, this.LOGGED_IN_USER.orgId);
    } else {
      attendanceObservable = this.attendanceService.getAttendanceByDateAndGuardianId(dateTransform, this.LOGGED_IN_USER.id, this.LOGGED_IN_USER.orgId);
    }

    attendanceObservable.pipe(takeUntil(this.destroy$)).subscribe({
      next: async (res) => {
        await loading.dismiss();
        this.isAlertOpen = false;
        this.presentAttendanceArray = res.filter((m: any) => m.status === 'present')
          .map((record: any) => ({ ...record, isCheckingOut: false }));
      },
      error: async (err) => {
        this.isAlertOpen = true;
        console.error('Error fetching attendance:', err);
        await loading.dismiss();
      },
      complete: async () => {
        await loading.dismiss();
      },
    });
  }

  checkOutTime(attendanceData: any) {
    attendanceData.isCheckingOut = true;
    this.checkOutModel = {
      orgId: this.LOGGED_IN_USER.orgId,
      checkInId: attendanceData?.id,
      checkInStatus: false,
    };

    this.attendanceService.CheckOut(this.checkOutModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => { },
        error: () => {
          attendanceData.isCheckingOut = false;
        },
        complete: () => {
          attendanceData.isCheckingOut = false;
          this.fetchAttendance(this.date);
        }
      });
  }

  onChangeDate(event: any) {
    let date = event.target.value;
    this.fetchAttendance(date);
  }

  async presentAlert() {
    const alert = await this.alertController.create({
      header: 'Alert',
      message:"No date provided to fetchAttendance",
      buttons: ['OK']
    });
  
    await alert.present();
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
