CREATE DATABASE IF NOT EXISTS mkboutiquepro
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mkboutiquepro;

CREATE TABLE IF NOT EXISTS utilisateurs (
  id VARCHAR(64) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  date_creation DATETIME NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS societes (
  id VARCHAR(64) PRIMARY KEY,
  nom VARCHAR(255) NOT NULL,
  raison_sociale VARCHAR(255),
  secteur_activite VARCHAR(255),
  forme_juridique VARCHAR(100),
  numero_registre_commerce VARCHAR(100),
  numero_tva VARCHAR(100),
  numero_patente VARCHAR(100),
  capital DECIMAL(12,2),
  email VARCHAR(255),
  site_web VARCHAR(255),
  logo TEXT,
  description TEXT,
  date_creation DATETIME,
  date_modification DATETIME,
  actif TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS societe_telephones (
  id VARCHAR(64) PRIMARY KEY,
  societe_id VARCHAR(64) NOT NULL,
  numero VARCHAR(50) NOT NULL,
  type ENUM('fixe', 'mobile', 'fax', 'whatsapp') NOT NULL,
  principal TINYINT(1) NOT NULL DEFAULT 0,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_tel_societe FOREIGN KEY (societe_id) REFERENCES societes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS societe_adresses (
  id VARCHAR(64) PRIMARY KEY,
  societe_id VARCHAR(64) NOT NULL,
  type ENUM('siege', 'succursale', 'depot', 'autre') NOT NULL,
  nom VARCHAR(255),
  adresse VARCHAR(255) NOT NULL,
  ville VARCHAR(100) NOT NULL,
  code_postal VARCHAR(20),
  pays VARCHAR(100) NOT NULL,
  principale TINYINT(1) NOT NULL DEFAULT 0,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_adr_societe FOREIGN KEY (societe_id) REFERENCES societes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS clients (
  id VARCHAR(64) PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  numero VARCHAR(50) NOT NULL UNIQUE,
  telephone VARCHAR(30) NOT NULL,
  identite VARCHAR(50) NOT NULL,
  email VARCHAR(255),
  adresse VARCHAR(255),
  date_naissance DATE,
  notes TEXT,
  date_creation DATETIME,
  date_modification DATETIME
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS types_service (
  id VARCHAR(64) PRIMARY KEY,
  nom VARCHAR(255) NOT NULL,
  description TEXT,
  prix DECIMAL(10,2) NOT NULL DEFAULT 0,
  duree INT NOT NULL DEFAULT 0,
  couleur VARCHAR(20),
  actif TINYINT(1) NOT NULL DEFAULT 1,
  parent_id VARCHAR(64),
  is_parent TINYINT(1) NOT NULL DEFAULT 0,
  niveau INT NOT NULL DEFAULT 0,
  date_creation DATETIME,
  date_modification DATETIME,
  CONSTRAINT fk_type_parent FOREIGN KEY (parent_id) REFERENCES types_service(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS personnels (
  id VARCHAR(64) PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  telephone VARCHAR(30) NOT NULL,
  image TEXT,
  cne VARCHAR(50) NOT NULL UNIQUE,
  salaire DECIMAL(10,2) NOT NULL,
  date_creation DATETIME,
  date_modification DATETIME
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS personnel_types_service (
  personnel_id VARCHAR(64) NOT NULL,
  type_service_id VARCHAR(64) NOT NULL,
  PRIMARY KEY (personnel_id, type_service_id),
  CONSTRAINT fk_pts_personnel FOREIGN KEY (personnel_id) REFERENCES personnels(id) ON DELETE CASCADE,
  CONSTRAINT fk_pts_service FOREIGN KEY (type_service_id) REFERENCES types_service(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS personnel_competences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  personnel_id VARCHAR(64) NOT NULL,
  type_service_id VARCHAR(64) NOT NULL,
  niveau ENUM('debutant', 'intermediaire', 'expert') NOT NULL,
  certifie TINYINT(1) NOT NULL DEFAULT 0,
  date_obtention DATE,
  CONSTRAINT fk_comp_personnel FOREIGN KEY (personnel_id) REFERENCES personnels(id) ON DELETE CASCADE,
  CONSTRAINT fk_comp_service FOREIGN KEY (type_service_id) REFERENCES types_service(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS personnel_pieces_jointes (
  id VARCHAR(64) PRIMARY KEY,
  personnel_id VARCHAR(64) NOT NULL,
  nom VARCHAR(255) NOT NULL,
  type VARCHAR(100) NOT NULL,
  taille INT NOT NULL,
  url TEXT,
  date_ajout DATETIME NOT NULL,
  CONSTRAINT fk_pj_personnel FOREIGN KEY (personnel_id) REFERENCES personnels(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rendez_vous (
  id VARCHAR(64) PRIMARY KEY,
  numero_telephone VARCHAR(30) NOT NULL,
  nom_client VARCHAR(255) NOT NULL,
  date_rendez_vous DATETIME NOT NULL,
  heure_debut VARCHAR(10) NOT NULL,
  heure_fin VARCHAR(10) NOT NULL,
  statut ENUM('confirme', 'en_attente', 'annule', 'termine') NOT NULL,
  notes TEXT,
  prix_total DECIMAL(10,2) NOT NULL DEFAULT 0,
  duree_total INT NOT NULL DEFAULT 0,
  date_creation DATETIME,
  date_modification DATETIME
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rendez_vous_services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rendez_vous_id VARCHAR(64) NOT NULL,
  type_service_id VARCHAR(64) NOT NULL,
  personnel_id VARCHAR(64) NOT NULL,
  prix DECIMAL(10,2) NOT NULL,
  duree INT NOT NULL,
  notes TEXT,
  CONSTRAINT fk_rdvs_rdv FOREIGN KEY (rendez_vous_id) REFERENCES rendez_vous(id) ON DELETE CASCADE,
  CONSTRAINT fk_rdvs_service FOREIGN KEY (type_service_id) REFERENCES types_service(id) ON DELETE RESTRICT,
  CONSTRAINT fk_rdvs_personnel FOREIGN KEY (personnel_id) REFERENCES personnels(id) ON DELETE RESTRICT
) ENGINE=InnoDB;
