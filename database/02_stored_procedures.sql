-- ==============================================================================
-- SCRIPT 2 OF 2: CONSOLIDATED STORED PROCEDURES
-- Project: AMP National Talent Search (AMP NTS) 2026
-- Target Database: AMPWorld
-- Schema Namespace: EXAMCENTRE
-- Standard: DROP followed by CREATE under one USE header
-- ==============================================================================

USE AMPWorld;
GO

-- 1. Ensure Schema Exists
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'EXAMCENTRE')
BEGIN
    EXEC('CREATE SCHEMA EXAMCENTRE');
END
GO

-- ==============================================================================
-- 1. Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetByMobile
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_GetByMobile;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_GetByMobile
(
    @Mobile VARCHAR(20)
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CleanMobile VARCHAR(10) = RIGHT(REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(@Mobile)), ' ', ''), '-', ''), '+91', ''), 10);

    -- 1. Check EXAMCENTRE.ExamCentre
    IF EXISTS (
        SELECT 1 
        FROM EXAMCENTRE.ExamCentre 
        WHERE (RIGHT(REPLACE(REPLACE(ContactPhone, ' ', ''), '-', ''), 10) = @CleanMobile)
          AND IsDeleted = 0
    )
    BEGIN
        SELECT TOP 1
            Id,
            ExamCentreCode,
            CentreName,
            ContactPerson,
            ContactPhone,
            Status,
            'ExamCenter' AS [Role]
        FROM EXAMCENTRE.ExamCentre
        WHERE (RIGHT(REPLACE(REPLACE(ContactPhone, ' ', ''), '-', ''), 10) = @CleanMobile)
          AND IsDeleted = 0;
        RETURN;
    END

    -- 2. Check EXAMCENTRE.ExamCentreObserver
    IF EXISTS (
        SELECT 1 
        FROM EXAMCENTRE.ExamCentreObserver 
        WHERE (RIGHT(REPLACE(REPLACE(Mobile, ' ', ''), '-', ''), 10) = @CleanMobile)
          AND IsDeleted = 0
    )
    BEGIN
        SELECT TOP 1
            obs.Id,
            ec.ExamCentreCode,
            ec.CentreName,
            obs.Name AS ContactPerson,
            obs.Mobile AS ContactPhone,
            otm.ObserverTypeName,
            obs.Status,
            'Observer' AS [Role]
        FROM EXAMCENTRE.ExamCentreObserver obs
        LEFT JOIN EXAMCENTRE.ExamCentre ec 
            ON obs.ExamCentreRefId = ec.Id
        LEFT JOIN MASTER.ObserverTypeMaster otm
            ON obs.ObserverTypeId = otm.ObserverTypeId
        WHERE (RIGHT(REPLACE(REPLACE(obs.Mobile, ' ', ''), '-', ''), 10) = @CleanMobile)
          AND obs.IsDeleted = 0;
        RETURN;
    END

    -- 3. Return empty recordset if not found
    SELECT TOP 0
        CAST(NULL AS INT)           AS Id,
        CAST(NULL AS VARCHAR(50))   AS ExamCentreCode,
        CAST(NULL AS NVARCHAR(200)) AS CentreName,
        CAST(NULL AS NVARCHAR(150)) AS ContactPerson,
        CAST(NULL AS VARCHAR(20))   AS ContactPhone,
        CAST(NULL AS NVARCHAR(100)) AS ObserverTypeName,
        CAST(NULL AS VARCHAR(20))   AS Status,
        CAST(NULL AS VARCHAR(20))   AS [Role];
END;
GO

