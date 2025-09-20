public with sharing class JobBannerController {
    @AuraEnabled(cacheable=true)
    public static Integer getRecentJobCount() {
        Date today = Date.today();
        Date sevenDaysAgo = today.addDays(-7);

        return [
            SELECT COUNT()
            FROM Job_Posting__c
            WHERE Post_Date__c >= :sevenDaysAgo
        ];
    }
}
// we are checking for post date , we check for past 7 days 