# ============================================================

# CRM Employee API — cURL Test Collection

# ============================================================

# Usage:

# 1. Run Auth → Register/Login first to get tokens

# 2. Replace placeholder values:

# - {{ACCESS_TOKEN}} → token from login response

# - {{REFRESH_TOKEN}} → refreshToken from login response

# - {{EMPLOYEE_ID}} → MongoDB \_id of EmployeeProfile

# - {{USER_ID}} → MongoDB \_id of User

# - {{LEAVE_ID}} → MongoDB \_id of a Leave

# - {{PAYROLL_ID}} → MongoDB \_id of a Payroll

# ============================================================

BASE=http://localhost:5000/api

# ============================================================

# 1. AUTH

# ============================================================

# --- Register superadmin ---

curl -s -X POST "$BASE/auth/register" \
 -H "Content-Type: application/json" \
 -d '{
"name": "Super Admin",
"email": "superadmin@crm.com",
"password": "Admin@1234",
"role": "superadmin"
}' | jq .

# --- Register HR user ---

curl -s -X POST "$BASE/auth/register" \
 -H "Content-Type: application/json" \
 -d '{
"name": "HR Manager",
"email": "hr@crm.com",
"password": "Hr@1234",
"role": "hr"
}' | jq .

# --- Register employee user ---

curl -s -X POST "$BASE/auth/register" \
 -H "Content-Type: application/json" \
 -d '{
"name": "John Doe",
"email": "john@crm.com",
"password": "John@1234",
"role": "employee"
}' | jq .

# --- Login as superadmin ---

curl -s -X POST "$BASE/auth/login" \
 -H "Content-Type: application/json" \
 -d '{
"email": "superadmin@crm.com",
"password": "Admin@1234"
}' | jq .

# --- Login as HR ---

curl -s -X POST "$BASE/auth/login" \
 -H "Content-Type: application/json" \
 -d '{
"email": "hr@crm.com",
"password": "Hr@1234"
}' | jq .

# --- Login as employee ---

curl -s -X POST "$BASE/auth/login" \
 -H "Content-Type: application/json" \
 -d '{
"email": "john@crm.com",
"password": "John@1234"
}' | jq .

# --- Refresh access token ---

curl -s -X POST "$BASE/auth/refresh" \
 -H "Content-Type: application/json" \
 -d '{
"refreshToken": "{{REFRESH_TOKEN}}"
}' | jq .

# --- Logout ---

curl -s -X POST "$BASE/auth/logout" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# ============================================================

# 2. EMPLOYEE PROFILES

# ============================================================

# --- Create employee profile (HR/admin) ---

# Replace {{USER_ID}} with the \_id from the employee register response

curl -s -X POST "$BASE/employees" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"userId": "{{USER_ID}}",
"employeeId": "EMP001",
"department": "Engineering",
"designation": "Software Engineer",
"joinDate": "2024-01-15",
"employmentType": "full-time",
"gender": "male",
"dateOfBirth": "1995-06-20",
"phone": "9876543210",
"presentAddress": {
"street": "123 MG Road",
"city": "Bengaluru",
"state": "Karnataka",
"postalCode": "560001",
"country": "India"
},
"emergencyContacts": [
{
"name": "Jane Doe",
"relationship": "Spouse",
"phone": "9876543211"
}
],
"bankDetails": {
"bankName": "HDFC Bank",
"accountNumber": "50100123456789",
"ifscCode": "HDFC0001234",
"accountHolderName": "John Doe",
"accountType": "savings"
},
"panNumber": "ABCDE1234F"
}' | jq .

# --- List all employees (with pagination + filters) ---

curl -s "$BASE/employees?page=1&limit=10&sort=-createdAt" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Filter by department ---

curl -s "$BASE/employees?department=Engineering&status=active" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Get own profile (any logged-in user) ---

curl -s "$BASE/employees/me" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Get employee by ID ---

