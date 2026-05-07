import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MyPostComponent } from './my-post.component';
import { AddPostComponent } from './add-post/add-post.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MyPostRoutingModule } from './my-post-routing.module';
import { SharedModule } from '../shared/shared.module';


@NgModule({
  declarations: [
    MyPostComponent,
    AddPostComponent
  ],
  imports: [
    CommonModule,
    MyPostRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    SharedModule
  ]
})
export class MyPostModule { }
