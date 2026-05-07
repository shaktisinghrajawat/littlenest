import { DatePipe } from '@angular/common';
import { AttendanceService } from './../../core/services/attendance.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ChildService } from 'src/app/core/services/child.service';
import { LoginService } from 'src/app/core/services/login.service';
import { CheckInModel } from 'src/app/core/paginationsModel/comman.model';
import { AlertController, LoadingController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-all',
  templateUrl: './all.component.html',
  styleUrls: ['./all.component.scss'],
})
export class AllComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  childrenListArray: any[] = [];
  presentAttendanceArray: any[] = [];
  isModalOpen = false;
  date = new Date();
  checkInModel: any = new CheckInModel();
  loggedInUser: any;

  constructor(
    private childService: ChildService,
    private loginService: LoginService,
    private attendanceService: AttendanceService,
    private datePipe: DatePipe,
    private loadingController: LoadingController,
    private translate: TranslateService,
    private alertController:AlertController
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.refreshData();
  }

  async fetchChildrenList(isOwner: boolean, id: string) {
    const loading = await this.loadingController.create({ message: 'Loading...', spinner: 'lines' });
    await loading.present();

    const childObservable = isOwner
      ? this.childService.getAllChildrenList(id)
      : this.childService.getChildrenListBySupervisorId(id, this.loggedInUser.orgId);

    childObservable.pipe(takeUntil(this.destroy$)).subscribe({
      next: async (res) => {
        await loading.dismiss();
        this.childrenListArray = res.map((child: any) => ({ ...child, isCheckingIn: false }));

        this.presentAttendanceArray = this.presentAttendanceArray.map((obj2) => ({
          ...obj2,
          profilePic: this.childrenListArray.find((obj1) => obj1.id === obj2.childId)?.profilePic || null,
        }));

        this.childrenListArray = this.childrenListArray.filter(
          ({ id: id1 }) => !this.presentAttendanceArray.some(({ childId: id2 }) => id2 === id1)
        );
      },
      error: async (err: any) => {
        console.error('Error fetching children list:', err);
        await loading.dismiss();
      },
      complete: async () => {
        await loading.dismiss();
      },
    });
  }

  fetchAttendance(isOwner: boolean, id: string) {
    const date: any = this.datePipe.transform(this.date, 'yyyy-MM-dd');
    const attendanceObservable = isOwner
      ? this.attendanceService.getAttendanceByDate(date, this.loggedInUser.orgId)
      : this.attendanceService.getAttendanceByDateAndSupervisorId(date, id, this.loggedInUser.orgId);

    attendanceObservable.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.presentAttendanceArray = res;
    });
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.refreshData();
      event.target.complete();
    }, 2000);
  }

  checkInTime(child: any) {
    child.isCheckingIn = true;
    this.performCheckIn(child, 'present', true, () => {
      child.isCheckingIn = false;
      this.refreshData();
    });
  }

  async presentOtherStatusAlert(child:any) {
    const alert = await this.alertController.create({
      header: 'Select Status',
      inputs: [
        {
          name: 'not_present',
          type: 'radio',
          label: 'Not Present',
          value: 'not present',
          checked: false
        },
        {
          name: 'sick',
          type: 'radio',
          label: 'Sick',
          value: 'sick',
          checked: false
        },
        {
          name: 'on_vacation',
          type: 'radio',
          label: 'On Vacation',
          value: 'on vacation',
          checked: false
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'OK',
          handler: (selectedValue: string) => {
            this.otherStatus(selectedValue,child);
          }
        }
      ]
    });
  
    await alert.present();
  }

  otherStatus(status: string,child:any) {
    this.performCheckIn(child, status, false, () => {
      this.isModalOpen = false;
      this.refreshData();
    });
  }

  private performCheckIn(child: any, status: string, checkInStatus: boolean, callback: () => void) {
    this.checkInModel = {
      orgId: this.loggedInUser.orgId,
      childId: child?.id,
      firstName: child?.firstName,
      middleName: child?.middleName,
      lastName: child?.lastName,
      primaryGaurdianId: child?.primaryGuardianId,
      secondaryGaurdianId: child?.secondaryGuardianId,
      date: this.date,
      status,
      updateById: this.loggedInUser?.id,
      checkInStatus,
    };

    this.attendanceService.CheckIn(this.checkInModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(callback);
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'present': return 'success';
      case 'on vacation': return 'tertiary';
      case 'not present': return 'secondary';
      case 'sick': return 'danger';
      default: return 'medium';
    }
  }

  refreshData() {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

    const isOwner = this.loggedInUser.role === 'owner';
    const id = isOwner ? this.loggedInUser?.orgId : this.loggedInUser?.id;

    this.fetchAttendance(isOwner, id);
    this.fetchChildrenList(isOwner, id);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
