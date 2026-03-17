import { LightningElement, track, api, wire } from 'lwc';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';
import { ShowToastEvent } from "lightning/platformShowToastEvent";
import saveFilters from '@salesforce/apex/fetchCourses.saveFilters';
import deleteFilters from '@salesforce/apex/fetchCourses.deleteFilters';
import updateFilters from '@salesforce/apex/fetchCourses.updateFilters';

import getFiltersByObject from '@salesforce/apex/fetchCourses.getFiltersByObject';

const fieldToOperatorsMap = {
    string: [
        { label: "Equals", value: "equals" },
        // { label: "Does Not Equals", value: "doesNotEquals" },
        // { label: "Contains", value: "contains" },
        // { label: "Starts With", value: "startWith" },
        // { label: "Ends With", value: "endWith" },
        // { label: "Is Null", value: "isNull" }
    ],
    integer: [
        { label: "Equals", value: "equals" },
        // { label: "Greater Than", value: "greaterThan" },
        // { label: "Less Than", value: "lessThan" },
        // { label: "Is Null", value: "isNull" }
    ],
    currency: [
        { label: "Equals", value: "equals" },
        // { label: "Greater Than", value: "greaterThan" },
        // { label: "Less Than", value: "lessThan" },
        // { label: "Is Null", value: "isNull" }
    ],
    boolean: [
        { label: "Equals", value: "equals" },
        // { label: "Is Null", value: "isNull" }
    ],
    date: [
        { label: "Equals", value: "equals" },
        // { label: "Greater Than", value: "greaterThan" },
        // { label: "Less Than", value: "lessThan" },
        // { label: "Is Null", value: "isNull" }
    ],
    percent: [
        { label: "Equals", value: "equals" },
        // { label: "Greater Than", value: "greaterThan" },
        // { label: "Less Than", value: "lessThan" },
        // { label: "Is Null", value: "isNull" }
    ]
};

export default class FilterComponent extends LightningElement {

    @track showFilter = false;
    @track showAddRule = false;
    @api activeTab='Faculty__c';

    @track ruleFieldOptions = [];
    @track rules = [];
    @track newFilter = [];
    @track deletedFilter=[];

    newField = '';
    newOperator = '';
    newValue = '';
    editingId = null;

    @wire(getObjectInfo, { objectApiName: '$activeTab' })
    wiredObjectInfo(results) {
        const { data, error } = results;
        if (data) {
            const allowedTypes = ['String','Currency','Double','Integer','Percent','Email','Phone','Picklist', 'Date', 'DateTime', 'Reference'];
            this.ruleFieldOptions = Object.values(data.fields)
                .filter(f =>
                    allowedTypes.includes(f.dataType) &&
                    (f.apiName.endsWith('__c') || f.apiName === 'Name')
                )
                .map(f => {
                    let normalizedType = f.dataType.toLowerCase();
                    if (normalizedType === 'double') normalizedType = 'integer';
                    if (['email','phone','reference'].includes(normalizedType)) normalizedType = 'string';
                    
                    return {
                        label: `${f.label} (${f.dataType})`,
                        value: f.apiName,
                        dataType: normalizedType,
                        isReference: f.dataType === 'Reference'
                    }; 
                });
        } else if (error) {
            console.error(error);
        }
    }
 @wire(getFiltersByObject, { objectApiName: '$activeTab' })
wiredFilters(results) {
    console.log('wired called');
    const { data, error } = results;

    if (data) {
        this.rules = data.map(rule => ({
            id: rule.filterID__c || rule.Id,
            selectedRuleField: rule.Name,
            selectedRuleOperator: rule.Operator__c,
            selectedRuleValue: rule.Value__c,
            activeTab: rule.Object_Name__c,
            isEditable: true,
            isReference: this.ruleFieldOptions.find(f => f.value === rule.Name)?.isReference || false
        }));
        console.log(this.rules.length);
       
              this.dispatchEvent(
            new CustomEvent('filterapplied', {
                detail: {
                    rules: this.rules,
                    objectApiName: this.activeTab
                }
            })
        );
        
        
       
       
    } else if (error) {
        this.rules = [];
        this.error = error;
        console.error('Error fetching filters:', error);
    }
}


    filterClick(){
        this.showFilter = true;
    }
    @track editedFilters=[];

    closeFilter(){

        if(this.deletedFilter.length>0)
        {
            if (this.deletedFilter.length) {
                // restore removed rules (undo local delete before apply)
                this.rules = [...this.rules, ...this.deletedFilter];
                this.deletedFilter = [];
            }

        }
        
        // remove rules created locally but not applied (undo local add)
        if (this.newFilter.length > 0) {
            const newIds = new Set(this.newFilter.map(r => r.id));
            this.rules = this.rules.filter(rule => !newIds.has(rule.id));
            this.newFilter = [];
        }

  //want to undo editedFilter
   if (this.editedFilters.length > 0) {
    const editedFiltersMap = new Map(this.editedFilters.map(r => [r.id, r]));
    this.rules = this.rules.map(r => {
        if (editedFiltersMap.has(r.id)) {
            const filterToUndo = editedFiltersMap.get(r.id);
            r.selectedRuleField = filterToUndo.selectedRuleField;
            r.selectedRuleOperator = filterToUndo.selectedRuleOperator;
            r.selectedRuleValue = filterToUndo.selectedRuleValue;
        }
        return r;
    });
    
    this.editedFilters = [];
}
       this.showFilter = false;
        this.showAddRule = false;
    
    }


