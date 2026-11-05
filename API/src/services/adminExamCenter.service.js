const { sql, getPool } = require('../config/database');
const { ApiError } = require('../utils/ApiError');

class AdminExamCenterService {
  /**
   * 1. Get Global Config (Links & Toggles)
   */
  async getGlobalConfig() {
    const pool = await getPool();
    const result = await pool.request().execute('EXAMCENTRE.sp_ExamCentre_GetGlobalConfig');
    return result.recordset || [];
  }

  /**
   * 2. Save Global Config Item
   */
  async saveGlobalConfig(configKey, configValue, updatedBy = null) {
    if (!configKey) {
      throw new ApiError(400, 'ConfigKey is required.');
    }
    const pool = await getPool();
    const result = await pool
      .request()
      .input('ConfigKey', sql.VarChar(64), String(configKey).trim())
      .input('ConfigValue', sql.NVarChar(sql.MAX), String(configValue ?? ''))
      .input('UpdatedBy', sql.NVarChar(100), updatedBy ? String(updatedBy) : 'Admin')
      .execute('EXAMCENTRE.sp_ExamCentre_SaveGlobalConfig');

    return result.recordset && result.recordset[0];
  }

  /**
   * 3. Batch Update Global Config
   */
  async batchSaveGlobalConfig(items = [], updatedBy = null) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new ApiError(400, 'Items array is required.');
    }
    for (const item of items) {
      if (item.configKey) {
        await this.saveGlobalConfig(item.configKey, item.configValue, updatedBy);
      }
    }
    return this.getGlobalConfig();
  }

  /**
   * 4. Get States List for Filters
   */
  async getStates() {
    const pool = await getPool();
    const result = await pool.request().execute('EXAMCENTRE.sp_Admin_GetStates');
    return result.recordset || [];
  }

  /**
   * 5. Get Exam Centres Master (Paginated, Search, Filters, Metrics, Tracking)
   */
  async getExamCentres({ search, stateId, status, page = 1, limit = 25 }) {
    const pool = await getPool();
    const request = pool.request();

    if (search && String(search).trim()) {
      request.input('Search', sql.NVarChar(100), String(search).trim());
    }
    if (stateId && !isNaN(Number(stateId))) {
      request.input('StateId', sql.Int, Number(stateId));
    }
    if (status && String(status).trim() && status.toLowerCase() !== 'all') {
      request.input('Status', sql.VarChar(50), String(status).trim());
    }

    request.input('PageNumber', sql.Int, Math.max(1, parseInt(page, 10) || 1));
    request.input('PageSize', sql.Int, Math.min(100, Math.max(1, parseInt(limit, 10) || 25)));

    const result = await request.execute('EXAMCENTRE.sp_Admin_GetExamCentres');

    const metrics = (result.recordsets && result.recordsets[0] && result.recordsets[0][0]) || {
      TotalExamCentres: 0,
      ActiveCentres: 0,
      UnderReviewCentres: 0,
      TotalSeatingCapacity: 0,
    };

    const rows = (result.recordsets && result.recordsets[1]) || [];
    const totalRecords = rows.length > 0 ? rows[0].TotalRecords : 0;

    return {
      metrics: {
        totalExamCentres: metrics.TotalExamCentres,
        activeCentres: metrics.ActiveCentres,
        underReviewCentres: metrics.UnderReviewCentres,
        totalSeatingCapacity: metrics.TotalSeatingCapacity,
        averageFillRate: 0,
      },
      pagination: {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 25,
        totalRecords,
        totalPages: Math.ceil(totalRecords / (parseInt(limit, 10) || 25)) || 1,
      },
      centres: rows.map((r) => ({
        id: r.Id,
        examCentreId: r.ExamCentreId || '',
        examCentreCode: r.ExamCentreCode || '',
        centreName: r.CentreName || '',
        institutionName: r.InstitutionName || '',
        address: r.Address || '',
        pincode: r.Pincode ? String(r.Pincode).trim() : '',
        board: r.Board || '-',
        highestClass: r.HighestClass || '-',
        expectedStudents: r.ExpectedStudents ?? r.Capacity ?? 0,
        capacity: r.Capacity || 0,
        status: r.Status || 'active',
        stateId: r.StateId,
        stateName: r.StateName || '-',
        districtId: r.DistrictId,
        districtName: r.DistrictName || '-',
        contactPerson: r.ContactPerson || '',
        contactPhone: r.ContactPhone || '',
        contactEmail: r.ContactEmail || '',
        googleMapLink: r.GoogleMapLink || '',
        // OMR Tracking summary
        hoDispatched: !!r.HoDispatched,
        hoDispatchDate: r.HoDispatchDate ? new Date(r.HoDispatchDate).toISOString().split('T')[0] : null,
        hoDispatchedCount: r.HoDispatchedCount,
        hoTrackingNumber: r.HoTrackingNumber || '',
        centreReceived: !!r.CentreReceived,
        centreReceivedDate: r.CentreReceivedDate ? new Date(r.CentreReceivedDate).toISOString().split('T')[0] : null,
        centreDispatched: !!r.CentreDispatched,
        centreDispatchDate: r.CentreDispatchDate ? new Date(r.CentreDispatchDate).toISOString().split('T')[0] : null,
        centreDispatchedCount: r.CentreDispatchedCount,
        centreTrackingNumber: r.CentreTrackingNumber || '',
        hoReceived: !!r.HoReceived,
        hoReceivedDate: r.HoReceivedDate ? new Date(r.HoReceivedDate).toISOString().split('T')[0] : null,
        hoReceivedCount: r.HoReceivedCount,
      })),
    };
  }

  /**
   * 6. Get Centre Full Profile & Unified OMR Tracking for Admin Ops Modal/Drawer
   */
  async getExamCentreDetails(centreCode) {
    if (!centreCode) {
      throw new ApiError(400, 'Centre code is required.');
    }
    const pool = await getPool();

    // 1. Centre Profile
    const profileRes = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .execute('EXAMCENTRE.sp_ExamCentre_GetByCode');

    const profileRow = profileRes.recordsets && profileRes.recordsets[0] && profileRes.recordsets[0][0];
    if (!profileRow) {
      throw new ApiError(404, `Exam Centre with code "${centreCode}" not found.`);
    }

    // 2. Tracking Data
    const trackingRes = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .execute('EXAMCENTRE.sp_ExamCentre_GetOmrTracking');

    const t = (trackingRes.recordset && trackingRes.recordset[0]) || {};

    return {
      profile: {
        id: profileRow.Id,
        examCentreId: profileRow.ExamCentreId,
        examCentreCode: profileRow.ExamCentreCode,
        centreName: profileRow.CentreName,
        institutionName: profileRow.InstitutionName,
        address: profileRow.Address,
        pincode: profileRow.Pincode ? String(profileRow.Pincode).trim() : '',
        capacity: profileRow.Capacity,
        contactPerson: profileRow.ContactPerson,
        contactPhone: profileRow.ContactPhone,
        contactEmail: profileRow.ContactEmail,
        googleMapLink: profileRow.GoogleMapLink,
        status: profileRow.Status || 'active',
      },
      tracking: {
        examCentreCode: centreCode,
        // Stage 1
        hoDispatched: !!t.HoDispatched,
        hoDispatchDate: t.HoDispatchDate ? new Date(t.HoDispatchDate).toISOString().split('T')[0] : null,
        hoDispatchedCount: t.HoDispatchedCount !== undefined ? t.HoDispatchedCount : null,
        hoSpocName: t.HoSpocName || '',
        hoVendorName: t.HoVendorName || '',
        hoTrackingNumber: t.HoTrackingNumber || '',
        hoRemark: t.HoRemark || '',
        centreReceived: !!t.CentreReceived,
        centreReceivedDate: t.CentreReceivedDate ? new Date(t.CentreReceivedDate).toISOString().split('T')[0] : null,
        centreReceivedSpocName: t.CentreReceivedSpocName || '',
        centreReceivedRemark: t.CentreReceivedRemark || '',
        // Stage 2
        centreDispatched: !!t.CentreDispatched,
        centreDispatchDate: t.CentreDispatchDate ? new Date(t.CentreDispatchDate).toISOString().split('T')[0] : null,
        centreDispatchedCount: t.CentreDispatchedCount !== undefined ? t.CentreDispatchedCount : null,
        centreSpocName: t.CentreSpocName || '',
        centreVendorName: t.CentreVendorName || '',
        centreTrackingNumber: t.CentreTrackingNumber || '',
        centreRemark: t.CentreRemark || '',
        hoReceived: !!t.HoReceived,
        hoReceivedDate: t.HoReceivedDate ? new Date(t.HoReceivedDate).toISOString().split('T')[0] : null,
        hoReceivedCount: t.HoReceivedCount !== undefined ? t.HoReceivedCount : null,
        hoReceivedSpocName: t.HoReceivedSpocName || '',
        hoReceivedRemark: t.HoReceivedRemark || '',
        updatedAt: t.UpdatedAt,
      },
    };
  }

  /**
   * 7. Admin Saves Stage 1: Head Office OMR Dispatch Details
   */
  async saveHoOmrDispatch(centreCode, payload, updatedBy = 'Admin') {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    const pool = await getPool();
    const countVal = payload.hoDispatchedCount !== undefined && payload.hoDispatchedCount !== null && payload.hoDispatchedCount !== ''
      ? Number(payload.hoDispatchedCount)
      : null;

    const result = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .input('HoDispatched', sql.Bit, payload.hoDispatched ? 1 : 0)
      .input('HoDispatchDate', sql.Date, payload.hoDispatched && payload.hoDispatchDate ? new Date(payload.hoDispatchDate) : null)
      .input('HoDispatchedCount', sql.Int, !isNaN(countVal) ? countVal : null)
      .input('HoSpocName', sql.NVarChar(150), payload.hoSpocName ? String(payload.hoSpocName).trim() : null)
      .input('HoVendorName', sql.NVarChar(150), payload.hoVendorName ? String(payload.hoVendorName).trim() : null)
      .input('HoTrackingNumber', sql.VarChar(100), payload.hoTrackingNumber ? String(payload.hoTrackingNumber).trim() : null)
      .input('HoRemark', sql.NVarChar(500), payload.hoRemark ? String(payload.hoRemark).trim() : null)
      .input('UpdatedBy', sql.NVarChar(100), updatedBy)
      .execute('EXAMCENTRE.sp_Admin_SaveHoOmrDispatch');

    return result.recordset && result.recordset[0];
  }

  /**
   * 8. Admin Saves Stage 2: Head Office OMR Receipt Confirmation
   */
  async saveHoOmrReceipt(centreCode, payload, updatedBy = 'Admin') {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    const pool = await getPool();
    const countVal = payload.hoReceivedCount !== undefined && payload.hoReceivedCount !== null && payload.hoReceivedCount !== ''
      ? Number(payload.hoReceivedCount)
      : null;

    const result = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .input('HoReceived', sql.Bit, payload.hoReceived ? 1 : 0)
      .input('HoReceivedDate', sql.Date, payload.hoReceived && payload.hoReceivedDate ? new Date(payload.hoReceivedDate) : null)
      .input('HoReceivedCount', sql.Int, !isNaN(countVal) ? countVal : null)
      .input('HoReceivedSpocName', sql.NVarChar(150), payload.hoReceivedSpocName ? String(payload.hoReceivedSpocName).trim() : null)
      .input('HoReceivedRemark', sql.NVarChar(500), payload.hoReceivedRemark ? String(payload.hoReceivedRemark).trim() : null)
      .input('UpdatedBy', sql.NVarChar(100), updatedBy)
      .execute('EXAMCENTRE.sp_Admin_SaveHoOmrReceipt');

    return result.recordset && result.recordset[0];
  }

  /**
   * 9. Get Attendance Records for Excel Export (Single Sheet)
   */
  async getAttendanceRecords(centreCode) {
    if (!centreCode) {
      throw new ApiError(400, 'Centre code is required.');
    }
    const pool = await getPool();

    // 1. Fetch Centre Details
    const centreRes = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .execute('EXAMCENTRE.sp_ExamCentre_GetByCode');

    const centreRow = centreRes.recordsets && centreRes.recordsets[0] && centreRes.recordsets[0][0];
    if (!centreRow) {
      throw new ApiError(404, `Exam Centre with code "${centreCode}" not found.`);
    }

    const centreId = centreRow.Id || centreRow.ExamCentreId;

    // 2. Query Student Master + ExamCentreStudentAttendance via Stored Procedure
    const studentsRes = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .input('CentreId', sql.Int, centreId || null)
      .execute('EXAMCENTRE.sp_Admin_GetCentreAttendanceRoster');

    const rows = studentsRes.recordset || [];

    // 3. Compute Summary statistics
    const totalAllotted = rows.length;
    let presentCount = 0;
    let absentCount = 0;
    let notMarkedCount = 0;

    const students = rows.map((r, idx) => {
      let status = 'NOT MARKED';
      if (r.IsPresent === true || r.IsPresent === 1) {
        status = 'PRESENT';
        presentCount++;
      } else if (r.IsPresent === false || r.IsPresent === 0) {
        status = 'ABSENT';
        absentCount++;
      } else {
        notMarkedCount++;
      }

      return {
        srNo: idx + 1,
        studentId: r.StudentRegistrationId,
        candidateName: r.CandidateName || '-',
        phoneNumber: r.PhoneNumber || '',
        category: r.Category || '-',
        currentClass: r.CurrentClass || '-',
        gender: r.Gender || 'Unspecified',
        aadhaarNo: r.AadhaarNo || '',
        hallTicketNo: r.HallTicketNo || '-',
        attendanceStatus: status,
        markedBy: r.MarkedBy || '-',
        markedAt: r.MarkedAt ? new Date(r.MarkedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '-',
      };
    });

    const turnoutPercentage = totalAllotted > 0 
      ? ((presentCount / totalAllotted) * 100).toFixed(1) + '%' 
      : '0.0%';

    return {
      centre: {
        centreCode: centreRow.ExamCentreCode || centreCode,
        centreName: centreRow.CentreName || centreRow.InstitutionName || '',
        institutionName: centreRow.InstitutionName || '',
        address: centreRow.Address || '',
        pincode: centreRow.Pincode ? String(centreRow.Pincode).trim() : '',
        capacity: centreRow.Capacity || 0,
        contactPerson: centreRow.ContactPerson || '',
        contactPhone: centreRow.ContactPhone || '',
        contactEmail: centreRow.ContactEmail || '',
      },
      summary: {
        totalAllotted,
        presentCount,
        absentCount,
        notMarkedCount,
        turnoutPercentage,
      },
      students,
    };
  }
}

module.exports = new AdminExamCenterService();
