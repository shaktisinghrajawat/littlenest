import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MyPostComponent } from './my-post.component';
import { AuthGuardService } from '../core/services/auth-guard.service';
import { AddPostComponent } from './add-post/add-post.component';

const routes: Routes = [
  {
    path: '', redirectTo: 'my-post', pathMatch: 'full'
  },
  {
    path: 'my-post', component: MyPostComponent, canActivate: [AuthGuardService]
  },
  {
    path: 'add-post', component: AddPostComponent, canActivate: [AuthGuardService]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MyPostRoutingModule { }
