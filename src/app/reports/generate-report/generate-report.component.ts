import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController, ToastController, Platform, AlertController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { ChildService } from 'src/app/core/services/child.service';
import { FileOpener } from '@awesome-cordova-plugins/file-opener/ngx';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-generate-report',
  templateUrl: './generate-report.component.html',
  styleUrls: ['./generate-report.component.scss'],
  providers: [FileOpener],
})
export class GenerateReportComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  childId: string = '';
  date = new Date();
  currentlyYearMonth = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  currentMonthIndex = new Date().getMonth();
  filteredMonths = this.currentlyYearMonth.slice(0, this.currentMonthIndex + 1);

  constructor(
    private childService: ChildService,
    private activatedRoute: ActivatedRoute,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private translate: TranslateService,
    private fileOpener: FileOpener,
    private platform: Platform,
    private alertController:AlertController
  ) {
    const lang = localStorage.getItem('language') || 'en';
    this.translate.use(lang);
  }

  ngOnInit() {
    this.activatedRoute.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        this.childId = params.get('id') || '';
      });
  }

  async generateMonthlyPDF(index: number) {
    const loading = await this.loadingController.create({
      message: 'Generating PDF...',
      spinner: 'lines',
    });
    await loading.present();
  
    this.childService
      .monthlyReportPdf(this.childId, index + 1, this.date.getFullYear())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res: any) => {
          await this.downloadPDF(res.body, `${this.childId}_report_${index + 1}.pdf`);
          await loading.dismiss();
        },
        error: async (err) => {
          console.error('Error generating monthly PDF:', err);
          await loading.dismiss();
          this.presentAlert('Failed to generate PDF.');
        },
      });
  }
  
  async downloadPDF(blobData: Blob, filename: string) {
    const base64Data = await this.blobToBase64(blobData);
    const path = `LittleNestReports/${filename}`;
  
    try {
      const permission = await Filesystem.requestPermissions();
      if (permission.publicStorage !== 'granted') {
        this.presentAlert('Storage permission denied.');
        return;
      }
      const directory = this.platform.is('android') ? Directory.External : Directory.Documents;

      const result = await Filesystem.writeFile({
        path,
        data: base64Data,
        directory,
        recursive: true,
      });
  
      const message = this.platform.is('android')
        ? `Monthly report saved. Check in your Files app under "LittleNestReports".`
        : `Monthly report saved. Open the Files app > On My iPhone > LittleNestReports.`;
  
      this.presentToast(message, 'success');
    } catch (err) {
      console.error('Filesystem write error:', err);
      this.presentAlert('Failed to save file.');
    }
  }
  
   
  blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result?.toString().split(',')[1];
        if (base64data) resolve(base64data);
        else reject('Conversion failed');
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  

  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 5000,
      color,
      position: 'top',
    });
    toast.present();
  }

  async presentAlert(message: string) {
    const toast = await this.alertController.create({
      header:'Alert',
      message:message,
      buttons:['OK']
    });
    toast.present();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