    openAddRule(){
        this.showAddRule = true;
    }

    closeAddRule(){

        this.showAddRule = false;

        this.newField = '';
        this.newOperator = '';
        this.newValue = '';
        this.editingId = null;

    }

    selectedFieldDataType(value){

        const field = this.ruleFieldOptions.find(f => f.value === value);
        return field ? field.dataType : 'string';

    }
   

    handleFieldChange(event){
        this.newField = event.detail.value;
    }

    handleOperatorChange(event){
        this.newOperator = event.detail.value;
    }

    handleValueChange(event){

        this.newValue =
            event.target.type === 'checkbox'
            ? event.target.checked
            : event.detail.value;

    }

    get operatorOptions(){

        const type = this.selectedFieldDataType(this.newField);
        return fieldToOperatorsMap[type] || [];

    }

    showToast(message, variant = "error"){

        const event = new ShowToastEvent({
            title: variant === "success" ? "Success" : "Error",
            message,
            variant
        });

        this.dispatchEvent(event);

    }

    addRule(){

        if(!this.newField || !this.newOperator){
            this.showToast("Please select field and operator");
            return;
        }

        if(this.newOperator !== 'isNull' && (!this.newValue && this.newValue !== false)){
            this.showToast("Please enter a value");
            return;
        }

       if (this.editingId) {

    this.rules = this.rules.map(rule => {

        if (rule.id === this.editingId) {

            const updatedRule = {
                ...rule,
                selectedRuleField: this.newField,
                selectedRuleOperator: this.newOperator,
                selectedRuleValue: this.newValue,
                isReference: this.ruleFieldOptions.find(f => f.value === this.newField)?.isReference || false
            };

            // store edited rule
            this.editedFilters = [...this.editedFilters, updatedRule];

            return updatedRule;
        }

        return rule;

    });



        } else {

            const newRule = {

                id: Date.now().toString(),
                selectedRuleField: this.newField,
                selectedRuleOperator: this.newOperator,
                selectedRuleValue: this.newValue,
                activeTab: this.activeTab,
                isReference: this.ruleFieldOptions.find(f => f.value === this.newField)?.isReference || false

            };

            this.newFilter = [...this.newFilter, newRule];
            this.rules = [...this.rules, newRule];

        }

        this.closeAddRule();

    }

    

   editRule(event){

    const id = event.currentTarget.dataset.id;

    const rule = this.rules.find(r => r.id === id);

    if(!rule) return;

    this.newField = rule.selectedRuleField;
    this.newOperator = rule.selectedRuleOperator;
    this.newValue = rule.selectedRuleValue;
    this.editingId = id;

    this.showAddRule = true;
}
  

    handleRemoveRule(event){

    const id = event.currentTarget.dataset.id;
      const ruleToDelete = this.rules.find(rule => rule.id === id);

      if (ruleToDelete) {
                this.deletedFilter = [...this.deletedFilter, ruleToDelete];
        }
      this.rules = this.rules.filter(rule => rule.id !== id);
    }

    handleDeleteAll(){

        this.deletedFilter = [...this.deletedFilter, ...this.rules];
        console.log("handle delete  all called", this.deletedFilter.length);
        this.rules=[];

    }

    applyFilter(){

        console.log("applied called", this.deletedFilter.length);

    
       //apply or delete
        if(this .newFilter.length >0){
            saveFilters({
            filtersJson: JSON.stringify(this.newFilter)
        })
        .then(()=>{

            this.showToast("Filters applied successfully","success");
            this.newFilter=[];

        })
        .catch(error => {

            console.error('FULL ERROR:', JSON.stringify(error));
            this.showToast(error.message);

        });

        }

        if(this .deletedFilter.length >0){
            console.log("deleted Filter called");
            deleteFilters({
            filtersJson: JSON.stringify(this .deletedFilter)
        })
        .then(()=>{

            this.showToast("Filters deleted successfully","success");
            this.deletedFilter=[];

        })
        .catch(error => {

            console.error('FULL ERROR:', JSON.stringify(error));
            this.showToast(error.message);

        });

        }

        if(this.editedFilters.length >0){
            console.log("edit Filter called");
            updateFilters({
            filtersJson: JSON.stringify(this.editedFilters)
        })
        .then(()=>{

            this.showToast("Filters updated successfully","success");
            this.editedFilters=[];
        })
        .catch(error => {

            console.error('FULL ERROR:', JSON.stringify(error));
            this.showToast(error.message);

        });
        }

        
        // this.trackDeletedAllFilters = this.rules;

        // const validRules = this.rules.filter(r =>
        //     r.selectedRuleField &&
        //     r.selectedRuleOperator &&
        //     (r.selectedRuleOperator === 'isNull' || r.selectedRuleValue !== null)
        // );
       

        this.dispatchEvent(
            new CustomEvent('filterapplied', {
                detail: {
                    rules: this.rules,
                    objectApiName: this.activeTab
                }
            })
        );

        // this.rules = validRules;
        this.showFilter = false;
        this.newFilter = [];

    }

    handleResetRule(){

        this.dispatchEvent(
            new CustomEvent('filterreset',{detail:{reset:true}})
        );

        this.rules = [];

    }

    get getRule(){
        return this.rules.length > 0;
    }

    get filterBlurStyle(){

        if(this.showAddRule){
            return "max-width:700px; filter:blur(3px); opacity:0.4; pointer-events:none; transition:0.2s;";
        }

        return "max-width:700px;";

    }

}