-- ==============================================================================
-- 2. Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetByCode
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_GetByCode;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_GetByCode
(
    @ExamCentreCode VARCHAR(50)
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Id INT = (
        SELECT TOP 1 Id 
        FROM EXAMCENTRE.ExamCentre 
        WHERE (
            ExamCentreCode = @ExamCentreCode 
            OR ExamCentreId = @ExamCentreCode 
            OR Id = TRY_CAST(@ExamCentreCode AS INT)
        )
        AND IsDeleted = 0
    );

    IF @Id IS NOT NULL
    BEGIN
        EXEC EXAMCENTRE.sp_ExamCentre_GetById @Id = @Id, @IncludeDeleted = 0;

        DECLARE @ActualCentreCode VARCHAR(50) = (
            SELECT TOP 1 ExamCentreCode 
            FROM EXAMCENTRE.ExamCentre 
            WHERE Id = @Id
        );

        ;WITH ClassTemplates AS (
            SELECT 1 AS SortOrder, '8th' AS ClassLabel
            UNION ALL SELECT 2, '9th'
            UNION ALL SELECT 3, '10th'
            UNION ALL SELECT 4, 'Junior / Intermediate Colleges'
            UNION ALL SELECT 5, 'Senior / Degree Colleges'
        ),
        StudentGrouped AS (
            SELECT
                CASE 
                    WHEN s.CurrentClassGradeYear IN ('8th', '8', 'VIII') THEN '8th'
                    WHEN s.CurrentClassGradeYear IN ('9th', '9', 'IX') THEN '9th'
                    WHEN s.CurrentClassGradeYear IN ('10th', '10', 'X') THEN '10th'
                    WHEN s.CurrentClassGradeYear IN ('11th', '12th', '11', '12', 'XI', 'XII', 'Junior College', 'Junior / Intermediate Colleges') THEN 'Junior / Intermediate Colleges'
                    WHEN s.CurrentClassGradeYear IN ('First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Senior College', 'Degree', 'Graduation', 'Senior / Degree Colleges') THEN 'Senior / Degree Colleges'
                    ELSE 'Senior / Degree Colleges'
                END AS GroupedClass,
                s.ExamLanguageId
            FROM STUDENT.Student s
            WHERE (
                (s.ExamCentreCode = @ActualCentreCode AND @ActualCentreCode IS NOT NULL AND @ActualCentreCode <> '')
                OR s.ExamCenterId = @Id
                OR (s.ExamCentreCode = @ExamCentreCode AND @ExamCentreCode IS NOT NULL AND @ExamCentreCode <> '')
            )
            AND (s.IsDeleted = 0 OR s.IsDeleted IS NULL)
        )
        SELECT 
            t.SortOrder AS Id,
            t.ClassLabel,
            CASE 
                WHEN t.ClassLabel IN ('Junior / Intermediate Colleges', 'Senior / Degree Colleges') THEN '-' 
                ELSE CAST(ISNULL(SUM(CASE WHEN sg.ExamLanguageId = 1 THEN 1 ELSE 0 END), 0) AS VARCHAR(10)) 
            END AS Urdu,
            CASE 
                WHEN t.ClassLabel IN ('Junior / Intermediate Colleges', 'Senior / Degree Colleges') THEN '-' 
                ELSE CAST(ISNULL(SUM(CASE WHEN sg.ExamLanguageId = 2 THEN 1 ELSE 0 END), 0) AS VARCHAR(10)) 
            END AS Hindi,
            ISNULL(SUM(CASE WHEN sg.ExamLanguageId = 4 THEN 1 ELSE 0 END), 0) AS English,
            CASE 
                WHEN t.ClassLabel IN ('Junior / Intermediate Colleges', 'Senior / Degree Colleges') THEN '-' 
                ELSE CAST(ISNULL(SUM(CASE WHEN sg.ExamLanguageId = 3 THEN 1 ELSE 0 END), 0) AS VARCHAR(10)) 
            END AS Gujarati,
            CASE 
                WHEN t.ClassLabel IN ('Junior / Intermediate Colleges', 'Senior / Degree Colleges') THEN '-' 
                ELSE CAST(ISNULL(SUM(CASE WHEN sg.ExamLanguageId = 5 THEN 1 ELSE 0 END), 0) AS VARCHAR(10)) 
            END AS Bengali,
            CASE 
                WHEN t.ClassLabel IN ('Junior / Intermediate Colleges', 'Senior / Degree Colleges') THEN '-' 
                ELSE CAST(ISNULL(SUM(CASE WHEN sg.ExamLanguageId = 6 THEN 1 ELSE 0 END), 0) AS VARCHAR(10)) 
            END AS Tamil,
            ISNULL(COUNT(sg.GroupedClass), 0) AS Total
        FROM ClassTemplates t
        LEFT JOIN StudentGrouped sg ON sg.GroupedClass = t.ClassLabel
        GROUP BY t.SortOrder, t.ClassLabel
        ORDER BY t.SortOrder;
    END
    ELSE
    BEGIN
        SELECT TOP 0 * FROM EXAMCENTRE.ExamCentre;
        SELECT TOP 0 * FROM EXAMCENTRE.ExamCentreObserver;
        SELECT TOP 0 CAST(NULL AS INT) AS Id, CAST(NULL AS NVARCHAR(50)) AS ClassLabel, CAST(NULL AS INT) AS Total;
    END
END;
GO

-- ==============================================================================
-- 3. Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetDashboard
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_GetDashboard;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_GetDashboard
    @ExamCentreCode VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    -- Result Set 1: Exam Centre Profile
    SELECT 
        Id,
        ExamCentreId,
        ExamCentreCode,
        CentreName,
        InstitutionName,
        Address,
        DistrictName,
        StateName,
        Pincode,
        ContactPerson,
        ContactPhone,
        ContactEmail,
        GoogleMapLink,
        Capacity,
        ApprovedCapacity,
        Registered,
        Status
    FROM EXAMCENTRE.ExamCentre
    WHERE ExamCentreCode = @ExamCentreCode AND IsDeleted = 0;

    -- Result Set 2: Observers
    SELECT 
        o.Id,
        o.ObserverTypeId,
        o.ObserverTypeName,
        o.Name,
        o.Mobile,
        o.Email,
        o.Designation,
        o.OrganizationName,
        o.Status
    FROM EXAMCENTRE.ExamCentreObserver o
    INNER JOIN EXAMCENTRE.ExamCentre c ON o.ExamCentreRefId = c.Id
    WHERE c.ExamCentreCode = @ExamCentreCode AND o.IsDeleted = 0
    ORDER BY o.ObserverTypeId ASC, o.Name ASC;

    -- Result Set 3: Student Allocation Breakdown
    SELECT 
        Id,
        ClassLabel,
        Urdu,
        Hindi,
        English,
        Gujarati,
        Bengali,
        ISNULL(Tamil, '0') AS Tamil,
        Total
    FROM EXAMCENTRE.ExamCentreStudentAllocation
    WHERE ExamCentreCode = @ExamCentreCode
    ORDER BY Id ASC;

    -- Result Set 4: Attendance Summary
    SELECT 
        Id,
        ClassLabel,
        Allocated,
        Present,
        Absent,
        SubmittedAt,
        SubmittedBy
    FROM EXAMCENTRE.ExamCentreAttendanceSummary
    WHERE ExamCentreCode = @ExamCentreCode
    ORDER BY Id ASC;
END;
GO

-- ==============================================================================
-- 4. Stored Procedure: EXAMCENTRE.sp_ExamCentre_SubmitAttendanceSummary
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_SubmitAttendanceSummary;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_SubmitAttendanceSummary
    @ExamCentreCode VARCHAR(50),
    @ClassLabel     NVARCHAR(50),
    @Allocated      INT,
    @Present        INT,
    @Absent         INT,
    @SubmittedBy    NVARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CentreRefId INT;
    SELECT @CentreRefId = Id FROM EXAMCENTRE.ExamCentre WHERE ExamCentreCode = @ExamCentreCode;

    INSERT INTO EXAMCENTRE.ExamCentreAttendanceSummary (
        ExamCentreRefId,
        ExamCentreCode,
        ClassLabel,
        Allocated,
        Present,
        Absent,
        SubmittedAt,
        SubmittedBy
    )
    VALUES (
        @CentreRefId,
        @ExamCentreCode,
        @ClassLabel,
        @Allocated,
        @Present,
        @Absent,
        GETDATE(),
        @SubmittedBy
    );

    SELECT SCOPE_IDENTITY() AS InsertedId;
END;
GO

-- ==============================================================================
-- 5. Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance
    @ExamCentreCode VARCHAR(50),
    @ClassLabel     NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CentreId INT = (
        SELECT TOP 1 Id 
        FROM EXAMCENTRE.ExamCentre 
        WHERE (ExamCentreCode = @ExamCentreCode OR ExamCentreId = @ExamCentreCode OR Id = TRY_CAST(@ExamCentreCode AS INT))
          AND IsDeleted = 0
    );

    SELECT 
        s.StudentRegistrationId AS Id,
        ISNULL(s.HallTicketNumber, CONCAT('NTS26-', s.StudentRegistrationId)) AS RollNumber,
        s.FullName              AS StudentName,
        CASE 
            WHEN s.GenderId = 1 THEN 'Male'
            WHEN s.GenderId = 2 THEN 'Female'
            ELSE 'Unspecified'
        END AS Gender,
        ISNULL(l.ExamLanguageName, 'English') AS Medium,
        ISNULL(att.IsPresent, 0) AS IsPresent, -- Defaults to Absent (0)
        att.MarkedAt,
        att.MarkedBy
    FROM STUDENT.Student s
    LEFT JOIN MASTER.ExamLanguageMaster l 
        ON l.ExamLanguageId = s.ExamLanguageId
    LEFT JOIN EXAMCENTRE.ExamCentreStudentAttendance att 
        ON (att.StudentRegistrationId = s.StudentRegistrationId OR att.RollNumber = s.HallTicketNumber)
        AND (att.ExamCentreCode = @ExamCentreCode OR att.ExamCentreRefId = @CentreId)
    WHERE (
        s.ExamCentreCode = @ExamCentreCode 
        OR (s.ExamCenterId = @CentreId AND @CentreId IS NOT NULL)
    )
    AND (
        @ClassLabel IS NULL 
        OR @ClassLabel = ''
        OR s.CurrentClassGradeYear = @ClassLabel
        OR (
            @ClassLabel = '8th' 
            AND s.CurrentClassGradeYear IN ('8th', '8', 'VIII')
        )
        OR (
            @ClassLabel = '9th' 
            AND s.CurrentClassGradeYear IN ('9th', '9', 'IX')
        )
        OR (
            @ClassLabel = '10th' 
            AND s.CurrentClassGradeYear IN ('10th', '10', 'X')
        )
        OR (
            @ClassLabel IN ('Junior / Intermediate Colleges', 'XI & XII', 'JR') 
            AND s.CurrentClassGradeYear IN ('11th', '12th', '11', '12', 'XI', 'XII', 'Junior College', 'Junior / Intermediate Colleges')
        )
        OR (
            @ClassLabel IN ('Senior / Degree Colleges', 'Senior College', 'SR') 
            AND s.CurrentClassGradeYear IN ('First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Senior College', 'Degree', 'Graduation', 'Senior / Degree Colleges')
        )
    )
    AND (s.IsDeleted = 0 OR s.IsDeleted IS NULL)
    ORDER BY s.FullName ASC;
END;
GO

-- ==============================================================================
-- 6. Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveAttendanceRoster
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_SaveAttendanceRoster;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveAttendanceRoster
    @ExamCentreCode         VARCHAR(50),
    @ClassLabel             NVARCHAR(50),
    @RollNumber             NVARCHAR(50),
    @StudentName            NVARCHAR(150),
    @Gender                 NVARCHAR(20) = NULL,
    @Medium                 NVARCHAR(50) = NULL,
    @IsPresent              BIT,
    @MarkedBy               NVARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ExistingId INT;

    SELECT TOP 1 @ExistingId = Id 
    FROM EXAMCENTRE.ExamCentreStudentAttendance 
    WHERE ExamCentreCode = @ExamCentreCode 
      AND RollNumber = @RollNumber;

    IF @ExistingId IS NOT NULL
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreStudentAttendance
        SET 
            IsPresent = @IsPresent,
            MarkedAt  = GETDATE(),
            MarkedBy  = @MarkedBy
        WHERE Id = @ExistingId;
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreStudentAttendance (
            ExamCentreCode,
            ClassLabel,
            RollNumber,
            StudentName,
            Gender,
            Medium,
            IsPresent,
            MarkedAt,
            MarkedBy
        )
        VALUES (
            @ExamCentreCode,
            @ClassLabel,
            @RollNumber,
            @StudentName,
            @Gender,
            @Medium,
            @IsPresent,
            GETDATE(),
            @MarkedBy
        );
    END
END;
GO

-- ==============================================================================
-- 7. Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetOmrTracking
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_GetOmrTracking;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_GetOmrTracking
    @ExamCentreCode VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        TrackingId,
        ExamCentreCode,
        HoDispatched,
        HoDispatchDate,
        HoDispatchedCount,
        HoSpocName,
        HoVendorName,
        HoTrackingNumber,
        HoRemark,
        CentreReceived,
        CentreReceivedDate,
        CentreReceivedSpocName,
        CentreReceivedRemark,
        CentreDispatched,
        CentreDispatchDate,
        CentreSpocName,
        CentreVendorName,
        CentreTrackingNumber,
        CentreRemark,
        CentreDispatchedCount,
        HoReceived,
        HoReceivedDate,
        HoReceivedSpocName,
        HoReceivedRemark,
        HoReceivedCount,
        UpdatedBy,
        UpdatedByPhone,
        UpdatedAt
    FROM EXAMCENTRE.ExamCentreOmrTracking
    WHERE ExamCentreCode = @ExamCentreCode;
END;
GO

-- ==============================================================================
-- 8. Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveOmrReceipt
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_SaveOmrReceipt;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveOmrReceipt
    @ExamCentreCode         VARCHAR(50),
    @CentreReceived         BIT,
    @CentreReceivedDate     DATE = NULL,
    @CentreReceivedSpocName NVARCHAR(150) = NULL,
    @CentreReceivedRemark   NVARCHAR(500) = NULL,
    @UpdatedByPhone         VARCHAR(15) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM EXAMCENTRE.ExamCentreOmrTracking WHERE ExamCentreCode = @ExamCentreCode)
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreOmrTracking
        SET 
            CentreReceived          = @CentreReceived,
            CentreReceivedDate      = @CentreReceivedDate,
            CentreReceivedSpocName  = @CentreReceivedSpocName,
            CentreReceivedRemark    = @CentreReceivedRemark,
            UpdatedByPhone         = ISNULL(@UpdatedByPhone, UpdatedByPhone),
            UpdatedAt              = GETDATE()
        WHERE ExamCentreCode = @ExamCentreCode;
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreOmrTracking (
            ExamCentreCode,
            CentreReceived,
            CentreReceivedDate,
            CentreReceivedSpocName,
            CentreReceivedRemark,
            UpdatedByPhone,
            UpdatedAt
        )
        VALUES (
            @ExamCentreCode,
            @CentreReceived,
            @CentreReceivedDate,
            @CentreReceivedSpocName,
            @CentreReceivedRemark,
            @UpdatedByPhone,
            GETDATE()
        );
    END

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrTracking @ExamCentreCode = @ExamCentreCode;
END;
GO

