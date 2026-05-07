import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from '../home/home.component';
import { AuthGuardService } from './services/auth-guard.service';
import { LandingPageComponent } from '../landing-page/landing-page.component';
import { SignUpComponent } from './sign-up/sign-up.component';
import { NotificationsComponent } from '../notifications/notifications.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { UpgradeSubscriptionComponent } from './upgrade-subscription/upgrade-subscription.component';
import { PlanSelectionComponent } from './plan-selection/plan-selection.component';
import { LittleNestComponent } from './little-nest/little-nest.component';

const routes: Routes = [
  { path: '', redirectTo: 'little-home', pathMatch: 'full' },
  {
    path: 'little-home',
    component: HomeComponent,
    canActivate: [AuthGuardService],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: LandingPageComponent, canActivate: [AuthGuardService] },
      { path: 'my-children', loadChildren: () => import('../children/children.module').then(m => m.ChildrenModule) },
      { path: 'message', loadChildren: () => import('../message/message.module').then(m => m.MessageModule), canActivate: [AuthGuardService] },
      { path: 'profile', loadChildren: () => import('../my-profile/my-profile.module').then(m => m.MyProfileModule) },
      // { path: 'supervisor', loadChildren: () => import('../supervisor/supervisor.module').then(m => m.SupervisorModule) },
      { path: 'notifications', component: NotificationsComponent, canActivate: [AuthGuardService] },
      { path: 'menu', loadChildren: () => import('../menu/menu.module').then(m => m.MenuModule) },

    ]
  },

  { path: 'post', loadChildren: () => import('../my-post/my-post.module').then(m => m.MyPostModule) },
  { path: 'setting', loadChildren: () => import('../setting/setting.module').then(m => m.SettingModule), canActivate: [AuthGuardService] },
  { path: 'attendance', loadChildren: () => import('../attendance/attendance.module').then(m => m.AttendanceModule) },
  { path: 'reports', loadChildren: () => import('../reports/reports.module').then(m => m.ReportsModule) },

  /// LOGIN ROUTES
  { path: 'little-nest', component: LittleNestComponent },
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'owner-registeration', component: SignUpComponent },
  {
    path: 'upgrade-subscription/:id', component: UpgradeSubscriptionComponent
  },
  {
    path: 'plan-selection', component: PlanSelectionComponent
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CoreRoutingModule { }
