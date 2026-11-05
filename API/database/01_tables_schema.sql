-- ==============================================================================
-- SCRIPT 1 OF 2: DATABASE TABLES & SCHEMA DEFINITIONS
-- Project: AMP National Talent Search (AMP NTS) 2026
-- Target Database: AMPWorld
-- Schema Namespace: EXAMCENTRE
-- ==============================================================================

USE AMPWorld;
GO

-- 1. Ensure Schema EXAMCENTRE Exists
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'EXAMCENTRE')
BEGIN
    EXEC('CREATE SCHEMA EXAMCENTRE');
END
GO

-- ==============================================================================
-- 2. Table: EXAMCENTRE.ExamCentre
-- ==============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentre' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentre (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreId VARCHAR(20) NULL,
        ExamCentreCode VARCHAR(20) NOT NULL UNIQUE,
        CentreName NVARCHAR(200) NOT NULL,
        InstitutionName NVARCHAR(200) NOT NULL,
        Address NVARCHAR(300) NOT NULL,
        DistrictId INT NULL,
        DistrictName NVARCHAR(100) NULL,
        MandalId INT NULL,
        MandalName NVARCHAR(100) NULL,
        StateId INT NULL,
        StateName NVARCHAR(100) NULL,
        Pincode CHAR(6) NOT NULL,
        ContactPerson NVARCHAR(150) NOT NULL,
        ContactPhone VARCHAR(20) NOT NULL,
        ContactEmail VARCHAR(150) NULL,
        GoogleMapLink NVARCHAR(500) NULL,
        Capacity INT NOT NULL DEFAULT 0,
        ApprovedCapacity INT NOT NULL DEFAULT 0,
        Registered INT NOT NULL DEFAULT 0,
        Status VARCHAR(20) NOT NULL DEFAULT 'active',
        IsDeleted BIT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        CreatedBy INT NULL,
        UpdatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        UpdatedBy INT NULL,
        DeletedAt DATETIME2 NULL,
        DeletedBy INT NULL
    );

    CREATE INDEX idx_exam_centre_code ON EXAMCENTRE.ExamCentre(ExamCentreCode);
    CREATE INDEX idx_exam_centre_status ON EXAMCENTRE.ExamCentre(Status, IsDeleted);
END
GO

-- ==============================================================================
-- 3. Table: EXAMCENTRE.ExamCentreObserver
-- ==============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentreObserver' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreObserver (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreRefId INT NOT NULL,
        ExamCentreCode VARCHAR(20) NOT NULL,
        ObserverTypeId INT NOT NULL DEFAULT 1,
        ObserverTypeName NVARCHAR(100) NOT NULL,
        Name NVARCHAR(150) NOT NULL,
        Mobile VARCHAR(20) NOT NULL,
        Email VARCHAR(150) NULL,
        Designation NVARCHAR(150) NULL,
        OrganizationName NVARCHAR(200) NULL,
        Status VARCHAR(20) NOT NULL DEFAULT 'approved',
        IsDeleted BIT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        UpdatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT fk_observer_examcentre FOREIGN KEY (ExamCentreRefId)
            REFERENCES EXAMCENTRE.ExamCentre(Id) ON DELETE CASCADE
    );

    CREATE INDEX idx_observer_centre_ref ON EXAMCENTRE.ExamCentreObserver(ExamCentreRefId);
    CREATE INDEX idx_observer_centre_code ON EXAMCENTRE.ExamCentreObserver(ExamCentreCode);
END
GO

-- ==============================================================================
-- 4. Table: EXAMCENTRE.ExamCentreStudentAllocation
-- ==============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentreStudentAllocation' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreStudentAllocation (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreRefId INT NOT NULL,
        ExamCentreCode VARCHAR(20) NOT NULL,
        ClassLabel NVARCHAR(50) NOT NULL,
        Urdu NVARCHAR(20) NOT NULL DEFAULT '0',
        Hindi NVARCHAR(20) NOT NULL DEFAULT '0',
        English NVARCHAR(20) NOT NULL DEFAULT '0',
        Gujarati NVARCHAR(20) NOT NULL DEFAULT '0',
        Bengali NVARCHAR(20) NOT NULL DEFAULT '0',
        Tamil NVARCHAR(20) NOT NULL DEFAULT '0',
        Total INT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT fk_allocation_examcentre FOREIGN KEY (ExamCentreRefId)
            REFERENCES EXAMCENTRE.ExamCentre(Id) ON DELETE CASCADE
    );

    CREATE INDEX idx_allocation_centre_code ON EXAMCENTRE.ExamCentreStudentAllocation(ExamCentreCode);
END
GO

-- Ensure Tamil column exists if table was created previously
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentreStudentAllocation' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('EXAMCENTRE.ExamCentreStudentAllocation') AND name = 'Tamil')
    BEGIN
        ALTER TABLE EXAMCENTRE.ExamCentreStudentAllocation ADD Tamil NVARCHAR(20) NOT NULL DEFAULT '0';
    END
END
GO

-- ==============================================================================
-- 5. Table: EXAMCENTRE.ExamCentreAttendanceSummary
-- ==============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentreAttendanceSummary' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreAttendanceSummary (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreRefId INT NULL,
        ExamCentreCode VARCHAR(20) NOT NULL,
        ClassLabel NVARCHAR(50) NOT NULL,
        Allocated INT NOT NULL DEFAULT 0,
        Present INT NOT NULL DEFAULT 0,
        Absent INT NOT NULL DEFAULT 0,
        SubmittedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        SubmittedBy NVARCHAR(150) NULL
    );

    CREATE INDEX idx_attendance_centre_code ON EXAMCENTRE.ExamCentreAttendanceSummary(ExamCentreCode);
