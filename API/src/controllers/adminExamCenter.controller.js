const adminExamCenterService = require('../services/adminExamCenter.service');
const examCenterService = require('../services/examCenter.service');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiResponse } = require('../utils/ApiResponse');
const { ApiError } = require('../utils/ApiError');

class AdminExamCenterController {
  // 1. GET /api/web/admin/exam-centres/global-config
  getGlobalConfig = asyncHandler(async (req, res) => {
    const data = await adminExamCenterService.getGlobalConfig();
    return res.status(200).json(new ApiResponse(200, data, 'Global config retrieved successfully.'));
  });

  // 2. PUT /api/web/admin/exam-centres/global-config
  saveGlobalConfig = asyncHandler(async (req, res) => {
    const { items, configKey, configValue } = req.body;
    let data;

    if (Array.isArray(items)) {
      data = await adminExamCenterService.batchSaveGlobalConfig(items, req.user?.username || req.user?.phone || 'Admin');
    } else if (configKey) {
      data = await adminExamCenterService.saveGlobalConfig(configKey, configValue, req.user?.username || req.user?.phone || 'Admin');
    } else {
      throw new ApiError(400, 'Invalid payload: provide items array or configKey.');
    }

    return res.status(200).json(new ApiResponse(200, data, 'Global config saved successfully.'));
  });

  // 3. GET /api/web/admin/exam-centres/states
  getStates = asyncHandler(async (req, res) => {
    const data = await adminExamCenterService.getStates();
    return res.status(200).json(new ApiResponse(200, data, 'States list retrieved successfully.'));
  });

  // 4. GET /api/web/admin/exam-centres
  getExamCentres = asyncHandler(async (req, res) => {
    const { search, stateId, status, page, limit } = req.query;
    const data = await adminExamCenterService.getExamCentres({
      search,
      stateId,
      status,
      page,
      limit,
    });
    return res.status(200).json(new ApiResponse(200, data, 'Exam centres retrieved successfully.'));
  });

  // 5. GET /api/web/admin/exam-centres/:centreCode
  getExamCentreDetails = asyncHandler(async (req, res) => {
    const { centreCode } = req.params;
    const data = await adminExamCenterService.getExamCentreDetails(centreCode);
    return res.status(200).json(new ApiResponse(200, data, 'Exam centre details retrieved successfully.'));
  });

  // 6. POST /api/web/admin/exam-centres/:centreCode/ho-dispatch
  saveHoOmrDispatch = asyncHandler(async (req, res) => {
    const { centreCode } = req.params;
    const payload = req.body;

    if (payload.hoDispatched && !payload.hoDispatchDate) {
      throw new ApiError(400, 'Dispatch Date is required when OMR Dispatched is checked.');
    }

    const data = await adminExamCenterService.saveHoOmrDispatch(
      centreCode,
      payload,
      req.user?.username || req.user?.phone || 'Admin'
    );

    return res.status(200).json(new ApiResponse(200, data, 'Head Office OMR dispatch details saved successfully.'));
  });

  // 7. POST /api/web/admin/exam-centres/:centreCode/ho-receipt
  saveHoOmrReceipt = asyncHandler(async (req, res) => {
    const { centreCode } = req.params;
    const payload = req.body;

    if (payload.hoReceived && !payload.hoReceivedDate) {
      throw new ApiError(400, 'Received Date is required when OMR Received is checked.');
    }

    const data = await adminExamCenterService.saveHoOmrReceipt(
      centreCode,
      payload,
      req.user?.username || req.user?.phone || 'Admin'
    );

    return res.status(200).json(new ApiResponse(200, data, 'Head Office OMR return receipt saved successfully.'));
  });

  // 8. GET /api/web/admin/exam-centres/:centreCode/attendance-sheet
  getAttendanceSheet = asyncHandler(async (req, res) => {
    const { centreCode } = req.params;
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    const data = await examCenterService.getAttendanceSheetData(centreCode);
    return res.status(200).json(new ApiResponse(200, data, 'Attendance sheet data fetched successfully.'));
  });

  // 9. GET /api/web/admin/exam-centres/:centreCode/attendance-records
  getAttendanceRecords = asyncHandler(async (req, res) => {
    const { centreCode } = req.params;
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    const data = await adminExamCenterService.getAttendanceRecords(centreCode);
    return res.status(200).json(new ApiResponse(200, data, 'Attendance records fetched successfully.'));
  });
}

module.exports = new AdminExamCenterController();
