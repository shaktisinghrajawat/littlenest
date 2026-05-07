import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReportsComponent } from './reports.component';
import { AuthGuardService } from '../core/services/auth-guard.service';
import { GenerateReportComponent } from './generate-report/generate-report.component';
import { AddReportComponent } from './add-report/add-report.component';
import { ViewReportComponent } from './view-report/view-report.component';

const routes: Routes = [
  {
    path: '', redirectTo: 'children-list', pathMatch: 'full'
  },
  {
    path: 'children-list', component: ReportsComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'generate-monthly-reports/:id', component: GenerateReportComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'add-daily-report/:id', component: AddReportComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'view-daily-report/:id', component: ViewReportComponent, canActivate: [AuthGuardService]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }
