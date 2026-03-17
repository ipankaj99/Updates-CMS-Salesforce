public with sharing class fetchCourses {
   @AuraEnabled(cacheable=true  )
public static List<Department__c> fetchDepartments(){
        try {
            List<Department__c>department=[SELECT Id,Name FROM Department__c];
            return department;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }


    @AuraEnabled(cacheable=true  )
public static List<Student__c> fetchStudents(){
        try {
            List<Student__c>students=[SELECT Id,Name FROM Student__c];
            return students;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }


     @AuraEnabled(cacheable=true  )
public static List<Course__c> fetchCourses(){
        try {
            List<Course__c>courses=[SELECT Id,Name FROM Course__c];
            return courses;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    @AuraEnabled
    public static List<Enrollement__c>Enrollement(){
        try {
            List<Enrollement__c>enrollement=[SELECT Id,Student_Name__r.Name, Select_Course__r.Name, Status__c, Enrollement_Date__c  FROM Enrollement__c];
            return enrollement;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }



    @AuraEnabled
    public static List<Department__c>Department(){
        try {
            List<Department__c>department=[SELECT Id,Name, No_of_Course__c, No_of_faculties__c  FROM Department__c];
            return department;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

   @AuraEnabled
    public static List<Faculty__c> Faculty(){
        try {
            List<Faculty__c> faculty=[SELECT Id,Name, Email__c, Experience__c, 	Department__r.Name  FROM Faculty__c];
            return faculty;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    
   @AuraEnabled
    public static List<Payment__c>Payment(){
        try {
            List<Payment__c>payment=[SELECT Id,Student_Name__r.Name, Amount__c, Fees_Status__c, Exemption_Status__c  FROM Payment__c];
            return payment;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<Filter_Setting__c> getFiltersByObject(String objectApiName) {
    
        return [
            SELECT Id, Name, filterID__c, Operator__c, Value__c, Object_Name__c
            FROM Filter_Setting__c
            WHERE Object_Name__c = :objectApiName
            ORDER BY filterID__c ASC
        ];
    }

    
    @AuraEnabled
 
    public static List<SObject> applyDynamicFilter(String objectApiName, String rules) {

        List<Object> ruleList = (List<Object>) JSON.deserializeUntyped(rules);
        String baseQuery;
    
        if(objectApiName == 'Faculty__c') {
            baseQuery = 'SELECT Id, Name, Email__c, Experience__c, Department__r.Name FROM Faculty__c';
        }
        else if(objectApiName == 'Department__c') {
            baseQuery = 'SELECT Id, Name, No_of_Course__c, No_of_faculties__c FROM Department__c';
        }
        else if(objectApiName == 'Payment__c') {
            baseQuery = 'SELECT Id, Student_Name__r.Name, Amount__c, Fees_Status__c FROM Payment__c';
        }
        else if(objectApiName == 'Course__c') {
            baseQuery = 'SELECT Id, Name FROM Course__c';
        }
        else {
            throw new AuraHandledException('Invalid Object Name');
        }
    
        // 🔥 Get field metadata
        Schema.SObjectType objType = Schema.getGlobalDescribe().get(objectApiName);
        Map<String, Schema.SObjectField> fieldMap = objType.getDescribe().fields.getMap();
    
        List<String> conditions = new List<String>();
    
        for(Object obj : ruleList) {
    
            Map<String,Object> rule = (Map<String,Object>) obj;
    
            String field = (String) rule.get('selectedRuleField');
            String operator = (String) rule.get('selectedRuleOperator');
            Object rawValue = rule.get('selectedRuleValue');
    
            if(String.isBlank(field) || String.isBlank(operator)) continue;
    
            // 🔹 Handle reference fields
            Boolean isReference = rule.containsKey('isReference') && rule.get('isReference') == true;
            if (isReference && field.endsWith('__c')) {
                field = field.removeEnd('__c') + '__r.Name';
            }
    
            String originalField = field.contains('.') ? field.substringBefore('.') : field;
    
            if(!fieldMap.containsKey(originalField)) continue;
    
            Schema.DisplayType fieldType = fieldMap.get(originalField).getDescribe().getType();
    
            Boolean isNumberField =
                fieldType == Schema.DisplayType.Double ||
                fieldType == Schema.DisplayType.Integer ||
                fieldType == Schema.DisplayType.Currency;
    
            field = String.escapeSingleQuotes(field);
    
            if(operator == 'isNull') {
                conditions.add(field + ' = NULL');
                continue;
            }
    
            if(rawValue == null) continue;
    
            String value = String.valueOf(rawValue);
    
            // 🔥 FIX: clean numeric values
            if (isNumberField) {
                value = value.replace('$', '').replace(',', '').trim();
            }
    
            value = String.escapeSingleQuotes(value);
    
            switch on operator {
    
                when 'equals' {
                    if (field == 'Name' || field == 'First_Name__c') {
                        conditions.add(field + ' LIKE \'%' + value + '%\'');
                    }
                    else if (isNumberField) {
                        conditions.add(field + ' = ' + value); // ✅ FIX
                    }
                    else {
                        conditions.add(field + ' = \'' + value + '\'');
                    }
                }
    
                when 'doesNotEquals' {
                    if (field == 'Name') {
                        conditions.add('(NOT ' + field + ' LIKE \'%' + value + '%\')');
                    }
                    else if (isNumberField) {
                        conditions.add(field + ' != ' + value); // ✅ FIX
                    }
                    else {
                        conditions.add(field + ' != \'' + value + '\'');
                    }
                }
    
                when 'greaterThan' {
                    conditions.add(field + ' > ' + value);
                }
    
                when 'lessThan' {
                    conditions.add(field + ' < ' + value);
                }
    
                when 'contains' {
                    conditions.add(field + ' LIKE \'%' + value + '%\'');
                }
    
                when 'startWith' {
                    conditions.add(field + ' LIKE \'' + value + '%\'');
                }
    
                when 'endWith' {
                    conditions.add(field + ' LIKE \'%' + value + '\'');
                }
            }
        }
    
        if(!conditions.isEmpty()) {
            baseQuery += ' WHERE ' + String.join(conditions, ' AND ');
        }
    
        System.debug('FINAL QUERY: ' + baseQuery);
    
        return Database.query(baseQuery);
    }
  
@AuraEnabled
public static void saveFilters(String filtersJson) {

   

    List<Filter_Setting__c> filtersToInsert = new List<Filter_Setting__c>();

    List<Object> filters = (List<Object>) JSON.deserializeUntyped(filtersJson);

    for(Object obj : filters){

        Map<String,Object> filterMap = (Map<String,Object>) obj;

        Filter_Setting__c f = new Filter_Setting__c();

        f.filterID__c = String.valueOf(filterMap.get('id'));
        f.Name = String.valueOf(filterMap.get('selectedRuleField'));
        f.Operator__c = String.valueOf(filterMap.get('selectedRuleOperator'));
        f.Object_Name__c= String.valueOf(filterMap.get('activeTab'));

        Object valueObj = filterMap.get('selectedRuleValue');
        f.Value__c = valueObj != null ? String.valueOf(valueObj) : null;

        filtersToInsert.add(f);
    }

    if(!filtersToInsert.isEmpty()){
        insert filtersToInsert;
    }
    
}


@AuraEnabled
public static void deleteFilters(String filtersJson) {

    

    List<Object> filters = (List<Object>) JSON.deserializeUntyped(filtersJson);
    Set<String> filterIds = new Set<String>();
    for(Object obj : filters){
        Map<String,Object> filterMap = (Map<String,Object>) obj;
       
            filterIds.add(String.valueOf(filterMap.get('id')));
    }

    if(filterIds.isEmpty()){
        return;
    }

    List<Filter_Setting__c> existingFilters = [
        SELECT Id
        FROM Filter_Setting__c
        WHERE filterID__c IN :filterIds
    ];

    if(!existingFilters.isEmpty()){
        delete existingFilters;
    }
}

    
    @AuraEnabled
public static void updateFilters(String filtersJson) {

    if(String.isBlank(filtersJson)){
        return;
    }

    List<Object> filters = (List<Object>) JSON.deserializeUntyped(filtersJson);

    Map<String, Map<String,Object>> filterMapById = new Map<String, Map<String,Object>>();
    Set<String> filterIds = new Set<String>();

    for(Object obj : filters){
        Map<String,Object> filterMap = (Map<String,Object>) obj;
        String filterId = String.valueOf(filterMap.get('id'));

        filterIds.add(filterId);
        filterMapById.put(filterId, filterMap);
    }

    List<Filter_Setting__c> filtersToUpdate = [
        SELECT Id, filterID__c, Name, Operator__c, Value__c
        FROM Filter_Setting__c
        WHERE filterID__c IN :filterIds
    ];

    for(Filter_Setting__c f : filtersToUpdate){

        Map<String,Object> data = filterMapById.get(f.filterID__c);

        f.Name = (String)data.get('selectedRuleField');
        f.Operator__c = (String)data.get('selectedRuleOperator');

        Object valueObj = data.get('selectedRuleValue');
        f.Value__c = valueObj != null ? String.valueOf(valueObj) : null;
    }

    if(!filtersToUpdate.isEmpty()){
        update filtersToUpdate;
    }
}
}