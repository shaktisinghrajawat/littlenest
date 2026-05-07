import { PaymentService } from './../services/payment.service';
import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-plan-selection',
  templateUrl: './plan-selection.component.html',
  styleUrls: ['./plan-selection.component.scss'],
})
export class PlanSelectionComponent implements OnInit, OnDestroy {
  
  selectedPlan: any | null = null;
  formSubmitted: boolean = false;
  isLoading: boolean = false;
  subscriptionList: any[] = [];

  subscriptionForm!: FormGroup;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private toastController: ToastController,
    private router: Router,
    private location: Location,
    private paymentService: PaymentService,
  ) {
    this.subscriptionForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.getAllSubscriptionPlanList();
  }

  getAllSubscriptionPlanList() {
    this.paymentService.getAllSubscriptionPlanList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.subscriptionList = res;
        }
      });
  }

  selectPlan(plan: string): void {
    this.selectedPlan = plan;
  }

  next() {
    this.formSubmitted = true;

    if (!this.selectedPlan) {
      this.showToast("Please select a plan!", 'warning');
      return;
    }

    this.isLoading = true;

    const username = this.subscriptionForm.get('username')?.value;
    const password = this.subscriptionForm.get('password')?.value;

    this.paymentService.selectSubscriptionPlan(this.selectedPlan.id, username, password)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (res.message === 'success') {
            this.showToast(`You selected: ${this.selectedPlan.planName} for ${this.selectedPlan.numOfDays} days.`, 'light');
            this.router.navigate(['/upgrade-subscription/' + this.selectedPlan.id]);
          } else {
            this.showToast(res.message, 'warning');
          }
        }
      });
  }

  goBack() {
    this.location.back();
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 6000,
      position: 'top',
      color: color,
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

  getPlanIcon(planName: string): string {
    switch (planName.toLowerCase()) {
      case 'basic plan': return 'cube-outline';
      case 'standard plan': return 'briefcase-outline';
      case 'premium plan': return 'star-outline';
      case 'enterprise plan': return 'medal-outline';
      default: return 'help-outline';
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
