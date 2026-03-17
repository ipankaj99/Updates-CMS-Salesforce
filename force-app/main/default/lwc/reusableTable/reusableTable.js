import { LightningElement, api, track } from 'lwc';

export default class ReusableTable extends LightningElement {

    @api columns = [];
    @api data = [];
    @api showFilter = false;

    @track filteredData = [];

    connectedCallback() {
        this.filteredData = [...this.data];
    }

    handleFilter(event) {
        const searchKey = event.target.value.toLowerCase();

        this.filteredData = this.data.filter(row =>
            Object.values(row).some(value =>
                value && value.toString().toLowerCase().includes(searchKey)
            )
        );
    }

    get processedData() {
        return this.filteredData.map(row => {
            return {
                Id: row.Id,
                cells: this.columns.map(col => ({
                    key: row.Id + '-' + col.field,
                    value: row[col.field]
                }))
            };
        });
    }
}