import { LightningElement, track, wire } from 'lwc';
    import fetchDepartments from '@salesforce/apex/fetchCourses.fetchDepartments';
    import fetchStudents from '@salesforce/apex/fetchCourses.fetchStudents';
    import fetchCourses from '@salesforce/apex/fetchCourses.fetchCourses';
    import getPersonalDetailStatus from '@salesforce/apex/EnrollmentService.getPersonalDetailStatus';
    import createEnrollment from '@salesforce/apex/EnrollmentService.createEnrollment';
    import Faculty from '@salesforce/apex/fetchCourses.Faculty';
    import Department from '@salesforce/apex/fetchCourses.Department';
    import Payment from '@salesforce/apex/fetchCourses.Payment';
    import Enrollement from '@salesforce/apex/fetchCourses.Enrollement';

    import { createRecord } from 'lightning/uiRecordApi';
    import Icon_Image from '@salesforce/resourceUrl/Icon_Image';
    import Gear_Icon from '@salesforce/resourceUrl/Gear_Icon';
    import Drop_Down from '@salesforce/resourceUrl/Drop_Down';
    import { ShowToastEvent } from 'lightning/platformShowToastEvent';
    import applyDynamicFilter from '@salesforce/apex/fetchCourses.applyDynamicFilter';

    export default class ModalDemoInLWC extends LightningElement {


        @track activeTab = 'Faculty__c';
        firstName;
        lastName;
        dateOfBirth;
        experience;
        email;
        mobileNo;
        emergencyNo;
          @track address = {
            street: '',
            city: '',
            province: '',
            postalCode: '',
            country: '',
        };
        @track isShowDepartment = false;
        @track isShowFaculty = false;
        @track isShowPayment = false;
        @track isShowEnrollement = false;
        departmentName;
        recordType = "CMS Application";
        recordDescription = "In this application we will provide the solution and management for your organization";
        department='';
        studentId='';
        @track columns=[];
        @track data=[] ;
        @track rules=[];
        @track studentName = '';
        @track exemptionStatus = '';
        @track amount = 0;
        @track feesStatus = '';
        @track isAmountDisabled = false;

        studentId='';
        courseId='';
        statusId='';
        enrollementDate = this.getTodayAsString();
getTodayAsString() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`; 
}



        @track optionDepartments=[{
            label: '--None--',
            value: '--None--'
        }];
         @track optionStudents=[{
            label: '--None--',
            value: '--None--'
        }];
         @track optionCourses=[{
            label: '--None--',
            value: '--None--'
        }];

        @track optionStatus=[
            {
                 label: '--None--',
                  value: '--None--'
            },
            {
                label:'In Draft',
                 value:'In Draft'
            },
            {
                label:'In Progress',
                value:'In Progress'
             },
             {
                label:'Completed',
                value:'Completed'      
            }
        ]

        @wire(fetchDepartments)
wiredDepartments({ error, data }) {
    if (data) {
        
        for (let i = 0; i < data.length; i++) {
            this.optionDepartments.push({
                label: data[i].Name,
                value: data[i].Id
            });
        }

    } else if (error) {
        console.log(error);
    }
}

        @wire(fetchStudents)
       wiredStudents({ error, data }) {
           if (data) {
               for (let i = 0; i < data.length; i++) {
            this.optionStudents.push({
                       label: data[i].Name,
                       value: data[i].Id
                   });
               }

           } else if (error) {
               console.log(error);
           }
       }   
       
               @wire(fetchCourses)
wiredCourses({ error, data }) {
    if (data) {
       
        for (let i = 0; i < data.length; i++) {
            this.optionCourses.push({
                label: data[i].Name,
                value: data[i].Id
            });
        }

    } else if (error) {
        console.log(error);
    }
}

        // store filters per object api name, for example: 'Faculty__c'
        appliedFiltersByTab = {};
        get getIconUrl() {

            return Icon_Image;
        }

        get getGearIconUrl() {

            return Gear_Icon;
        }

        get getDropIconUrl() {

            return Drop_Down;
        }


        handleFirstNameChange(event) {
            this.firstName = event.target.value;
        }

        handleLastNameChange(event) {
            this.lastName = event.target.value;
        }
        handleDOB(event) {
            this.dateOfBirth = event.target.value;
        }

        handleExperience(event) {
            this.experience = event.target.value;
        }

        handleEmailChange(event) {
            this.email = event.target.value;
        }

        handleMobileChange(event) {
            this.mobileNo = event.target.value;
        }

        anchorCall(e) {
            e.preventDefault();

        }

        handleEmergencyChange(event) {
            this.emergencyNo = event.target.value;
        }

        showFacultyBox() {
            this.isShowFaculty = true;
            this.isShowDepartment = false;
             this.isShowPayment =false;
        }
        showDepartmentBox() {
            this.isShowDepartment = true;
            this.isShowFaculty = false;
             this.isShowPayment =false;
        }
        showPaymentBox()
        {
            this.isShowPayment =true;
            this.isShowFaculty = false;
            this.isShowDepartment = false;

        }
        showEnrollementBox()
        {
            this.isShowEnrollement =true;
            this.isShowPayment =false;
            this.isShowFaculty = false;
            this.isShowDepartment = false;  
            console.log("enrollement called");
        }
        

        hideFacultyBox() {
            this.isShowFaculty = false;
            this.firstName = '';
            this.lastName = '';
            this.dateOfBirth = '';
            this.experience = '';
            this.email = '';
            this.mobileNo = '';
            this.emergencyNo = '';
            this.department = '';
            this.address.street = '';
            this.address.city = '';
            this.address.province = '';
            this.address.postalCode = '';
            this.address.country = '';

        }
        hideDepartmentBox() {
            this.isShowDepartment = false;
            this.departmentName = '';
        }
        hidePaymentBox()
        {
            this.isShowPayment =false;
        }
        hideEnrollementBox()
        {
            this.isShowEnrollement =false;
             this.studentId = '';            
            this.courseId = '';
            this.statusId = '';
          
        }



        //enrollement data
        handleStudentChange(event)
        {
            this.studentId = event.target.value;
        }
        handleCourseChange(event)
        {
            this.courseId = event.target.value;
        }
        handleStatusChange(event)
        {
            this.statusId = event.target.value;
        }
        







        countrySelected=true;

        _country = '--None--';
        countryProvinceMap = {
            US: [{
                    label: 'California',
                    value: 'CA'
                },
                {
                    label: 'Texas',
                    value: 'TX'
                },
                {
                    label: 'Washington',
                    value: 'WA'
                },
            ],
            CN: [{
                    label: 'GuangDong',
                    value: 'GD'
                },
                {
                    label: 'GuangXi',
                    value: 'GX'
                },
                {
                    label: 'Sichuan',
                    value: 'SC'
                },
            ],
            VA: [],
            IN: [{
                    label: 'Karnataka',
                    value: 'KA'
                },
                {
                    label: 'Tamil Nadu',
                    value: 'TN'
                },
                {
                    label: 'Maharashtra',
                    value: 'MH'
                },
                {
                    label: 'Kerala',
                    value: 'KL'
                },
                {
                    label: 'Andhra Pradesh',
                    value: 'AP'
                },
                {
                    label: 'Rajasthan',
                    value: 'RJ'
                },
                {
                    label: 'Gujarat',
                    value: 'GJ'
                },
                {
                    label: 'Uttar Pradesh',
                    value: 'UP'
                },
                {
                    label: 'Madhya Pradesh',
                    value: 'MP'
                },
                {
                    label: 'West Bengal',
                    value: 'WB'
                },
                {
                    label: 'Uttarakhand',
                    value: 'UK'
                },
                {
                    label: 'Odisha',
                    value: 'OD'
                },
                {
                    label: 'Telangana',
                    value: 'TG'
                },
                {
                    label: 'Punjab',
                    value: 'PB'
                },
                {
                    label: 'Haryana',
                    value: 'HR'
                },
                {
                    label: 'Jammu and Kashmir',
                    value: 'JK'
                },

            ]
        };

        

        countryOptions = [{
                label: 'United States',
                value: 'US'
            },
            {
                label: 'China',
                value: 'CN'
            },
            {
                label: 'Vatican',
                value: 'VA'
            },
            {
                label: 'India',
                value: 'IN'
            }
        ];

        get getProvinceOptions() {
            return this.countryProvinceMap[this._country];
        }
        get getCountryOptions() {
            
            return this.countryOptions;
        }

        
        handleDepartmentChange(event) {
            this.department = event.target.value;
        }

        handleStreetChange(event) {
             this.address.street = event.target.value;
          }

         handleCityChange(event) {
             this.address.city = event.target.value;
         }

         handleCountryChange(event) {
            console.log("Country changes is clled"+ event.target.value);
            
             this.address.country = event.target.value;
             this._country = event.target.value; // to refresh province options
             this.countrySelected=false;
           

         }

         handleProvinceChange(event) {
             this.address.province = event.target.value;
         }

         handlePostalCodeChange(event) {
               this.address.postalCode = event.target.value;
         }

        
        handleDepartmentNameChange(event) {
            this.departmentName = event.target.value;
        }
        getCountrySelected() {
            return this.countrySelected;
        }

        showSuccessToast(messages, variants){
        const evt = new ShowToastEvent({
        label: 'Notification',
        message: messages,
        variant:variants ,
        mode: 'dismissable'
    });
    this.dispatchEvent(evt);
    }
createFacultyRecord() {

    console.log("Saved of faculty is called");
  

const fields = {
    Name: `${this.firstName} ${this.lastName}`,
    Date_of_Birth__c: this.dateOfBirth,
    Experience__c: this.experience,
    Email__c: this.email,
    Mobile_No__c: this.mobileNo,
    Emergency_Contact_No__c: this.emergencyNo,
    Department__c: this.department,
    Street__c: this.address.street,
    City__c: this.address.city,
    State__c: this.address.province,
    Postal_Code__c: this.address.postalCode,
    Country__c: this.address.country
    
};
    const recordInput = { apiName: 'Faculty__c', fields };

    createRecord(recordInput)
        .then(result => {
            console.log('Faculty record created', result);
            this.isShowFaculty = false;
            this.showSuccessToast('Faculty record created', 'success');
            this.firstName = '';
            this.lastName = '';
            this.dateOfBirth = '';
            this.experience = '';
            this.email = '';
            this.mobileNo = '';
            this.emergencyNo = '';
            this.department = '';
            this.address.street = '';
            this.address.city = '';
            this.address.province = '';
            this.address.postalCode = '';
            this.address.country = '';
            this.loadDataForActiveTab();
            
        })
        .catch(error => {
            this.showSuccessToast('Error creating faculty', 'error');
            console.error('Error creating faculty', JSON.stringify(error));
        });
}


    

        createDepartmentRecord() {
            const fileds = {
                'Name': this.departmentName
            };
            const recordInput = {
                apiName: 'Department__c',
                fields: fileds
            };
            createRecord(recordInput).then(result => {
                console.log('result' + result);
                this.isShowDepartment = false;
                this.showSuccessToast('Department record created', 'success');
                this.departmentName = '';
                this.loadDataForActiveTab();

            }).catch(error => {
                this.showSuccessToast('Error creating department', 'error');
                console.log("error block");
                console.log('error' + error);
                console.log(error.message);
            });
        }

        createEnrollementRecord() {
            const today = new Date();
            const dayOfMonth = today.getDate();
            const monthIndex = today.getMonth();
        
            // March only (monthIndex 2)
            if (monthIndex !== 2 || dayOfMonth < 1 || dayOfMonth > 30) {
                this.showSuccessToast(
                    'Enrollment for this period is closed. You can create a new enrollment only between 1st and 30th March.',
                    'warning'
                );
                return;
            }
        
            if (!this.studentId || !this.courseId) {
                this.showSuccessToast('Please select a student and course before creating enrollment.', 'warning');
                return;
            }
        
            getPersonalDetailStatus({ studentId: this.studentId })
                .then(status => {
                    if (status !== 'Completed' && status !== 'In Progress') {
                        // Show toast immediately and reject promise with message
                        
                        return Promise.reject(new Error('Incomplete personal details or fees.'));
                    }
        
                    const enrollmentStatus = status === 'Completed' ? 'Completed' : 'In Progress';
        
                    return createEnrollment({
                        studentId: this.studentId,
                        courseId: this.courseId,
                        enrollmentDate: this.enrollementDate,
                        statusText: enrollmentStatus
                    });
                })
                .then(result => {
                    console.log('Enrollment record created', result);
                    this.isShowEnrollement = false;
                    this.showSuccessToast('Enrollment record created', 'success');
                    this.studentId = '';
                    this.courseId = '';
                    this.statusId = '';
                    this.enrollementDate = this.getTodayAsString();
                    this.loadDataForActiveTab();
                })
                .catch(error => {
                    // If error.message exists, show it; else fallback message
                    const message = error && error.message ? error.message : 'Error creating enrollment';
                    this.showSuccessToast(message, 'error');
                    console.error('Error creating enrollment', JSON.stringify(error));
                });
        }


       


    

       handleData(event) {
            const tabValue = event && event.target ? event.target.value : null;
            console.log('tabValue', tabValue);

            if (tabValue === 'Faculty') {
                this.activeTab = 'Faculty__c';
                this.columns = [
                    { label: 'First Name', fieldName: 'FirstName', type: 'text' },
                    { label: 'Last Name', fieldName: 'LastName', type: 'text' },
                    { label: 'Email', fieldName: 'Email__c', type: 'email' },
                    { label: 'Department', fieldName: 'DepartmentName', type: 'text' },
                    { label: 'Experience', fieldName: 'Experience__c', type: 'number' }
                ];
            } else if (tabValue === 'Department') {
                this.activeTab = 'Department__c';
                this.columns = [
                    { label: 'Name', fieldName: 'Name', type: 'text' },
                    { label: 'No of Courses', fieldName: 'No_of_Course__c', type: 'number' },
                    { label: 'No of Faculties', fieldName: 'No_of_faculties__c', type: 'number' }
                ];
            } 
            else if (tabValue === 'Payment') {
                this.activeTab = 'Payment__c';
                this.columns = [
                    { label: 'Student Name', fieldName: 'StudentName', type: 'text' },
                    { label: 'Amount', fieldName: 'Amount__c', type: 'currency' },
                    { label: 'Status', fieldName: 'Fees_Status__c', type: 'text' },
                    { label: 'Exemption Status', fieldName: 'Exemption_Status__c', type: 'text' }
                ];
            } 
            else if (tabValue === 'Enrollement') {
                // optional: if you later add a Course__c Apex method, you can fill columns here
                this.activeTab = 'Enrollement__c';
                this.columns = [
                    { label: 'Student Name', fieldName: 'StudentName', type: 'text' },
                    { label: 'Course Name', fieldName: 'CourseName', type: 'text' },
                    { label: 'Status', fieldName: 'Status__c', type: 'text' },
                    { label: 'Enrollement Date', fieldName: 'Enrollement_Date__c', type: 'date' },
                ];
            } 
            // else {
                // return;
            // }?

            this.loadDataForActiveTab();
        }

        handleFilterReset() {
            this.appliedFiltersByTab = {
                ...this.appliedFiltersByTab,
                [this.activeTab]: []
            };
            this.loadDataForActiveTab();
        }

        handleFilterApplied(event) {
            const detail = event ? event.detail : null;
            const rules = detail && detail.rules ? detail.rules : [];
            const objectApiName = detail && detail.objectApiName ? detail.objectApiName : this.activeTab;

            this.appliedFiltersByTab[objectApiName] = rules;

            if (objectApiName === this.activeTab) {
                this.loadDataForActiveTab();
            }
        }

        loadDataForActiveTab() {
            const rules = this.appliedFiltersByTab[this.activeTab] || [];
            const hasRules = rules.length > 0;

            // if we have any rules, always use applyDynamicFilter
            if (hasRules) {
                applyDynamicFilter({
                    objectApiName: this.activeTab,
                    rules: JSON.stringify(rules)
                })
                    .then(result => {
                        this.data = this.mapRowsForActiveTab(result);
                    })
                    .catch(error => {
                        console.error("FULL ERROR:", JSON.stringify(error));
                    });
                return;
            }

            // if no rules, call specific Apex methods
            if (this.activeTab === 'Faculty__c') {
                Faculty()
                    .then(result => {
                        this.data = this.mapRowsForActiveTab(result);
                    })
                    .catch(error => {
                        console.error('Error while fetching faculty', error);
                    });
            } else if (this.activeTab === 'Department__c') {
                Department()
                    .then(result => {
                        this.data = this.mapRowsForActiveTab(result);
                    })
                    .catch(error => {
                        console.error('Error while fetching department', error);
                    });
            } else if (this.activeTab === 'Enrollement__c') {
                Enrollement()
                
                    .then(result => {
                      
                        console.log("enrollemnt apex result",result[0].Student_Name__r.Name);
                        this.data = this.mapRowsForActiveTab(result);
                    })
                    .catch(error => {
                        console.error('Error while fetching payment', error);
                    });
            } else if (this.activeTab === 'Payment__c') {
                Payment()
                    .then(result => {
                        this.data = this.mapRowsForActiveTab(result);
                    })
                    .catch(error => {
                        console.error('Error while fetching payment', error);
                    });
        }
    }

        mapRowsForActiveTab(rows) {
            if (!rows) {
                return [];
            }

            if (this.activeTab === 'Faculty__c') {
                return rows.map(row => {
                    const fullName = row.Name || '';
                    const parts = fullName.split(' ');
                    const firstName = parts[0] || '';
                    const lastName = parts[1] || '';

                    return {
                        Id: row.Id,
                        FirstName: firstName,
                        LastName: lastName,
                        Email__c: row.Email__c,
                        Experience__c: row.Experience__c,
                        DepartmentName: row.Department__r ? row.Department__r.Name : undefined
                    };
                });
            }

            if (this.activeTab === 'Department__c') {
                return rows.map(row => {
                    return {
                        Id: row.Id,
                        Name: row.Name,
                        No_of_Course__c: row.No_of_Course__c,
                        No_of_faculties__c: row.No_of_faculties__c
                    };
                });
            }

            if (this.activeTab === 'Payment__c') {
                return rows.map(row => {
                    return {
                        Id: row.Id,
                        StudentName: row.Student_Name__r ? row.Student_Name__r.Name : undefined,
                        Amount__c: row.Amount__c,
                        Fees_Status__c: row.Fees_Status__c,
                        Exemption_Status__c: row.Exemption_Status__c,
                    };
                });
            }

            
            if (this.activeTab === 'Enrollement__c') {
                return rows.map(row => {
                    return {
                        Id: row.Id,
                        StudentName: row.Student_Name__r ? row.Student_Name__r.Name : undefined,
                        CourseName: row.Select_Course__r ? row.Select_Course__r.Name : undefined,
                        Status__c: row.Status__c,
                        Enrollement_Date__c: row.Enrollement_Date__c,
                    };
                });
            }
        }

   
       
       
    
        exemptionOptions = [
            { label: 'Exempted', value: 'Exempted' },
            { label: 'Not Exempted', value: 'Not Exempted' }
        ];
    
        handleStudentNameChange(event) {
            this.studentName = event.target.value;
        }
    
        handleExemptionChange(event) {
            this.exemptionStatus = event.detail.value;
    
            if (this.exemptionStatus === 'Exempted') {
                this.amount = 0;
                this.feesStatus = 'Not Paid';
                this.isAmountDisabled = true;
            } else {
                this.amount = null;
                this.feesStatus = '';
                this.isAmountDisabled = false;
            }
        }
    
        handleAmountChange(event) {
            this.amount = parseFloat(event.target.value) || 0;
            this.feesStatus = this.amount > 0 ? 'Paid' : 'Not Paid';
        }
    
        hidePaymentBox() {
            this.isShowPayment = false;
        }
    
        createPaymentRecord() {
            console.log("payment record created");
            // Example save logic: replace 'Payment__c' with your actual object API name
            const fields = {
                Student_Name__c: this.studentName,
                Exemption_Status__c: this.exemptionStatus,
                Amount__c: this.amount,
                Fees_Status__c: this.feesStatus
            };
            const recordInput = { apiName: 'Payment__c', fields };
    
            createRecord(recordInput)
                .then(result => {
                    this.showToast('Payment record created', 'success');
                    this.hidePaymentBox();
                    // reset fields
                    this.studentName = '';
                    this.exemptionStatus = '';
                    this.amount = 0;
                    this.feesStatus = '';
                    this.isAmountDisabled = false;
                })
                .catch(error => {
                    this.showToast('Error creating payment', 'error');
                    console.error(error);
                });
        }
    
        showToast(message, variant) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Notification',
                    message: message,
                    variant: variant,
                    mode: 'dismissable'
                })
            );
        }
}

