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
