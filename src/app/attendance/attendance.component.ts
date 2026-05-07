import { LoginService } from 'src/app/core/services/login.service';
import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ViewWillEnter } from '@ionic/angular';

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss'],
})
export class AttendanceComponent implements OnInit, ViewWillEnter {

  selectedSegment!: string;
  permissions: any[] = [];

  constructor(private loginService: LoginService, private translate: TranslateService) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
  }

  async ionViewWillEnter() {
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
    if (this.hasPermission('add-attendance')) {
      this.selectedSegment = 'all';
    } else if (this.hasPermission('view-attendance')) {
      this.selectedSegment = 'present';
    } else {
      this.selectedSegment = '';
    }
  }

  hasPermission(permissionName: string): boolean {
    return this.permissions?.some(permission => permission.permissionName === permissionName);
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.translate.use(localStorage.getItem('language') || 'en');
      if (this.hasPermission('add-attendance')) {
        this.selectedSegment = 'all';
      } else if (this.hasPermission('view-attendance')) {
        this.selectedSegment = 'present';
      } else {
        this.selectedSegment = '';
      }
      event.target.complete();
    }, 2000);
  }

}
