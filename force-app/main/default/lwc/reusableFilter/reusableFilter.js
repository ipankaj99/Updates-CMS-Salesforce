import { LightningElement, api } from 'lwc';

export default class ReusableFilter extends LightningElement {

    @api show;
    @api rules;
    @api ruleFieldOptions;

    handleClose() {
        this.dispatchEvent(new CustomEvent('close'));
    }

    handleApply() {
        this.dispatchEvent(new CustomEvent('apply'));
    }

    onFieldChange(event) {
        this.dispatchEvent(new CustomEvent('fieldchange', {
            detail: event.detail,
            bubbles: true,
            composed: true
        }));
    }

    onOperatorChange(event) {
        this.dispatchEvent(new CustomEvent('operatorchange', {
            detail: event.detail,
            bubbles: true,
            composed: true
        }));
    }

    onValueChange(event) {
        this.dispatchEvent(new CustomEvent('valuechange', {
            detail: event.detail,
            bubbles: true,
            composed: true
        }));
    }

    onAddRule() {
        this.dispatchEvent(new CustomEvent('addrule'));
    }

    onRemoveRule(event) {
        this.dispatchEvent(new CustomEvent('removerule', {
            detail: { id: event.target.dataset.id }
        }));
    }
}