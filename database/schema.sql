
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `apartments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `apartments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `unit_number` varchar(45) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Human-readable unit identifier; unique to avoid duplicate units',
  `type` varchar(45) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'e.g., Apartment, Studio, Penthouse',
  `monthly_rent` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT 'Monthly rent in local currency; must be positive',
  `bedrooms` tinyint unsigned NOT NULL DEFAULT '0' COMMENT 'Bedroom count; non-negative',
  `bathrooms` decimal(3,1) NOT NULL DEFAULT '1.0' COMMENT 'Bathroom count; non-negative',
  `status` enum('Available','Occupied','Maintenance') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Available' COMMENT 'Current availability state',
  `description` text COLLATE utf8mb4_general_ci COMMENT 'Optional free-text description',
  `created_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Record creation time',
  `updated_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Last update time',
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_7cc759272cc1ab055263bf9dde` (`unit_number`),
  KEY `IDX_3c007faed41c494e96bd0f41f0` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=90 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `rentals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rentals` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint unsigned NOT NULL COMMENT 'Foreign key referencing tenants.id',
  `apartment_id` bigint unsigned NOT NULL COMMENT 'Foreign key referencing apartments.id',
  `start_date` date NOT NULL COMMENT 'Rental start date (YYYY-MM-DD)',
  `end_date` date DEFAULT NULL COMMENT 'Rental end date (YYYY-MM-DD); null when open-ended/active',
  `monthly_rent` decimal(10,2) NOT NULL COMMENT 'Monthly rent agreed upon for this rental agreement',
  `status` enum('Active','Ended','Cancelled') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Active' COMMENT 'Current lifecycle state (Active, Ended, Cancelled)',
  `created_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Record creation time',
  `updated_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Last update time',
  PRIMARY KEY (`id`),
  KEY `IDX_c7d8a46d649a3f18d3ec8a4706` (`tenant_id`),
  KEY `IDX_b44ddea02c74fb582bbafde7d7` (`apartment_id`),
  KEY `IDX_20715131f8422cee556fa9c76b` (`status`),
  CONSTRAINT `FK_b44ddea02c74fb582bbafde7d7a` FOREIGN KEY (`apartment_id`) REFERENCES `apartments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_c7d8a46d649a3f18d3ec8a4706d` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tenants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tenants` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(191) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Tenant''s full name',
  `email` varchar(191) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'Optional contact email',
  `phone` varchar(45) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'Optional contact phone',
  `remarks` text COLLATE utf8mb4_general_ci COMMENT 'Optional free-text notes',
  `created_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Record creation time',
  `updated_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Last update time',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'admin display name',
  `email` varchar(191) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'login identifier',
  `password_hash` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'bcrypt password hash only',
  `role` varchar(45) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'admin' COMMENT 'auth role (admin for this system)',
  `created_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'record creation time',
  `updated_at` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'last update time',
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_97672ac88f789774dd47f7c8be` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

