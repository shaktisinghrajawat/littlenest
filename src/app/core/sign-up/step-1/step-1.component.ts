import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { LegalDocumentService } from '../../services/legal-document.service';

@Component({
  selector: 'app-step-1',
  templateUrl: './step-1.component.html',
  styleUrls: ['./step-1.component.scss'],
})
export class Step1Component implements OnInit, OnDestroy {

  @Input()
  step1Form!: FormGroup;

  @Input()
  privacyPolicy:any;

  @Input()
  userAgreement:any;
  
  showPassword: boolean = false;
  confirmPasswordVisible: boolean = false;

  isModalOpen: boolean = false;
  modalContent: string = '';
  modalTitle: string = '';

  constructor(
    private translate: TranslateService,
  ) { }

  ngOnInit() {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  openPolicyModal(type: 'privacy' | 'user') {
    const doc = type === 'privacy' ? this.privacyPolicy : this.userAgreement;

    if (doc) {
      this.modalTitle = doc.title;
      this.modalContent = doc.content;
      this.isModalOpen = true;
    }
  }

  ngOnDestroy(): void {

  }
}
