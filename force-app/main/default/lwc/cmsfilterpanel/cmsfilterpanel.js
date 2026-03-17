import { LightningElement, api, track } from 'lwc';

// ─── Operator maps (same as parent, kept here so this component is self-contained) ───
const fieldToOperatorsMap = {
    string: [
        { label: "Equals", value: "equals" },
        { label: "Does Not Equals", value: "doesNotEquals" },
        { label: "Start With", value: "startWith" },
        { label: "End With", value: "endWith" },
        { label: "Contains", value: "contains" },
        { label: "Is Null", value: "isNull" },
    ],
    integer: [
        { label: "Equals", value: "equals" },
        { label: "Does Not Equals", value: "doesNotEquals" },
        { label: "Greater Than", value: "greaterThan" },
        { label: "Less Than", value: "lessThan" },
        { label: "Greater Than Or Equal", value: "greaterThanOrEqual" },
        { label: "Less Than Or Equal", value: "lessThanOrEqual" },
        { label: "Contains", value: "contains" },
        { label: "Is Null", value: "isNull" },
    ],
    currency: [
        { label: "Equals", value: "equals" },
        { label: "Does Not Equals", value: "doesNotEquals" },
        { label: "Greater Than", value: "greaterThan" },
        { label: "Less Than", value: "lessThan" },
        { label: "Greater Than Or Equal", value: "greaterThanOrEqual" },
        { label: "Less Than Or Equal", value: "lessThanOrEqual" },
        { label: "Is Null", value: "isNull" },
    ],
    boolean: [
        { label: "Equals", value: "equals" },
        { label: "Does Not Equals", value: "doesNotEquals" },
        { label: "Is Null", value: "isNull" },
    ],
    picklist: [
        { label: "Equals", value: "equals" },
        { label: "Does Not Equals", value: "doesNotEquals" },
        { label: "Contains", value: "contains" },
    ],
    date: [
        { label: "Equals", value: "equals" },
        { label: "Does Not Equals", value: "doesNotEquals" },
        { label: "Greater Than", value: "greaterThan" },
        { label: "Less Than", value: "lessThan" },
        { label: "Greater Than Or Equal", value: "greaterThanOrEqual" },
        { label: "Less Than Or Equal", value: "lessThanOrEqual" },
        { label: "Is Null", value: "isNull" },
    ],
    percent: [
        { label: "Equals", value: "equals" },
        { label: "Does Not Equals", value: "doesNotEquals" },
        { label: "Greater Than", value: "greaterThan" },
        { label: "Less Than", value: "lessThan" },
        { label: "Greater Than Or Equal", value: "greaterThanOrEqual" },
        { label: "Less Than Or Equal", value: "lessThanOrEqual" },
        { label: "Is Null", value: "isNull" },
    ],
};

const ruleValueOptionsMap = {
    equals:       [{ label: 'True', value: 'True' }, { label: 'False', value: 'False' }],
    doesNotEquals:[{ label: 'True', value: 'True' }, { label: 'False', value: 'False' }],
    isNull:       [{ label: 'True', value: 'True' }, { label: 'False', value: 'False' }],
};

// ─── Default blank rule factory ───────────────────────────────────────────────
const makeBlankRule = (id) => ({
    id,
    selectedRuleField: null,
    selectedFieldLabel: '',
    selectedRuleOperator: null,
    selectedRuleValue: null,
    isFieldDisabled: false,
    isOperatorDisabled: true,
    isValueDisabled: true,
    ruleOperatorOptions: [],
    ruleValueOptions: [],
    selectedFieldCategory: 'string',
    selectedOperatorCategory: 'equals',
    type: 'text',
    placeholder: 'Enter a value',
    isType: true,
});

export default class CmsFilterPanel extends LightningElement {

    // ── Public API ─────────────────────────────────────────────────────────────

    /** Controls modal visibility */
    @api isVisible = false;

    /**
     * Field options for the Field combobox.
     * Shape: [{ label: 'Name (String)', value: 'Name', dataType: 'String' }, ...]
     * Passed in from parent via @wire(getObjectInfo).
     */
    @api ruleFieldOptions = [];

    // ── Internal state ────────────────────────────────────────────────────────

    @track rules = [makeBlankRule(1)];

    // Temp reference used during operator/field change resolution
    _selectedFieldDataPattern = null;

    // ── Helpers ───────────────────────────────────────────────────────────────

