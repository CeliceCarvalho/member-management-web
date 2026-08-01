import './styles/fonts.css';

import { CssBaseline, ThemeProvider } from '@mui/material';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { AttendancePage } from './pages/AttendancePage';
import { AttendanceSuccessPage } from './pages/AttendanceSuccessPage';
import { AdminAttendancePage } from './pages/admin/AdminAttendancePage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { EditEventPage } from './pages/admin/EditEventPage';
import { EditGroupPage } from './pages/admin/EditGroupPage';
import { EditMemberPage } from './pages/admin/EditMemberPage';
import { EventDetailPage } from './pages/admin/EventDetailPage';
import { EventsCalendarPage } from './pages/admin/EventsCalendarPage';
import { GroupDetailPage } from './pages/admin/GroupDetailPage';
import { GroupMembersPage } from './pages/admin/GroupMembersPage';
import { GroupsListPage } from './pages/admin/GroupsListPage';
import { MemberDetailPage } from './pages/admin/MemberDetailPage';
import { MembersDirectoryPage } from './pages/admin/MembersDirectoryPage';
import { NewEventPage } from './pages/admin/NewEventPage';
import { NewGroupPage } from './pages/admin/NewGroupPage';
import { NewMemberPage } from './pages/admin/NewMemberPage';
import { EventPickerPage } from './pages/EventPickerPage';
import { theme } from './theme';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<EventPickerPage />} />
          <Route path="/attendance/:eventId" element={<AttendancePage />} />
          <Route path="/attendance/:eventId/success" element={<AttendanceSuccessPage />} />
          <Route path="/admin" element={<MembersDirectoryPage />} />
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/members" element={<MembersDirectoryPage />} />
          <Route path="/admin/members/new" element={<NewMemberPage />} />
          <Route path="/admin/members/:memberId" element={<MemberDetailPage />} />
          <Route path="/admin/members/:memberId/edit" element={<EditMemberPage />} />
          <Route path="/admin/events" element={<EventsCalendarPage />} />
          <Route path="/admin/events/new" element={<NewEventPage />} />
          <Route path="/admin/events/:eventId" element={<EventDetailPage />} />
          <Route path="/admin/events/:eventId/attendance" element={<AdminAttendancePage />} />
          <Route path="/admin/events/:eventId/edit" element={<EditEventPage />} />
          <Route path="/admin/groups" element={<GroupsListPage />} />
          <Route path="/admin/groups/new" element={<NewGroupPage />} />
          <Route path="/admin/groups/:groupId" element={<GroupDetailPage />} />
          <Route path="/admin/groups/:groupId/edit" element={<EditGroupPage />} />
          <Route path="/admin/groups/:groupId/members" element={<GroupMembersPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
