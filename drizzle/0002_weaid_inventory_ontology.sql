CREATE TABLE IF NOT EXISTS `automation_assets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `assetKey` varchar(80) NOT NULL,
  `displayName` varchar(160) NOT NULL,
  `assetType` enum('SERVER','VM','NETWORK','APPLICATION') NOT NULL,
  `environment` enum('DEV','STAGING','PROD') NOT NULL,
  `networkZone` varchar(80) NOT NULL,
  `owner` varchar(120) NOT NULL,
  `hostname` varchar(255),
  `status` enum('DISCOVERED','ACTIVE','MAINTENANCE','RETIRED') NOT NULL DEFAULT 'DISCOVERED',
  `metadata` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `automation_assets_assetKey_unique` (`assetKey`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `ontology_concepts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `iri` varchar(255) NOT NULL,
  `label` varchar(160) NOT NULL,
  `conceptType` enum('SERVICE','APPLICATION','HOST','NETWORK_ZONE','POLICY','PLAYBOOK') NOT NULL,
  `description` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ontology_concepts_iri_unique` (`iri`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `ontology_relations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `subjectIri` varchar(255) NOT NULL,
  `predicate` varchar(120) NOT NULL,
  `objectIri` varchar(255) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ontology_relations_subject_idx` (`subjectIri`),
  KEY `ontology_relations_object_idx` (`objectIri`),
  CONSTRAINT `ontology_relations_subject_fk` FOREIGN KEY (`subjectIri`) REFERENCES `ontology_concepts` (`iri`) ON DELETE RESTRICT,
  CONSTRAINT `ontology_relations_object_fk` FOREIGN KEY (`objectIri`) REFERENCES `ontology_concepts` (`iri`) ON DELETE RESTRICT
);
