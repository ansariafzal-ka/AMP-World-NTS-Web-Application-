-- ==============================================================================
-- Stored Procedures & Tables: Admin Exam Centre Operations & Global Config
-- Target Database: AMPWorld_team
-- Schema: EXAMCENTRE
-- ==============================================================================

USE AMPWorld_team;
GO

-- 1. Table: EXAMCENTRE.ExamCentreGlobalConfig
IF NOT EXISTS (
    SELECT 1 
    FROM sys.tables t 
    JOIN sys.schemas s ON t.schema_id = s.schema_id 
    WHERE s.name = 'EXAMCENTRE' AND t.name = 'ExamCentreGlobalConfig'
)
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreGlobalConfig (
        ConfigKey       VARCHAR(64) PRIMARY KEY,
        ConfigValue     NVARCHAR(MAX) NOT NULL,
        Title           NVARCHAR(150) NOT NULL,
        Category        VARCHAR(50) NOT NULL, -- 'GUIDELINES', 'OMR_LINKS', 'TOGGLES'
        Description     NVARCHAR(300) NULL,
        UpdatedAt       DATETIME NOT NULL DEFAULT GETDATE(),
        UpdatedBy       NVARCHAR(100) NULL
    );
    PRINT 'Created table EXAMCENTRE.ExamCentreGlobalConfig.';
END
GO

-- Seed Default Config Keys if not present
MERGE EXAMCENTRE.ExamCentreGlobalConfig AS target
USING (VALUES 
    ('EXAM_CENTRE_INSTRUCTION_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Exam Centre Instruction Link', 'GUIDELINES', 'Instruction guidelines link for Exam Centre authorities'),
    ('STUDENT_INSTRUCTION_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Students Instruction Link', 'GUIDELINES', 'Instruction guidelines link for candidates/students'),
    ('INVIGILATOR_INSTRUCTION_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Invigilator Instruction Link', 'GUIDELINES', 'Instruction guidelines link for exam invigilators'),
    ('SAMPLE_OMR_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Download Sample OMR URL', 'OMR_LINKS', 'Sample filled OMR sheet with guidelines link'),
    ('ACTUAL_OMR_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Download Actual OMR Sheet URL', 'OMR_LINKS', 'Actual 100 GSM printable OMR sheet link'),
    ('HOW_TO_USE_OMR_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'How to Use OMR Sheet (Instructions)', 'OMR_LINKS', 'How to use OMR sheets instructions folder'),
    ('ENABLE_ATTENDANCE_DOWNLOAD', 'true', 'Enable Attendance Sheet PDF Download', 'TOGGLES', 'Controls if Exam Centres can download the Attendance PDF'),
    ('ENABLE_ONLINE_ATTENDANCE', 'true', 'Enable Online Web Attendance Marking', 'TOGGLES', 'Controls if Exam Centres can mark attendance online'),
    ('ENABLE_RETURN_DISPATCH', 'true', 'Enable OMR Return Dispatch Submission', 'TOGGLES', 'Controls if Exam Centres can submit return dispatch info')
) AS source (ConfigKey, ConfigValue, Title, Category, Description)
ON target.ConfigKey = source.ConfigKey
WHEN NOT MATCHED THEN
    INSERT (ConfigKey, ConfigValue, Title, Category, Description, UpdatedAt)
    VALUES (source.ConfigKey, source.ConfigValue, source.Title, source.Category, source.Description, GETDATE());
GO

-- 2. Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetGlobalConfig
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_GetGlobalConfig
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        ConfigKey,
        ConfigValue,
        Title,
        Category,
        Description,
        UpdatedAt,
        UpdatedBy
    FROM EXAMCENTRE.ExamCentreGlobalConfig;
END;
GO

-- 3. Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveGlobalConfig
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveGlobalConfig
    @ConfigKey   VARCHAR(64),
    @ConfigValue NVARCHAR(MAX),
    @UpdatedBy   NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM EXAMCENTRE.ExamCentreGlobalConfig WHERE ConfigKey = @ConfigKey)
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreGlobalConfig
        SET ConfigValue = @ConfigValue,
            UpdatedBy   = @UpdatedBy,
            UpdatedAt   = GETDATE()
        WHERE ConfigKey = @ConfigKey;
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreGlobalConfig (ConfigKey, ConfigValue, Title, Category, UpdatedBy, UpdatedAt)
        VALUES (@ConfigKey, @ConfigValue, @ConfigKey, 'CUSTOM', @UpdatedBy, GETDATE());
    END

    SELECT ConfigKey, ConfigValue, Title, Category, Description, UpdatedAt, UpdatedBy
    FROM EXAMCENTRE.ExamCentreGlobalConfig
    WHERE ConfigKey = @ConfigKey;
