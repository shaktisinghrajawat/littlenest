import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AttendanceComponent } from './attendance.component';
import { AllComponent } from './all/all.component';
import { AuthGuardService } from '../core/services/auth-guard.service';
import { PresentComponent } from './present/present.component';

const routes: Routes = [
  {
    path: '', redirectTo: 'attendance-list', pathMatch: 'full'
  },
  {
    path: 'attendance-list',
    component: AttendanceComponent,
    canActivate:[AuthGuardService]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AttendanceRoutingModule { }
