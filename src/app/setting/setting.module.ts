import { CreateSupervisorComponent } from './create-supervisor/create-supervisor.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingRoutingModule } from './setting-routing.module';
import { SettingComponent } from './setting.component';
import { SharedModule } from '../shared/shared.module';
import { IonicModule } from '@ionic/angular';
import { AddEditChildrenComponent } from './create-child/add-edit-children/add-edit-children.component';
import { AddEditSecGuarComponent } from './create-child/add-edit-sec-guar/add-edit-sec-guar.component';
import { AddEditPriGuarComponent } from './create-child/add-edit-pri-guar/add-edit-pri-guar.component';
import { CreateChildComponent } from './create-child/create-child.component';


@NgModule({
  declarations: [
    SettingComponent,
    CreateChildComponent,
    AddEditPriGuarComponent,
    AddEditSecGuarComponent,
    AddEditChildrenComponent,
    CreateSupervisorComponent
  ],
  imports: [
    CommonModule,
    SettingRoutingModule,
    SharedModule,
    IonicModule
  ]
})
export class SettingModule { }
