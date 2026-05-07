import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { CreateOwner, CreateSupervisor, ForgotPasswordModel } from '../paginationsModel/comman.model';
import { Preferences } from '@capacitor/preferences';

export class SupervisorCreateResponse {
  msg!: string;
  supervisorProfile!: CreateSupervisor;
}

export class OwnerAndSignUpResponse {
  msg!:string;
  supervisorProfile!:CreateSupervisor;
  organisation!:CreateOwner;
}

export class LoginResponse {
  subscriptionEndDate!:Date;
  userType!:string;
  success!:boolean;
  message!:string;
  userProfile!:any;
  accessToken!:string;
  refreshToken!:string;
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  private LOGGED_IN_USER = "LOGGED_IN_USER";
  private LOGGED_IN_PERMISSIONS = "LOGGED_IN_PERMISSIONS";
  private ACCESS_TOKEN = "accessToken";
  private REFRESH_TOKEN = "refreshToken";

  httpOptions = {
    headers: new HttpHeaders({
      'Content-type': 'application/json',
      'X-CSCAPI-KEY': 'MGZMRlZLbkZ0SmNiOGkxQzBlREFLYjBKdlZZU1BnRmlRbGI3N2lvVg=='
    })
  }

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  refreshAccessToken(refreshToken: string) {
    return this.http.post(`${this.BASE_URL}/userLogin/refresh`, {}, {
      headers: new HttpHeaders({
        'Refresh-Token': refreshToken
      })
    });
  }


  SET_USER_DETAIL_INTO_SESSION_STORAGE(userDetail: any) {
    const currentUser = JSON.stringify(userDetail);
    return Preferences.set({ key: this.LOGGED_IN_USER, value: currentUser });
  }

  async GET_USER_DETAIL_FROM_SESSION_STORAGE() {
    const { value } = await Preferences.get({ key: this.LOGGED_IN_USER });
    return value ? JSON.parse(value) : null;
  }

  REMOVE_USER_DETAIL_FROM_SESSION_STORAGE() {
    return Preferences.remove({ key: this.LOGGED_IN_USER });
  }

  SET_USER_PERMISSIONLIST_INTO_SESSION_STORAGE(permissionList: any) {
    const currentPermissions = JSON.stringify(permissionList);
    return Preferences.set({ key: this.LOGGED_IN_PERMISSIONS, value: currentPermissions });
  }

  async GET_USER_PERMISSIONS_FROM_SESSION_STORAGE() {
    const { value } = await Preferences.get({ key: this.LOGGED_IN_PERMISSIONS });
    return value ? JSON.parse(value) : null;
  }

  REMOVE_USER_PERMISSIONS_FROM_SESSION_STORAGE() {
    return Preferences.remove({ key: this.LOGGED_IN_PERMISSIONS });
  }

  SET_ACCESS_TOKEN_INTO_SESSION_STORAGE(accessToken: string) {
    return Preferences.set({ key: this.ACCESS_TOKEN, value: accessToken });
  }

  async GET_ACCESS_TOKEN_FROM_SESSION_STORAGE() {
    const { value } = await Preferences.get({ key: this.ACCESS_TOKEN });
    return value || null;
  }

  REMOVE_ACCESS_TOKEN_FROM_SESSION_STORAGE() {
    return Preferences.remove({ key: this.ACCESS_TOKEN });
  }

  SET_REFRESH_TOKEN_INTO_SESSION_STORAGE(refreshToken: string) {
    return Preferences.set({ key: this.REFRESH_TOKEN, value: refreshToken });
  }

  async GET_REFRESH_TOKEN_FROM_SESSION_STORAGE() {
    const { value } = await Preferences.get({ key: this.REFRESH_TOKEN });
    return value || null;
  }

  REMOVE_REFRESH_TOKEN_FROM_SESSION_STORAGE() {
    return Preferences.remove({ key: this.REFRESH_TOKEN });
  }


  //// LOGIN REQUEST  

  loginRequest(loginDetail: any) {
    return this.http.post<LoginResponse>(`${this.BASE_URL}/userLogin/login`, loginDetail);
  }

  //// OWNER AND SUPERVISOR PROFILE CREATION API
  createOwnerProfile(ownerModel: CreateOwner) {
    return this.http.post<OwnerAndSignUpResponse>(`${this.BASE_URL}/supervisor/createOwnerProfile`, ownerModel);
  }

  createSupervisorProfile(supervisorModel: CreateSupervisor) {
    return this.http.post<SupervisorCreateResponse>(`${this.BASE_URL}/supervisor/createSupervisorProfile`, supervisorModel);
  }

  updateSupervisorProfile(supervisorModel: CreateSupervisor) {
    return this.http.put<SupervisorCreateResponse>(`${this.BASE_URL}/supervisor/updateSupervisorProfile`, supervisorModel);
  }

  getSupervisorProfileById(supervisorId: string, orgId: string) {
    return this.http.get<CreateSupervisor>(`${this.BASE_URL}/supervisor/getSupervisorProfileById?supervisorId=${supervisorId}&orgId=${orgId}`);
  }

  supervisorListForDropDown(orgId: string) {
    return this.http.get(`${this.BASE_URL}/supervisor/supervisorListForDropDown?orgId=${orgId}`);
  }


  /// FORGOT PASSWORD AND CHNAGE PASSWORD API

  sendOtpForForgotePassword(emailId: string, userName: string) {
    return this.http.get(`${this.BASE_URL}/supervisor/sendOtpForForgotePassword?emailId=${emailId}&userName=${userName}`);
  }

  sendOtpForChangePassword(emailId: string, userName: string) {
    return this.http.get(`${this.BASE_URL}/supervisor/sendOtpForChangePassword?emailId=${emailId}&userName=${userName}`);
  }

  forgotPassword(forgotPassword: ForgotPasswordModel) {
    return this.http.post(`${this.BASE_URL}/supervisor/forgotPassword`, forgotPassword);
  }

  changePassword(changePassword: ForgotPasswordModel, otpType: string) {
    return this.http.post(`${this.BASE_URL}/supervisor/changePassword?type=${otpType}`, changePassword);
  }

  changeUserName(id: string, userName: string) {
    return this.http.post(`${this.BASE_URL}/userLogin/changeUserName?id=${id}&userName=${userName}`, {});
  }

  forgotUserName(emailId: string) {
    return this.http.get(`${this.BASE_URL}/userLogin/forgotUserName?emailId=${emailId}`);
  }


  /// VERIFY PASSWORD REQUEST 
  verifyPassword(username: string, password: string) {
    return this.http.post(`${this.BASE_URL}/supervisor/verifyPassword?username=${username}&password=${password}`, {});
  }

  /// COUNTRIES AND STATES AND CITIES API

  public getCountries() {
    return this.http.get('https://api.countrystatecity.in/v1/countries',
      { headers: this.httpOptions.headers });
  }

  public getStates(countryIso: string) {
    return this.http.get(`https://api.countrystatecity.in/v1/countries/${countryIso}/states`,
      { headers: this.httpOptions.headers });
  }

  public getCity(countryIso: string, stateIso: string) {
    return this.http.get(`https://api.countrystatecity.in/v1/countries/${countryIso}/states/${stateIso}/cities`,
      { headers: this.httpOptions.headers });
  }

}
