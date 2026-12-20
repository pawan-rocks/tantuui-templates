import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Button } from "@tantuui/react";
import { AppShell } from "../components/layout/AppShell";
import { ErrorState } from "../components/common/States";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { EmployeesPage } from "../features/employees/EmployeesPage";
import { EmployeeFormPage } from "../features/employees/EmployeeFormPage";
import { EmployeeDetailPage } from "../features/employees/EmployeeDetailPage";
import { DepartmentsPage } from "../features/departments/DepartmentsPage";
import { OrganizationPage } from "../features/departments/OrganizationPage";
import { AttendancePage } from "../features/attendance/AttendancePage";
import { ShiftsPage } from "../features/time/ShiftsPage";
import { HolidaysPage } from "../features/time/HolidaysPage";
import { LeaveBalancesPage, LeaveLayout, LeaveOverviewPage, LeavePoliciesPage, LeaveRequestsPage } from "../features/leave/LeavePages";
import { PayrollLayout, PayrollOverviewPage, PayslipsPage, SalaryStructuresPage } from "../features/payroll/PayrollPages";
import { CandidatesPage, InterviewsPage, JobsPage, RecruitmentIndex, RecruitmentLayout } from "../features/recruitment/RecruitmentPages";
import { GoalsPage, PerformanceIndex, PerformanceLayout, ReviewsPage } from "../features/performance/PerformancePages";
import { DocumentsPage } from "../features/documents/DocumentsPage";
import { CalendarPage } from "../features/calendar/CalendarPage";
import { ReportPreviewPage, ReportsPage } from "../features/reports/ReportsPages";
import {
  AppearanceSettingsPage, GeneralSettingsPage, NotificationSettingsPage, ProfileSettingsPage,
  SettingsIndex, SettingsLayout,
} from "../features/settings/SettingsPages";

function NotFound() {
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <ErrorState
        title="Page not found"
        description="The page you are looking for does not exist in this template."
        action={<Link to="/dashboard"><Button intent="primary">Go to overview</Button></Link>}
      />
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />

        <Route path="employees" element={<EmployeesPage />} />
        <Route path="employees/new" element={<EmployeeFormPage mode="new" />} />
        <Route path="employees/:employeeId" element={<EmployeeDetailPage />} />
        <Route path="employees/:employeeId/edit" element={<EmployeeFormPage mode="edit" />} />
        <Route path="departments" element={<DepartmentsPage />} />
        <Route path="organization" element={<OrganizationPage />} />

        <Route path="attendance" element={<AttendancePage />} />
        <Route path="shifts" element={<ShiftsPage />} />
        <Route path="holidays" element={<HolidaysPage />} />

        <Route path="leave" element={<LeaveLayout />}>
          <Route index element={<LeaveOverviewPage />} />
          <Route path="requests" element={<LeaveRequestsPage />} />
          <Route path="balances" element={<LeaveBalancesPage />} />
          <Route path="policies" element={<LeavePoliciesPage />} />
        </Route>

        <Route path="payroll" element={<PayrollLayout />}>
          <Route index element={<PayrollOverviewPage />} />
          <Route path="structures" element={<SalaryStructuresPage />} />
          <Route path="payslips" element={<PayslipsPage />} />
        </Route>

        <Route path="recruitment" element={<RecruitmentLayout />}>
          <Route index element={<RecruitmentIndex />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="candidates" element={<CandidatesPage />} />
          <Route path="interviews" element={<InterviewsPage />} />
        </Route>

        <Route path="performance" element={<PerformanceLayout />}>
          <Route index element={<PerformanceIndex />} />
          <Route path="goals" element={<GoalsPage />} />
          <Route path="reviews" element={<ReviewsPage />} />
        </Route>

        <Route path="documents" element={<DocumentsPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="reports/:reportId" element={<ReportPreviewPage />} />

        <Route path="settings" element={<SettingsLayout />}>
          <Route index element={<SettingsIndex />} />
          <Route path="general" element={<GeneralSettingsPage />} />
          <Route path="profile" element={<ProfileSettingsPage />} />
          <Route path="appearance" element={<AppearanceSettingsPage />} />
          <Route path="notifications" element={<NotificationSettingsPage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