END;
GO

-- 4. Stored Procedure: EXAMCENTRE.sp_Admin_GetExamCentres
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_Admin_GetExamCentres
    @Search      NVARCHAR(100) = NULL,
    @StateId     INT = NULL,
    @Status      VARCHAR(50) = NULL,
    @PageNumber  INT = 1,
    @PageSize    INT = 25
AS
BEGIN
    SET NOCOUNT ON;

    IF @PageNumber < 1 SET @PageNumber = 1;
    IF @PageSize < 1 SET @PageSize = 25;
    IF @PageSize > 100 SET @PageSize = 100;

    DECLARE @SearchParam NVARCHAR(102) = CASE 
        WHEN @Search IS NOT NULL AND LTRIM(RTRIM(@Search)) <> '' 
        THEN '%' + LTRIM(RTRIM(@Search)) + '%' 
        ELSE NULL 
    END;

    -- 1. Metric Summary
    SELECT 
        COUNT(1) AS TotalExamCentres,
        SUM(CASE WHEN LOWER(ISNULL(e.Status, 'active')) = 'active' THEN 1 ELSE 0 END) AS ActiveCentres,
        SUM(CASE WHEN LOWER(ISNULL(e.Status, '')) IN ('under review', 'pending', 'under_review') THEN 1 ELSE 0 END) AS UnderReviewCentres,
        SUM(ISNULL(e.Capacity, 0)) AS TotalSeatingCapacity
    FROM EXAMCENTRE.ExamCentre e
    WHERE ISNULL(e.IsDeleted, 0) = 0;

    -- 2. Total Matching Records Count
    DECLARE @TotalCount INT;
    SELECT @TotalCount = COUNT(1)
    FROM EXAMCENTRE.ExamCentre e
    LEFT JOIN MASTER.StateMaster s ON e.StateId = s.StateId
    LEFT JOIN MASTER.DistrictMaster d ON e.DistrictId = d.DistrictId
    WHERE ISNULL(e.IsDeleted, 0) = 0
      AND (@StateId IS NULL OR e.StateId = @StateId)
      AND (@Status IS NULL OR LOWER(ISNULL(e.Status, 'active')) = LOWER(@Status))
      AND (
          @SearchParam IS NULL 
          OR e.ExamCentreCode LIKE @SearchParam
          OR e.ExamCentreId LIKE @SearchParam
          OR e.CentreName LIKE @SearchParam
          OR d.DistrictName LIKE @SearchParam
          OR s.StateName LIKE @SearchParam
          OR e.ContactPerson LIKE @SearchParam
          OR e.ContactPhone LIKE @SearchParam
      );

    -- 3. Paginated Data Set
    SELECT 
        e.Id,
        e.ExamCentreId,
        e.ExamCentreCode,
        e.CentreName,
        e.InstitutionName,
        e.Address,
        e.Pincode,
        e.Board,
        e.HighestClass,
        ISNULL(e.ExpectedStudents, e.Capacity) AS ExpectedStudents,
        e.Capacity,
        ISNULL(e.Status, 'active') AS Status,
        e.StateId,
        s.StateName,
        e.DistrictId,
        d.DistrictName,
        e.ContactPerson,
        e.ContactPhone,
        e.ContactEmail,
        e.GoogleMapLink,
        -- Tracking State
        ISNULL(t.HoDispatched, 0) AS HoDispatched,
        t.HoDispatchDate,
        t.HoDispatchedCount,
        t.HoTrackingNumber,
        ISNULL(t.CentreReceived, 0) AS CentreReceived,
        t.CentreReceivedDate,
        ISNULL(t.CentreDispatched, 0) AS CentreDispatched,
        t.CentreDispatchDate,
        t.CentreDispatchedCount,
        t.CentreTrackingNumber,
        ISNULL(t.HoReceived, 0) AS HoReceived,
        t.HoReceivedDate,
        t.HoReceivedCount,
        @TotalCount AS TotalRecords
    FROM EXAMCENTRE.ExamCentre e
    LEFT JOIN MASTER.StateMaster s ON e.StateId = s.StateId
    LEFT JOIN MASTER.DistrictMaster d ON e.DistrictId = d.DistrictId
    LEFT JOIN EXAMCENTRE.ExamCentreOmrTracking t ON e.ExamCentreCode = t.ExamCentreCode
    WHERE ISNULL(e.IsDeleted, 0) = 0
      AND (@StateId IS NULL OR e.StateId = @StateId)
      AND (@Status IS NULL OR LOWER(ISNULL(e.Status, 'active')) = LOWER(@Status))
      AND (
          @SearchParam IS NULL 
          OR e.ExamCentreCode LIKE @SearchParam
          OR e.ExamCentreId LIKE @SearchParam
          OR e.CentreName LIKE @SearchParam
          OR d.DistrictName LIKE @SearchParam
          OR s.StateName LIKE @SearchParam
          OR e.ContactPerson LIKE @SearchParam
          OR e.ContactPhone LIKE @SearchParam
      )
    ORDER BY e.Id DESC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- 5. Stored Procedure: EXAMCENTRE.sp_Admin_SaveHoOmrDispatch
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_Admin_SaveHoOmrDispatch
    @ExamCentreCode     VARCHAR(50),
    @HoDispatched       BIT,
    @HoDispatchDate     DATE = NULL,
    @HoDispatchedCount  INT = NULL,
    @HoSpocName         NVARCHAR(150) = NULL,
    @HoVendorName       NVARCHAR(150) = NULL,
    @HoTrackingNumber   VARCHAR(100) = NULL,
    @HoRemark           NVARCHAR(500) = NULL,
    @UpdatedBy          NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM EXAMCENTRE.ExamCentreOmrTracking WHERE ExamCentreCode = @ExamCentreCode)
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreOmrTracking
        SET 
            HoDispatched        = @HoDispatched,
            HoDispatchDate      = CASE WHEN @HoDispatched = 1 THEN @HoDispatchDate ELSE NULL END,
            HoDispatchedCount   = CASE WHEN @HoDispatched = 1 THEN @HoDispatchedCount ELSE NULL END,
            HoSpocName          = @HoSpocName,
            HoVendorName        = @HoVendorName,
            HoTrackingNumber    = @HoTrackingNumber,
            HoRemark            = @HoRemark,
            UpdatedByPhone      = @UpdatedBy,
            UpdatedAt           = GETDATE()
        WHERE ExamCentreCode = @ExamCentreCode;
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreOmrTracking (
            ExamCentreCode,
            HoDispatched,
            HoDispatchDate,
            HoDispatchedCount,
            HoSpocName,
            HoVendorName,
            HoTrackingNumber,
            HoRemark,
            UpdatedByPhone,
            UpdatedAt
        )
        VALUES (
            @ExamCentreCode,
            @HoDispatched,
            CASE WHEN @HoDispatched = 1 THEN @HoDispatchDate ELSE NULL END,
            CASE WHEN @HoDispatched = 1 THEN @HoDispatchedCount ELSE NULL END,
            @HoSpocName,
            @HoVendorName,
            @HoTrackingNumber,
            @HoRemark,
            @UpdatedBy,
            GETDATE()
        );
    END

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrTracking @ExamCentreCode = @ExamCentreCode;
END;
GO

