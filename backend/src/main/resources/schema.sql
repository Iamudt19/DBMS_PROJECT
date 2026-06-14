-- ============================================================
--  Disaster Management System — Full Database Schema
--  MySQL 8.x Compatible
-- ============================================================

CREATE DATABASE IF NOT EXISTS dms_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dms_db;

-- ─────────────────────────────────────────
-- TABLE: users
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    name         VARCHAR(100) NOT NULL,
    email        VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role         ENUM('ADMIN','OPERATOR','VIEWER') NOT NULL DEFAULT 'VIEWER',
    created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- TABLE: teams
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS teams (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    name         VARCHAR(100) NOT NULL,
    type         VARCHAR(80)  NOT NULL,
    lead_name    VARCHAR(100) NOT NULL,
    contact      VARCHAR(50)  NOT NULL,
    status       ENUM('STANDBY','DEPLOYED','UNAVAILABLE') NOT NULL DEFAULT 'STANDBY',
    capacity     INT          NOT NULL DEFAULT 10,
    current_load INT          NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- TABLE: incidents
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS incidents (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    title            VARCHAR(200)  NOT NULL,
    description      TEXT,
    type             ENUM('FIRE','FLOOD','EARTHQUAKE','CHEMICAL','MEDICAL','INFRASTRUCTURE','OTHER') NOT NULL,
    severity         ENUM('CRITICAL','HIGH','MEDIUM','LOW') NOT NULL,
    status           ENUM('ACTIVE','RESPONDING','MONITORING','RESOLVED') NOT NULL DEFAULT 'ACTIVE',
    latitude         DECIMAL(10,7),
    longitude        DECIMAL(10,7),
    location_name    VARCHAR(255),
    reported_by      BIGINT,
    assigned_team_id BIGINT,
    created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    resolved_at      TIMESTAMP     NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_incident_reporter FOREIGN KEY (reported_by)      REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_incident_team     FOREIGN KEY (assigned_team_id) REFERENCES teams(id) ON DELETE SET NULL,
    INDEX idx_incidents_status   (status),
    INDEX idx_incidents_severity (severity),
    INDEX idx_incidents_type     (type),
    INDEX idx_incidents_created  (created_at)
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- TABLE: resources
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS resources (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    name            VARCHAR(150) NOT NULL,
    category        VARCHAR(100) NOT NULL,
    total_count     INT          NOT NULL DEFAULT 0,
    available_count INT          NOT NULL DEFAULT 0,
    deployed_count  INT          NOT NULL DEFAULT 0,
    unit            VARCHAR(50)  NOT NULL DEFAULT 'units',
    last_updated    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- TABLE: incident_resources
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS incident_resources (
    id             BIGINT NOT NULL AUTO_INCREMENT,
    incident_id    BIGINT NOT NULL,
    resource_id    BIGINT NOT NULL,
    quantity_used  INT    NOT NULL DEFAULT 1,
    assigned_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_ir_incident  FOREIGN KEY (incident_id)  REFERENCES incidents(id) ON DELETE CASCADE,
    CONSTRAINT fk_ir_resource  FOREIGN KEY (resource_id)  REFERENCES resources(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- TABLE: alerts
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alerts (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    incident_id       BIGINT,
    message           TEXT         NOT NULL,
    severity          ENUM('CRITICAL','HIGH','MEDIUM','LOW') NOT NULL DEFAULT 'MEDIUM',
    type              ENUM('EMAIL','PUSH','SMS','SYSTEM') NOT NULL DEFAULT 'SYSTEM',
    sent_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    acknowledged      BOOLEAN      NOT NULL DEFAULT FALSE,
    acknowledged_by   BIGINT,
    PRIMARY KEY (id),
    CONSTRAINT fk_alert_incident FOREIGN KEY (incident_id)      REFERENCES incidents(id) ON DELETE SET NULL,
    CONSTRAINT fk_alert_ack_by   FOREIGN KEY (acknowledged_by)  REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_alerts_acknowledged (acknowledged),
    INDEX idx_alerts_sent_at      (sent_at)
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- TABLE: incident_logs
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS incident_logs (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    incident_id  BIGINT       NOT NULL,
    action       VARCHAR(200) NOT NULL,
    performed_by VARCHAR(150),
    notes        TEXT,
    timestamp    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_log_incident FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    INDEX idx_logs_incident (incident_id),
    INDEX idx_logs_timestamp (timestamp)
) ENGINE=InnoDB;
