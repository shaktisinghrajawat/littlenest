import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CoreRoutingModule } from './core-routing.module';
import { SharedModule } from '../shared/shared.module';
import { LoginComponent } from './login/login.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { SignUpComponent } from './sign-up/sign-up.component';
import { Step1Component } from './sign-up/step-1/step-1.component';
import { Step2Component } from './sign-up/step-2/step-2.component';
import { UpgradeSubscriptionComponent } from './upgrade-subscription/upgrade-subscription.component';
import {PlanSelectionComponent} from './plan-selection/plan-selection.component'
import { LittleNestComponent } from './little-nest/little-nest.component';

@NgModule({
  declarations: [
    LoginComponent,
    ForgotPasswordComponent,
    SignUpComponent,
    Step1Component,
    Step2Component,
    UpgradeSubscriptionComponent,
    PlanSelectionComponent,
    LittleNestComponent,
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModule,
    FormsModule,
    IonicModule,
    ReactiveFormsModule
  ]
})
export class CoreModule { }
