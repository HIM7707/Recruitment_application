// force-app/main/default/lwc/applicantForm/applicantForm.js
import { LightningElement, track, wire } from 'lwc';
import submitJobApplication from '@salesforce/apex/ApplicantController.submitJobApplication';
import getPositions from '@salesforce/apex/ApplicantController.getPositions';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class applicantForm extends LightningElement {
    @track firstName = '';
    @track lastName = '';
    @track applicantEmail = '';
    @track applicantPhone = '';

    @track selectedPositionId = '';
    @track positionOptions = [];

    @track isLoading = false;
    @track message = '';
    @track messageClass = '';

    // Wire job position
    @wire(getPositions)
    wiredPositions({ error, data }) {
        if (data) {
            this.positionOptions = data.map(item => ({
                label: item.label,
                value: item.value
            }));
            if (this.positionOptions.length === 1) {
                this.selectedPositionId = this.positionOptions[0].value;
            }
        } else if (error) {
            this.showToast('Error', 'Error loading positions: ' + error.body.message, 'error');
            console.error('Error loading positions:', error);
        }
    }

    // Input handlers
    handleFirstNameChange(event) {
        this.firstName = event.target.value;
    }

    handleLastNameChange(event) {
        this.lastName = event.target.value;
    }

    handleEmailChange(event) {
        this.applicantEmail = event.target.value;
    }

    handlePhoneChange(event) {
        this.applicantPhone = event.target.value;
    }

    handlePositionChange(event) {
        this.selectedPositionId = event.target.value;
    }

    // Form submission handler
    async handleSubmit() {
        this.message = '';
        this.messageClass = '';

        // Form validation
        const allValid = [...this.template.querySelectorAll('lightning-input, lightning-combobox')]
            .reduce((validSoFar, inputCmp) => {
                inputCmp.reportValidity();
                return validSoFar && inputCmp.checkValidity();
            }, true);

        if (!allValid) {
            this.showToast('Validation Error', 'Please fill in all required fields.', 'error');
            this.message = 'Please fill in all required fields.';
            this.messageClass = 'error-message';
            return;
        }

        this.isLoading = true;

        try {
            const result = await submitJobApplication({
                firstName: this.firstName,
                lastName: this.lastName,
                email: this.applicantEmail,
                phone: this.applicantPhone,
                positionId: this.selectedPositionId
            });

            this.message = result;
            this.messageClass = 'success-message';
            this.showToast('Success', result, 'success');

            // Clear fields
            this.firstName = '';
            this.lastName = '';
            this.applicantEmail = '';
            this.applicantPhone = '';
            this.selectedPositionId = '';
        } catch (error) {
            const errorMessage = error.body?.message || JSON.stringify(error);
            this.message = 'Error submitting application: ' + errorMessage;
            this.messageClass = 'error-message';
            this.showToast('Error', errorMessage, 'error');
            console.error('Error submitting application:', error);
        } finally {
            this.isLoading = false;
        }
    }

    // Toast helper
    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant,
            mode: 'dismissible'
        });
        this.dispatchEvent(event);
    }
}