curl -s "$BASE/employees/{{EMPLOYEE_ID}}" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Update employee profile ---

curl -s -X PUT "$BASE/employees/{{EMPLOYEE_ID}}" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"designation": "Senior Software Engineer",
"department": "Engineering",
"phone": "9123456789",
"status": "active"
}' | jq .

# --- Soft delete employee (superadmin/admin) ---

curl -s -X DELETE "$BASE/employees/{{EMPLOYEE_ID}}" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# ============================================================

# 3. LEAVES

# ============================================================

# --- Apply for leave (employee) ---

curl -s -X POST "$BASE/leaves" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"leaveType": "casual",
"from": "2025-04-10",
"to": "2025-04-11",
"reason": "Personal work"
}' | jq .

# --- Apply for half-day leave ---

curl -s -X POST "$BASE/leaves" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"leaveType": "sick",
"from": "2025-04-15",
"to": "2025-04-15",
"reason": "Doctor appointment",
"isHalfDay": true,
"halfDayPeriod": "morning"
}' | jq .

# --- Apply for earned leave ---

curl -s -X POST "$BASE/leaves" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"leaveType": "earned",
"from": "2025-05-01",
"to": "2025-05-05",
"reason": "Vacation"
}' | jq .

# --- List all leaves (HR sees all; employee sees own) ---

curl -s "$BASE/leaves?page=1&limit=10" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Filter leaves by status ---

curl -s "$BASE/leaves?status=pending" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Filter by leave type and date range ---

curl -s "$BASE/leaves?leaveType=casual&from=2025-04-01&to=2025-04-30" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Approve leave (HR/manager) ---

curl -s -X PATCH "$BASE/leaves/{{LEAVE_ID}}/approve" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Reject leave (HR/manager) ---

curl -s -X PATCH "$BASE/leaves/{{LEAVE_ID}}/reject" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"reason": "Team bandwidth constraint during this period"
}' | jq .

# --- Cancel leave (employee, own pending leave only) ---

curl -s -X PATCH "$BASE/leaves/{{LEAVE_ID}}/cancel" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# ============================================================

# 4. ATTENDANCE

# ============================================================

# --- Clock in ---

curl -s -X POST "$BASE/attendance/clock-in" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"isWFH": false
}' | jq .

# --- Clock in (WFH) ---

curl -s -X POST "$BASE/attendance/clock-in" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"isWFH": true
}' | jq .

# --- Clock out ---

curl -s -X POST "$BASE/attendance/clock-out" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- List attendance (own or all for HR) ---

curl -s "$BASE/attendance?page=1&limit=20" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Filter attendance by date range ---

curl -s "$BASE/attendance?from=2025-04-01&to=2025-04-30&status=present" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Filter WFH only ---

curl -s "$BASE/attendance?isWFH=true&page=1&limit=10" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Monthly attendance summary (HR/manager) ---

curl -s "$BASE/attendance/summary/{{EMPLOYEE_ID}}?month=4&year=2025" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# ============================================================

# 5. SALARY STRUCTURE

# ============================================================

# --- Create salary structure (HR/admin) ---

# Replace {{EMPLOYEE_ID}} with EmployeeProfile \_id

curl -s -X POST "$BASE/salary" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"employee": "{{EMPLOYEE_ID}}",
"effectiveFrom": "2024-01-15",
"basicSalary": 50000,
"hra": 20000,
"travelAllowance": 3000,
"medicalAllowance": 1500,
"specialAllowance": 5000,
"providentFund": 6000,
"professionalTax": 200,
"incomeTax": 3000,
"paymentMode": "bank-transfer"
}' | jq .

# --- Get salary structure ---

curl -s "$BASE/salary/{{EMPLOYEE_ID}}" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Update salary (increment) ---

curl -s -X PUT "$BASE/salary/{{EMPLOYEE_ID}}" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"basicSalary": 60000,
"hra": 24000,
"specialAllowance": 6000,
"effectiveFrom": "2025-04-01"
}' | jq .

