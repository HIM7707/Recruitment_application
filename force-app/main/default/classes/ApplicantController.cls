// force-app/main/default/classes/ApplicantController.cls
public with sharing class ApplicantController {

                                                                                      
    @AuraEnabled(cacheable=false)
    public static String submitJobApplication(
        String firstName,
        String lastName,
        String email,
        String phone,
        String positionId 
    ) {
        try {
            // 1. Find or Create/Update Candidate__c
            Candidate__c candidate;
            List<Candidate__c> existingCandidates = [
                SELECT Id, Name, Last_Name__c, Phone__c, Email__c
                FROM Candidate__c
                WHERE Email__c = :email LIMIT 1
            ];

            if (existingCandidates.isEmpty()) {
                // No existing candidate found, create a new one
                candidate = new Candidate__c(
                    Name = firstName, 
                    Last_Name__c = lastName,
                    Email__c = email,
                    Phone__c = phone
                );
                insert candidate;
            } else {
                // Existing candidate found, use it and update relevant details
                candidate = existingCandidates[0];
                candidate.Name = firstName; 
                candidate.Last_Name__c = lastName;   
                candidate.Phone__c = phone;          
                update candidate;
            }

            // 2. Create Job_Application__c
            Job_Application__c newJobApplication = new Job_Application__c();
            newJobApplication.Candidate__c = candidate.Id;     
            newJobApplication.Position__c = positionId;        

            // 'newJobApplication.Cover_Letter__c = coverLetterText;' line removed

            insert newJobApplication;

            return 'Job Application created successfully! Application ID: ' + newJobApplication.Id + ', Candidate ID: ' + candidate.Id;

        } catch (Exception e) {
            System.debug('Error in submitJobApplication: ' + e.getMessage() + ' at line ' + e.getLineNumber());
            return 'Error submitting Job Application: ' + e.getMessage();
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<Map<String, String>> getPositions() {
        List<Map<String, String>> options = new List<Map<String, String>>();
        for (Position__c pos : [SELECT Id, Position_Name__c FROM Position__c ORDER BY Position_Name__c ASC]) {
            Map<String, String> option = new Map<String, String>();
            option.put('label', pos.Position_Name__c);
            option.put('value', pos.Id);
            options.add(option);
        }
        return options;
    }
}