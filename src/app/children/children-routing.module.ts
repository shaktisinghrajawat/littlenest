import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MyChildrenListComponent } from './my-children-list/my-children-list.component';
import { AuthGuardService } from '../core/services/auth-guard.service';
import { ChildrenProfileComponent } from './children-profile/children-profile.component';
import { AddChildByGuarComponent } from './add-child-by-guar/add-child-by-guar.component';

const routes: Routes = [
  { path: '', redirectTo: 'children-list', pathMatch: 'full' },
  {
    path: 'children-list', component: MyChildrenListComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'add-children-by-guardian', component: AddChildByGuarComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'profile/:id', component: ChildrenProfileComponent, canActivate: [AuthGuardService]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChildrenRoutingModule { }
