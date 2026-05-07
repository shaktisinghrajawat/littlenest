import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

export class PermissionResponse {
  id!:string;
  permissionName!:string;
  permissionDescription!:string;
}

@Injectable({
  providedIn: 'root'
})
export class MetadataService {

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  getPermissionListByRoleName(roleName: string) {
    return this.http.get<PermissionResponse>(`${this.BASE_URL}/metadata/getPermissionListByRoleName?roleName=${roleName}`);
  }


}
