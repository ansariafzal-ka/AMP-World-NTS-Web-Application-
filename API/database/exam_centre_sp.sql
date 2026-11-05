-- =======================================================================
-- EXAM CENTRE STORED PROCEDURES (Microsoft SQL Server / T-SQL)
-- Project: AMP National Talent Search (AMP NTS)
-- Target Database: AMPWorld_team
-- Schema Namespace: EXAMCENTRE
-- =======================================================================

USE AMPWorld_team;
GO

-- 1. Ensure Schema Exists
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'EXAMCENTRE')
BEGIN
    EXEC('CREATE SCHEMA EXAMCENTRE');
END
GO

-- =======================================================================
-- Procedure 1: EXAMCENTRE.sp_ExamCentre_GetByMobile
-- Purpose: Checks whether a 10-digit mobile number belongs to an
--          Exam Centre contact person or an Observer.
-- Usage:   Used by the portal login and mobile verification API.
-- =======================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_GetByMobile
(
    @Mobile VARCHAR(20)
)
AS
BEGIN
    SET NOCOUNT ON;

    -- Normalize to last 10 digits
    DECLARE @CleanMobile VARCHAR(10) = RIGHT(REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(@Mobile)), ' ', ''), '-', ''), '+91', ''), 10);

    -- 1. Check EXAMCENTRE.ExamCentre (Centre Head / In-charge)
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

    -- 2. Check EXAMCENTRE.ExamCentreObserver (Observer login)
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
END
GO

-- =======================================================================
-- Procedure 2: EXAMCENTRE.sp_ExamCentre_GetByCode
-- Purpose: Retrieves an Exam Centre by its alphanumeric Code,
--          ExamCentreId, or numeric Id, delegating to sp_ExamCentre_GetById.
-- =======================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_GetByCode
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
        -- 1 & 2: Centre profile and observers via official procedure
        EXEC EXAMCENTRE.sp_ExamCentre_GetById @Id = @Id, @IncludeDeleted = 0;

        DECLARE @ActualCentreCode VARCHAR(50) = (
            SELECT TOP 1 ExamCentreCode 
            FROM EXAMCENTRE.ExamCentre 
            WHERE Id = @Id
        );

        -- 3: Student allocation breakdown dynamically aggregated from STUDENT.Student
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
        -- Empty result sets if centre code doesn't exist
        SELECT TOP 0 * FROM EXAMCENTRE.ExamCentre;
        SELECT TOP 0 * FROM EXAMCENTRE.ExamCentreObserver;
        SELECT 
            CAST(NULL AS INT) AS Id,
            CAST(NULL AS NVARCHAR(50)) AS ClassLabel,
            CAST(NULL AS INT) AS Urdu,
            CAST(NULL AS VARCHAR(10)) AS Hindi,
            CAST(NULL AS INT) AS English,
            CAST(NULL AS VARCHAR(10)) AS Gujarati,
            CAST(NULL AS VARCHAR(10)) AS Bengali,
            CAST(NULL AS INT) AS Total
        WHERE 1 = 0;
    END
END
GO

-- =======================================================================
-- Procedure 3: EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance
-- Purpose: Retrieves registered student roster from STUDENT.Student
--          strictly filtered by ExamCentreCode and ClassLabel.
--          Left-joins attendance marks from EXAMCENTRE.ExamCentreStudentAttendance.
-- =======================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance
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
        ISNULL(att.IsPresent, 0) AS IsPresent, -- Defaults to Absent (0) if not yet marked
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
    AND (s.IsDeleted = 0 OR s.IsDeleted IS NULL)
    AND (
        (@ClassLabel IN ('8', '8th') AND s.CurrentClassGradeYear IN ('8th', '8', 'VIII'))
        OR (@ClassLabel IN ('9', '9th') AND s.CurrentClassGradeYear IN ('9th', '9', 'IX'))
        OR (@ClassLabel IN ('10', '10th') AND s.CurrentClassGradeYear IN ('10th', '10', 'X'))
        OR (@ClassLabel IN ('Junior / Intermediate Colleges', 'XI & XII', 'JR') 
            AND s.CurrentClassGradeYear IN ('11th', '12th', '11', '12', 'XI', 'XII', 'Junior College', 'Junior / Intermediate Colleges'))
        OR (@ClassLabel IN ('Senior / Degree Colleges', 'Senior College', 'SR') 
            AND s.CurrentClassGradeYear IN ('First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Senior College', 'Degree', 'Graduation', 'Senior / Degree Colleges'))
    )
    ORDER BY s.HallTicketNumber ASC, s.FullName ASC;
