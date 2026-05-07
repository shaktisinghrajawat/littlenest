import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { CreateChildProfile } from 'src/app/core/paginationsModel/comman.model';
import { ChildService } from 'src/app/core/services/child.service';
import { LoginService } from 'src/app/core/services/login.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-add-child-by-guar',
  templateUrl: './add-child-by-guar.component.html',
  styleUrls: ['./add-child-by-guar.component.scss'],
})
export class AddChildByGuarComponent implements OnInit {

  createChildForm!: FormGroup;

  supervisorListSubscription!: Subscription;
  childrenProfileSubscription!: Subscription;
  supervisorList: any[] = [];

  base64Image: string = '';
  childrenProfile: CreateChildProfile = new CreateChildProfile();

  guardianLogin: any;

  constructor(
    private loginService: LoginService,
    private fb: FormBuilder,
    private childService: ChildService,
    private datePipe: DatePipe,
    private location: Location,
  ) {
    this.createChildForm = this.fb.group({
      firstName: ['', [Validators.required]],
      middleName: [''],
      lastName: ['', [Validators.required]],
      dob: ['', [Validators.required]],
      pic: [''],
      supervisor: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.guardianLogin = this.loginService.GET_USER_DETAIL_FROM_SESSION_STORAGE();
    this.getSupervisorList();
  }

  getSupervisorList() {
    this.supervisorListSubscription = this.loginService.supervisorListForDropDown(this.guardianLogin.orgId).subscribe({
      next: (res: any) => {
        this.supervisorList = res;
      }, complete: () => {
        this.supervisorListSubscription && this.supervisorListSubscription.unsubscribe();
      }
    });
  }

  onFileSelected(event: any, type: string) {
    const file: any = event.target.files[0];
    const reader = new FileReader();

    if (file) {
      let fileSize: number = file.size;
      this.childrenProfile.fileSize = fileSize.toString();
      this.childrenProfile.filename = file.name,
        this.childrenProfile.fileType = file.type,
        reader.onload = () => {
          this.base64Image = reader.result as string;
          this.childrenProfile.profilePic = this.base64Image;
        }
      reader.readAsDataURL(file);
    }
  }

  submit() {
    if (this.createChildForm.valid) {

      this.childrenProfile.firstName = this.createChildForm.get('firstName')?.value;
      this.childrenProfile.middleName = this.createChildForm.get('middleName')?.value;
      this.childrenProfile.lastName = this.createChildForm.get('lastName')?.value;
      let dobTransform: any = this.datePipe.transform(this.createChildForm.get('dob')?.value, "yyyy-MM-dd");
      this.childrenProfile.dob = dobTransform;
      this.childrenProfile.role = "";

      this.childrenProfile.supervisorId = this.createChildForm.get('supervisor')?.value;

      if (this.guardianLogin.relation == "Primary Guardian") {
        this.childrenProfile.primaryGuardianId = this.guardianLogin.id;
        this.childrenProfile.primaryGuardianContactNo = this.guardianLogin.contactNo;
      } else {
        this.childrenProfile.secondaryGuardianId = this.guardianLogin.id;
        this.childrenProfile.secondaryGuardianContactNo = this.guardianLogin.contactNo;
      }

      this.childrenProfileSubscription = this.childService.createChildProfile(this.childrenProfile).subscribe({
        next: (res: any) => {
          // console.log(res);
        }, complete: () => {
          this.childrenProfileSubscription && this.childrenProfileSubscription.unsubscribe();
          this.createChildForm.reset();
        }
      });

    } else {
      this.createChildForm.markAllAsTouched();
    }
  }

  backButton() {
    this.location.back();
  }

  ngOnDestroy(): void {
    this.supervisorListSubscription && this.supervisorListSubscription.unsubscribe();
    this.childrenProfileSubscription && this.childrenProfileSubscription.unsubscribe();
  }

}
