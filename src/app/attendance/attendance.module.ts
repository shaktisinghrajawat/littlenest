import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AttendanceRoutingModule } from './attendance-routing.module';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AttendanceComponent } from './attendance.component';
import { AllComponent } from './all/all.component';
import { PresentComponent } from './present/present.component';
import { SharedModule } from '../shared/shared.module';


@NgModule({
  declarations: [
    AttendanceComponent,
    AllComponent,
    PresentComponent
  ],
  imports: [
    CommonModule,
    AttendanceRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    SharedModule
  ]
})
export class AttendanceModule { }
