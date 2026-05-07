import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsComponent } from './reports.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { GenerateReportComponent } from './generate-report/generate-report.component';
import { ReportsRoutingModule } from './reports-routing.module';
import { AddReportComponent } from './add-report/add-report.component';
import { ViewReportComponent } from './view-report/view-report.component';
import { SharedModule } from '../shared/shared.module';



@NgModule({
  declarations: [
    ReportsComponent,
    GenerateReportComponent,
    AddReportComponent,
    ViewReportComponent
  ],
  imports: [
    CommonModule,
    ReportsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    SharedModule
  ]
})
export class ReportsModule { }
