import { AfterViewInit, Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AlertController, IonContent, LoadingController, Platform, ToastController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { LoginService } from 'src/app/core/services/login.service';
import { MessagingService } from 'src/app/core/services/messaging.service';
import { Message_DTO } from 'src/app/core/paginationsModel/comman.model';
import { Directory, Filesystem } from '@capacitor/filesystem';

@Component({
  selector: 'app-view-message',
  templateUrl: './view-message.component.html',
  styleUrls: ['./view-message.component.scss'],
})
export class ViewMessageComponent implements OnInit, AfterViewInit, OnDestroy {
  senderId: string = '';
  receiverId: string = '';

  @ViewChild(IonContent) private ionContent!: IonContent;
  messageList: any[] = [];
  message_DTO: any = new Message_DTO();
  content: string = '';
  loggedInUser: any;

  selectedFile: File | null = null;
  filePreview: string | ArrayBuffer | null = null;

  private unsubscribe$ = new Subject<void>();
  isSendingMessage: boolean = false;

  constructor(
    private messagingService: MessagingService,
    private loginService: LoginService,
    private activatedRoute: ActivatedRoute,
    private translate: TranslateService,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private platform: Platform,
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.senderId = this.loggedInUser.id;

    this.activatedRoute.paramMap.pipe(takeUntil(this.unsubscribe$)).subscribe((params) => {
      this.receiverId = params.get('id') || '';
      this.loadMessages();
    });
  }

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  scrollToBottom() {
    setTimeout(() => {
      this.ionContent.scrollToBottom(300);
    }, 200);
  }

  refreshMessages(event: any) {
    setTimeout(() => {
      event.target.complete();
      this.loadMessages();
      this.scrollToBottom();
    }, 2000);
  }

  async loadMessages() {
    const loading = await this.showLoading();

    this.messagingService.msglist(this.senderId, this.receiverId, this.loggedInUser.orgId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.messageList = res.map((message) => ({
            ...message,
            isSent: message.sender === this.senderId
          }));
          this.scrollToBottom();
        },
        error: async (err) => {
          await loading.dismiss();
          console.error('Error fetching messages:', err);
        },
        complete: async () => await loading.dismiss()
      });
  }

  selectFile() {
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    fileInput.click();
  }


  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];

    if (!allowedTypes.includes(file.type)) {
      this.presentAlert('Invalid file type. Please select a JPEG, PNG, JPG, or PDF file.');
      return;
    }

    // Check if the file size is less than or equal to 2 MB
    const maxSize = 2 * 1024 * 1024; // 2 MB in bytes
    if (file.size > maxSize) {
      this.presentAlert('File is too large. Please select a file smaller than 2 MB.');
      return;
    }

    this.selectedFile = file;
    this.filePreview = this.isImage(file.name) ? URL.createObjectURL(file) : null;
  }

  removeSelectedFile() {
    this.selectedFile = null;
    this.filePreview = null;
  }

  async sendMessage() {

    if (this.isSendingMessage) {
      return; // Prevent double click
    }

    if (!this.content.trim() && !this.selectedFile) {
      this.presentAlert('Cannot send an empty message.');
      return;
    }

    this.isSendingMessage = true; // Lock the button

    this.message_DTO.orgId = this.loggedInUser.orgId;
    this.message_DTO.receiver = this.receiverId;
    this.message_DTO.sender = this.senderId;
    this.message_DTO.content = this.content.trim();
    this.message_DTO.isSent = true;

    const fileToSend: any = this.selectedFile || new Blob([], { type: 'application/octet-stream' });

    this.messagingService.sendMessageWithFile(this.message_DTO, fileToSend)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (this.isImage(fileToSend.name) || this.isPDF(fileToSend.name)) {
            // If it's an image or PDF, reload the messages from the server
            this.loadMessages();
          } else {
            // If it's just a text message, add it to the list directly
            this.messageList.push({
              sender: this.senderId,
              content: this.content,
              isSent: true,
              timestamp: new Date()
            });
            this.scrollToBottom();
          }

          this.content = '';
          this.removeSelectedFile();
          this.isSendingMessage = false; // Unlock
        },
        error: (err) => {
          console.error('Error sending message:', err);
          this.presentAlert('Failed to send message.');
          this.isSendingMessage = false; // Unlock
        }
      });
  }


  isImage(filename: string): boolean {
    return /\.(jpeg|jpg|png)$/i.test(filename);
  }

  isPDF(filename: string): boolean {
    return /\.pdf$/i.test(filename);
  }


  async downloadChatPDF(base64Data: string, filename: string) {
    const path = `LittleNestMessages/${filename}`;
    const directory = this.platform.is('android') ? Directory.External : Directory.Documents;

    try {
      if (this.platform.is('android')) {
        const permission = await Filesystem.requestPermissions();
        if (permission.publicStorage !== 'granted') {
          this.presentToast('Storage permission denied.');
          return;
        }
      }

      await Filesystem.writeFile({
        path,
        data: base64Data,
        directory,
        recursive: true,
      });

      const message = this.platform.is('android')
        ? `PDF saved in Files app under "LittleNestMessages".`
        : `PDF saved. Open Files app > On My iPhone > LittleNestMessages.`;

      this.presentToast(message);
    } catch (err) {
      console.error('Failed to save PDF:', err);
      this.presentAlert('Failed to save PDF.');
    }
  }

  async presentAlert(message: string) {
    const toast = await this.alertController.create({
      header: 'Alert',
      message: message,
      buttons: ['OK']
    });
    toast.present();
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      position: 'top',
      duration: 2000
    });
    toast.present();
  }

  async showLoading() {
    const loading = await this.loadingController.create({
      message: 'Loading...',
      spinner: 'lines',
    });
    await loading.present();
    return loading;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