-- ==============================================================================
-- 9. Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveOmrReturnDispatch
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_SaveOmrReturnDispatch;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveOmrReturnDispatch
    @ExamCentreCode         VARCHAR(50),
    @CentreDispatched       BIT,
    @CentreDispatchDate     DATE = NULL,
    @CentreSpocName         NVARCHAR(150) = NULL,
    @CentreVendorName       NVARCHAR(150) = NULL,
    @CentreTrackingNumber   VARCHAR(100) = NULL,
    @CentreRemark           NVARCHAR(500) = NULL,
    @CentreDispatchedCount  INT = NULL,
    @UpdatedByPhone         VARCHAR(15) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM EXAMCENTRE.ExamCentreOmrTracking WHERE ExamCentreCode = @ExamCentreCode)
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreOmrTracking
        SET 
            CentreDispatched        = @CentreDispatched,
            CentreDispatchDate      = @CentreDispatchDate,
            CentreSpocName          = @CentreSpocName,
            CentreVendorName        = @CentreVendorName,
            CentreTrackingNumber    = @CentreTrackingNumber,
            CentreRemark            = @CentreRemark,
            CentreDispatchedCount   = @CentreDispatchedCount,
            UpdatedByPhone         = ISNULL(@UpdatedByPhone, UpdatedByPhone),
            UpdatedAt              = GETDATE()
        WHERE ExamCentreCode = @ExamCentreCode;
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreOmrTracking (
            ExamCentreCode,
            CentreDispatched,
            CentreDispatchDate,
            CentreSpocName,
            CentreVendorName,
            CentreTrackingNumber,
            CentreRemark,
            CentreDispatchedCount,
            UpdatedByPhone,
            UpdatedAt
        )
        VALUES (
            @ExamCentreCode,
            @CentreDispatched,
            @CentreDispatchDate,
            @CentreSpocName,
            @CentreVendorName,
            @CentreTrackingNumber,
            @CentreRemark,
            @CentreDispatchedCount,
            @UpdatedByPhone,
            GETDATE()
        );
    END

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrTracking @ExamCentreCode = @ExamCentreCode;
END;
GO

