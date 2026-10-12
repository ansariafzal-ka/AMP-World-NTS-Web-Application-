-- ==============================================================================
-- Table: EXAMCENTRE.ExamCentreOmrDispatch
-- Description: Tracks OMR sheet dispatch status, dispatch date, SPOC person,
--              Vendor name, Tracking number, and Remarks.
-- Target Database: AMPWorld_team
-- ==============================================================================

USE AMPWorld_team;
GO

IF NOT EXISTS (
    SELECT 1 
    FROM sys.tables t
    JOIN sys.schemas s ON t.schema_id = s.schema_id
    WHERE s.name = 'EXAMCENTRE' AND t.name = 'ExamCentreOmrDispatch'
)
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreOmrDispatch (
        DispatchId          INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreCode      VARCHAR(50) NOT NULL UNIQUE,
        IsDispatched        BIT NOT NULL DEFAULT 0,
        DispatchDate        DATE NULL,
        SpocPersonName      NVARCHAR(150) NULL,
        VendorName          NVARCHAR(150) NULL,
        TrackingNumber      VARCHAR(100) NULL,
        Remark              NVARCHAR(500) NULL,
        UpdatedByPhone      VARCHAR(15) NULL,
        UpdatedAt           DATETIME NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Created table EXAMCENTRE.ExamCentreOmrDispatch successfully.';
END
ELSE
BEGIN
    -- Add columns if table already exists
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('EXAMCENTRE.ExamCentreOmrDispatch') AND name = 'VendorName')
    BEGIN
        ALTER TABLE EXAMCENTRE.ExamCentreOmrDispatch ADD VendorName NVARCHAR(150) NULL;
        PRINT 'Added column VendorName.';
    END

    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('EXAMCENTRE.ExamCentreOmrDispatch') AND name = 'TrackingNumber')
    BEGIN
        ALTER TABLE EXAMCENTRE.ExamCentreOmrDispatch ADD TrackingNumber VARCHAR(100) NULL;
        PRINT 'Added column TrackingNumber.';
    END

    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('EXAMCENTRE.ExamCentreOmrDispatch') AND name = 'Remark')
    BEGIN
        ALTER TABLE EXAMCENTRE.ExamCentreOmrDispatch ADD Remark NVARCHAR(500) NULL;
        PRINT 'Added column Remark.';
    END
END
GO

-- ==============================================================================
-- Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetOmrDispatch
-- ==============================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_GetOmrDispatch
    @ExamCentreCode VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        ExamCentreCode,
        IsDispatched,
        DispatchDate,
        SpocPersonName,
        VendorName,
        TrackingNumber,
        Remark,
        UpdatedAt
    FROM EXAMCENTRE.ExamCentreOmrDispatch
    WHERE ExamCentreCode = @ExamCentreCode;
END;
GO

-- ==============================================================================
-- Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveOmrDispatch
-- ==============================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveOmrDispatch
    @ExamCentreCode VARCHAR(50),
    @IsDispatched   BIT,
    @DispatchDate   DATE = NULL,
    @SpocPersonName NVARCHAR(150) = NULL,
    @VendorName     NVARCHAR(150) = NULL,
    @TrackingNumber VARCHAR(100) = NULL,
    @Remark         NVARCHAR(500) = NULL,
    @UpdatedByPhone VARCHAR(15) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM EXAMCENTRE.ExamCentreOmrDispatch WHERE ExamCentreCode = @ExamCentreCode)
    BEGIN
        UPDATE EXAMCENTRE.ExamCentreOmrDispatch
        SET 
            IsDispatched   = @IsDispatched,
            DispatchDate   = CASE WHEN @IsDispatched = 1 THEN @DispatchDate ELSE NULL END,
            SpocPersonName = @SpocPersonName,
            VendorName     = @VendorName,
            TrackingNumber = @TrackingNumber,
            Remark         = @Remark,
            UpdatedByPhone = @UpdatedByPhone,
            UpdatedAt      = GETDATE()
        WHERE ExamCentreCode = @ExamCentreCode;
    END
    ELSE
    BEGIN
        INSERT INTO EXAMCENTRE.ExamCentreOmrDispatch (
            ExamCentreCode,
            IsDispatched,
            DispatchDate,
            SpocPersonName,
            VendorName,
            TrackingNumber,
            Remark,
            UpdatedByPhone,
            UpdatedAt
        )
        VALUES (
            @ExamCentreCode,
            @IsDispatched,
            CASE WHEN @IsDispatched = 1 THEN @DispatchDate ELSE NULL END,
            @SpocPersonName,
            @VendorName,
            @TrackingNumber,
            @Remark,
            @UpdatedByPhone,
            GETDATE()
        );
    END

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrDispatch @ExamCentreCode = @ExamCentreCode;
END;
GO
