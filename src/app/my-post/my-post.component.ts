import { CommunicationService } from './../core/services/communication.service';
import { Router } from '@angular/router';
import { LoginService } from './../core/services/login.service';
import { PostfeedService } from './../core/services/postfeed.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CommanPaginationModel } from '../core/paginationsModel/comman.model';
import { AlertController, InfiniteScrollCustomEvent, LoadingController, ToastController, ViewWillEnter } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-my-post',
  templateUrl: './my-post.component.html',
  styleUrls: ['./my-post.component.scss'],
})
export class MyPostComponent implements OnInit, ViewWillEnter, OnDestroy {
  posts: any[] = [];
  loggedInUser: any;
  permissions: any[] = [];
  paginationModel: CommanPaginationModel = new CommanPaginationModel();
  totalElements: number = 0;
  isAlertOpen: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private postfeedService: PostfeedService,
    private loginService: LoginService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private translate: TranslateService,
    private communicationService: CommunicationService
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  async ngOnInit() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();
  }

  async ionViewWillEnter() {
    this.loggedInUser = await this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.permissions = await this.loginService.GET_USER_PERMISSIONS_FROM_SESSION_STORAGE();

    if (this.communicationService.posts.length > 0) {
      this.posts = this.communicationService.posts;
      this.totalElements = this.communicationService.totalElements;
      this.paginationModel.pageNo = this.communicationService.pageNo;
    } else {
      this.paginationModel.pageNo = 0;
      this.getAllPostsById(this.loggedInUser.id);
    }
  }

  hasPermission(permissionName: string): boolean {
    return this.permissions.some(permission => permission.permissionName === permissionName);
  }

  async showLoading(message: string = 'Loading...') {
    const loading = await this.loadingController.create({
      message,
      spinner: 'lines',
    });
    await loading.present();
    return loading;
  }

  handleRefresh(event: any) {
    setTimeout(() => {
      this.getAllPostsById(this.loggedInUser.id);
      event.target.complete();
    }, 2000);
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 5000,
      position: 'top',
      color: 'light',
      buttons: [{ text: 'Dismiss', role: 'cancel' }],
    });

    await toast.present();
  }

  onClickAdd() {
    this.router.navigate(['post/add-post']);
  }

  async getAllPostsById(personId: string) {
    const loading = await this.showLoading();

    this.postfeedService.getAllPostByPersonIdAndOrgId(personId, this.loggedInUser.orgId, this.paginationModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.posts = res?.content || [];
          this.totalElements = res?.totalElements || 0;

          // save state
          this.communicationService.posts = this.posts;
          this.communicationService.totalElements = this.totalElements;
          this.communicationService.pageNo = this.paginationModel.pageNo;
        },
        error: async (err: any) => {
          console.error('Error fetching posts:', err);
          this.isAlertOpen = true;
          await loading.dismiss();
        },
        complete: async () => await loading.dismiss(),
      });
  }

  async onIonInfinite(ev: InfiniteScrollCustomEvent) {
    const loading = await this.showLoading('Loading...');

    this.paginationModel.pageNo++;
    this.postfeedService.getAllPostByPersonIdAndOrgId(this.loggedInUser.id, this.loggedInUser.orgId, this.paginationModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res) => {
          await loading.dismiss();
          this.posts = [...this.posts, ...res?.content];

          // save state
          this.communicationService.posts = this.posts;
          this.communicationService.totalElements = this.totalElements;
          this.communicationService.pageNo = this.paginationModel.pageNo;

          if (res?.content?.length < this.paginationModel.pageSize) {
            ev.target.disabled = true;
          }
          ev.target.complete();
        },
        error: async (err: any) => {
          console.error('Error in infinite scroll:', err);
          ev.target.complete();
          await loading.dismiss();
        },
        complete: async () => {
          ev.target.complete();
          await loading.dismiss();
        },
      });
  }

  async deletePost(postId: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirm Delete',
      message: 'Are you sure you want to delete this post?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.postfeedService.DeletePost(postId, this.loggedInUser.orgId)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: () => this.presentToast('Your post has been deleted successfully.'),
                complete: () => this.getAllPostsById(this.loggedInUser.id),
              });
          },
        },
      ],
    });

    await alert.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