-- ==============================================================================
-- 10. Stored Procedure: EXAMCENTRE.sp_Admin_GetStates
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_Admin_GetStates;
GO
CREATE PROCEDURE EXAMCENTRE.sp_Admin_GetStates
AS
BEGIN
    SET NOCOUNT ON;

    SELECT DISTINCT StateName
    FROM EXAMCENTRE.ExamCentre
    WHERE StateName IS NOT NULL AND StateName <> '' AND IsDeleted = 0
    ORDER BY StateName ASC;
END;
GO

-- ==============================================================================
-- 11. Stored Procedure: EXAMCENTRE.sp_Admin_GetExamCentresMaster
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_Admin_GetExamCentresMaster;
GO
CREATE PROCEDURE EXAMCENTRE.sp_Admin_GetExamCentresMaster
    @SearchQuery NVARCHAR(100) = NULL,
    @StateFilter NVARCHAR(100) = NULL,
    @PageNumber  INT = 1,
    @PageSize    INT = 20
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Search NVARCHAR(102) = '%' + ISNULL(@SearchQuery, '') + '%';

    -- Count total records matching filter
    SELECT COUNT(1) AS TotalCount
    FROM EXAMCENTRE.ExamCentre e
    WHERE e.IsDeleted = 0
      AND (@StateFilter IS NULL OR @StateFilter = '' OR e.StateName = @StateFilter)
      AND (
          @SearchQuery IS NULL 
          OR @SearchQuery = '' 
          OR e.ExamCentreCode LIKE @Search
          OR e.CentreName LIKE @Search
          OR e.InstitutionName LIKE @Search
          OR e.DistrictName LIKE @Search
          OR e.StateName LIKE @Search
          OR e.ContactPerson LIKE @Search
          OR e.ContactPhone LIKE @Search
      );

    -- Paginated data rows with left join on OMR tracking
    SELECT 
        e.Id,
        e.ExamCentreId,
        e.ExamCentreCode,
        e.CentreName,
        e.InstitutionName,
        e.Address,
        e.DistrictName,
        e.StateName,
        e.Pincode,
        e.ContactPerson,
        e.ContactPhone,
        e.ContactEmail,
        e.Capacity,
        e.ApprovedCapacity,
        e.Registered,
        e.Status,
        -- Tracking Flags
        ISNULL(t.HoDispatched, 0)          AS HoDispatched,
        t.HoDispatchDate,
        t.HoDispatchedCount,
        t.HoSpocName,
        t.HoVendorName,
        t.HoTrackingNumber,
        ISNULL(t.CentreReceived, 0)        AS CentreReceived,
        t.CentreReceivedDate,
        ISNULL(t.CentreDispatched, 0)      AS CentreDispatched,
        t.CentreDispatchDate,
        t.CentreDispatchedCount,
        t.CentreVendorName,
        t.CentreTrackingNumber,
        ISNULL(t.HoReceived, 0)            AS HoReceived,
        t.HoReceivedDate,
        t.HoReceivedCount
    FROM EXAMCENTRE.ExamCentre e
    LEFT JOIN EXAMCENTRE.ExamCentreOmrTracking t 
        ON e.ExamCentreCode = t.ExamCentreCode
    WHERE e.IsDeleted = 0
      AND (@StateFilter IS NULL OR @StateFilter = '' OR e.StateName = @StateFilter)
      AND (
          @SearchQuery IS NULL 
          OR @SearchQuery = '' 
          OR e.ExamCentreCode LIKE @Search
          OR e.CentreName LIKE @Search
          OR e.InstitutionName LIKE @Search
          OR e.DistrictName LIKE @Search
          OR e.StateName LIKE @Search
          OR e.ContactPerson LIKE @Search
          OR e.ContactPhone LIKE @Search
      )
    ORDER BY e.Id DESC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- ==============================================================================
