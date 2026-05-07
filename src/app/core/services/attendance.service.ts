import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { CheckInModel, CheckOutModel } from '../paginationsModel/comman.model';

export class CheckOutResponse {
  message!:string;
}

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  CheckIn(attendanceModel: CheckInModel) {
    return this.http.post<CheckInModel[]>(`${this.BASE_URL}/attendance/CheckIn`, attendanceModel)
  }

  CheckOut(attendanceModel: CheckOutModel) {
    return this.http.post<CheckOutResponse>(`${this.BASE_URL}/attendance/CheckOut`, attendanceModel)
  }

  getAttendanceByDate(date: string,orgId:string) {
    return this.http.get<CheckInModel[]>(`${this.BASE_URL}/attendance/getAttendanceByDate?date=${date}&orgId=${orgId}`)
  }

  getAttendanceByDateAndSupervisorId(date: string, supervisorId: string,orgId:string) {
    return this.http.get<CheckInModel[]>(`${this.BASE_URL}/attendance/getAttendanceByDateAndSupervisorId?date=${date}&supervisorId=${supervisorId}&orgId=${orgId}`)
  }

  getAttendanceByDateAndGuardianId(date: string, guardianId: string,orgId:string) {
    return this.http.get<CheckInModel[]>(`${this.BASE_URL}/attendance/getAttendanceByDateAndGuardianId?date=${date}&guardianId=${guardianId}&orgId=${orgId}`)
  }

}