END;
GO

-- =======================================================================
-- Procedure 4: EXAMCENTRE.sp_ExamCentre_SaveStudentAttendance
-- Purpose: Upserts individual student attendance record into
--          EXAMCENTRE.ExamCentreStudentAttendance.
-- =======================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveStudentAttendance
    @ExamCentreCode         VARCHAR(50),
    @ClassLabel             NVARCHAR(50),
    @StudentRegistrationId  INT,
    @RollNumber             NVARCHAR(50) = NULL,
    @StudentName            NVARCHAR(150) = NULL,
    @Gender                 NVARCHAR(20) = NULL,
    @Medium                 NVARCHAR(50) = NULL,
    @IsPresent              BIT,
    @MarkedBy               NVARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CentreId INT = (
        SELECT TOP 1 Id 
        FROM EXAMCENTRE.ExamCentre 
        WHERE (ExamCentreCode = @ExamCentreCode OR ExamCentreId = @ExamCentreCode OR Id = TRY_CAST(@ExamCentreCode AS INT))
          AND IsDeleted = 0
    );

    IF EXISTS (
        SELECT 1 
        FROM EXAMCENTRE.ExamCentreStudentAttendance 
        WHERE (StudentRegistrationId = @StudentRegistrationId OR (RollNumber = @RollNumber AND @RollNumber IS NOT NULL))
          AND (ExamCentreCode = @ExamCentreCode OR ExamCentreRefId = @CentreId)
    )
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreStudentAttendance
        SET 
            IsPresent = @IsPresent,
            MarkedAt = GETDATE(),
            MarkedBy = @MarkedBy
        WHERE (StudentRegistrationId = @StudentRegistrationId OR (RollNumber = @RollNumber AND @RollNumber IS NOT NULL))
          AND (ExamCentreCode = @ExamCentreCode OR ExamCentreRefId = @CentreId);
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreStudentAttendance (
            ExamCentreRefId,
            ExamCentreCode,
            StudentRegistrationId,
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
            @CentreId,
            @ExamCentreCode,
            @StudentRegistrationId,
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

-- =======================================================================
-- Procedure 5: EXAMCENTRE.sp_ExamCentre_GetAttendanceSheet
-- Purpose: Retrieves prefilled offline attendance sheet metadata and
--          student roster sorted strictly by Current Class:
--          8th -> 9th -> 10th -> Junior / Intermediate -> Senior / Degree.
-- =======================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_GetAttendanceSheet
    @ExamCentreCode VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CentreId INT = (
        SELECT TOP 1 Id 
        FROM EXAMCENTRE.ExamCentre 
        WHERE (ExamCentreCode = @ExamCentreCode OR ExamCentreId = @ExamCentreCode OR Id = TRY_CAST(@ExamCentreCode AS INT))
          AND IsDeleted = 0
    );

    -- 1. Centre Info
    SELECT TOP 1
        ec.ExamCentreCode,
        ec.CentreName,
        ec.ContactPerson AS SpocName,
        (
            SELECT COUNT(1)
            FROM STUDENT.Student s
            WHERE (s.ExamCentreCode = ec.ExamCentreCode OR s.ExamCenterId = ec.Id)
              AND (s.IsDeleted = 0 OR s.IsDeleted IS NULL)
        ) AS TotalAllotted
    FROM EXAMCENTRE.ExamCentre ec
    WHERE ec.Id = @CentreId;

    -- 2. Students List sorted strictly by Class: 8 -> 9 -> 10 -> 11/12 -> Senior College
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
        ISNULL(s.AadharNumber, '') AS AadhaarNo,
        ISNULL(s.HallTicketNumber, CONCAT('NTS26-', s.StudentRegistrationId)) AS HallTicketNo
    FROM STUDENT.Student s
    LEFT JOIN MASTER.CategoryMaster c ON c.CategoryId = s.CategoryId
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
END;
GO