-- 12. Stored Procedure: EXAMCENTRE.sp_Admin_SaveHoOmrDispatch
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_Admin_SaveHoOmrDispatch;
GO
CREATE PROCEDURE EXAMCENTRE.sp_Admin_SaveHoOmrDispatch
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
            UpdatedBy           = @UpdatedBy,
            UpdatedByPhone      = CASE WHEN LEN(@UpdatedBy) <= 15 THEN @UpdatedBy ELSE NULL END,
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
            UpdatedBy,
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
            CASE WHEN LEN(@UpdatedBy) <= 15 THEN @UpdatedBy ELSE NULL END,
            GETDATE()
        );
    END

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrTracking @ExamCentreCode = @ExamCentreCode;
END;
GO

-- ==============================================================================
-- 13. Stored Procedure: EXAMCENTRE.sp_Admin_SaveHoOmrReceipt
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_Admin_SaveHoOmrReceipt;
GO
CREATE PROCEDURE EXAMCENTRE.sp_Admin_SaveHoOmrReceipt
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
            UpdatedBy           = @UpdatedBy,
            UpdatedByPhone      = CASE WHEN LEN(@UpdatedBy) <= 15 THEN @UpdatedBy ELSE NULL END,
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
            UpdatedBy,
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
            CASE WHEN LEN(@UpdatedBy) <= 15 THEN @UpdatedBy ELSE NULL END,
            GETDATE()
        );
    END

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrTracking @ExamCentreCode = @ExamCentreCode;
END;
GO

