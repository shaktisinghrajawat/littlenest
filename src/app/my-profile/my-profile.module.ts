import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MyProfileRoutingModule } from './my-profile-routing.module';
import { MyProfileComponent } from './my-profile.component';
import { EditMyProfileComponent } from './edit-my-profile/edit-my-profile.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '../shared/shared.module';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { EditSupervisorComponent } from '../edit-logged-in-user/edit-supervisor/edit-supervisor.component';
import { EditParentsComponent } from '../edit-logged-in-user/edit-parents/edit-parents.component';
import { AgreementPolicyModalComponent } from './agreement-policy-modal/agreement-policy-modal.component';


@NgModule({
  declarations: [
    MyProfileComponent,
    EditMyProfileComponent,
    EditSupervisorComponent,
    EditParentsComponent,
    ChangePasswordComponent,
    AgreementPolicyModalComponent
  ],
  imports: [
    CommonModule,
    MyProfileRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    SharedModule
  ]
})
export class MyProfileModule { }
