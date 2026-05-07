import { LoginService } from 'src/app/core/services/login.service';
import { DatePipe } from '@angular/common';
import { ChildService } from 'src/app/core/services/child.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-view-report',
  templateUrl: './view-report.component.html',
  styleUrls: ['./view-report.component.scss'],
})
export class ViewReportComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  childId: string = '';
  childReport: any[] = [];
  currentDate = new Date();
  maxDate: string = '';
  loggedInUser: any;

  constructor(
    private childService: ChildService,
    private datePipe: DatePipe,
    private activatedRoute: ActivatedRoute,
    private loadingController: LoadingController,
    private loginService: LoginService,
    private translate: TranslateService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.activatedRoute.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        this.childId = params.get('id') || '';
        this.maxDate = this.currentDate.toISOString().split('T')[0];
        this.fetchChildReport(this.currentDate);
      });
  }

  async fetchChildReport(date: Date) {
    const loading = await this.loadingController.create({
      message: 'Fetching report...',
      spinner: 'lines',
    });
    await loading.present();

    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd') || '';

    this.childService.getRecordChildIdAndDate(this.childId, formattedDate, this.loggedInUser.orgId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.childReport = res.reverse();
        },
        error: async (err) => {
          console.error('Error fetching child report:', err);
          await loading.dismiss();
        },
        complete: async () => {
          await loading.dismiss();
        },
      });
  }

  onChangeDate(event: any) {
    const selectedDate = new Date(event.target.value);
    this.currentDate = selectedDate;
    this.fetchChildReport(selectedDate);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
