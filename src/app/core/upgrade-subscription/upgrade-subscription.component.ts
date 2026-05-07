import { LoginService } from 'src/app/core/services/login.service';
import { Location } from '@angular/common';
import { PaymentService } from './../services/payment.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-upgrade-subscription',
  templateUrl: './upgrade-subscription.component.html',
  styleUrls: ['./upgrade-subscription.component.scss'],
})
export class UpgradeSubscriptionComponent implements OnInit, OnDestroy {

  paymentForm: FormGroup;
  isLoading: boolean = false;
  formSubmitted: boolean = false;
  planId: string = '';

  private destroy$ = new Subject<void>(); // Used for automatic unsubscription

  constructor(
    private fb: FormBuilder,
    private toastController: ToastController,
    private router: Router,
    private paymentService: PaymentService,
    private location: Location,
    private activatedRoute: ActivatedRoute,
    private loginService: LoginService
  ) {
    this.paymentForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
      contactNo: ['', [Validators.required]],
      refrenceNo: ['', [Validators.required]],
      proofOfPayment: [null],
    });
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((param) => {
        this.planId = param.get('id') || '';
      });
  }

  goBack() {
    this.location.back();
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    this.paymentForm.patchValue({ proofOfPayment: file || null });
  }

  async Proceed() {
    this.formSubmitted = true;

    if (!this.paymentForm.valid) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const userName = this.paymentForm.get('username')?.value;
    const password = this.paymentForm.get('password')?.value;
    const contactNo = this.paymentForm.get('contactNo')?.value;
    const referenceNo = this.paymentForm.get('refrenceNo')?.value;
    const file = this.paymentForm.get('proofOfPayment')?.value || 'NoFileSelected';

    this.paymentService.PaymentRequestForOrgSubscription(this.planId, userName, password, contactNo, referenceNo, file)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res: any) => {
          this.isLoading = false;
          if (res.message === 'success') {
            this.showToast("We have sent your payment request for approval.");
            const LOGGED_IN_USER: any = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
            this.router.navigate([LOGGED_IN_USER ? 'daycare' : 'login']);
          } else {
            this.showToast(res.message);
          }
        },
        error: async (err: any) => {
          console.error("Payment request failed:", err);
          this.isLoading = false;
          this.showToast("An error occurred. Please try again.");
        }
      });
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 8000,
      position: 'top',
      color: 'light',
      layout: 'stacked',
      buttons: [
        {
          text: 'Dismiss',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
