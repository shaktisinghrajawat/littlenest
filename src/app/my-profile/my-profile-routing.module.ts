import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MyProfileComponent } from './my-profile.component';
import { AuthGuardService } from '../core/services/auth-guard.service';
import { EditMyProfileComponent } from './edit-my-profile/edit-my-profile.component';
import { ChangePasswordComponent } from './change-password/change-password.component';

const routes: Routes = [
  {
    path: '', redirectTo: 'my-profile', pathMatch: 'full'
  },
  {
    path: 'my-profile', component: MyProfileComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'edit-my-profile/:id', component: EditMyProfileComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'change-password', component: ChangePasswordComponent, canActivate: [AuthGuardService]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MyProfileRoutingModule { }
