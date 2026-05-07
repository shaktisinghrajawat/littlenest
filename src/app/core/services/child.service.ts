import { ChildReport, ChildSupervisorMapping } from './../paginationsModel/comman.model';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { CreateChildProfile } from '../paginationsModel/comman.model';
import { Observable } from 'rxjs';

export class CreateChildResponse {
  message!: string;
  childProfile!: CreateChildProfile;
}

@Injectable({
  providedIn: 'root'
})
export class ChildService {

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  createChildProfile(childProfileModel: CreateChildProfile): Observable<CreateChildResponse> {
    return this.http.post<CreateChildResponse>(`${this.BASE_URL}/child/createChildProfile`, childProfileModel);
  }

  addChildSupervisorMapping(childSupervisorMapping: ChildSupervisorMapping) {
    return this.http.post(`${this.BASE_URL}/child/addChildSupervisorMapping`, childSupervisorMapping);
  }

  addChildReport(childRecord: ChildReport, imageFile: File) {
    const formData = new FormData();

    // Add the stringified childRecord to the FormData
    formData.append('childRecord', JSON.stringify(childRecord));

    // Add the image file to the FormData
    if (imageFile) {
      formData.append('imageFile', imageFile);
    }

    return this.http.post<ChildReport>(`${this.BASE_URL}/child/addChildReport`, formData);
  }

  getAllChildrenList(orgId: string) {
    return this.http.get<CreateChildProfile[]>(`${this.BASE_URL}/child/getAllChildrenList?orgId=${orgId}`);
  }


  getChildrenListBySupervisorId(supervisorId: string, orgId: string) {
    return this.http.get<CreateChildProfile[]>(`${this.BASE_URL}/child/getChildrenListBySupervisorId?supervisorId=${supervisorId}&orgId=${orgId}`);
  }

  getChildrenListByGuardianId(guardianId: string, orgId: string) {
    return this.http.get<CreateChildProfile[]>(`${this.BASE_URL}/child/getChildrenListByGuardianId?guardianId=${guardianId}&orgId=${orgId}`);
  }

  getChildProfileBySupervisor(supervisorId: string, orgId: string) {
    return this.http.get<CreateChildProfile[]>(`${this.BASE_URL}/child/getChildProfileBySupervisor/${supervisorId}&orgId=${orgId}`);
  }

  getChildProfileById(id: string, orgId: string) {
    return this.http.get<CreateChildProfile>(`${this.BASE_URL}/child/getChildProfileById?id=${id}&orgId=${orgId}`);
  }

  getRecordChildIdAndDate(childId: string, date: string, orgId: string) {
    return this.http.get<ChildReport[]>(`${this.BASE_URL}/child/getRecordChildIdAndDate?childId=${childId}&date=${date}&orgId=${orgId}`);
  }

  childIdrecordsMonthly(childId: string, month: number, year: number) {
    return this.http.get(`${this.BASE_URL}/child/childIdrecordsMonthly?childId=${childId}&month=${month}&year=${year}`);
  }

  monthlyReportPdf(childId: string, month: number, year: number) {
    return this.http.get(`${this.BASE_URL}/child/monthlyReportPdf?childId=${childId}&year=${year}&month=${month}`, { observe: 'response', responseType: 'blob' });
  }


}
