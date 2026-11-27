CREATE TABLE IF NOT EXISTS `automation_jobs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `jobId` varchar(64) NOT NULL,
  `title` varchar(200) NOT NULL,
  `assetKey` varchar(80) NOT NULL,
  `playbookId` varchar(120) NOT NULL,
  `requestedBy` int NOT NULL,
  `status` enum('AWAITING_APPROVAL','APPROVED','REJECTED','EXPIRED') NOT NULL,
  `policyDecision` enum('ALLOW','DENY') NOT NULL,
  `policyReason` varchar(100) NOT NULL,
  `planHash` varchar(64) NOT NULL,
  `planJson` text NOT NULL,
  `idempotencyKey` varchar(128) NOT NULL,
  `approvalExpiresAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `automation_jobs_jobId_unique` (`jobId`),
  UNIQUE KEY `automation_jobs_idempotencyKey_unique` (`idempotencyKey`),
  KEY `automation_jobs_status_created_idx` (`status`, `createdAt`),
  KEY `automation_jobs_asset_idx` (`assetKey`),
  CONSTRAINT `automation_jobs_asset_fk` FOREIGN KEY (`assetKey`) REFERENCES `automation_assets` (`assetKey`) ON DELETE RESTRICT,
  CONSTRAINT `automation_jobs_requester_fk` FOREIGN KEY (`requestedBy`) REFERENCES `users` (`id`) ON DELETE RESTRICT
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `automation_job_approvals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `jobId` varchar(64) NOT NULL,
  `approverId` int NOT NULL,
  `decision` enum('APPROVE','REJECT') NOT NULL,
  `comment` varchar(1000),
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `automation_job_approvals_job_unique` (`jobId`),
  CONSTRAINT `automation_job_approvals_job_fk` FOREIGN KEY (`jobId`) REFERENCES `automation_jobs` (`jobId`) ON DELETE RESTRICT,
  CONSTRAINT `automation_job_approvals_approver_fk` FOREIGN KEY (`approverId`) REFERENCES `users` (`id`) ON DELETE RESTRICT
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `automation_job_events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `jobId` varchar(64) NOT NULL,
  `actorId` int,
  `eventType` varchar(80) NOT NULL,
  `fromState` varchar(40),
  `toState` varchar(40) NOT NULL,
  `detail` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `automation_job_events_job_created_idx` (`jobId`, `createdAt`),
  CONSTRAINT `automation_job_events_job_fk` FOREIGN KEY (`jobId`) REFERENCES `automation_jobs` (`jobId`) ON DELETE RESTRICT,
  CONSTRAINT `automation_job_events_actor_fk` FOREIGN KEY (`actorId`) REFERENCES `users` (`id`) ON DELETE SET NULL
);
