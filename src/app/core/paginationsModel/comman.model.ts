export class LoginModel {
    userName: string = '';
    password: string = '';
}

export class CommanPaginationModel {
    pageNo: number = 0;
    pageSize: number = 10;
    sortBy: string = 'id';
    sortDirection: string = 'desc';
}

export class AddNewNotification {
    id: string = '';
    title: string = '';
    type: string = '';
    formId: string = '';
    toId: string = '';
    createDate: Date = new Date();
    content: {} = {};
    orgId:string='';
}

export class CreateOwner {
    ownerFirstName: string = '';
    ownerLastName: string = '';
    ownerMiddleName: string = '';
    organisationName: string = '';
    addressLine1: string = '';
    state: string = '';
    country: string = '';
    pincode: string = '';
    emailId: string = '';
    contactNo: string = '';
    password: string = '';
    maxNoOfChild:number=0;
    province: string = '';
    countryCodeSTD: string = '';
    trial: boolean = false;
}

export class CreateSupervisor {
    id!: string;
    userName:string='';
    firstName: string = '';
    lastName: string = '';
    middleName: string = '';
    role: string = '';
    orgName: string = '';
    orgId: string = '';
    contactNo: string = '';
    dob: Date = new Date();
    emailId: string = '';
    password!:string;
    address: Address = new Address();
    filename: string = '';
    fileType: string = '';
    fileSize: string = '';
    profilePic: string = '';
    agreementAccepted: boolean = false;
}

export class Address {
    firstLine: string = '';
    dist: string = '';
    state: string = '';
    country: string = '';
    pin: string = '';
}


export class CreatePost {
    id!: string;
    orgId:string = '';
    title:string = '';
    description: string = '';
    firstName: string = '';
    lastName: string = '';
    middleName: string = '';
    postedById: string = '';
    date: Date = new Date();
    postedByPic: string = '';
    filename: string = '';
    fileType: string = '';
    fileSize: string = '';
    image!: [];
}

export class POST_DTO {
    orgId: string = ' ';
    title: string = '';
    description: string = '';
    firstName: string = '';
    lastName: string = '';
    middleName: string = '';
    postedById: string = '';
}

export class CreateParentProfile {
    id!: string;
    userName: string = '';
    firstName: string = ' ';
    lastName: string = ' ';
    middleName: string = ' ';
    role: string = ' ';
    relation: string = ' ';
    occupation: string = ' ';
    orgId: string = '';
    orgName: string = '';
    contactNo: string = ' ';
    emailId: string = ' ';
    password!:string;
    address: Address = new Address();
    filename: string = '';
    fileType: string = '';
    fileSize: string = '';
    profilePic: string = '';
    agreementAccepted = false;
}


export class CreateChildProfile {
    id!: string;
    orgId: string = '';
    firstName: string = '';
    lastName: string = '';
    middleName: string = '';
    role: string = '';
    primaryGuardianId: string = '';
    secondaryGuardianId: string = '';
    primaryGuardianContactNo: string = '';
    secondaryGuardianContactNo: string = '';
    dob: Date = new Date();
    childOtherPermission: ChildOtherPermission = new ChildOtherPermission();
    filename: string = '';
    fileType: string = '';
    fileSize: string = '';
    profilePic: string = '';
    supervisorId: string = '';
}

export class ChildOtherPermission {
    allergyDesc: string = '';
    photoDesc: string = '';
    foodDesc: string = '';
    otherPermissionDesc: string = '';
    allergy: boolean = false;
    photoAllowed: boolean = false;
    foodAllergy: boolean = false;
    otherPermission: boolean = false;
}

export class ChildSupervisorMapping {
    id!: string;
    childId: string = ' ';
    orgId: string = '';
    supervisorId: string = ' ';
    primaryGuardianId: string = ' ';
    secondaryGuardianId: string = ' ';
}

export class ChildReport {
    id!: string;
    orgId: string = '';
    imageFile!:[];
    emotionExpression: string = ' ';
    lunch: string = ' ';
    napHours: number = 0;
    napMinutes: number = 0;
    diaperingWet: string = ' ';
    diaperingBM: string = ' ';
    snack: string = ' ';
    childId: string = ' ';
    childFirstName: string = ' ';
    childLastName: string = ' ';
    childMiddleName: string = ' ';
    supervisorId: string = ' ';
    supervisorFirstName: string = ' ';
    supervisorLastName: string = ' ';
    supervisorMiddleName: string = ' ';
    date: Date = new Date();
}


export class Message_DTO {
    id!: string;
    orgId: string = '';
    sender: string = '';
    receiver: string = '';
    content: string = '';
    isSent: boolean = true;
}


export class CheckInModel {
    id!: string;
    orgId: string = '';
    firstName: string = ' ';
    lastName: string = ' ';
    middleName: string = ' ';
    childId: string = ' ';
    primaryGaurdianId: string = ' ';
    secondaryGaurdianId: string = ' ';
    updateById: string = ' ';
    date: Date = new Date();
    checkInTime: Date = new Date();
    checkOutTime: Date = new Date();
    checkInStatus: boolean = true;
    status: string = '';
}

export class CheckOutModel {
    checkInId: string = '';
    checkInStatus: boolean = true;
    orgId: string = '';
}

export class ForgotPasswordModel {
    emailId: string = '';
    userName: string = '';
    otp: string = '';
    password: string = '';
    confirmPassword: string = '';
}


export class AddDocument {
    id!: string;
    type: string = ' ';
    title: string = ' ';
    subTitle: string = ' ';
    content: string = ' ';
    version: number = 0;
    status: string = ' ';
    updatedAt: Date = new Date();
}

export class PeopleAndLegalDocument {
    id!: string;
    userAgreementId: string = ' ';
    privacyPolicyId: string = ' ';
    userAgreement: string = ' ';
    privacyPolice: string = ' ';
    date: Date = new Date();
    status: string = ' ';
    orgId: string = ' ';
    userId: string = ' ';
    username: string = ' ';
}