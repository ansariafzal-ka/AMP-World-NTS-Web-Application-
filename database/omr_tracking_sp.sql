-- ==============================================================================
-- Table: EXAMCENTRE.ExamCentreOmrTracking
-- Description: Unified OMR lifecycle tracking for both:
--              Stage 1: Head Office -> Exam Centre (Inbound Delivery & Receipt)
--              Stage 2: Exam Centre -> Head Office (Outbound Return & Receipt)
-- Target Database: AMPWorld_team
-- ==============================================================================

USE AMPWorld_team;
GO

IF NOT EXISTS (
    SELECT 1 
    FROM sys.tables t
    JOIN sys.schemas s ON t.schema_id = s.schema_id
    WHERE s.name = 'EXAMCENTRE' AND t.name = 'ExamCentreOmrTracking'
)
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreOmrTracking (
        TrackingId                  INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreCode              VARCHAR(50) NOT NULL UNIQUE,
        
        -- Stage 1: Head Office -> Exam Centre (Inbound Delivery & Centre Receipt)
        HoDispatched                BIT NOT NULL DEFAULT 0,
        HoDispatchDate              DATE NULL,
        HoSpocName                  NVARCHAR(150) NULL,
        HoVendorName                NVARCHAR(150) NULL,
        HoTrackingNumber            VARCHAR(100) NULL,
        HoRemark                    NVARCHAR(500) NULL,
        
        CentreReceived              BIT NOT NULL DEFAULT 0,
        CentreReceivedDate          DATE NULL,
        CentreReceivedSpocName      NVARCHAR(150) NULL,
        CentreReceivedRemark        NVARCHAR(500) NULL,

        -- Stage 2: Exam Centre -> Head Office (Outbound Return & HO Receipt)
        CentreDispatched            BIT NOT NULL DEFAULT 0,
        CentreDispatchDate          DATE NULL,
        CentreSpocName              NVARCHAR(150) NULL,
        CentreVendorName            NVARCHAR(150) NULL,
        CentreTrackingNumber        VARCHAR(100) NULL,
        CentreRemark                NVARCHAR(500) NULL,
        CentreDispatchedCount       INT NULL,

        HoReceived                  BIT NOT NULL DEFAULT 0,
        HoReceivedDate              DATE NULL,
        HoReceivedSpocName          NVARCHAR(150) NULL,
        HoReceivedRemark            NVARCHAR(500) NULL,
        HoReceivedCount             INT NULL,

        -- Audit Columns
        UpdatedByPhone              VARCHAR(15) NULL,
        UpdatedAt                   DATETIME NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Created table EXAMCENTRE.ExamCentreOmrTracking successfully.';
END
GO

-- Seed from existing ExamCentreOmrDispatch if any
IF EXISTS (
    SELECT 1 
    FROM sys.tables t 
    JOIN sys.schemas s ON t.schema_id = s.schema_id 
    WHERE s.name = 'EXAMCENTRE' AND t.name = 'ExamCentreOmrDispatch'
)
BEGIN
    INSERT INTO EXAMCENTRE.ExamCentreOmrTracking (
        ExamCentreCode,
        HoDispatched,
        HoDispatchDate,
        HoSpocName,
        HoVendorName,
        HoTrackingNumber,
        HoRemark,
        UpdatedAt
    )
    SELECT 
        d.ExamCentreCode,
        d.IsDispatched,
        d.DispatchDate,
        d.SpocPersonName,
        d.VendorName,
        d.TrackingNumber,
        d.Remark,
        d.UpdatedAt
    FROM EXAMCENTRE.ExamCentreOmrDispatch d
    WHERE NOT EXISTS (
        SELECT 1 FROM EXAMCENTRE.ExamCentreOmrTracking t WHERE t.ExamCentreCode = d.ExamCentreCode
    );
END
GO

-- ==============================================================================
-- Stored Procedure: EXAMCENTRE.sp_ExamCentre_GetOmrTracking
-- ==============================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_GetOmrTracking
    @ExamCentreCode VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        ExamCentreCode,
        HoDispatched,
        HoDispatchDate,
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
        UpdatedAt
    FROM EXAMCENTRE.ExamCentreOmrTracking
    WHERE ExamCentreCode = @ExamCentreCode;
END;
GO

-- ==============================================================================
-- Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveOmrReceipt
-- Stage 1: Exam Centre confirms physical receipt of OMR
-- ==============================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveOmrReceipt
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
            CentreReceived         = @CentreReceived,
            CentreReceivedDate     = CASE WHEN @CentreReceived = 1 THEN @CentreReceivedDate ELSE NULL END,
            CentreReceivedSpocName = @CentreReceivedSpocName,
            CentreReceivedRemark   = @CentreReceivedRemark,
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
            CASE WHEN @CentreReceived = 1 THEN @CentreReceivedDate ELSE NULL END,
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
-- Stored Procedure: EXAMCENTRE.sp_ExamCentre_SaveOmrReturnDispatch
-- Stage 2: Exam Centre confirms return dispatch of used OMR back to Head Office
-- ==============================================================================
CREATE OR ALTER PROCEDURE EXAMCENTRE.sp_ExamCentre_SaveOmrReturnDispatch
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
            CentreDispatched       = @CentreDispatched,
            CentreDispatchDate     = CASE WHEN @CentreDispatched = 1 THEN @CentreDispatchDate ELSE NULL END,
            CentreSpocName         = @CentreSpocName,
            CentreVendorName       = @CentreVendorName,
            CentreTrackingNumber   = @CentreTrackingNumber,
            CentreRemark           = @CentreRemark,
            CentreDispatchedCount  = CASE WHEN @CentreDispatched = 1 THEN @CentreDispatchedCount ELSE CentreDispatchedCount END,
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
            CASE WHEN @CentreDispatched = 1 THEN @CentreDispatchDate ELSE NULL END,
            @CentreSpocName,
            @CentreVendorName,
            @CentreTrackingNumber,
            @CentreRemark,
            @CentreDispatchedCount,
            @UpdatedByPhone,
            GETDATE()
        );
    END;

    EXEC EXAMCENTRE.sp_ExamCentre_GetOmrTracking @ExamCentreCode = @ExamCentreCode;
END;
GO