    _resolveFieldPattern(fieldApiName) {
        this._selectedFieldDataPattern = this.ruleFieldOptions.find(f => f.value === fieldApiName);
        return this._selectedFieldDataPattern ? this._selectedFieldDataPattern.dataType : '';
    }

    // ── Handlers ──────────────────────────────────────────────────────────────

    handleClose() {
        // Notify parent to hide the filter panel
        this.dispatchEvent(new CustomEvent('close'));
    }

    handleApply() {
        // Fire rules up so parent can use them for filtering
        this.dispatchEvent(new CustomEvent('apply', {
            detail: { rules: JSON.parse(JSON.stringify(this.rules)) }
        }));
    }

    handleRuleFieldChange(event) {
        const ruleId = event.target.dataset.id;
        const selectedFieldOption = event.detail.value;

        this.rules = this.rules.map(rule => {
            if (rule.id == ruleId) {
                const selectedField = this._resolveFieldPattern(selectedFieldOption);
                const fieldLabel = this._selectedFieldDataPattern ? this._selectedFieldDataPattern.label : '';
                const selectedOperatorOptions = fieldToOperatorsMap[selectedField.toLowerCase()] || [];
                return {
                    ...rule,
                    selectedRuleField: selectedFieldOption,
                    selectedFieldLabel: fieldLabel,
                    selectedRuleOperator: '',
                    selectedRuleValue: '',
                    isOperatorDisabled: false,
                    isValueDisabled: true,
                    selectedFieldCategory: selectedField,
                    ruleOperatorOptions: selectedOperatorOptions,
                };
            }
            return rule;
        });
    }

    handleOperatorChange(event) {
        const ruleId = event.target.dataset.id;
        const selectedOperatorOption = event.detail.value;

        this.rules = this.rules.map(rule => {
            if (rule.id == ruleId) {
                const selectedField = this._resolveFieldPattern(rule.selectedRuleField);
                const type = selectedField.toLowerCase();
                const isPicklistType = this._selectedFieldDataPattern && this._selectedFieldDataPattern.isValuePicklistType;
                const picklistOptions = this._selectedFieldDataPattern && this._selectedFieldDataPattern.picklistTypeOptions;
                const isNullOrChange = selectedOperatorOption === 'isNull';
                const isValueInputType = ['string', 'integer', 'currency', 'percent', 'date'].includes(type) && !isNullOrChange;

                // Boolean / isNull operators → show True/False combobox
                if (!isValueInputType && !isPicklistType || (isValueInputType && isNullOrChange)) {
                    return {
                        ...rule,
                        selectedRuleOperator: selectedOperatorOption,
                        selectedRuleValue: '',
                        isValuePicklistType: isPicklistType,
                        isValueDisabled: false,
                        ruleValueOptions: ruleValueOptionsMap[selectedOperatorOption] || [],
                        isType: false,
                    };
                }
                // Picklist field → show picklist options combobox
                if (!isValueInputType && isPicklistType) {
                    return {
                        ...rule,
                        selectedRuleOperator: selectedOperatorOption,
                        selectedRuleValue: '',
                        isValuePicklistType: isPicklistType,
                        isValueDisabled: false,
                        ruleValueOptions: picklistOptions || [],
                        isType: false,
                    };
                }
                // String / Number / Date → show text/number/date input
                return {
                    ...rule,
                    selectedRuleOperator: selectedOperatorOption,
                    selectedRuleValue: '',
                    isValuePicklistType: isPicklistType,
                    isValueDisabled: false,
                    selectedOperatorCategory: type,
                    type: type === 'string' ? 'text'
                        : ['integer', 'currency', 'percent'].includes(type) ? 'number'
                        : type,
                    placeholder: type === 'date' ? 'DD-MMM-YYYY' : 'Enter a value',
                    isType: true,
                    formatter: ['currency', 'percent'].includes(type) ? type : '',
                };
            }
            return rule;
        });
    }

    handleValueChange(event) {
        const ruleId = event.target.dataset.id;
        const selectedValueOption = event.detail.value;
        this.rules = this.rules.map(rule =>
            rule.id == ruleId ? { ...rule, selectedRuleValue: selectedValueOption } : rule
        );
    }

    handleRemoveRule(event) {
        const ruleId = event.target.dataset.id;
        if (this.rules.length > 1) {
            let updated = this.rules.filter(r => r.id != ruleId);
            updated = updated.map((r, idx) => ({ ...r, id: idx + 1 }));
            this.rules = updated;
        }
    }

    handleAddRules() {
        this.rules = [...this.rules, makeBlankRule(this.rules.length + 1)];
    }
}