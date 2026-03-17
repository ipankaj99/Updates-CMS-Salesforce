public with sharing class EnrollmentService {
    @AuraEnabled(cacheable=false)
    public static String getPersonalDetailStatus(Id studentId) {
        if (studentId == null) {
            return 'Not Completed';
        }

        // Query student with related payment
        Student__c s = [
            SELECT
                Name,
                First_Name__c,
                Date_of_Birth__c,
                Email__c,
                Mobile_No__c,
                Address_Details__c,
                Highest_Qualification__c,
                Select_Stream__c,
                Qualification_Grade__c,
                Qualification_Percentage__c,
                Other__c,
                (SELECT Amount__c, Exemption_Status__c FROM Payments__r LIMIT 1)
            FROM Student__c
            WHERE Id = :studentId
            LIMIT 1
        ];

        // 1️⃣ Determine Personal Detail Status
        Boolean personalComplete =
            s.Name != null &&
            s.First_Name__c != null &&
            s.Date_of_Birth__c != null &&
            s.Email__c != null &&
            s.Mobile_No__c != null &&
            s.Address_Details__c != null &&
            s.Highest_Qualification__c != null;

        if (personalComplete) {
            String hq = String.valueOf(s.Highest_Qualification__c);

            if (hq == '10th') {
                personalComplete = (s.Qualification_Grade__c != null || s.Qualification_Percentage__c != null);
            } else if (hq == '12th') {
                personalComplete = (s.Select_Stream__c != null &&
                                   (s.Qualification_Grade__c != null || s.Qualification_Percentage__c != null));
            } else if (hq == 'other') {
                personalComplete = (s.Other__c != null);
            }
        }

        String personalStatus = personalComplete ? 'Completed' : 'Not Completed';

        // 2️⃣ Determine Fee / Payment Status
        if (s.Payments__r.isEmpty()) {
        
            return 'Cant create Enrollmenet First Pay the Fees';
        }
        Payment__c pay = s.Payments__r[0];

        String exemptionStatus = pay.Exemption_Status__c;
        String feeStatus;

        if (exemptionStatus == 'Exempted') {
            feeStatus = 'Not Paid';
        } else if (pay.Amount__c != null && pay.Amount__c > 0) {
            feeStatus = 'Paid';
        } else {
            feeStatus = 'Not Paid';
        }
        
        if (!personalComplete && feeStatus == 'Not Paid' && (exemptionStatus != 'Exempted')) {
            return ''; // Personal incomplete + fee not paid + not exempted → empty
        }
        if (personalComplete && (feeStatus == 'Paid' || exemptionStatus == 'Exempted')) {
            return 'Completed';
        }
        return 'Not Completed';
    }

    @AuraEnabled(cacheable=false)
    public static Id createEnrollment(Id studentId, Id courseId, Date enrollmentDate, String statusText) {
        Enrollement__c e = new Enrollement__c();
        e.Student_Name__c = studentId;
        e.Select_Course__c = courseId;
        e.Enrollement_Date__c = enrollmentDate;
        e.Status__c = statusText;
        insert e;
        return e.Id;
    }
}