-- ==============================================================================
-- 14. Stored Procedure: EXAMCENTRE.sp_Admin_GetCentreAttendanceRoster
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_Admin_GetCentreAttendanceRoster;
GO
CREATE PROCEDURE EXAMCENTRE.sp_Admin_GetCentreAttendanceRoster
    @ExamCentreCode VARCHAR(50),
    @CentreRefId    INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1 
        FROM sys.tables t
        JOIN sys.schemas s ON t.schema_id = s.schema_id
        WHERE s.name = 'STUDENT' AND t.name = 'Student'
    )
    BEGIN
        SELECT 
            s.StudentRegistrationId AS Id,
            s.HallTicketNumber      AS RollNumber,
            s.FullName              AS StudentName,
            s.CurrentClassGradeYear AS ClassGrade,
            l.ExamLanguageName      AS Medium,
            att.IsPresent,
            att.MarkedAt,
            att.MarkedBy
        FROM STUDENT.Student s
        LEFT JOIN MASTER.ExamLanguageMaster l 
            ON l.ExamLanguageId = s.ExamLanguageId
        LEFT JOIN EXAMCENTRE.ExamCentreStudentAttendance att 
            ON (att.StudentRegistrationId = s.StudentRegistrationId OR att.RollNumber = s.HallTicketNumber)
            AND (att.ExamCentreCode = @ExamCentreCode OR att.ExamCentreRefId = @CentreRefId)
        WHERE (
            s.ExamCentreCode = @ExamCentreCode 
            OR (s.ExamCenterId = @CentreRefId AND @CentreRefId IS NOT NULL)
        )
        AND (s.IsDeleted = 0 OR s.IsDeleted IS NULL)
        ORDER BY s.CurrentClassGradeYear ASC, s.FullName ASC;
    END
    ELSE
    BEGIN
        SELECT 
            att.Id,
            att.RollNumber,
            att.StudentName,
            att.ClassLabel AS ClassGrade,
            att.Medium,
            att.IsPresent,
            att.MarkedAt,
            att.MarkedBy
        FROM EXAMCENTRE.ExamCentreStudentAttendance att
        WHERE att.ExamCentreCode = @ExamCentreCode
        ORDER BY att.ClassLabel ASC, att.StudentName ASC;
    END
