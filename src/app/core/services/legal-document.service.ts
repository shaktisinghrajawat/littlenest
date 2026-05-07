import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { AddDocument, PeopleAndLegalDocument } from '../paginationsModel/comman.model';

@Injectable({
  providedIn: 'root'
})
export class LegalDocumentService {

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  addDocument(addDocument: AddDocument) {
    return this.http.post(`${this.BASE_URL}/legalDocuments/addDocument`, addDocument);
  }

  PeopleAndLegalDocumentMapping(peopleAndLegalDocument: PeopleAndLegalDocument) {
    return this.http.post(`${this.BASE_URL}/legalDocuments/PeopleAndLegalDocumentMapping`, peopleAndLegalDocument);

  }

  getUserAgreement() {
    return this.http.get(`${this.BASE_URL}/legalDocuments/getUserAgreement`);
  }

  getUserAgreementByUserId(userId: string, orgId: string) {
    return this.http.get(`${this.BASE_URL}/legalDocuments/getUserAgreementByUserId?userId=${userId}&orgId=${orgId}`);
  }

  getPrivacyPolicy() {
    return this.http.get(`${this.BASE_URL}/legalDocuments/getPrivacyPolicy`);
  }

}
