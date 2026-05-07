import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TeamListComponent } from './team-list/team-list.component';
import { AuthGuardService } from '../core/services/auth-guard.service';
import { ViewMessageComponent } from './view-message/view-message.component';

const routes: Routes = [
  {
    path: '', redirectTo: 'messaging-list', pathMatch: 'full'
  },
  {
    path: 'messaging-list', component: TeamListComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'view-message/:id', component: ViewMessageComponent, canActivate: [AuthGuardService]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MessageRoutingModule { }
