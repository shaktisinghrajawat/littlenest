import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MyChildrenListComponent } from './my-children-list/my-children-list.component';
import { ChildrenProfileComponent } from './children-profile/children-profile.component';
import { PrimaryGuardianComponent } from './primary-guardian/primary-guardian.component';
import { SecondaryGuardianComponent } from './secondary-guardian/secondary-guardian.component';
import { AddChildByGuarComponent } from './add-child-by-guar/add-child-by-guar.component';
import { ChildrenRoutingModule } from './children-routing.module';
import { SharedModule } from '../shared/shared.module';




@NgModule({
  declarations: [
    MyChildrenListComponent,
    ChildrenProfileComponent,
    PrimaryGuardianComponent,
    SecondaryGuardianComponent,
    AddChildByGuarComponent
  ],
  imports: [
    CommonModule,
    ChildrenRoutingModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule
  ]
})
export class ChildrenModule { }
