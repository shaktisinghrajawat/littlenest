import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SettingComponent } from './setting.component';
import { AuthGuardService } from '../core/services/auth-guard.service';
import { CreateChildComponent } from './create-child/create-child.component';
import { CreateSupervisorComponent } from './create-supervisor/create-supervisor.component';
import { AddEditPriGuarComponent } from './create-child/add-edit-pri-guar/add-edit-pri-guar.component';
import { AddEditSecGuarComponent } from './create-child/add-edit-sec-guar/add-edit-sec-guar.component';
import { AddEditChildrenComponent } from './create-child/add-edit-children/add-edit-children.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'setting-menu',
    pathMatch: 'full',
  },
  {
    path: 'setting-menu',
    component: SettingComponent,
    canActivate: [AuthGuardService],
  },
  {
    path: 'add-children-details',
    component: CreateChildComponent,
    canActivate: [AuthGuardService],
    children: [
      {
        path: '',
        redirectTo: 'primary-guardian-info',
        pathMatch: 'full',
      },
      {
        path: 'primary-guardian-info',
        component: AddEditPriGuarComponent,
        canActivate: [AuthGuardService],
      },
      {
        path: 'secondary-guardian-info',
        component: AddEditSecGuarComponent,
        canActivate: [AuthGuardService],
      },
      {
        path: 'child-info',
        component: AddEditChildrenComponent,
        canActivate: [AuthGuardService],
      },
    ],
  },
  {
    path: 'add-supervisor-details',
    component: CreateSupervisorComponent,
    canActivate: [AuthGuardService],
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SettingRoutingModule { }
