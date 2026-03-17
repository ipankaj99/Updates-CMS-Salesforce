import { LightningElement, api } from 'lwc';

export default class TableComponent extends LightningElement {
    

    @api columns=[];

    @api data=[] ;
}