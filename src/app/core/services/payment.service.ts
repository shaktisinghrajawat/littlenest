import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  extendOrgSubscriptionDate(userName: string, numOfChild: string, numOfDays: number) {
    return this.http.post(`${this.BASE_URL}/payment/extendOrgSubscriptionDate?userName=${userName}&numOfChild=${numOfChild}&numOfDays=${numOfDays}`, {});
  }

  PaymentRequestForOrgSubscription(subscriptionPlanId: string, userName: string, password: string, contactNo: string, referenceNo: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return this.http.post(
      `${this.BASE_URL}/payment/PaymentRequestForOrgSubscription`,
      formData,
      {
        params: new HttpParams()
          .set("subscriptionPlanId", subscriptionPlanId)
          .set("userName", userName)
          .set("password", password)
          .set("contactNo", contactNo)
          .set("referenceNo", referenceNo)
      }
    )
  }

  selectSubscriptionPlan(planId: string, userName: string, password: string) {
    return this.http.post(`${this.BASE_URL}/payment/selectSubscriptionPlan?planId=${planId}&userName=${userName}&password=${password}`, {});
  }

  getAllSubscriptionPlanList() {
    return this.http.get(`${this.BASE_URL}/payment/getAllSubscriptionPlanList`);
  }

}
