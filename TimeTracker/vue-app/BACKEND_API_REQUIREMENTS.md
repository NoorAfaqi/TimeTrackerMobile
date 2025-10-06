# 🚀 **BACKEND API REQUIREMENTS**
## **Gotham Time Manager - Complete API Specification**

---

## 📋 **OVERVIEW**

This document outlines all the backend APIs required to support the Gotham Time Manager frontend application. The APIs are organized by functional modules and include authentication, authorization, data validation, and business logic requirements.

---

## 🔐 **AUTHENTICATION & AUTHORIZATION**

### **User Authentication**
```http
POST /auth/login
POST /auth/logout
POST /auth/refresh-token
GET  /auth/me
PUT  /auth/change-password
```

### **User Management**
```http
GET    /users                    # List all users (Admin/Manager)
GET    /users/:id               # Get user details
POST   /users                   # Create new user
PUT    /users/:id               # Update user
DELETE /users/:id               # Delete user
GET    /users/:id/permissions   # Get user permissions
PUT    /users/:id/permissions   # Update user permissions
```

### **Role-Based Access Control**
```http
GET /roles                      # List available roles
GET /roles/:id/permissions      # Get role permissions
POST /roles                     # Create new role
PUT /roles/:id                  # Update role
DELETE /roles/:id               # Delete role
```

---

## ⏰ **TIME TRACKING CORE**

### **Clock In/Out Operations**
```http
GET  /clocks/:userId            # Get user's clock history
POST /clocks/:userId/toggle     # Clock in/out with enhanced data
GET  /clocks/:userId/current   # Get current session status
PUT  /clocks/:userId/correct   # Manual clock correction
```

**Enhanced Clock Data Structure:**
```json
{
  "workType": "regular|night_shift|overtime|on_call",
  "billable": true|false,
  "project": "string",
  "notes": "string",
  "location": "string",
  "device": "web|mobile|kiosk"
}
```

### **Working Times Management**
```http
GET    /working-times/:userId                    # Get user working times
GET    /working-times/:userId?start=:date&end=:date  # Date range query
GET    /working-times/:userId/:id                # Get specific working time
POST   /working-times/:userId                    # Create working time entry
PUT    /working-times/:id                       # Update working time
DELETE /working-times/:id                       # Delete working time
```

**Working Time Data Structure:**
```json
{
  "working_time": {
    "start": "2024-01-01T09:00:00Z",
    "end": "2024-01-01T17:00:00Z",
    "workType": "regular|night_shift|overtime|on_call",
    "billable": true|false,
    "project": "string",
    "notes": "string",
    "justification_required": true|false
  }
}
```

### **Team Clock Operations**
```http
POST /clocks/team/:managerId    # Team clock in/out
GET  /clocks/team/:teamId       # Get team clock status
PUT  /clocks/team/:teamId/bulk  # Bulk clock operations
```

---

## 📊 **PAYROLL & COMPENSATION**

### **Payroll Calculation**
```http
GET  /payroll/:userId?start=:date&end=:date     # Get payroll data
POST /payroll/calculate                          # Calculate payroll
POST /payroll/export                            # Export payroll data
GET  /payroll/:userId/payslips                   # Get payslips
POST /payroll/:userId/payslips                   # Generate payslip
```

**Payroll Data Structure:**
```json
{
  "employeeId": "string",
  "period": {
    "start": "2024-01-01",
    "end": "2024-01-31"
  },
  "payRates": {
    "baseRate": 25.00,
    "nightShiftMultiplier": 1.5,
    "overtimeMultiplier": 2.0
  },
  "hours": {
    "regular": 160.0,
    "nightShift": 20.0,
    "overtime": 10.0
  },
  "compensation": {
    "regularPay": 4000.00,
    "nightShiftPay": 750.00,
    "overtimePay": 500.00,
    "totalPay": 5250.00,
    "compTimeHours": 0.0
  }
}
```

### **Compensation Time**
```http
GET  /compensation/:userId                      # Get comp time balance
POST /compensation/:userId/request              # Request comp time
PUT  /compensation/:userId/approve              # Approve comp time
POST /compensation/:userId/use                  # Use comp time
```

---

## 📅 **SCHEDULE MANAGEMENT**

