const { sql, getPool } = require('../config/database');
const { ApiError } = require('../utils/ApiError');

/**
 * ExamCenter Service
 * Interacts with Microsoft SQL Server using the EXAMCENTRE schema and stored procedures.
 */
class ExamCenterService {
  /**
   * Fetches complete dashboard data for a given centre identifier (Code or Id)
   * Executes your team's official stored procedure: EXAMCENTRE.sp_ExamCentre_GetById
   */
  async getDashboardData(centreIdentifier) {
    if (!centreIdentifier) {
      throw new ApiError(400, 'Exam centre identifier is required.');
    }

    const pool = await getPool();
    let result;
    const numericId = parseInt(centreIdentifier, 10);

    if (!isNaN(numericId) && numericId > 0 && !String(centreIdentifier).startsWith('AMP') && !String(centreIdentifier).startsWith('NTS')) {
      result = await pool
        .request()
        .input('Id', sql.Int, numericId)
        .input('IncludeDeleted', sql.Bit, 0)
        .execute('EXAMCENTRE.sp_ExamCentre_GetById');
    } else {
      result = await pool
        .request()
        .input('ExamCentreCode', sql.VarChar(50), String(centreIdentifier).trim())
        .execute('EXAMCENTRE.sp_ExamCentre_GetByCode');
    }

    const centreRows = result.recordsets[0] || [];
    if (centreRows.length === 0) {
      throw new ApiError(404, `Exam centre not found for identifier: "${centreIdentifier}"`);
    }

    const centre = centreRows[0];
    const observerRows = result.recordsets[1] || [];
    const allocationRows = result.recordsets[2] || [];

    const totalFromAllocations = allocationRows.reduce((acc, row) => acc + (Number(row.Total) || 0), 0);

    return {
      id: centre.Id,
      code: centre.ExamCentreCode,
      name: centre.CentreName,
      institutionName: centre.InstitutionName,
      pocName: centre.ContactPerson,
      pocPhone: centre.ContactPhone,
      pocEmail: centre.ContactEmail || '',
      address: centre.Address,
      city: centre.DistrictName || '',
      state: centre.StateName || '',
      pincode: centre.Pincode,
      mapUrl: centre.GoogleMapLink || '',
      googleMapLink: centre.GoogleMapLink || '',
      capacityAllocated: totalFromAllocations > 0 ? totalFromAllocations : (centre.Registered || 0),
      capacityTotal: centre.ApprovedCapacity || centre.Capacity || 0,
      observers: observerRows.map((obs) => ({
        id: obs.Id,
        name: obs.Name,
        phone: obs.Mobile,
        type: obs.ObserverTypeName || (obs.ObserverTypeId === 1 ? 'AMP Observer' : 'Exam Centre Observer'),
        designation: obs.Designation || '',
      })),
      allocations: allocationRows.map((row) => ({
        id: row.Id,
        classLabel: row.ClassLabel,
        urdu: isNaN(Number(row.Urdu)) ? (row.Urdu ?? 0) : Number(row.Urdu),
        hindi: isNaN(Number(row.Hindi)) ? (row.Hindi ?? 0) : Number(row.Hindi),
        english: isNaN(Number(row.English)) ? (row.English ?? 0) : Number(row.English),
        gujarati: isNaN(Number(row.Gujarati)) ? (row.Gujarati ?? 0) : Number(row.Gujarati),
        bengali: isNaN(Number(row.Bengali)) ? (row.Bengali ?? 0) : Number(row.Bengali),
        tamil: isNaN(Number(row.Tamil)) ? (row.Tamil ?? 0) : Number(row.Tamil),
        total: Number(row.Total) || 0,
      })),
    };
  }

  /**
   * Submits attendance summary rows for an exam centre
   * Executes EXAMCENTRE.sp_ExamCentre_SubmitAttendanceSummary
   */
  async submitAttendanceSummary(centreCode, summaryRows, submittedBy = null) {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    if (!Array.isArray(summaryRows) || summaryRows.length === 0) {
      throw new ApiError(400, 'Summary data rows must be a non-empty array.');
    }

    const pool = await getPool();
    const insertedIds = [];

    for (const row of summaryRows) {
      const result = await pool
        .request()
        .input('ExamCentreCode', sql.VarChar(20), String(centreCode))
        .input('ClassLabel', sql.NVarChar(50), String(row.class || row.classLabel))
        .input('Allocated', sql.Int, parseInt(row.allocated, 10) || 0)
        .input('Present', sql.Int, parseInt(row.present, 10) || 0)
        .input('Absent', sql.Int, parseInt(row.absent, 10) || 0)
        .input('SubmittedBy', sql.NVarChar(150), submittedBy ? String(submittedBy) : null)
        .execute('EXAMCENTRE.sp_ExamCentre_SubmitAttendanceSummary');

      if (result.recordset && result.recordset.length > 0) {
        insertedIds.push(result.recordset[0].InsertedId);
      }
    }

    return {
      success: true,
      centreCode,
      insertedCount: insertedIds.length,
      insertedIds,
    };
  }

