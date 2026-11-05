const express = require('express');
const router = express.Router();
const adminExamCenterController = require('../../../controllers/adminExamCenter.controller');
const { verifyJWT, authorizeRoles } = require('../../../middleware/auth.middleware');

// Temporarily commented out for local development testing:
// router.use(verifyJWT, authorizeRoles('Admin', 'SuperAdmin'));

// 1. Global Config & Links
router.get('/global-config', adminExamCenterController.getGlobalConfig);
router.put('/global-config', adminExamCenterController.saveGlobalConfig);

// 2. States Filter
router.get('/states', adminExamCenterController.getStates);

// 3. Paginated Exam Centres Master List
router.get('/', adminExamCenterController.getExamCentres);

// 4. Specific Centre Details & Tracking
router.get('/:centreCode', adminExamCenterController.getExamCentreDetails);

// 5. Admin Stage 1: Head Office OMR Dispatch
router.post('/:centreCode/ho-dispatch', adminExamCenterController.saveHoOmrDispatch);

// 6. Admin Stage 2: Head Office OMR Return Receipt
router.post('/:centreCode/ho-receipt', adminExamCenterController.saveHoOmrReceipt);

// 7. Admin Specific Centre Attendance Sheet
router.get('/:centreCode/attendance-sheet', adminExamCenterController.getAttendanceSheet);

// 8. Admin Specific Centre Attendance Records (Excel export)
router.get('/:centreCode/attendance-records', adminExamCenterController.getAttendanceRecords);

module.exports = router;