### **Schedule CRUD Operations**
```http
GET    /schedules                               # List schedules
GET    /schedules?teamId=:id                    # Filter by team
GET    /schedules/:id                           # Get schedule details
POST   /schedules                               # Create schedule
PUT    /schedules/:id                            # Update schedule
DELETE /schedules/:id                            # Delete schedule
```

### **Schedule Generation**
```http
POST /schedules/generate                        # Auto-generate schedule
POST /schedules/:id/publish                     # Publish schedule
POST /schedules/:id/archive                     # Archive schedule
GET  /schedules/:id/conflicts                   # Get schedule conflicts
POST /schedules/:id/resolve-conflicts           # Resolve conflicts
```

**Schedule Data Structure:**
```json
{
  "id": "string",
  "name": "string",
  "teamId": "string",
  "startDate": "2024-01-01",
  "endDate": "2024-01-07",
  "status": "draft|published|archived",
  "constraints": {
    "maxNightShifts": 3,
    "maxConsecutiveNights": 2,
    "minRestHours": 8,
    "maxDailyHours": 12
  },
  "shifts": [
    {
      "id": "string",
      "employeeId": "string",
      "date": "2024-01-01",
      "startTime": "09:00",
      "endTime": "17:00",
      "type": "regular|night_shift|overtime",
      "status": "assigned|unassigned|conflict"
    }
  ],
  "specialEvents": [
    {
      "name": "string",
      "date": "2024-01-01",
      "type": "holiday|emergency|training"
    }
  ]
}
```

### **Shift Management**
```http
GET  /shifts/:scheduleId                        # Get schedule shifts
POST /shifts/:scheduleId/assign                 # Assign shift
PUT  /shifts/:id                                # Update shift
DELETE /shifts/:id                              # Delete shift
POST /shifts/:id/swap                           # Swap shifts
```

---

## 🏖️ **LEAVE & ABSENCE MANAGEMENT**

### **Leave Requests**
```http
GET    /leave-requests/:userId                  # Get user leave requests
POST   /leave-requests/:userId                  # Create leave request
PUT    /leave-requests/:id                      # Update leave request
DELETE /leave-requests/:id                      # Delete leave request
```

### **Leave Approvals**
```http
GET  /leave-requests/pending/:managerId         # Get pending approvals
POST /leave-requests/:id/approve                # Approve leave request
POST /leave-requests/:id/reject                 # Reject leave request
GET  /leave-requests/:id/history                # Get approval history
```

**Leave Request Data Structure:**
```json
{
  "id": "string",
  "employeeId": "string",
  "type": "vacation|sick|personal|emergency",
  "startDate": "2024-01-01",
  "endDate": "2024-01-05",
  "reason": "string",
  "status": "pending|approved|rejected",
  "approverId": "string",
  "approvalDate": "2024-01-01T10:00:00Z",
  "notes": "string"
}
```

---

## ✅ **TIME JUSTIFICATIONS**

### **Justification Management**
```http
GET    /time-justifications/:userId             # Get user justifications
POST   /time-justifications/:userId             # Create justification
PUT    /time-justifications/:id                 # Update justification
DELETE /time-justifications/:id                 # Delete justification
```

### **Justification Approvals**
```http
GET  /time-justifications/pending/:managerId   # Get pending justifications
POST /time-justifications/:id/approve          # Approve justification
POST /time-justifications/:id/reject           # Reject justification
GET  /time-justifications/:id/attachments      # Get attachments
POST /time-justifications/:id/attachments      # Upload attachments
```

**Justification Data Structure:**
```json
{
  "id": "string",
  "employeeId": "string",
  "workingTimeId": "string",
  "reason": "string",
  "description": "string",
  "status": "pending|approved|rejected",
  "approverId": "string",
  "approvalDate": "2024-01-01T10:00:00Z",
  "attachments": ["string"],
  "createdAt": "2024-01-01T09:00:00Z"
}
```

---

## ♿ **ACCESSIBILITY & COMPLIANCE**

### **Accessibility Settings**
```http
GET /accessibility/:userId                      # Get user accessibility settings
PUT /accessibility/:userId                      # Update accessibility settings
GET /accessibility/themes                       # Get available themes
GET /accessibility/languages                    # Get supported languages
```

