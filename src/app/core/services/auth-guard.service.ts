import { LoginService } from './login.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { Platform } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService implements CanActivate {

  constructor(
    private router: Router,
    private loginService: LoginService,
    private platform: Platform
  ) { }

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    await this.platform.ready();

    const isAuthenticated: any = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();

    if (isAuthenticated) {
      return true;
    }
    // not logged in so redirect to login page with the return url
    this.router.navigate(['little-nest'], { queryParams: { returnUrl: state.url } });
    return false;
  }

}
