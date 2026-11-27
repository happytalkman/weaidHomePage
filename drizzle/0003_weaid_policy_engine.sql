CREATE TABLE IF NOT EXISTS `automation_policies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `policyKey` varchar(100) NOT NULL,
  `displayName` varchar(160) NOT NULL,
  `assetType` enum('ANY','SERVER','VM','NETWORK','APPLICATION') NOT NULL DEFAULT 'ANY',
  `environment` enum('ANY','DEV','STAGING','PROD') NOT NULL DEFAULT 'ANY',
  `playbookId` varchar(120) NOT NULL,
  `decision` enum('ALLOW','DENY') NOT NULL,
  `priority` int NOT NULL DEFAULT 100,
  `enabled` boolean NOT NULL DEFAULT true,
  `description` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `automation_policies_policyKey_unique` (`policyKey`),
  KEY `automation_policies_priority_idx` (`enabled`, `priority`, `id`)
);
