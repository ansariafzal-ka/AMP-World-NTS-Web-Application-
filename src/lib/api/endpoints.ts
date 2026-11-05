/**
 * Centralized API Endpoints
 * Conforms strictly to the backend route hierarchy:
 * /api/web/auth/...
 * /api/web/users/...
 * /api/web/admin/cms/...
 */

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/web/auth/login',
    LOGOUT: '/api/web/auth/logout',
    ME: '/api/web/auth/me',
  },
  USERS: {
    BASE: '/api/web/users',
    BY_ID: (id: string) => `/api/web/users/${id}`,
  },
  CMS: {
    PAGES: '/api/web/admin/cms/pages',
    PAGE_BY_ID: (id: string) => `/api/web/admin/cms/pages/${id}`,
    PUBLIC_PAGE_BY_SLUG: (slug: string) => `/api/web/admin/cms/public/pages/${slug}`,
  },
  EXAM_CENTER: {
    CHECK_MOBILE: '/api/web/exam-center/check-mobile',
    SEND_OTP: '/api/web/exam-center/send-otp',
    VERIFY_OTP: '/api/web/exam-center/verify-otp',
    DASHBOARD: '/api/web/exam-center/dashboard',
    ATTENDANCE_SUMMARY: '/api/web/exam-center/attendance-summary',
    ATTENDANCE_STUDENTS: '/api/web/exam-center/attendance/students',
    ATTENDANCE_SHEET: '/api/web/exam-center/attendance/sheet',
    ATTENDANCE_SAVE: '/api/web/exam-center/attendance/save',
    OMR_DISPATCH: '/api/web/exam-center/omr-dispatch',
  },
} as const;