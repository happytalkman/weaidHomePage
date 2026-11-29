CREATE TABLE IF NOT EXISTS `automation_metrics` (
  `id` int NOT NULL AUTO_INCREMENT,
  `assetKey` varchar(80) NOT NULL,
  `metricName` varchar(120) NOT NULL,
  `metricValue` varchar(64) NOT NULL,
  `unit` varchar(32),
  `source` varchar(80) NOT NULL,
  `observedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `automation_metrics_asset_time_idx` (`assetKey`, `observedAt`),
  KEY `automation_metrics_name_time_idx` (`metricName`, `observedAt`),
  CONSTRAINT `automation_metrics_asset_fk` FOREIGN KEY (`assetKey`) REFERENCES `automation_assets` (`assetKey`) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS `automation_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `assetKey` varchar(80) NOT NULL,
  `level` enum('DEBUG','INFO','WARN','ERROR','FATAL') NOT NULL,
  `message` text NOT NULL,
  `source` varchar(80) NOT NULL,
  `correlationId` varchar(128),
  `observedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `automation_logs_asset_time_idx` (`assetKey`, `observedAt`),
  KEY `automation_logs_level_time_idx` (`level`, `observedAt`),
  CONSTRAINT `automation_logs_asset_fk` FOREIGN KEY (`assetKey`) REFERENCES `automation_assets` (`assetKey`) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS `automation_alerts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `alertKey` varchar(120) NOT NULL,
  `assetKey` varchar(80) NOT NULL,
  `severity` enum('INFO','WARN','CRITICAL') NOT NULL,
  `ruleName` varchar(160) NOT NULL,
  `status` enum('OPEN','ACKNOWLEDGED','RESOLVED') NOT NULL DEFAULT 'OPEN',
  `message` text NOT NULL,
  `observedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `resolvedAt` timestamp,
  PRIMARY KEY (`id`),
  UNIQUE KEY `automation_alert_key_unique` (`alertKey`),
  KEY `automation_alerts_asset_status_idx` (`assetKey`, `status`, `observedAt`),
  KEY `automation_alerts_severity_idx` (`severity`, `observedAt`),
  CONSTRAINT `automation_alerts_asset_fk` FOREIGN KEY (`assetKey`) REFERENCES `automation_assets` (`assetKey`) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS `automation_incidents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `incidentKey` varchar(120) NOT NULL,
  `title` varchar(200) NOT NULL,
  `severity` enum('INFO','WARN','CRITICAL') NOT NULL,
  `status` enum('OPEN','ACKNOWLEDGED','RESOLVED') NOT NULL DEFAULT 'OPEN',
  `rootCause` text,
  `alertIds` text NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `automation_incident_key_unique` (`incidentKey`),
  KEY `automation_incidents_status_time_idx` (`status`, `updatedAt`)
);