END
GO

-- ==============================================================================
-- 6. Table: EXAMCENTRE.ExamCentreStudentAttendance (Live Web Attendance Roster)
-- ==============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentreStudentAttendance' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreStudentAttendance (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreCode VARCHAR(20) NOT NULL,
        ClassLabel NVARCHAR(50) NOT NULL,
        RollNumber NVARCHAR(50) NOT NULL,
        StudentName NVARCHAR(150) NOT NULL,
        Gender NVARCHAR(20) NULL,
        Medium NVARCHAR(50) NULL,
        IsPresent BIT NOT NULL DEFAULT 0, -- 0 = Absent (Default), 1 = Present
        MarkedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        MarkedBy NVARCHAR(150) NULL
    );

    CREATE INDEX idx_student_attendance_lookup 
        ON EXAMCENTRE.ExamCentreStudentAttendance(ExamCentreCode, ClassLabel);
END
GO

-- ==============================================================================
-- 7. Table: EXAMCENTRE.ExamCentreOmrTracking (Unified Inbound & Outbound OMR Lifecycle)
-- ==============================================================================
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentreOmrTracking' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    CREATE TABLE EXAMCENTRE.ExamCentreOmrTracking (
        TrackingId                  INT IDENTITY(1,1) PRIMARY KEY,
        ExamCentreCode              VARCHAR(50) NOT NULL UNIQUE,
        
        -- Stage 1: Head Office -> Exam Centre (Inbound Delivery & Centre Receipt)
        HoDispatched                BIT NOT NULL DEFAULT 0,
        HoDispatchDate              DATE NULL,
        HoDispatchedCount           INT NULL,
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
        UpdatedBy                   NVARCHAR(100) NULL,
        UpdatedByPhone              VARCHAR(15) NULL,
        UpdatedAt                   DATETIME NOT NULL DEFAULT GETDATE()
    );

    CREATE INDEX idx_omr_tracking_centre ON EXAMCENTRE.ExamCentreOmrTracking(ExamCentreCode);
    PRINT 'Created table EXAMCENTRE.ExamCentreOmrTracking successfully.';
END
GO

-- Ensure HoDispatchedCount and UpdatedBy exist if table was created in an earlier migration
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ExamCentreOmrTracking' AND schema_id = SCHEMA_ID('EXAMCENTRE'))
BEGIN
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('EXAMCENTRE.ExamCentreOmrTracking') AND name = 'HoDispatchedCount')
    BEGIN
        ALTER TABLE EXAMCENTRE.ExamCentreOmrTracking ADD HoDispatchedCount INT NULL;
        PRINT 'Added missing column HoDispatchedCount to EXAMCENTRE.ExamCentreOmrTracking.';
    END

    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('EXAMCENTRE.ExamCentreOmrTracking') AND name = 'UpdatedBy')
    BEGIN
        ALTER TABLE EXAMCENTRE.ExamCentreOmrTracking ADD UpdatedBy NVARCHAR(100) NULL;
        PRINT 'Added column UpdatedBy to EXAMCENTRE.ExamCentreOmrTracking.';
    END
END
GO

-- ==============================================================================
-- 8. Table: EXAMCENTRE.ExamCentreGlobalConfig (Guidelines, Links & Feature Toggles)
-- ==============================================================================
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
    ('ORIENTATION_VIDEO_URL', '', 'Orientation Video Link', 'GUIDELINES', 'Orientation and training video link for Exam Centre superintendents & staff'),
    ('INVIGILATOR_INSTRUCTION_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Invigilator Instruction Link', 'GUIDELINES', 'Instruction guidelines link for exam invigilators'),
    ('SAMPLE_OMR_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Download Sample OMR URL', 'OMR_LINKS', 'Sample filled OMR sheet with guidelines link'),
    ('ACTUAL_OMR_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'Download Actual OMR Sheet URL', 'OMR_LINKS', 'Actual 100 GSM printable OMR sheet link'),
    ('HOW_TO_USE_OMR_URL', 'https://drive.google.com/drive/folders/1JLIund40i4ZL7H8n0msGGJTHb3x01IFp', 'How to Use OMR Sheet (Instructions)', 'OMR_LINKS', 'How to use OMR sheets instructions folder'),
    ('QUESTION_PAPERS_MATRIX', '{}', 'Question Papers Download Matrix', 'QUESTION_PAPERS', 'Class and medium specific question paper download URLs'),
    ('ENABLE_ATTENDANCE_DOWNLOAD', 'true', 'Enable Attendance Sheet PDF Download', 'TOGGLES', 'Controls if Exam Centres can download the Attendance PDF'),
    ('ENABLE_ONLINE_ATTENDANCE', 'true', 'Enable Online Web Attendance Marking', 'TOGGLES', 'Controls if Exam Centres can mark attendance online'),
    ('ENABLE_RETURN_DISPATCH', 'true', 'Enable OMR Return Dispatch Submission', 'TOGGLES', 'Controls if Exam Centres can submit return dispatch info')
) AS source (ConfigKey, ConfigValue, Title, Category, Description)
ON target.ConfigKey = source.ConfigKey
WHEN NOT MATCHED THEN
    INSERT (ConfigKey, ConfigValue, Title, Category, Description, UpdatedAt)
    VALUES (source.ConfigKey, source.ConfigValue, source.Title, source.Category, source.Description, GETDATE());
GO