END;
GO

-- ==============================================================================
-- 15. Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetGlobalConfig
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_GetGlobalConfig;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_GetGlobalConfig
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

-- ==============================================================================
-- 16. Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveGlobalConfig
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_ExamCentre_SaveGlobalConfig;
GO
CREATE PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveGlobalConfig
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

-- ==============================================================================
-- 17. Stored Procedure: EXAMCENTRE.sp_Public_GetExamCentresList
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_Public_GetExamCentresList;
GO
CREATE PROCEDURE EXAMCENTRE.sp_Public_GetExamCentresList
    @Search     NVARCHAR(100) = NULL,
    @State      NVARCHAR(100) = NULL,
    @City       NVARCHAR(100) = NULL,
    @PageNumber INT = 1,
    @PageSize   INT = 25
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

    -- 1. Total matching count (strictly distinct active centres, excluding test centres)
    DECLARE @TotalRecords INT;
    SELECT @TotalRecords = COUNT(DISTINCT ec.Id)
    FROM EXAMCENTRE.ExamCentre ec
    LEFT JOIN MASTER.DistrictMaster d ON ec.DistrictId = d.DistrictId
    LEFT JOIN MASTER.StateMaster s ON ec.StateId = s.StateId
    LEFT JOIN EXAMCENTRE.ExamCentreObserver obs ON ec.Id = obs.ExamCentreRefId AND obs.IsDeleted = 0
    WHERE ISNULL(ec.IsDeleted, 0) = 0
      -- Only active centres
      AND LOWER(ISNULL(ec.Status, '')) = 'active'
      -- Exclude test records across all columns (case-insensitive)
      AND UPPER(ISNULL(ec.ExamCentreCode, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.CentreName, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.InstitutionName, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(obs.Name, '')) NOT LIKE '%TEST%'
      -- Standard filter conditions
      AND (@State IS NULL OR @State = '' OR @State = 'All' OR s.StateName = @State OR ec.State_Code = @State)
      AND (@City IS NULL OR @City = '' OR @City = 'All' OR d.DistrictName = @City)
      AND (
          @SearchParam IS NULL 
          OR ec.ExamCentreCode LIKE @SearchParam
          OR ec.CentreName LIKE @SearchParam
          OR ec.InstitutionName LIKE @SearchParam
          OR d.DistrictName LIKE @SearchParam
          OR s.StateName LIKE @SearchParam
          OR obs.Name LIKE @SearchParam
      );

    -- 2. Paginated rows (Result Set 1)
    SELECT 
        ec.Id,
        ec.ExamCentreCode,
        ec.CentreName,
        ISNULL(d.DistrictName, '-') AS District,
        ISNULL(d.DistrictName, '-') AS City,
        ISNULL(s.StateName, '-') AS State,
        ISNULL(obs.Name, '-') AS AmpObserver,
        @TotalRecords AS TotalRecords
    FROM EXAMCENTRE.ExamCentre ec
    LEFT JOIN MASTER.DistrictMaster d ON ec.DistrictId = d.DistrictId
    LEFT JOIN MASTER.StateMaster s ON ec.StateId = s.StateId
    LEFT JOIN EXAMCENTRE.ExamCentreObserver obs 
        ON ec.Id = obs.ExamCentreRefId 
       AND obs.IsDeleted = 0
       AND obs.Id = (
           SELECT TOP 1 sub.Id 
           FROM EXAMCENTRE.ExamCentreObserver sub 
           WHERE sub.ExamCentreRefId = ec.Id AND sub.IsDeleted = 0 
           ORDER BY sub.ObserverTypeId ASC, sub.Id ASC
       )
    WHERE ISNULL(ec.IsDeleted, 0) = 0
      -- Only active centres
      AND LOWER(ISNULL(ec.Status, '')) = 'active'
      -- Exclude test records across all columns (case-insensitive)
      AND UPPER(ISNULL(ec.ExamCentreCode, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.CentreName, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.InstitutionName, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(obs.Name, '')) NOT LIKE '%TEST%'
      -- Standard filter conditions
      AND (@State IS NULL OR @State = '' OR @State = 'All' OR s.StateName = @State OR ec.State_Code = @State)
      AND (@City IS NULL OR @City = '' OR @City = 'All' OR d.DistrictName = @City)
      AND (
          @SearchParam IS NULL 
          OR ec.ExamCentreCode LIKE @SearchParam
          OR ec.CentreName LIKE @SearchParam
          OR ec.InstitutionName LIKE @SearchParam
          OR d.DistrictName LIKE @SearchParam
          OR s.StateName LIKE @SearchParam
          OR obs.Name LIKE @SearchParam
      )
    ORDER BY s.StateName ASC, d.DistrictName ASC, ec.CentreName ASC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;

    -- 3. Distinct active states for dropdown filters (Result Set 2)
    SELECT DISTINCT s.StateName
    FROM EXAMCENTRE.ExamCentre ec
    JOIN MASTER.StateMaster s ON ec.StateId = s.StateId
    WHERE ISNULL(ec.IsDeleted, 0) = 0 
      AND LOWER(ISNULL(ec.Status, '')) = 'active'
      AND s.StateName IS NOT NULL
      AND UPPER(ISNULL(ec.ExamCentreCode, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.CentreName, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.InstitutionName, '')) NOT LIKE '%TEST%'
    ORDER BY s.StateName ASC;
END;
GO

-- ==============================================================================
-- 18. Stored Procedure: EXAMCENTRE.sp_Public_GetExamCentresStates
-- ==============================================================================
DROP PROCEDURE IF EXISTS EXAMCENTRE.sp_Public_GetExamCentresStates;
GO
CREATE PROCEDURE EXAMCENTRE.sp_Public_GetExamCentresStates
AS
BEGIN
    SET NOCOUNT ON;

    SELECT DISTINCT s.StateName
    FROM EXAMCENTRE.ExamCentre ec
    JOIN MASTER.StateMaster s ON ec.StateId = s.StateId
    WHERE ISNULL(ec.IsDeleted, 0) = 0 
      AND LOWER(ISNULL(ec.Status, '')) = 'active'
      AND s.StateName IS NOT NULL
      AND UPPER(ISNULL(ec.ExamCentreCode, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.CentreName, '')) NOT LIKE '%TEST%'
      AND UPPER(ISNULL(ec.InstitutionName, '')) NOT LIKE '%TEST%'
    ORDER BY s.StateName ASC;
END;
GO


