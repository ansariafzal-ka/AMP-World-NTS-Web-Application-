USE [AMPWorld];
GO

-- ==============================================================================
-- Stored Procedure 1: EXAMCENTRE.sp_Public_GetExamCentresList
-- Purpose: Public read-only directory of approved exam centres with assigned AMP Observers
--          Filters strictly for active centres (Status = 'active'), non-deleted (IsDeleted = 0),
--          and excludes any test/dummy centres across all columns (case-insensitive).
--          Returns 2 Result Sets:
--            Result Set 1: Paginated exam centres with TotalRecords
--            Result Set 2: Distinct active states hosting exam centres
-- ==============================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_Public_GetExamCentresList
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
    ORDER BY ec.ExamCentreCode ASC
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
-- Stored Procedure 2: EXAMCENTRE.sp_Public_GetExamCentresStates
-- Purpose: Standalone procedure to fetch distinct active states hosting active exam centres
-- ==============================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_Public_GetExamCentresStates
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
