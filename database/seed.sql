USE mkboutiquepro;

INSERT INTO utilisateurs (id, email, mot_de_passe, role, date_creation) VALUES
  ('u1', 'admin@test.com', '123456', 'admin', '2024-01-01 00:00:00');

INSERT INTO societes (
  id, nom, raison_sociale, secteur_activite, forme_juridique,
  email, date_creation, date_modification, actif
) VALUES (
  'soc1', 'Me Time', 'Me Time SARL', 'Beauté et Bien-être', 'SARL',
  'contact@metime.ma', '2024-01-01 00:00:00', '2024-01-01 00:00:00', 1
);

INSERT INTO societe_telephones (id, societe_id, numero, type, principal, actif) VALUES
  ('tel1', 'soc1', '0522123456', 'fixe', 1, 1);

INSERT INTO societe_adresses (
  id, societe_id, type, adresse, ville, code_postal, pays, principale, actif
) VALUES (
  'adr1', 'soc1', 'siege', '123 Avenue Mohammed V', 'Casablanca', '20000', 'Maroc', 1, 1
);

INSERT INTO clients (
  id, nom, prenom, numero, telephone, identite, email, adresse,
  date_naissance, notes, date_creation, date_modification
) VALUES
  ('1', 'Benali', 'Fatima', 'CL001', '0612345678', 'BE123456', 'fatima.benali@email.com',
   '123 Rue Mohammed V, Casablanca', '1990-05-15', 'Cliente fidèle, préfère les soins du visage',
   '2024-01-10 00:00:00', '2024-01-10 00:00:00'),
  ('2', 'Alami', 'Youssef', 'CL002', '0687654321', 'Y789012', 'youssef.alami@email.com',
   '456 Avenue Hassan II, Rabat', '1985-12-03', 'Intéressé par les massages relaxants',
   '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('3', 'Tazi', 'Aicha', 'CL003', '0698765432', 'T345678', 'aicha.tazi@email.com',
   '789 Boulevard Zerktouni, Marrakech', '1992-08-20', 'Rendez-vous réguliers pour manucure',
   '2024-02-01 00:00:00', '2024-02-01 00:00:00');

INSERT INTO types_service (
  id, nom, description, prix, duree, couleur, actif, parent_id, is_parent, niveau,
  date_creation, date_modification
) VALUES
  ('1', 'Coiffure', 'Famille principale des services de coiffure', 0, 0, '#ff6b8a', 1, NULL, 1, 0, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('2', 'Soins esthétiques', 'Famille principale des soins esthétiques', 0, 0, '#e8b4b8', 1, NULL, 1, 0, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('4', 'Massage relaxant', 'Massage de détente pour le corps', 250, 90, '#c8a8d8', 1, NULL, 0, 0, '2024-04-01 00:00:00', '2024-04-01 00:00:00'),
  ('11', 'Brushing', 'Sous-famille des services de brushing', 0, 0, '#ff6b8a', 1, '1', 1, 1, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('12', 'Coupe', 'Sous-famille des services de coupe', 0, 0, '#ff6b8a', 1, '1', 1, 1, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('21', 'Soins du visage', 'Sous-famille des soins du visage', 0, 0, '#e8b4b8', 1, '2', 1, 1, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('22', 'Manucure', 'Sous-famille des services de manucure', 0, 0, '#e8b4b8', 1, '2', 1, 1, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('111', 'Brushing normal', 'Brushing classique pour cheveux lisses', 80, 30, '#ff6b8a', 1, '11', 0, 2, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('112', 'Brushing bouclé', 'Brushing pour créer des boucles', 100, 45, '#ff6b8a', 1, '11', 0, 2, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('113', 'Brushing volume', 'Brushing pour donner du volume', 90, 35, '#ff6b8a', 1, '11', 0, 2, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('121', 'Coupe femme', 'Coupe de cheveux pour femme', 150, 60, '#ff6b8a', 1, '12', 0, 2, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('122', 'Coupe homme', 'Coupe de cheveux pour homme', 120, 45, '#ff6b8a', 1, '12', 0, 2, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('211', 'Soin hydratant', 'Soin pour hydrater la peau', 200, 60, '#e8b4b8', 1, '21', 0, 2, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('212', 'Soin anti-âge', 'Soin pour lutter contre le vieillissement', 300, 90, '#e8b4b8', 1, '21', 0, 2, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('213', 'Nettoyage de peau', 'Nettoyage profond du visage', 180, 75, '#e8b4b8', 1, '21', 0, 2, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('221', 'Manucure classique', 'Manucure avec vernis classique', 120, 45, '#e8b4b8', 1, '22', 0, 2, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('222', 'Manucure gel', 'Manucure avec vernis gel', 180, 60, '#e8b4b8', 1, '22', 0, 2, '2024-02-10 00:00:00', '2024-02-10 00:00:00'),
  ('223', 'Pose faux ongles', 'Pose de faux ongles avec décoration', 250, 90, '#e8b4b8', 1, '22', 0, 2, '2024-02-10 00:00:00', '2024-02-10 00:00:00');

INSERT INTO personnels (
  id, nom, prenom, telephone, image, cne, salaire, date_creation, date_modification
) VALUES
  ('1', 'Martin', 'Sophie', '0612345678', 'https://via.placeholder.com/150/f4d2d7/5d4e75?text=SM',
   'AB123456', 3500, '2024-01-15 00:00:00', '2024-01-15 00:00:00'),
  ('2', 'Dubois', 'Emma', '0687654321', 'https://via.placeholder.com/150/e8b4b8/5d4e75?text=ED',
   'CD789012', 4200, '2024-02-10 00:00:00', '2024-02-10 00:00:00');

INSERT INTO personnel_types_service (personnel_id, type_service_id) VALUES
  ('1', '211'),
  ('1', '221'),
  ('2', '221'),
  ('2', '4');

INSERT INTO personnel_competences (personnel_id, type_service_id, niveau, certifie, date_obtention) VALUES
  ('1', '211', 'expert', 1, '2023-06-15'),
  ('1', '221', 'intermediaire', 0, '2023-09-20'),
  ('2', '221', 'expert', 1, '2023-03-10'),
  ('2', '4', 'debutant', 0, '2024-01-05');

INSERT INTO rendez_vous (
  id, numero_telephone, nom_client, date_rendez_vous, heure_debut, heure_fin,
  statut, notes, prix_total, duree_total, date_creation, date_modification
) VALUES
  ('1', '0612345678', 'Amina Benali', '2025-03-25 10:00:00', '10:00', '12:30',
   'confirme', 'Cliente régulière, préfère les produits bio', 230, 105,
   '2025-03-20 14:30:00', '2025-03-20 14:30:00'),
  ('2', '0687654321', 'Fatima Alaoui', '2025-03-25 14:00:00', '14:00', '15:30',
   'en_attente', NULL, 120, 90,
   '2025-03-22 09:15:00', '2025-03-22 09:15:00'),
  ('3', '0698765432', 'Khadija Tazi', '2025-03-26 16:00:00', '16:00', '16:45',
   'confirme', 'Première visite', 80, 45,
   '2025-03-23 11:20:00', '2025-03-23 11:20:00');

INSERT INTO rendez_vous_services (rendez_vous_id, type_service_id, personnel_id, prix, duree) VALUES
  ('1', '211', '1', 150, 60),
  ('1', '221', '2', 80, 45),
  ('2', '4', '1', 120, 90),
  ('3', '221', '2', 80, 45);