**Accessibility Data Structure:**
```json
{
  "userId": "string",
  "visual": {
    "highContrast": true|false,
    "fontSize": "small|medium|large",
    "colorBlindSupport": true|false
  },
  "motor": {
    "keyboardNavigation": true|false,
    "voiceControl": true|false,
    "gestureSupport": true|false
  },
  "cognitive": {
    "simplifiedInterface": true|false,
    "readingAssistance": true|false
  },
  "language": "en|es|fr|de",
  "timezone": "string"
}
```

### **Compliance Monitoring**
```http
GET /compliance/:teamId?start=:date&end=:date   # Get compliance data
GET /compliance/violations                      # Get compliance violations
POST /compliance/reports                        # Generate compliance report
GET /compliance/flsa-status                     # FLSA compliance status
GET /compliance/osha-status                     # OSHA compliance status
```

### **Audit Trail**
```http
GET /audit/:userId?start=:date&end=:date       # Get user audit trail
GET /audit/system?start=:date&end=:date        # Get system audit trail
POST /audit/log                                 # Log audit event
GET /audit/:id/details                          # Get audit details
```

---

## 🔗 **INTEGRATION MANAGEMENT**

### **Integration Settings**
```http
GET /integrations                               # Get integration settings
PUT /integrations                               # Update integration settings
GET /integrations/status                       # Get integration status
POST /integrations/test                        # Test integration
```

### **Bat-Signal Integration**
```http
GET  /integrations/bat-signal                  # Get Bat-signal settings
PUT  /integrations/bat-signal                  # Update Bat-signal settings
POST /integrations/bat-signal/trigger          # Trigger Bat-signal
GET  /integrations/bat-signal/history          # Get trigger history
POST /integrations/bat-signal/test             # Test Bat-signal
```

**Bat-Signal Data Structure:**
```json
{
  "enabled": true|false,
  "webhookUrl": "string",
  "triggerEvents": ["emergency", "night_shift", "overtime"],
  "notificationSettings": {
    "email": true|false,
    "sms": true|false,
    "push": true|false
  },
  "autoAssign": {
    "enabled": true|false,
    "teamId": "string",
    "shiftType": "night_shift|overtime"
  }
}
```

### **Payroll System Integration**
```http
POST /integrations/payroll/export              # Export to payroll system
GET  /integrations/payroll/formats              # Get supported formats
POST /integrations/payroll/sync                 # Sync with payroll system
GET  /integrations/payroll/status               # Get sync status
```

### **Notification System**
```http
GET  /notifications/:userId                     # Get notification settings
PUT  /notifications/:userId                     # Update notification settings
POST /notifications/send                        # Send notification
GET  /notifications/:userId/history             # Get notification history
POST /notifications/mark-read                   # Mark as read
```

---

## 📱 **MOBILE & KIOSK SUPPORT**

### **Mobile App APIs**
```http
GET  /mobile/:userId                            # Get mobile settings
PUT  /mobile/:userId                            # Update mobile settings
POST /mobile/:userId/clock                      # Mobile clock in/out
GET  /mobile/:userId/sync                       # Sync mobile data
POST /mobile/:userId/offline                    # Handle offline data
```

### **Kiosk Mode**
```http
GET  /kiosk                                    # Get kiosk settings
PUT  /kiosk                                    # Update kiosk settings
POST /kiosk/clock                              # Kiosk clock in/out
GET  /kiosk/users                               # Get kiosk users
POST /kiosk/authenticate                       # Kiosk authentication
```

---

## 🎓 **TRAINING & SUPPORT**

### **Training Modules**
```http
GET  /training/modules                          # Get training modules
POST /training/modules/:id/start                # Start training
POST /training/modules/:id/complete              # Complete training
GET  /training/:userId/progress                  # Get user progress
GET  /training/:userId/certificates              # Get certificates
```

### **System Health**
```http
GET /system/health                              # System health check
GET /system/metrics                             # System metrics
GET /system/status                              # System status
POST /system/maintenance                        # Maintenance mode
```

---

## 📈 **ANALYTICS & REPORTING**

### **Dashboard Analytics**
```http
GET /analytics/dashboard/:userId                # Get dashboard data
GET /analytics/team/:teamId                     # Get team analytics
GET /analytics/organization                     # Get org analytics
GET /analytics/productivity                     # Get productivity metrics
```

