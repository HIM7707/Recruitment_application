import { LightningElement, wire, track } from 'lwc';
import getRecentJobCount from '@salesforce/apex/JobBannerController.getRecentJobCount';

export default class JobBanner extends LightningElement {
    @track recentJobCount = 0;

    @wire(getRecentJobCount)
    wiredJobCount({ error, data }) {
        if (data !== undefined) {
            this.recentJobCount = data;
        } else if (error) {
            console.error('Error fetching job count', error);
        }
    }

    get hasRecentJobs() {
        return this.recentJobCount > 0;
    }

    get jobLabel() {
        return this.recentJobCount === 1 ? '' : 's';
    }
}
