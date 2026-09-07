/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.7.2-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: mkboutiquepro
-- ------------------------------------------------------
-- Server version	11.7.2-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Current Database: `mkboutiquepro`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `mkboutiquepro` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `mkboutiquepro`;

--
-- Table structure for table `clients`
--

DROP TABLE IF EXISTS `clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `clients` (
  `id` varchar(64) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `numero` varchar(50) NOT NULL,
  `telephone` varchar(30) NOT NULL,
  `identite` varchar(50) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `date_naissance` date DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `date_creation` datetime DEFAULT NULL,
  `date_modification` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `numero` (`numero`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clients`
--

LOCK TABLES `clients` WRITE;
/*!40000 ALTER TABLE `clients` DISABLE KEYS */;
INSERT INTO `clients` VALUES
('1','Benali','Fatima','CL001','0612345678','BE123456','fatima.benali@email.com','123 Rue Mohammed V, Casablanca','1990-05-15','Cliente fidèle, préfère les soins du visage','2024-01-10 00:00:00','2024-01-10 00:00:00'),
('2','Alami','Youssef','CL002','0687654321','Y789012','youssef.alami@email.com','456 Avenue Hassan II, Rabat','1985-12-03','Intéressé par les massages relaxants','2024-01-15 00:00:00','2024-01-15 00:00:00'),
('3','Tazi','Aicha','CL003','0698765432','T345678','aicha.tazi@email.com','789 Boulevard Zerktouni, Marrakech','1992-08-20','Rendez-vous réguliers pour manucure','2024-02-01 00:00:00','2024-02-01 00:00:00');
/*!40000 ALTER TABLE `clients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personnel_competences`
--

DROP TABLE IF EXISTS `personnel_competences`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `personnel_competences` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `personnel_id` varchar(64) NOT NULL,
  `type_service_id` varchar(64) NOT NULL,
  `niveau` enum('debutant','intermediaire','expert') NOT NULL,
  `certifie` tinyint(1) NOT NULL DEFAULT 0,
  `date_obtention` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_comp_personnel` (`personnel_id`),
  KEY `fk_comp_service` (`type_service_id`),
  CONSTRAINT `fk_comp_personnel` FOREIGN KEY (`personnel_id`) REFERENCES `personnels` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comp_service` FOREIGN KEY (`type_service_id`) REFERENCES `types_service` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personnel_competences`
--

LOCK TABLES `personnel_competences` WRITE;
/*!40000 ALTER TABLE `personnel_competences` DISABLE KEYS */;
INSERT INTO `personnel_competences` VALUES
(1,'1','211','expert',1,'2023-06-15'),
(2,'1','221','intermediaire',0,'2023-09-20'),
(3,'2','221','expert',1,'2023-03-10'),
(4,'2','4','debutant',0,'2024-01-05');
/*!40000 ALTER TABLE `personnel_competences` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personnel_pieces_jointes`
--

DROP TABLE IF EXISTS `personnel_pieces_jointes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `personnel_pieces_jointes` (
  `id` varchar(64) NOT NULL,
  `personnel_id` varchar(64) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `type` varchar(100) NOT NULL,
  `taille` int(11) NOT NULL,
  `url` text DEFAULT NULL,
  `date_ajout` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_pj_personnel` (`personnel_id`),
  CONSTRAINT `fk_pj_personnel` FOREIGN KEY (`personnel_id`) REFERENCES `personnels` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personnel_pieces_jointes`
--

LOCK TABLES `personnel_pieces_jointes` WRITE;
/*!40000 ALTER TABLE `personnel_pieces_jointes` DISABLE KEYS */;
/*!40000 ALTER TABLE `personnel_pieces_jointes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personnel_types_service`
--

DROP TABLE IF EXISTS `personnel_types_service`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `personnel_types_service` (
  `personnel_id` varchar(64) NOT NULL,
  `type_service_id` varchar(64) NOT NULL,
  PRIMARY KEY (`personnel_id`,`type_service_id`),
  KEY `fk_pts_service` (`type_service_id`),
  CONSTRAINT `fk_pts_personnel` FOREIGN KEY (`personnel_id`) REFERENCES `personnels` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pts_service` FOREIGN KEY (`type_service_id`) REFERENCES `types_service` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personnel_types_service`
--

LOCK TABLES `personnel_types_service` WRITE;
/*!40000 ALTER TABLE `personnel_types_service` DISABLE KEYS */;
INSERT INTO `personnel_types_service` VALUES
('1','211'),
('1','221'),
('2','221'),
('2','4');
/*!40000 ALTER TABLE `personnel_types_service` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personnels`
--

DROP TABLE IF EXISTS `personnels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `personnels` (
  `id` varchar(64) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `telephone` varchar(30) NOT NULL,
  `image` text DEFAULT NULL,
  `cne` varchar(50) NOT NULL,
  `salaire` decimal(10,2) NOT NULL,
  `date_creation` datetime DEFAULT NULL,
  `date_modification` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cne` (`cne`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personnels`
--

LOCK TABLES `personnels` WRITE;
/*!40000 ALTER TABLE `personnels` DISABLE KEYS */;
INSERT INTO `personnels` VALUES
('1','Martin','Sophie','0612345678','https://via.placeholder.com/150/f4d2d7/5d4e75?text=SM','AB123456',3500.00,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('2','Dubois','Emma','0687654321','https://via.placeholder.com/150/e8b4b8/5d4e75?text=ED','CD789012',4200.00,'2024-02-10 00:00:00','2024-02-10 00:00:00');
/*!40000 ALTER TABLE `personnels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rendez_vous`
--

DROP TABLE IF EXISTS `rendez_vous`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rendez_vous` (
  `id` varchar(64) NOT NULL,
  `numero_telephone` varchar(30) NOT NULL,
  `nom_client` varchar(255) NOT NULL,
  `date_rendez_vous` datetime NOT NULL,
  `heure_debut` varchar(10) NOT NULL,
  `heure_fin` varchar(10) NOT NULL,
  `statut` enum('confirme','en_attente','annule','termine') NOT NULL,
  `notes` text DEFAULT NULL,
  `prix_total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `duree_total` int(11) NOT NULL DEFAULT 0,
  `date_creation` datetime DEFAULT NULL,
  `date_modification` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rendez_vous`
--

LOCK TABLES `rendez_vous` WRITE;
/*!40000 ALTER TABLE `rendez_vous` DISABLE KEYS */;
INSERT INTO `rendez_vous` VALUES
('1','0612345678','Amina Benali','2025-03-25 10:00:00','10:00','12:30','confirme','Cliente régulière, préfère les produits bio',230.00,105,'2025-03-20 14:30:00','2025-03-20 14:30:00'),
('2','0687654321','Fatima Alaoui','2025-03-25 14:00:00','14:00','15:30','en_attente',NULL,120.00,90,'2025-03-22 09:15:00','2025-03-22 09:15:00'),
('3','0698765432','Khadija Tazi','2025-03-26 16:00:00','16:00','16:45','confirme','Première visite',80.00,45,'2025-03-23 11:20:00','2025-03-23 11:20:00');
/*!40000 ALTER TABLE `rendez_vous` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rendez_vous_services`
--

DROP TABLE IF EXISTS `rendez_vous_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rendez_vous_services` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `rendez_vous_id` varchar(64) NOT NULL,
  `type_service_id` varchar(64) NOT NULL,
  `personnel_id` varchar(64) NOT NULL,
  `prix` decimal(10,2) NOT NULL,
  `duree` int(11) NOT NULL,
  `notes` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_rdvs_rdv` (`rendez_vous_id`),
  KEY `fk_rdvs_service` (`type_service_id`),
  KEY `fk_rdvs_personnel` (`personnel_id`),
  CONSTRAINT `fk_rdvs_personnel` FOREIGN KEY (`personnel_id`) REFERENCES `personnels` (`id`),
  CONSTRAINT `fk_rdvs_rdv` FOREIGN KEY (`rendez_vous_id`) REFERENCES `rendez_vous` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rdvs_service` FOREIGN KEY (`type_service_id`) REFERENCES `types_service` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rendez_vous_services`
--

LOCK TABLES `rendez_vous_services` WRITE;
/*!40000 ALTER TABLE `rendez_vous_services` DISABLE KEYS */;
INSERT INTO `rendez_vous_services` VALUES
(1,'1','211','1',150.00,60,NULL),
(2,'1','221','2',80.00,45,NULL),
(3,'2','4','1',120.00,90,NULL),
(4,'3','221','2',80.00,45,NULL);
/*!40000 ALTER TABLE `rendez_vous_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `societe_adresses`
--

DROP TABLE IF EXISTS `societe_adresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `societe_adresses` (
  `id` varchar(64) NOT NULL,
  `societe_id` varchar(64) NOT NULL,
  `type` enum('siege','succursale','depot','autre') NOT NULL,
  `nom` varchar(255) DEFAULT NULL,
  `adresse` varchar(255) NOT NULL,
  `ville` varchar(100) NOT NULL,
  `code_postal` varchar(20) DEFAULT NULL,
  `pays` varchar(100) NOT NULL,
  `principale` tinyint(1) NOT NULL DEFAULT 0,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `fk_adr_societe` (`societe_id`),
  CONSTRAINT `fk_adr_societe` FOREIGN KEY (`societe_id`) REFERENCES `societes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `societe_adresses`
--

LOCK TABLES `societe_adresses` WRITE;
/*!40000 ALTER TABLE `societe_adresses` DISABLE KEYS */;
INSERT INTO `societe_adresses` VALUES
('adr1','soc1','siege',NULL,'123 Avenue Mohammed V','Casablanca','20000','Maroc',1,1);
/*!40000 ALTER TABLE `societe_adresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `societe_telephones`
--

DROP TABLE IF EXISTS `societe_telephones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `societe_telephones` (
  `id` varchar(64) NOT NULL,
  `societe_id` varchar(64) NOT NULL,
  `numero` varchar(50) NOT NULL,
  `type` enum('fixe','mobile','fax','whatsapp') NOT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `fk_tel_societe` (`societe_id`),
  CONSTRAINT `fk_tel_societe` FOREIGN KEY (`societe_id`) REFERENCES `societes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `societe_telephones`
--

LOCK TABLES `societe_telephones` WRITE;
/*!40000 ALTER TABLE `societe_telephones` DISABLE KEYS */;
INSERT INTO `societe_telephones` VALUES
('tel1','soc1','0522123456','fixe',1,1);
/*!40000 ALTER TABLE `societe_telephones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `societes`
--

DROP TABLE IF EXISTS `societes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `societes` (
  `id` varchar(64) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `raison_sociale` varchar(255) DEFAULT NULL,
  `secteur_activite` varchar(255) DEFAULT NULL,
  `forme_juridique` varchar(100) DEFAULT NULL,
  `numero_registre_commerce` varchar(100) DEFAULT NULL,
  `numero_tva` varchar(100) DEFAULT NULL,
  `numero_patente` varchar(100) DEFAULT NULL,
  `capital` decimal(12,2) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `site_web` varchar(255) DEFAULT NULL,
  `logo` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `date_creation` datetime DEFAULT NULL,
  `date_modification` datetime DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `societes`
--

LOCK TABLES `societes` WRITE;
/*!40000 ALTER TABLE `societes` DISABLE KEYS */;
INSERT INTO `societes` VALUES
('soc1','Me Time','Me Time SARL','Beauté et Bien-être','SARL',NULL,NULL,NULL,NULL,'contact@metime.ma',NULL,NULL,NULL,'2024-01-01 00:00:00','2024-01-01 00:00:00',1);
/*!40000 ALTER TABLE `societes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `types_service`
--

DROP TABLE IF EXISTS `types_service`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `types_service` (
  `id` varchar(64) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `prix` decimal(10,2) NOT NULL DEFAULT 0.00,
  `duree` int(11) NOT NULL DEFAULT 0,
  `couleur` varchar(20) DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `parent_id` varchar(64) DEFAULT NULL,
  `is_parent` tinyint(1) NOT NULL DEFAULT 0,
  `niveau` int(11) NOT NULL DEFAULT 0,
  `date_creation` datetime DEFAULT NULL,
  `date_modification` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_type_parent` (`parent_id`),
  CONSTRAINT `fk_type_parent` FOREIGN KEY (`parent_id`) REFERENCES `types_service` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `types_service`
--

LOCK TABLES `types_service` WRITE;
/*!40000 ALTER TABLE `types_service` DISABLE KEYS */;
INSERT INTO `types_service` VALUES
('1','Coiffure','Famille principale des services de coiffure',0.00,0,'#ff6b8a',1,NULL,1,0,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('11','Brushing','Sous-famille des services de brushing',0.00,0,'#ff6b8a',1,'1',1,1,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('111','Brushing normal','Brushing classique pour cheveux lisses',80.00,30,'#ff6b8a',1,'11',0,2,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('112','Brushing bouclé','Brushing pour créer des boucles',100.00,45,'#ff6b8a',1,'11',0,2,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('113','Brushing volume','Brushing pour donner du volume',90.00,35,'#ff6b8a',1,'11',0,2,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('12','Coupe','Sous-famille des services de coupe',0.00,0,'#ff6b8a',1,'1',1,1,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('121','Coupe femme','Coupe de cheveux pour femme',150.00,60,'#ff6b8a',1,'12',0,2,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('122','Coupe homme','Coupe de cheveux pour homme',120.00,45,'#ff6b8a',1,'12',0,2,'2024-01-15 00:00:00','2024-01-15 00:00:00'),
('2','Soins esthétiques','Famille principale des soins esthétiques',0.00,0,'#e8b4b8',1,NULL,1,0,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('21','Soins du visage','Sous-famille des soins du visage',0.00,0,'#e8b4b8',1,'2',1,1,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('211','Soin hydratant','Soin pour hydrater la peau',200.00,60,'#e8b4b8',1,'21',0,2,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('212','Soin anti-âge','Soin pour lutter contre le vieillissement',300.00,90,'#e8b4b8',1,'21',0,2,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('213','Nettoyage de peau','Nettoyage profond du visage',180.00,75,'#e8b4b8',1,'21',0,2,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('22','Manucure','Sous-famille des services de manucure',0.00,0,'#e8b4b8',1,'2',1,1,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('221','Manucure classique','Manucure avec vernis classique',120.00,45,'#e8b4b8',1,'22',0,2,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('222','Manucure gel','Manucure avec vernis gel',180.00,60,'#e8b4b8',1,'22',0,2,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('223','Pose faux ongles','Pose de faux ongles avec décoration',250.00,90,'#e8b4b8',1,'22',0,2,'2024-02-10 00:00:00','2024-02-10 00:00:00'),
('4','Massage relaxant','Massage de détente pour le corps',250.00,90,'#c8a8d8',1,NULL,0,0,'2024-04-01 00:00:00','2024-04-01 00:00:00');
/*!40000 ALTER TABLE `types_service` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `utilisateurs`
--

DROP TABLE IF EXISTS `utilisateurs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `utilisateurs` (
  `id` varchar(64) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mot_de_passe` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL DEFAULT 'admin',
  `date_creation` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `utilisateurs`
--

LOCK TABLES `utilisateurs` WRITE;
/*!40000 ALTER TABLE `utilisateurs` DISABLE KEYS */;
INSERT INTO `utilisateurs` VALUES
('u1','admin@test.com','123456','admin','2024-01-01 00:00:00');
/*!40000 ALTER TABLE `utilisateurs` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-09-07 15:28:41
