import { LightningElement, track, wire } from 'lwc';

import Faculty from '@salesforce/apex/fetchCourses.Faculty';
import Department from '@salesforce/apex/fetchCourses.Department';
import Payment from '@salesforce/apex/fetchCourses.Payment';

import Icon_Image from '@salesforce/resourceUrl/Icon_Image';

export default class CmsContainer extends LightningElement {

    recordType = "CMS Application";
    recordDescription = "In this application we provide management solutions";

    get getIconUrl() {
        return Icon_Image;
    }

    /* ------------------ DATA ------------------ */

    @track fetchedFaculty;
    @track fetchedDepartment;
    @track fetchedPayment;

    facultyColumns = [
        { label: 'Name', field: 'Name' },
        { label: 'Email', field: 'Email__c' },
        { label: 'Department', field: 'DepartmentName' },
        { label: 'Experience', field: 'Experience__c' }
    ];

    departmentColumns = [
        { label: 'Name', field: 'Name' },
        { label: 'Courses', field: 'No_of_Course__c' },
        { label: 'Faculties', field: 'No_of_faculties__c' }
    ];

    paymentColumns = [
        { label: 'Student', field: 'StudentName' },
        { label: 'Amount', field: 'Amount__c' },
        { label: 'Status', field: 'Fees_Status__c' }
    ];

    handleData(event) {

        const tab = event.target.value;

        if (tab === 'Faculty') {

            Faculty().then(result => {

                this.fetchedFaculty = result.map(row => ({
                    ...row,
                    DepartmentName: row.Department__r?.Name
                }));

                this.fetchedDepartment = null;
                this.fetchedPayment = null;

            });

        } else if (tab === 'Department') {

            Department().then(result => {

                this.fetchedDepartment = result;
                this.fetchedFaculty = null;
                this.fetchedPayment = null;

            });

        } else if (tab === 'Payment') {

            Payment().then(result => {

                this.fetchedPayment = result.map(row => ({
                    ...row,
                    StudentName: row.Student_Name__r?.Name
                }));

                this.fetchedFaculty = null;
                this.fetchedDepartment = null;
            });
        }
    }

    /* ------------------ FILTER LOGIC (UNCHANGED) ------------------ */

    @track showFilter = false;

    filterClick() {
        this.showFilter = true;
    }

    closeFilter() {
        this.showFilter = false;
    }

    applyFilter() {
        console.log('Apply filter clicked');
    }

    @track ruleFieldOptions = [];

    @track rules = [
        {
            id: 1,
            selectedRuleField: null,
            selectedRuleOperator: null,
            selectedRuleValue: null,
            isOperatorDisabled: true,
            isValueDisabled: true,
            ruleOperatorOptions: [],
            selectedFieldCategory: "string",
            type: "text",
            placeholder: "Enter value",
            isType: true
        }
    ];

    handleRuleFieldChange(event) {
        const ruleId = event.target.dataset.id;
        console.log('Field change', ruleId, event.detail.value);
    }

    handleOperatorChange(event) {
        const ruleId = event.target.dataset.id;
        console.log('Operator change', ruleId, event.detail.value);
    }

    handleValueChange(event) {
        const ruleId = event.target.dataset.id;
        console.log('Value change', ruleId, event.detail.value);
    }

    handleAddRules() {
        this.rules = [
            ...this.rules,
            {
                id: this.rules.length + 1,
                selectedRuleField: null,
                selectedRuleOperator: null,
                selectedRuleValue: null,
                isOperatorDisabled: true,
                isValueDisabled: true,
                ruleOperatorOptions: [],
                selectedFieldCategory: "string",
                type: "text",
                placeholder: "Enter value",
                isType: true
            }
        ];
    }

    handleRemoveRule(event) {
        const id = parseInt(event.detail.id, 10);
        this.rules = this.rules.filter(rule => rule.id !== id);
    }

    /* ------------------ MODALS ------------------ */

    @track isShowFaculty = false;
    @track isShowDepartment = false;

    showFacultyBox() {
        this.isShowFaculty = true;
    }

    showDepartmentBox() {
        this.isShowDepartment = true;
    }
}