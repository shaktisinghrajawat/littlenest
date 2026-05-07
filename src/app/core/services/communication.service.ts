import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CommunicationService {

  private BASE_URL = environment.BASE_URL;

  /// FOR PROFILE PIC TO UPDATE IN EVERYWHERE
  private profilePicUpdatedSource = new BehaviorSubject<string | null>(null);
  profilePicUpdated$ = this.profilePicUpdatedSource.asObservable();

  /// FOR LANDING PAGE POSTS NOT TO RELOAD EVERYTIME IF THERE IS NO NEW POST
  posts: any[] = [];
  pageNo = 0;
  totalElements = 0;

  constructor(private http: HttpClient) { }


  updateProfilePic(newPic: string) {
    this.profilePicUpdatedSource.next(newPic);
  }
}