  /**
   * Fetches registered students list for marking web attendance
   * Executes EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance
   */
  async getStudentsForAttendance(centreCode, classLabel) {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    if (!classLabel) {
      throw new ApiError(400, 'Class label is required.');
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(20), String(centreCode))
      .input('ClassLabel', sql.NVarChar(50), String(classLabel))
      .execute('EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance');

    const rows = result.recordset || [];
    return rows.map((r) => ({
      id: r.Id,
      rollNumber: r.RollNumber,
      studentName: r.StudentName,
      gender: r.Gender || 'Unspecified',
      medium: r.Medium || 'English',
      isPresent: Boolean(r.IsPresent),
      markedAt: r.MarkedAt,
      markedBy: r.MarkedBy || '',
    }));
  }

  /**
   * Fetches full attendance sheet roster and metadata for PDF generation
   * Executes EXAMCENTRE.sp_ExamCentre_GetAttendanceSheet
   */
  async getAttendanceSheetData(centreCode) {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode))
      .execute('EXAMCENTRE.sp_ExamCentre_GetAttendanceSheet');

    const centreRow = (result.recordsets && result.recordsets[0] && result.recordsets[0][0]) || null;
    const studentRows = (result.recordsets && result.recordsets[1]) || [];

    return {
      centre: {
        centreCode: centreRow ? centreRow.ExamCentreCode : centreCode,
        centreName: centreRow ? centreRow.CentreName : '',
        spocName: centreRow ? centreRow.SpocName : '',
        totalAllotted: centreRow ? centreRow.TotalAllotted : studentRows.length,
      },
      students: studentRows.map((s, idx) => ({
        srNo: idx + 1,
        studentId: s.StudentRegistrationId,
        candidateName: s.CandidateName,
        phoneNumber: s.PhoneNumber,
        category: s.Category,
        currentClass: s.CurrentClass,
        aadhaarNo: s.AadhaarNo,
        hallTicketNo: s.HallTicketNo,
      })),
    };
  }

  /**
   * Saves student attendance in bulk
   * Executes EXAMCENTRE.sp_ExamCentre_SaveStudentAttendance
   */
  async saveStudentAttendance(centreCode, classLabel, attendanceList, markedBy = null) {
    if (!Array.isArray(attendanceList) || attendanceList.length === 0) {
      throw new ApiError(400, 'Attendance list must be a non-empty array.');
    }

    const pool = await getPool();

    for (const item of attendanceList) {
      await pool
        .request()
        .input('ExamCentreCode', sql.VarChar(50), String(centreCode))
        .input('ClassLabel', sql.NVarChar(50), String(classLabel))
        .input('StudentRegistrationId', sql.Int, parseInt(item.id, 10))
        .input('RollNumber', sql.NVarChar(50), item.rollNumber ? String(item.rollNumber) : null)
        .input('StudentName', sql.NVarChar(150), item.studentName ? String(item.studentName) : null)
        .input('Gender', sql.NVarChar(20), item.gender ? String(item.gender) : null)
        .input('Medium', sql.NVarChar(50), item.medium ? String(item.medium) : null)
        .input('IsPresent', sql.Bit, item.isPresent ? 1 : 0)
        .input('MarkedBy', sql.NVarChar(150), markedBy ? String(markedBy) : null)
        .execute('EXAMCENTRE.sp_ExamCentre_SaveStudentAttendance');
    }

    // Automatically compute present and absent counts to sync attendance summary
    const presentCount = attendanceList.filter((s) => s.isPresent).length;
    const absentCount = attendanceList.length - presentCount;

    // Persist this into AttendanceSummary table
    await this.submitAttendanceSummary(
      centreCode,
      [
        {
          class: classLabel,
          allocated: attendanceList.length,
          present: presentCount,
          absent: absentCount,
        },
      ],
      markedBy
    );

    return {
      success: true,
      centreCode,
      classLabel,
      totalCount: attendanceList.length,
      presentCount,
      absentCount,
    };
  }

  /**
   * Checks whether a given mobile number is registered with an Exam Centre or Observer.
   * Executes official stored procedure: EXAMCENTRE.sp_ExamCentre_GetByMobile
   */
  async checkMobileExists(mobile) {
    const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10);
    if (!cleanMobile || cleanMobile.length !== 10) {
      return { exists: false, message: 'Invalid mobile number' };
    }

    try {
      const pool = await getPool();

      const result = await pool
        .request()
        .input('Mobile', sql.VarChar(20), cleanMobile)
        .execute('EXAMCENTRE.sp_ExamCentre_GetByMobile');

      const records = result.recordset || [];
      if (records.length > 0) {
        const user = records[0];
        return {
          exists: true,
          id: user.Id,
          centreCode: user.ExamCentreCode,
          centreName: user.CentreName,
          contactPerson: user.ContactPerson,
          phone: user.ContactPhone,
          role: user.Role,
          observerType: user.ObserverTypeName || undefined
        };
      }
    } catch (dbError) {
      console.error('Database error in checkMobileExists:', dbError.message);
      throw new ApiError(500, 'Database error while checking mobile number.');
    }

    return { exists: false, message: 'Mobile number not registered with any Exam Centre.' };
  }

  async getOmrTracking(centreCode) {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    const pool = await getPool();
    const result = await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .execute('EXAMCENTRE.sp_ExamCentre_GetOmrTracking');

    const row = result.recordset && result.recordset[0];
    if (!row) {
      return {
        examCentreCode: centreCode,
        hoDispatched: false,
        hoDispatchDate: null,
        hoSpocName: '',
        hoVendorName: '',
        hoTrackingNumber: '',
        hoRemark: '',
        centreReceived: false,
        centreReceivedDate: null,
        centreReceivedSpocName: '',
        centreReceivedRemark: '',
        centreDispatched: false,
        centreDispatchDate: null,
        centreSpocName: '',
        centreVendorName: '',
        centreTrackingNumber: '',
        centreRemark: '',
        centreDispatchedCount: null,
        hoDispatchedCount: null,
        hoReceived: false,
        hoReceivedDate: null,
        hoReceivedSpocName: '',
        hoReceivedRemark: '',
        hoReceivedCount: null,
        updatedAt: null,
      };
    }

    return {
      examCentreCode: row.ExamCentreCode,
      hoDispatched: !!row.HoDispatched,
      hoDispatchDate: row.HoDispatchDate ? new Date(row.HoDispatchDate).toISOString().split('T')[0] : null,
      hoSpocName: row.HoSpocName || '',
      hoVendorName: row.HoVendorName || '',
      hoTrackingNumber: row.HoTrackingNumber || '',
      hoRemark: row.HoRemark || '',
      hoDispatchedCount: row.HoDispatchedCount !== undefined ? row.HoDispatchedCount : null,
      centreReceived: !!row.CentreReceived,
      centreReceivedDate: row.CentreReceivedDate ? new Date(row.CentreReceivedDate).toISOString().split('T')[0] : null,
      centreReceivedSpocName: row.CentreReceivedSpocName || '',
      centreReceivedRemark: row.CentreReceivedRemark || '',
      centreDispatched: !!row.CentreDispatched,
      centreDispatchDate: row.CentreDispatchDate ? new Date(row.CentreDispatchDate).toISOString().split('T')[0] : null,
      centreSpocName: row.CentreSpocName || '',
      centreVendorName: row.CentreVendorName || '',
      centreTrackingNumber: row.CentreTrackingNumber || '',
      centreRemark: row.CentreRemark || '',
      centreDispatchedCount: row.CentreDispatchedCount !== undefined ? row.CentreDispatchedCount : null,
      hoReceived: !!row.HoReceived,
      hoReceivedDate: row.HoReceivedDate ? new Date(row.HoReceivedDate).toISOString().split('T')[0] : null,
      hoReceivedSpocName: row.HoReceivedSpocName || '',
      hoReceivedRemark: row.HoReceivedRemark || '',
      hoReceivedCount: row.HoReceivedCount !== undefined ? row.HoReceivedCount : null,
      updatedAt: row.UpdatedAt,
    };
  }

  async saveOmrReceipt(centreCode, { isReceived, receivedDate, spocPersonName, remark }, updatedByPhone = null) {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    const pool = await getPool();
    await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .input('CentreReceived', sql.Bit, isReceived ? 1 : 0)
      .input('CentreReceivedDate', sql.Date, isReceived && receivedDate ? new Date(receivedDate) : null)
      .input('CentreReceivedSpocName', sql.NVarChar(150), spocPersonName ? String(spocPersonName).trim() : null)
      .input('CentreReceivedRemark', sql.NVarChar(500), remark ? String(remark).trim() : null)
      .input('UpdatedByPhone', sql.VarChar(15), updatedByPhone ? String(updatedByPhone).trim() : null)
      .execute('EXAMCENTRE.sp_ExamCentre_SaveOmrReceipt');

    return this.getOmrTracking(centreCode);
  }

  async saveOmrReturnDispatch(centreCode, { isDispatched, dispatchDate, spocPersonName, vendorName, trackingNumber, remark, dispatchedCount, centreTotalOmrDispatched }, updatedByPhone = null) {
    if (!centreCode) {
      throw new ApiError(400, 'Exam centre code is required.');
    }
    const countValue = dispatchedCount !== undefined ? Number(dispatchedCount) : (centreTotalOmrDispatched !== undefined ? Number(centreTotalOmrDispatched) : null);
    const pool = await getPool();
    await pool
      .request()
      .input('ExamCentreCode', sql.VarChar(50), String(centreCode).trim())
      .input('CentreDispatched', sql.Bit, isDispatched ? 1 : 0)
      .input('CentreDispatchDate', sql.Date, isDispatched && dispatchDate ? new Date(dispatchDate) : null)
      .input('CentreSpocName', sql.NVarChar(150), spocPersonName ? String(spocPersonName).trim() : null)
      .input('CentreVendorName', sql.NVarChar(150), vendorName ? String(vendorName).trim() : null)
      .input('CentreTrackingNumber', sql.VarChar(100), trackingNumber ? String(trackingNumber).trim() : null)
      .input('CentreRemark', sql.NVarChar(500), remark ? String(remark).trim() : null)
      .input('CentreDispatchedCount', sql.Int, !isNaN(countValue) && countValue !== null ? countValue : null)
      .input('UpdatedByPhone', sql.VarChar(15), updatedByPhone ? String(updatedByPhone).trim() : null)
      .execute('EXAMCENTRE.sp_ExamCentre_SaveOmrReturnDispatch');

    return this.getOmrTracking(centreCode);
  }

  // Backward compatibility alias for legacy callers
  async getOmrDispatch(centreCode) {
    return this.getOmrTracking(centreCode);
  }

  async saveOmrDispatch(centreCode, payload, updatedByPhone = null) {
    if (payload.isReceived !== undefined) {
      return this.saveOmrReceipt(centreCode, payload, updatedByPhone);
    }
    return this.saveOmrReturnDispatch(centreCode, payload, updatedByPhone);
  }

  /**
   * Public Read-Only Exam Centres Directory
   * Executes EXAMCENTRE.sp_Public_GetExamCentresList
   */
  async getPublicExamCentresList({ search, state, city, page = 1, limit = 25 }) {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Search', sql.NVarChar(100), search ? String(search).trim() : null)
      .input('State', sql.NVarChar(100), state && state !== 'All' ? String(state).trim() : null)
      .input('City', sql.NVarChar(100), city && city !== 'All' ? String(city).trim() : null)
      .input('PageNumber', sql.Int, Math.max(1, parseInt(page, 10) || 1))
      .input('PageSize', sql.Int, Math.min(100, Math.max(1, parseInt(limit, 10) || 25)))
      .execute('EXAMCENTRE.sp_Public_GetExamCentresList');

    const rows = (result.recordsets && result.recordsets[0]) || [];
    const totalRecords = rows.length > 0 ? rows[0].TotalRecords : 0;
    const statesRows = (result.recordsets && result.recordsets[1]) || [];
    const states = statesRows.map((r) => r.StateName);

    return {
      pagination: {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 25,
        totalRecords,
        totalPages: Math.ceil(totalRecords / (parseInt(limit, 10) || 25)) || 1,
      },
      states,
      centres: rows.map((r) => ({
        id: r.Id,
        centreCode: r.ExamCentreCode,
        centreName: r.CentreName,
        district: r.District || r.City || '-',
        city: r.City || r.District || '-',
        state: r.State,
        ampObserver: r.AmpObserver,
      })),
    };
  }

  /**
   * Public Active States List
   * Executes EXAMCENTRE.sp_Public_GetExamCentresStates
   */
  async getPublicStates() {
    const pool = await getPool();
    const result = await pool
      .request()
      .execute('EXAMCENTRE.sp_Public_GetExamCentresStates');
    return (result.recordset || []).map((r) => r.StateName);
  }
}

module.exports = new ExamCenterService();
