import { LightningElement, api, track } from 'lwc';

export default class CmsDataTable extends LightningElement {

    // columns: [{ label: 'Name', fieldName: 'Name' }, { label: 'Email', fieldName: 'Email__c' }, ...]
    // fieldName supports dot-notation for relationships e.g. 'Department__r.Name'
    @api columns = [];

    @track rows = [];

    // data: array of SObject records
    @api
    get data() {
        return this._data;
    }
    set data(value) {
        this._data = value;
        this.buildRows();
    }

    _data = [];

    get hasRows() {
        return this.rows && this.rows.length > 0;
    }

    buildRows() {
        if (!this._data || !this._data.length) {
            this.rows = [];
            return;
        }
        this.rows = this._data.map((record, rowIndex) => ({
            _key: record.Id || String(rowIndex),
            cells: this.columns.map(col => ({
                key: col.fieldName,
                value: this.resolveFieldValue(record, col.fieldName)
            }))
        }));
    }

    // Supports dot-notation: 'Department__r.Name', 'Student_Name__r.Name', etc.
    resolveFieldValue(record, fieldName) {
        if (!record || !fieldName) return '';
        const parts = fieldName.split('.');
        let value = record;
        for (const part of parts) {
            if (value == null) return '';
            value = value[part];
        }
        return value ?? '';
    }
}