# ============================================================

# 6. PAYROLL

# ============================================================

# --- Generate monthly payroll (HR/admin) ---

curl -s -X POST "$BASE/payroll/generate" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" \
 -H "Content-Type: application/json" \
 -d '{
"employee": "{{EMPLOYEE_ID}}",
"month": 3,
"year": 2025
}' | jq .

# --- List payroll records ---

curl -s "$BASE/payroll?page=1&limit=10" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Filter by employee and year ---

curl -s "$BASE/payroll?employee={{EMPLOYEE_ID}}&year=2025" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Filter by month and status ---

curl -s "$BASE/payroll?month=3&year=2025&status=processed" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# --- Mark payroll as paid ---

curl -s -X PATCH "$BASE/payroll/{{PAYROLL_ID}}/mark-paid" \
 -H "Authorization: Bearer {{ACCESS_TOKEN}}" | jq .

# ============================================================

# 7. HEALTH CHECK

# ============================================================

curl -s "$BASE/health" | jq .

# ============================================================

# QUICK START SEQUENCE (copy-paste flow)

# ============================================================

#

# Step 1: Register + Login as superadmin → copy accessToken

#

# curl -s -X POST http://localhost:5000/api/auth/register \

# -H "Content-Type: application/json" \

# -d '{"name":"Super Admin","email":"superadmin@crm.com","password":"Admin@1234","role":"superadmin"}' | jq .

#

# curl -s -X POST http://localhost:5000/api/auth/login \

# -H "Content-Type: application/json" \

# -d '{"email":"superadmin@crm.com","password":"Admin@1234"}' | jq .

#

# Step 2: Register an employee user → copy \_id as USER_ID

#

# curl -s -X POST http://localhost:5000/api/auth/register \

# -H "Content-Type: application/json" \

# -d '{"name":"John Doe","email":"john@crm.com","password":"John@1234","role":"employee"}' | jq .

#

# Step 3: Create employee profile → copy \_id as EMPLOYEE_ID

#

# curl -s -X POST http://localhost:5000/api/employees \

# -H "Authorization: Bearer <ACCESS_TOKEN>" \

# -H "Content-Type: application/json" \

# -d '{"userId":"<USER_ID>","employeeId":"EMP001","department":"Engineering","designation":"SWE","joinDate":"2024-01-15"}' | jq .

#

# Step 4: Create salary structure

#

# curl -s -X POST http://localhost:5000/api/salary \

# -H "Authorization: Bearer <ACCESS_TOKEN>" \

# -H "Content-Type: application/json" \

# -d '{"employee":"<EMPLOYEE_ID>","effectiveFrom":"2024-01-15","basicSalary":50000,"hra":20000,"travelAllowance":3000,"medicalAllowance":1500,"specialAllowance":5000,"providentFund":6000,"professionalTax":200,"incomeTax":3000}' | jq .

#

# Step 5: Clock in as employee (login as john first)

#

# curl -s -X POST http://localhost:5000/api/attendance/clock-in \

# -H "Authorization: Bearer <EMPLOYEE_ACCESS_TOKEN>" \

# -H "Content-Type: application/json" \

# -d '{"isWFH":false}' | jq .

#

# Step 6: Apply for leave (as employee)

#

# curl -s -X POST http://localhost:5000/api/leaves \

# -H "Authorization: Bearer <EMPLOYEE_ACCESS_TOKEN>" \

# -H "Content-Type: application/json" \

# -d '{"leaveType":"casual","from":"2025-04-10","to":"2025-04-11","reason":"Personal"}' | jq .

#

# Step 7: Generate payroll (as admin)

#

# curl -s -X POST http://localhost:5000/api/payroll/generate \

# -H "Authorization: Bearer <ACCESS_TOKEN>" \

# -H "Content-Type: application/json" \

# -d '{"employee":"<EMPLOYEE_ID>","month":3,"year":2025}' | jq .

#

# ============================================================
