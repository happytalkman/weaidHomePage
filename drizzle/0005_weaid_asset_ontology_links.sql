CREATE TABLE IF NOT EXISTS `automation_asset_concept_links` (
  `id` int NOT NULL AUTO_INCREMENT,
  `assetKey` varchar(80) NOT NULL,
  `conceptIri` varchar(255) NOT NULL,
  `predicate` enum('INSTANCE_OF','LOCATED_IN','MANAGED_BY','DEPENDS_ON','PROVIDES') NOT NULL,
  `createdBy` int NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `automation_asset_concept_link_unique` (`assetKey`, `conceptIri`, `predicate`),
  KEY `automation_asset_concept_asset_idx` (`assetKey`),
  KEY `automation_asset_concept_iri_idx` (`conceptIri`),
  CONSTRAINT `automation_asset_concept_asset_fk` FOREIGN KEY (`assetKey`) REFERENCES `automation_assets` (`assetKey`) ON DELETE RESTRICT,
  CONSTRAINT `automation_asset_concept_iri_fk` FOREIGN KEY (`conceptIri`) REFERENCES `ontology_concepts` (`iri`) ON DELETE RESTRICT,
  CONSTRAINT `automation_asset_concept_creator_fk` FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`) ON DELETE RESTRICT
);
