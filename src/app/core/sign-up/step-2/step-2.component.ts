import { LoginService } from 'src/app/core/services/login.service';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-step-2',
  templateUrl: './step-2.component.html',
  styleUrls: ['./step-2.component.scss'],
})
export class Step2Component implements OnInit, OnDestroy {

  @Input() step2Form!: FormGroup;
  @Input() step1Form!: FormGroup;

  countries: any[] = [];
  states: any[] = [];

  private destroy$ = new Subject<void>();

  constructor(private loginService: LoginService, private translate: TranslateService) { }

  ngOnInit() {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
    this.getCountries();
    if (this.step2Form.get('country')?.value) {
      const countryIso = this.step2Form.get('country')?.value;
      this.getStatesByCountryIso(countryIso);
    }
  }

  getCountries() {
    this.loginService.getCountries()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.countries = res;
        }
      });
  }

  getStatesByCountryIso(countryIso: string) {
    this.loginService.getStates(countryIso)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.states = res;
        }
      });
  }

  onCountrySelect(event: any) {
    const countryIso = this.step2Form.get('country')?.value;
    const selectedCountry = this.countries.find(c => c.iso2 === countryIso);
    if (selectedCountry) {
      this.step2Form.patchValue({
        phoneCode: selectedCountry.phonecode,
        phoneNumber: ''
      });
    }
    this.getStatesByCountryIso(countryIso);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
