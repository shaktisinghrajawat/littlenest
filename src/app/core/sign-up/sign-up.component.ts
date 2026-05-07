import { PeopleAndLegalDocument } from './../paginationsModel/comman.model';
import { LegalDocumentService } from './../services/legal-document.service';
import { LoginService, OwnerAndSignUpResponse } from './../services/login.service';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { CreateOwner } from '../paginationsModel/comman.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.scss'],
})
export class SignUpComponent implements OnInit, OnDestroy {

  currentIndex: number = 0;
  step1Form!: FormGroup;
  step2Form!: FormGroup;

  ownerProfile: CreateOwner = new CreateOwner();
  isLoading: boolean = false;

  private unsubscribe$ = new Subject<void>();
  peopleAndLegalDocument: PeopleAndLegalDocument = new PeopleAndLegalDocument();
  privacyPolicy: any;
  userAgreement: any;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private translate: TranslateService,
    private legalDocumentService: LegalDocumentService
  ) {
    this.initializeForms();
  }

  private initializeForms() {
    this.step1Form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,20}$/),
      ]],
      conformPassword: ['', [Validators.required, this.confirmValidator]],
      termsAccepted: [false, Validators.requiredTrue]
    });

    this.step2Form = this.fb.group({
      country: ['', Validators.required],
      state: ['', Validators.required],
      city: ['', Validators.required],
      firstLine: ['', Validators.required],
      zip: ['', [Validators.required, Validators.pattern('^[0-9]{5,6}$')]],
      phoneCode: ['1'],
      phoneNumber: ['', Validators.required],
      centerName: ['',Validators.required],
    });
  }

  confirmValidator: ValidatorFn = (control: AbstractControl) => {
    return control.value === this.step1Form?.controls['password']?.value
      ? null
      : { confirm: true, error: true };
  };

  ngOnInit() {

    this.translate.use(localStorage.getItem('language') || 'en');

    this.legalDocumentService.getPrivacyPolicy()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => this.privacyPolicy = res,
        error: () => console.warn("Failed to load privacy policy")
      });

    this.legalDocumentService.getUserAgreement()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => this.userAgreement = res,
        error: () => console.warn("Failed to load user agreement")
      });
  }

  next() {
    if (this.step1Form.valid) {
      this.currentIndex += 1;
    } else {
      this.step1Form.markAllAsTouched();
    }
  }

  back() {
    this.currentIndex--;
  }

  async submitOwner() {
    if (this.step2Form.invalid) {
      this.step2Form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.mapFormValuesToOwnerProfile();

    this.loginService.createOwnerProfile(this.ownerProfile)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {

          if (res.msg === 'success') {
            this.isLoading = false;
            if (this.step1Form.get('termsAccepted')?.value) {
              this.iAccept(res);
            }
            this.router.navigate(['/login']);
          } else {
            this.isLoading = false;
            this.presentAlert(res.msg);
          }
        },
        error: async () => {
          this.isLoading = false;
          await this.presentAlert("Something went wrong! please try again.");
        }
      });
  }

  private mapFormValuesToOwnerProfile() {
    this.ownerProfile.ownerFirstName = this.step1Form.get('firstName')?.value;
    this.ownerProfile.ownerMiddleName = "";
    this.ownerProfile.ownerLastName = this.step1Form.get('lastName')?.value;
    this.ownerProfile.emailId = this.step1Form.get('email')?.value;
    this.ownerProfile.password = this.step1Form.get('password')?.value;
    this.ownerProfile.contactNo = this.step2Form.get('phoneNumber')?.value.toString();
    this.ownerProfile.country = this.step2Form.get('country')?.value;
    this.ownerProfile.countryCodeSTD = this.step2Form.get('phoneCode')?.value;
    this.ownerProfile.state = this.step2Form.get('state')?.value;
    this.ownerProfile.province = this.step2Form.get('city')?.value;
    this.ownerProfile.organisationName = this.step2Form.get('centerName')?.value;
    this.ownerProfile.pincode = this.step2Form.get('zip')?.value;
    this.ownerProfile.addressLine1 = this.step2Form.get('firstLine')?.value;
  }

  private resetForms() {
    this.step1Form.reset();
    this.step2Form.reset();
  }

  async iAccept(user: OwnerAndSignUpResponse) {

    this.peopleAndLegalDocument.orgId = user.supervisorProfile.orgId;
    this.peopleAndLegalDocument.userId = user.supervisorProfile.id;
    this.peopleAndLegalDocument.username = user.supervisorProfile.userName;
    this.peopleAndLegalDocument.privacyPolicyId = this.privacyPolicy.id;
    this.peopleAndLegalDocument.privacyPolice = this.privacyPolicy.content;
    this.peopleAndLegalDocument.userAgreementId = this.userAgreement.id;
    this.peopleAndLegalDocument.userAgreement = this.userAgreement.content;

    this.legalDocumentService.PeopleAndLegalDocumentMapping(this.peopleAndLegalDocument).pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: async (res) => {
        await this.presentToast("Congratulations! We have sent you a mail with your login details.");
      },
      error: (err) => {
        this.presentAlert("User Agreement and policy not found in Preferences")
      }
    });
  }

  async presentAlert(errorMessage: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: errorMessage,
      buttons: ['OK'],
    });

    await alert.present();
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      color: 'light',
      duration: 8000,
      position: 'top',
    });

    await toast.present();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
