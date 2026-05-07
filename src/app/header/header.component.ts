import { LoginService } from './../core/services/login.service';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {

  loggedInUser: any;
  permissions: any[] = [];

  constructor(
    private loginService: LoginService,
  ) { }

  async ngOnInit() {
    this.loggedInUser = this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
  }

  logOut() {
    this.loginService.REMOVE_USER_DETAIL_FROM_SESSION_STORAGE();
  }

  hasPermission(permissionName: string): boolean {
    return this.permissions.some(permission => permission.permissionName === permissionName);
  }

}
