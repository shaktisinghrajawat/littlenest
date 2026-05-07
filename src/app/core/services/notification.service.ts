import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { AddNewNotification, CommanPaginationModel } from '../paginationsModel/comman.model';
import { PushNotifications } from '@capacitor/push-notifications';

export interface PaginatedResponse<T> {
  content: T[];           // List of items on the current page
  totalElements: number;  // Total number of items
  totalPages: number;     // Total number of pages
  size: number;           // Size of the page
  number: number;         // Current page number (0-based)
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  notifications: any[] = [];
  pageNo = 0;
  totalElements = 0;
  private BASE_URL = environment.BASE_URL;

  constructor(private http: HttpClient) {
  }

  // Fetch notifications for the logged-in user
  getNotificationByEmpId(person_id: string, orgId: string, paginationModel: CommanPaginationModel) {
    return this.http.post<PaginatedResponse<AddNewNotification>>(`${this.BASE_URL}/notification/getNotificationByEmpId?person_id=${person_id}&orgid=${orgId}`, paginationModel);
  }

  // Add a new notification
  addNewNotification(addNotificationModel: AddNewNotification) {
    return this.http.post(`${this.BASE_URL}/notification/addNewNotification`, addNotificationModel);
  }

  // Request push notification permissions
  async requestNotificationPermission() {
    const permission = await PushNotifications.requestPermissions();

    if (permission.receive === 'granted') {
      console.log("✅ Notifications permission granted");
      this.registerForPushNotifications();
    } else {
      console.log("❌ Notifications permission denied");
    }
  }

  // Register for push notifications
  async registerForPushNotifications() {
    PushNotifications.register();

    // Listen for new push notifications
    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      console.log('📩 Push Notification Received:', notification);
      alert(`New Notification: ${notification.title} - ${notification.body}`);
    });

    // Handle notification tap action
    PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
      console.log('📲 User clicked the notification:', notification);
    });
  }

}
