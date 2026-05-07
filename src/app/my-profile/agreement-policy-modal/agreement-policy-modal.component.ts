import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-agreement-policy-modal',
  templateUrl: './agreement-policy-modal.component.html',
  styleUrls: ['./agreement-policy-modal.component.scss'],
})
export class AgreementPolicyModalComponent  implements OnInit {

  @Input() agreementText: string = '';
  @Input() privacyPolicyText: string = '';

  constructor(private modalController: ModalController) {}

  ngOnInit() {}

  closeModal() {
    this.modalController.dismiss();
  }

}
