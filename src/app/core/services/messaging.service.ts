import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Message_DTO } from '../paginationsModel/comman.model';

export class MessagePeopleListRes {
  id!:string;
  firstName!:string;
  lastName!:string;
  middleName!:string;
  role!:string;
  userName!:string;
  filename!:string;
  profilePic!:string;
}

export class MessageListRes {
  id!:string;
  orgId!:string;
  sender!:string;
  receiver!:string;
  content!:string;
  isSent!:boolean;
  timestamp!:Date;
  filename!:string;
  fileType!:string;
  fileSize!:string;
  image!:[];
}

@Injectable({
  providedIn: 'root'
})
export class MessagingService {

  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) { }

  messageSend(sendMessage: Message_DTO) {
    return this.http.post(`${this.BASE_URL}/message/messageSend`, sendMessage);
  }

  sendMessageWithFile(message: Message_DTO, file: File) {
    const formData = new FormData();
    formData.append('message', JSON.stringify(message));
    formData.append('imageFile', file);

    return this.http.post(`${this.BASE_URL}/message/messageWithFile`, formData);
  }


  peopleListForMessaging(orgId: string) {
    return this.http.get<MessagePeopleListRes[]>(`${this.BASE_URL}/message/peopleListForMessaging?orgId=${orgId}`);
  }

  getPeopleListBySupervisorId(supervisorId: string, orgId: string) {
    return this.http.get<MessagePeopleListRes[]>(`${this.BASE_URL}/message/getPeopleListBySupervisorId?supervisorId=${supervisorId}&orgId=${orgId}`);
  }

  getPeopleListByGuardianId(guardianId: string, orgId: string) {
    return this.http.get<MessagePeopleListRes[]>(`${this.BASE_URL}/message/getPeopleListByGuardianId?guardianId=${guardianId}&orgId=${orgId}`);
  }

  msglist(senderId: string, receiverId: string, orgId: string) {
    return this.http.get<MessageListRes[]>(`${this.BASE_URL}/message/msglist?senderId=${senderId}&receiverId=${receiverId}&orgId=${orgId}`);
  }

}