-- 6. Stored Procedure: EXAMCENTRE.sp_Admin_SaveHoOmrReceipt
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_Admin_SaveHoOmrReceipt
    @ExamCentreCode     VARCHAR(50),
    @HoReceived         BIT,
    @HoReceivedDate     DATE = NULL,
    @HoReceivedCount    INT = NULL,
    @HoReceivedSpocName NVARCHAR(150) = NULL,
    @HoReceivedRemark   NVARCHAR(500) = NULL,
    @UpdatedBy          NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM EXAMCENTRE.ExamCentreOmrTracking WHERE ExamCentreCode = @ExamCentreCode)
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreOmrTracking
        SET 
            HoReceived          = @HoReceived,
            HoReceivedDate      = CASE WHEN @HoReceived = 1 THEN @HoReceivedDate ELSE NULL END,
            HoReceivedCount     = CASE WHEN @HoReceived = 1 THEN @HoReceivedCount ELSE NULL END,
            HoReceivedSpocName  = @HoReceivedSpocName,
            HoReceivedRemark    = @HoReceivedRemark,
            UpdatedByPhone      = @UpdatedBy,
            UpdatedAt           = GETDATE()
        WHERE ExamCentreCode = @ExamCentreCode;
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreOmrTracking (
            ExamCentreCode,
            HoReceived,
            HoReceivedDate,
            HoReceivedCount,
            HoReceivedSpocName,
            HoReceivedRemark,
            UpdatedByPhone,
            UpdatedAt
        )
        VALUES (
            @ExamCentreCode,
            @HoReceived,
            CASE WHEN @HoReceived = 1 THEN @HoReceivedDate ELSE NULL END,
            CASE WHEN @HoReceived = 1 THEN @HoReceivedCount ELSE NULL END,
            @HoReceivedSpocName,
            @HoReceivedRemark,
            @UpdatedBy,
            GETDATE()
        );
    END

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrTracking @ExamCentreCode = @ExamCentreCode;
END;
GO

