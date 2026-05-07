import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { CreateParentProfile } from '../paginationsModel/comman.model';

export class CreateParentRes {
  msg!: string;
  parentsProfile!: CreateParentProfile;
}

@Injectable({
  providedIn: 'root'
})
export class ParentsService {

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  guardianSessionStorage(name: string, details: any): void {
    sessionStorage.setItem(name, JSON.stringify(details));
  }

  getGuardianSessionStorage(name: string): any {
    const details = sessionStorage.getItem(name);
    return details ? JSON.parse(details) : null;
  }

  removeGuardianSessionStorage(name: string): void {
    sessionStorage.removeItem(name);
  }

  createParentProfile(createParentProfile: CreateParentProfile) {
    return this.http.post<CreateParentRes>(`${this.BASE_URL}/parents/createParentProfile`, createParentProfile)
  }

  updateParentProfile(createParentProfile: CreateParentProfile) {
    return this.http.put<CreateParentRes>(`${this.BASE_URL}/parents/updateParentProfile`, createParentProfile)
  }

  getParentProfile(id: string, orgId: string) {
    return this.http.get<CreateParentProfile>(`${this.BASE_URL}/parents/getParentProfile/${id}?orgId=${orgId}`);
  }


}