### **Reports**
```http
GET  /reports/time-tracking                     # Time tracking report
GET  /reports/payroll                           # Payroll report
GET  /reports/compliance                        # Compliance report
GET  /reports/attendance                        # Attendance report
POST /reports/custom                            # Custom report
GET  /reports/:id/download                     # Download report
```

---

## 🔧 **SYSTEM ADMINISTRATION**

### **System Configuration**
```http
GET  /admin/config                              # Get system config
PUT  /admin/config                              # Update system config
GET  /admin/users                               # Admin user management
POST /admin/users/bulk                          # Bulk user operations
GET  /admin/logs                                # System logs
POST /admin/backup                              # Create backup
POST /admin/restore                            # Restore backup
```

### **Data Management**
```http
GET  /admin/data/export                         # Export all data
POST /admin/data/import                         # Import data
GET  /admin/data/cleanup                        # Data cleanup options
POST /admin/data/cleanup                        # Execute cleanup
GET  /admin/data/stats                          # Data statistics
```

---

## 🛡️ **SECURITY & VALIDATION**

### **Input Validation Requirements**
- **Date/Time**: ISO 8601 format validation
- **User IDs**: UUID format validation
- **Amounts**: Decimal precision validation
- **File Uploads**: Size and type restrictions
- **Rate Limiting**: API call frequency limits

### **Security Headers**
- **Authentication**: JWT tokens with refresh mechanism
- **Authorization**: Role-based access control (RBAC)
- **CORS**: Configured for frontend domain
- **Rate Limiting**: Per-user and per-endpoint limits
- **Input Sanitization**: XSS and injection prevention

### **Data Privacy**
- **GDPR Compliance**: Data export/deletion capabilities
- **Audit Logging**: All data modifications logged
- **Encryption**: Sensitive data encrypted at rest
- **Access Logs**: User access tracking

---

## 📝 **API RESPONSE FORMATS**

### **Success Response**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-01T10:00:00Z"
}
```

### **Error Response**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": { ... }
  },
  "timestamp": "2024-01-01T10:00:00Z"
}
```

### **Pagination Response**
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

---

## 🚀 **DEPLOYMENT CONSIDERATIONS**

### **Environment Variables**
- Database connection strings
- JWT secret keys
- External service API keys
- File storage configurations
- Email/SMS service credentials

### **Database Requirements**
- **Primary Database**: PostgreSQL/MySQL for transactional data
- **Cache**: Redis for session management and caching
- **File Storage**: AWS S3/MinIO for attachments and exports
- **Search**: Elasticsearch for advanced reporting queries

### **External Dependencies**
- **Email Service**: SendGrid/AWS SES for notifications
- **SMS Service**: Twilio for SMS notifications
- **File Processing**: For PDF generation and data exports
- **Monitoring**: Application performance monitoring

---

## 📊 **PERFORMANCE REQUIREMENTS**

### **Response Times**
- **Authentication**: < 200ms
- **Data Retrieval**: < 500ms
- **Data Modification**: < 1000ms
- **File Operations**: < 5000ms
- **Report Generation**: < 10000ms

### **Scalability**
- **Concurrent Users**: Support 1000+ simultaneous users
- **Data Volume**: Handle 1M+ time entries
- **File Storage**: Support 100GB+ of attachments
- **API Throughput**: 10,000+ requests per minute

---

## ✅ **IMPLEMENTATION PRIORITY**

### **Phase 1 (Core Features)**
1. Authentication & User Management
2. Basic Time Tracking (Clock In/Out)
3. Working Times Management
4. Leave Requests & Approvals
5. Time Justifications

### **Phase 2 (Enhanced Features)**
1. Payroll Calculation
2. Schedule Management
3. Team Operations
4. Basic Reporting

### **Phase 3 (Advanced Features)**
1. Accessibility Features
2. Integration Management
3. Advanced Analytics
4. Mobile/Kiosk Support

### **Phase 4 (Enterprise Features)**
1. Compliance Monitoring
2. Audit Trails
3. Advanced Reporting
4. System Administration

---

This comprehensive API specification provides the foundation for building a robust, scalable backend that supports all the features implemented in the Gotham Time Manager frontend application.
