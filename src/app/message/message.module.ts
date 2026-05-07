import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamListComponent } from './team-list/team-list.component';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ViewMessageComponent } from './view-message/view-message.component';
import { SendMessageComponent } from './send-message/send-message.component';
import { MessageRoutingModule } from './message-routing.module';
import { SharedModule } from '../shared/shared.module';


@NgModule({
  declarations: [
    TeamListComponent,
    ViewMessageComponent,
    SendMessageComponent
  ],
  imports: [
    CommonModule,
    MessageRoutingModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule
  ]
})
export class MessageModule { }
