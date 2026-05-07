import { ParentsService } from './../../core/services/parents.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-my-profile',
  templateUrl: './edit-my-profile.component.html',
  styleUrls: ['./edit-my-profile.component.scss'],
})
export class EditMyProfileComponent implements OnInit, OnDestroy {

  myQueryParam: string = '';
  userId: string = '';

  paramSubscription!: Subscription;

  constructor(
    private location: Location,
    private parentsService: ParentsService,
    private activatedRoute: ActivatedRoute,
  ) {

  }

  ngOnInit() {
    this.myQueryParam = this.activatedRoute.snapshot.queryParams['tab'];
    this.paramSubscription = this.activatedRoute.paramMap.subscribe((params) => {
      const id: any = params.get('id');
      this.userId = id;
    });
  }

  backButton() {
    this.location.back();
  }

  ngOnDestroy(): void {
    this.paramSubscription && this.paramSubscription.unsubscribe();
  }

}
