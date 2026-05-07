import { CameraService } from 'src/app/core/services/camera.service';
import { LoginService } from 'src/app/core/services/login.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, Subject, Subscription, takeUntil } from 'rxjs';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { CreateChildProfile, CreateParentProfile } from 'src/app/core/paginationsModel/comman.model';
import { ParentsService } from 'src/app/core/services/parents.service';
import { ChildService } from 'src/app/core/services/child.service';
import { AlertController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-create-child',
  templateUrl: './create-child.component.html',
  styleUrls: ['./create-child.component.scss'],
})
export class CreateChildComponent implements OnInit {

  constructor(
    private translate: TranslateService,
  ) {

    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);

  }
  
  async ngOnInit() {
  }

}