-- 7. Stored Procedure: EXAMCENTRE.sp_Admin_GetStates
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_Admin_GetStates
AS
BEGIN
    SET NOCOUNT ON;
    SELECT StateId, StateName 
    FROM MASTER.StateMaster 
    WHERE IsActive = 1 
    ORDER BY StateName ASC;
END;
GO

-- 8. Stored Procedure: EXAMCENTRE.sp_Admin_GetCentreAttendanceRoster
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_Admin_GetCentreAttendanceRoster
    @ExamCentreCode VARCHAR(50),
    @CentreId       INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Check if records exist in STUDENT.Student
    DECLARE @StudentCount INT = 0;
    SELECT @StudentCount = COUNT(1)
    FROM STUDENT.Student s
    WHERE (
        s.ExamCentreCode = @ExamCentreCode 
        OR (s.ExamCenterId = @CentreId AND @CentreId IS NOT NULL)
    )
    AND (s.IsDeleted = 0 OR s.IsDeleted IS NULL);

    IF @StudentCount > 0
    BEGIN
        SELECT 
            s.StudentRegistrationId,
            s.FullName AS CandidateName,
            ISNULL(s.ContactNumber, '') AS PhoneNumber,
            ISNULL(c.CategoryName, CASE 
                WHEN s.CurrentClassGradeYear IN ('8th', '8', 'VIII', '9th', '9', 'IX', '10th', '10', 'X') THEN 'School'
                WHEN s.CurrentClassGradeYear IN ('11th', '12th', '11', '12', 'XI', 'XII', 'Junior College') THEN 'Junior College (10+2)'
                ELSE 'Degree College'
            END) AS Category,
            s.CurrentClassGradeYear AS CurrentClass,
            CASE 
                WHEN s.GenderId = 1 THEN 'Male'
                WHEN s.GenderId = 2 THEN 'Female'
                ELSE 'Unspecified'
            END AS Gender,
            ISNULL(s.AadharNumber, '') AS AadhaarNo,
            ISNULL(s.HallTicketNumber, CONCAT('NTS26-', s.StudentRegistrationId)) AS HallTicketNo,
            att.IsPresent,
            att.MarkedAt,
            att.MarkedBy
        FROM STUDENT.Student s
        LEFT JOIN MASTER.CategoryMaster c ON c.CategoryId = s.CategoryId
        LEFT JOIN EXAMCENTRE.ExamCentreStudentAttendance att 
            ON (att.StudentRegistrationId = s.StudentRegistrationId OR (att.RollNumber = s.HallTicketNumber AND s.HallTicketNumber IS NOT NULL))
            AND (att.ExamCentreCode = @ExamCentreCode OR (att.ExamCentreRefId = @CentreId AND @CentreId IS NOT NULL))
        WHERE (
            s.ExamCentreCode = @ExamCentreCode 
            OR (s.ExamCenterId = @CentreId AND @CentreId IS NOT NULL)
        )
        AND (s.IsDeleted = 0 OR s.IsDeleted IS NULL)
        ORDER BY 
            CASE 
                WHEN s.CurrentClassGradeYear IN ('8th', '8', 'VIII') THEN 1
                WHEN s.CurrentClassGradeYear IN ('9th', '9', 'IX') THEN 2
                WHEN s.CurrentClassGradeYear IN ('10th', '10', 'X') THEN 3
                WHEN s.CurrentClassGradeYear IN ('11th', '11', 'XI', 'Junior College', 'Junior / Intermediate Colleges') THEN 4
                WHEN s.CurrentClassGradeYear IN ('12th', '12', 'XII') THEN 5
                WHEN s.CurrentClassGradeYear IN ('First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Senior College', 'Degree', 'Graduation', 'Senior / Degree Colleges') THEN 6
                ELSE 7
            END,
            ISNULL(s.HallTicketNumber, ''),
            s.FullName;
        RETURN;
    END

    -- 2. Fallback: Query EXAMCENTRE.ExamCentreStudentAttendance directly
    SELECT 
        att.StudentRegistrationId,
        att.StudentName AS CandidateName,
        '' AS PhoneNumber,
        'General' AS Category,
        att.ClassLabel AS CurrentClass,
        ISNULL(att.Gender, 'Unspecified') AS Gender,
        '' AS AadhaarNo,
        att.RollNumber AS HallTicketNo,
        att.IsPresent,
        att.MarkedAt,
        att.MarkedBy
    FROM EXAMCENTRE.ExamCentreStudentAttendance att
    WHERE (att.ExamCentreCode = @ExamCentreCode OR (att.ExamCentreRefId = @CentreId AND @CentreId IS NOT NULL))
    ORDER BY att.ClassLabel, att.RollNumber;
END;
GO
