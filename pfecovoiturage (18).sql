-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mar. 26 mars 2024 à 03:48
-- Version du serveur : 10.4.28-MariaDB
-- Version de PHP : 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `pfecovoiturage`
--

-- --------------------------------------------------------

--
-- Structure de la table `administrateur`
--

CREATE TABLE `administrateur` (
  `Id_admin` int(11) NOT NULL,
  `Nom_Admin` varchar(200) NOT NULL,
  `Prenom_Admin` varchar(200) NOT NULL,
  `Telephone_Admin` text NOT NULL,
  `Email_Admin` varchar(200) NOT NULL,
  `Photo_Admin` varchar(2000) NOT NULL,
  `Password_admin` varchar(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `administrateur`
--

INSERT INTO `administrateur` (`Id_admin`, `Nom_Admin`, `Prenom_Admin`, `Telephone_Admin`, `Email_Admin`, `Photo_Admin`, `Password_admin`) VALUES
(1, 'YACOUBI', 'Mohammed', '0715552809', 'ymohammed44@gmail.com', 'Admin-Profile-PNG-Clipart.png', '$2y$10$fZ9neVrOAJCKQboHMQAzseUMKBFj3Wl3wGMH.RbcJ4DsQ0obJX1ne');

-- --------------------------------------------------------

--
-- Structure de la table `avis`
--

CREATE TABLE `avis` (
  `AVIS_ID` int(11) NOT NULL,
  `ID_USER` int(11) DEFAULT NULL,
  `SCORE` int(11) DEFAULT NULL,
  `COMMENTAIRE` varchar(300) DEFAULT NULL,
  `TITRE` varchar(50) DEFAULT NULL,
  `AVIS_DATE` datetime DEFAULT NULL,
  `TRAJET_ID` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `avis`
--

INSERT INTO `avis` (`AVIS_ID`, `ID_USER`, `SCORE`, `COMMENTAIRE`, `TITRE`, `AVIS_DATE`, `TRAJET_ID`) VALUES
(3, 5, 5, 'Mercii\r\n', 'Excellente ', '0000-00-00 00:00:00', 123);

-- --------------------------------------------------------

--
-- Structure de la table `contact`
--

CREATE TABLE `contact` (
  `id_contact` int(11) NOT NULL,
  `Id_admin` int(11) DEFAULT NULL,
  `nom_complet` varchar(255) DEFAULT NULL,
  `sujet` varchar(255) DEFAULT NULL,
  `email_contact` varchar(255) DEFAULT NULL,
  `message_contact` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `contact`
--

INSERT INTO `contact` (`id_contact`, `Id_admin`, `nom_complet`, `sujet`, `email_contact`, `message_contact`) VALUES
(2, NULL, 'Yacoubi mohamed', 'Creation de trajet', 'Ousska@gmail.com', 'Bonjour, j\'ai rencontré un petit souci lors de la création de mon trajet. Pourriez-vous m\'aider s\'il vous plaît ?'),
(3, NULL, 'othmane houari', 'Problème de délai', 'othmanrh@gmail.com', 'Je rencontre un souci avec la publication de mon trajet sur votre plateforme.'),
(5, NULL, 'mohammed ramdani', 'Assistance requise', 'Matrait@gmail.com', 'Je me permets de vous contacter car j\'éprouve des difficultés avec la publication d\'un trajet que j\'ai proposé. '),
(6, NULL, 'Ait Ali Marouane', 'Reclamation de retard', 'Maraitaaa@gmail.com', 'J\'ai un problème de retard dans la publication d\'un trajet.'),
(10, NULL, 'Oussama Kadiri', 'Probleme de creation de Trajet ', 'moimeme@gmail.com', 'jai un probleme dans la creation des trajet st ce que tu peux me cree un trajet avec mon nom et merci'),
(16, NULL, 'mohameed messoudi', 'Probleme de recherche Trajet', 'momeessz@gmail.com', 'Bonjour, j\'ai essayé de rechercher un trajet mais ça ne fonctionne pas.'),
(19, NULL, 'Anas Khadoumi', ' Problème technique ', 'mohayac@gmail.com', 'Je rencontre actuellement un problème technique m\'empêchant d\'accéder à la messagerie avec les conducteurs. ');

-- --------------------------------------------------------

--
-- Structure de la table `message`
--

CREATE TABLE `message` (
  `MESSAGE_ID` int(11) NOT NULL,
  `ID_USER` int(11) DEFAULT NULL,
  `MESSAGE_DATE` datetime DEFAULT NULL,
  `TITLE` varchar(255) DEFAULT NULL,
  `CONTENT` text DEFAULT NULL,
  `RECEIVER_ID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `message`
--

INSERT INTO `message` (`MESSAGE_ID`, `ID_USER`, `MESSAGE_DATE`, `TITLE`, `CONTENT`, `RECEIVER_ID`) VALUES
(1, 1, '2024-03-24 00:18:03', 'Modification de date', 'Salam alikoum jai un rendez-vous tu peut modifer la date de depart a 12:00', 5),
(2, 2, '2024-03-25 23:51:35', 'Date depart', 'Tu peux modifer la date de depart a 15:00 sil vous plaît ', 5),
(6, 5, '2024-03-26 03:40:47', 'salam', 'bonjour cv ', 1);

-- --------------------------------------------------------

--
-- Structure de la table `password_resets`
--

CREATE TABLE `password_resets` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `password_resets`
--

INSERT INTO `password_resets` (`email`, `token`, `created_at`) VALUES
('myacoubi089@gmail.com', 'c0f0094b2385b3d17cbe0800333ea24b', '2024-03-22 10:36:54'),
('myacoubi089@gmail.com', '87c1847b9fda62e45aeba2743cfb978b', '2024-03-22 10:45:52'),
('myacoubi089@gmail.com', '45ec3ee5180fc041458b06d25df28c11', '2024-03-22 10:52:10');

-- --------------------------------------------------------

--
-- Structure de la table `reservation`
--

CREATE TABLE `reservation` (
  `ID_RESERVATION` int(11) NOT NULL,
  `ID_USER` int(11) DEFAULT NULL,
  `TRAJET_ID` int(11) DEFAULT NULL,
  `DATE_RESERVATION` date DEFAULT NULL,
  `LIEU_RESERVATION` varchar(40) DEFAULT NULL,
  `STATUT` enum('Réservé','Annulé') DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `reservation`
--

INSERT INTO `reservation` (`ID_RESERVATION`, `ID_USER`, `TRAJET_ID`, `DATE_RESERVATION`, `LIEU_RESERVATION`, `STATUT`) VALUES
(31, 1, 6, '2024-03-23', 'Fnidq   ', ''),
(36, 2, 125, '2024-03-25', 'Taza', ''),
(37, 5, 123, '2024-03-25', 'Berkane', ''),
(39, 5, 88, '2024-03-26', 'Berkane', 'Réservé');

-- --------------------------------------------------------

--
-- Structure de la table `station`
--

CREATE TABLE `station` (
  `STATION_ID` int(11) NOT NULL,
  `TRAJET_ID` int(11) DEFAULT NULL,
  `DESCRIPTION` varchar(400) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `station`
--

INSERT INTO `station` (`STATION_ID`, `TRAJET_ID`, `DESCRIPTION`) VALUES
(2, 6, 'Mohammadia'),
(16, 88, 'Fés '),
(20, 92, 'Cornich Midelt '),
(22, 94, ''),
(50, 123, ''),
(51, 124, 'Ahfir'),
(52, 125, 'Meknès ');

-- --------------------------------------------------------

--
-- Structure de la table `trajet`
--

CREATE TABLE `trajet` (
  `TRAJET_ID` int(11) NOT NULL,
  `ID_USER` int(11) DEFAULT NULL,
  `VILLE_DEPART` varchar(30) DEFAULT NULL,
  `VILLE_D_ARRIVE` varchar(30) DEFAULT NULL,
  `DATE_DEPART` date DEFAULT NULL,
  `HEURE_DEPART` time DEFAULT NULL,
  `PRIX` int(11) DEFAULT NULL,
  `NOMBRE_PLACE` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `trajet`
--

INSERT INTO `trajet` (`TRAJET_ID`, `ID_USER`, `VILLE_DEPART`, `VILLE_D_ARRIVE`, `DATE_DEPART`, `HEURE_DEPART`, `PRIX`, `NOMBRE_PLACE`) VALUES
(6, 1, 'Fnidq', 'Marrakech', '2024-03-23', '15:09:00', 160, 1),
(88, 2, 'Berkane', 'Oujda', '2024-03-19', '12:04:00', 45, 0),
(92, 10, 'Tanger', 'Tétouan ', '2024-03-21', '12:03:00', 25, 1),
(94, 5, 'Ouarzazate ', 'Er-Rachidia ', '2024-03-24', '21:03:00', 55, 2),
(123, 2, 'Berkane', 'Nador', '2024-03-25', '12:30:00', 35, 1),
(124, 5, 'Al-Hoceima', 'Oujda', '2024-03-25', '09:30:00', 50, 2),
(125, 5, 'Taza', 'Marrakech', '2024-03-26', '14:30:00', 120, 0);

-- --------------------------------------------------------

--
-- Structure de la table `utilisateur`
--

CREATE TABLE `utilisateur` (
  `ID_USER` int(11) NOT NULL,
  `NOM` varchar(40) DEFAULT NULL,
  `PRENOM` varchar(40) DEFAULT NULL,
  `SEXE` varchar(10) DEFAULT NULL,
  `DATE_NAISSANCE` date DEFAULT NULL,
  `VILLE` varchar(20) DEFAULT NULL,
  `TELEPHONE` varchar(20) DEFAULT NULL,
  `EMAIL` varchar(50) DEFAULT NULL,
  `PHOTO` text DEFAULT NULL,
  `DATE_INSCRIPTION` date DEFAULT NULL,
  `NO_PERMIS` varchar(20) DEFAULT NULL,
  `mdp` varchar(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `utilisateur`
--

INSERT INTO `utilisateur` (`ID_USER`, `NOM`, `PRENOM`, `SEXE`, `DATE_NAISSANCE`, `VILLE`, `TELEPHONE`, `EMAIL`, `PHOTO`, `DATE_INSCRIPTION`, `NO_PERMIS`, `mdp`) VALUES
(1, 'Yacoubi', 'Mohammed ', 'homme', '2004-06-16', 'Berkane', '0713243689', 'yacoubim@gmail.com', '219983.png', '2024-03-24', '42/121212', '$2y$10$KeNy5LoUiOD28HeOINMF3OysTBEEkCVvVlhdiM0o97ukpo.EKEVr2'),
(2, 'Atal', 'Marouane', 'homme', '2003-06-12', 'Berkane', '0645232445', 'Marait@gmail.com', '4305692.png', '2024-03-25', '12/342', '$2y$10$xdlm9aYNmMN59l8bbSbb4OXsF4z67N19NGOkPIcHw/jq5zFbEBWza'),
(5, 'MESSOUDI', 'Zouhier', 'Homme', '1981-12-01', 'Berkane', '0615553598', 'messzohir@gmail.com', '1711421148_Admin-Profile-Vector-PNG-Image.png', '2024-03-25', '12/841211', '$2y$10$xdlm9aYNmMN59l8bbSbb4OXsF4z67N19NGOkPIcHw/jq5zFbEBWza'),
(10, 'Elourtassi', 'Mehdi', 'homme', '2003-05-08', 'Berkane', '0514557698', 'mehdiou@gmail.com', '', '2024-03-25', '', '$2y$10$xdlm9aYNmMN59l8bbSbb4OXsF4z67N19NGOkPIcHw/jq5zFbEBWza'),
(11, 'MESSOUDI', 'Smail', 'homme', '2004-03-10', 'Oujda', '0514557698', 'smailm@gmail.com', '', '2024-03-25', 'Aucune', '$2y$10$f3LOyAYgSmy6iUduweRh4.IBj13m26hTzdteunUX.jcrxaoPuvA2S'),
(12, 'Houari', 'Othmane', 'homme', '2003-03-20', 'Oujda', '0614557698', 'othmanrh@gmail.com', '', '2024-03-25', '43455', '$2y$10$VlfZi5q8mA2iQtej1ydk5.4eEdepUP99Ep.kE8pze5i5odEh83RTu'),
(13, 'Zahraoui', 'Walid', 'homme', '2006-03-16', 'Oujda', '0614557698', 'walidze@gmail.com', '1711419121_1711231417_photo_test.png', '2024-03-25', '', '$2y$10$VlfZi5q8mA2iQtej1ydk5.4eEdepUP99Ep.kE8pze5i5odEh83RTu');

-- --------------------------------------------------------

--
-- Structure de la table `voiture`
--

CREATE TABLE `voiture` (
  `ID_VOITURE` int(11) NOT NULL,
  `ID_USER` int(11) DEFAULT NULL,
  `MARQUE` varchar(30) DEFAULT NULL,
  `MODELE` varchar(39) DEFAULT NULL,
  `COULEUR` varchar(30) DEFAULT NULL,
  `NOMBRE_DE_PLACE` int(11) DEFAULT NULL,
  `CATEGORIES` varchar(30) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Déchargement des données de la table `voiture`
--

INSERT INTO `voiture` (`ID_VOITURE`, `ID_USER`, `MARQUE`, `MODELE`, `COULEUR`, `NOMBRE_DE_PLACE`, `CATEGORIES`) VALUES
(1, 1, 'Volkswagen', '2016', 'Gris', 7, 'Touran'),
(3, 5, 'OpelZ', '2021', 'Noire', 5, 'Sandero'),
(5, 2, 'Nissan', '2014', 'Blanche', 7, NULL),
(6, 13, 'Nissan', '2014', 'Rouge', 6, NULL);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `administrateur`
--
ALTER TABLE `administrateur`
  ADD PRIMARY KEY (`Id_admin`);

--
-- Index pour la table `avis`
--
ALTER TABLE `avis`
  ADD PRIMARY KEY (`AVIS_ID`),
  ADD KEY `ID_USER` (`ID_USER`),
  ADD KEY `TRAJET_ID` (`TRAJET_ID`);

--
-- Index pour la table `contact`
--
ALTER TABLE `contact`
  ADD PRIMARY KEY (`id_contact`),
  ADD KEY `Id_admin` (`Id_admin`);

--
-- Index pour la table `message`
--
ALTER TABLE `message`
  ADD PRIMARY KEY (`MESSAGE_ID`);

--
-- Index pour la table `reservation`
--
ALTER TABLE `reservation`
  ADD PRIMARY KEY (`ID_RESERVATION`),
  ADD KEY `ID_USER` (`ID_USER`),
  ADD KEY `TRAJET_ID` (`TRAJET_ID`);

--
-- Index pour la table `station`
--
ALTER TABLE `station`
  ADD PRIMARY KEY (`STATION_ID`),
  ADD KEY `TRAJET_ID` (`TRAJET_ID`);

--
-- Index pour la table `trajet`
--
ALTER TABLE `trajet`
  ADD PRIMARY KEY (`TRAJET_ID`),
  ADD KEY `ID_USER` (`ID_USER`);

--
-- Index pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  ADD PRIMARY KEY (`ID_USER`);

--
-- Index pour la table `voiture`
--
ALTER TABLE `voiture`
  ADD PRIMARY KEY (`ID_VOITURE`),
  ADD KEY `ID_USER` (`ID_USER`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `administrateur`
--
ALTER TABLE `administrateur`
  MODIFY `Id_admin` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=79;

--
-- AUTO_INCREMENT pour la table `avis`
--
ALTER TABLE `avis`
  MODIFY `AVIS_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `contact`
--
ALTER TABLE `contact`
  MODIFY `id_contact` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT pour la table `message`
--
ALTER TABLE `message`
  MODIFY `MESSAGE_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `reservation`
--
ALTER TABLE `reservation`
  MODIFY `ID_RESERVATION` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT pour la table `station`
--
ALTER TABLE `station`
  MODIFY `STATION_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

--
-- AUTO_INCREMENT pour la table `trajet`
--
ALTER TABLE `trajet`
  MODIFY `TRAJET_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=128;

--
-- AUTO_INCREMENT pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  MODIFY `ID_USER` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=253;

--
-- AUTO_INCREMENT pour la table `voiture`
--
ALTER TABLE `voiture`
  MODIFY `ID_VOITURE` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `avis`
--
ALTER TABLE `avis`
  ADD CONSTRAINT `avis_ibfk_1` FOREIGN KEY (`ID_USER`) REFERENCES `utilisateur` (`ID_USER`),
  ADD CONSTRAINT `fk_trajet` FOREIGN KEY (`TRAJET_ID`) REFERENCES `trajet` (`TRAJET_ID`),
  ADD CONSTRAINT `fk_trajet_id` FOREIGN KEY (`TRAJET_ID`) REFERENCES `trajet` (`TRAJET_ID`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Contraintes pour la table `contact`
--
ALTER TABLE `contact`
  ADD CONSTRAINT `contact_ibfk_1` FOREIGN KEY (`Id_admin`) REFERENCES `administrateur` (`Id_admin`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `reservation`
--
ALTER TABLE `reservation`
  ADD CONSTRAINT `reservation_ibfk_1` FOREIGN KEY (`ID_USER`) REFERENCES `utilisateur` (`ID_USER`),
  ADD CONSTRAINT `reservation_ibfk_2` FOREIGN KEY (`TRAJET_ID`) REFERENCES `trajet` (`TRAJET_ID`);

--
-- Contraintes pour la table `station`
--
ALTER TABLE `station`
  ADD CONSTRAINT `station_ibfk_1` FOREIGN KEY (`TRAJET_ID`) REFERENCES `trajet` (`TRAJET_ID`);

--
-- Contraintes pour la table `trajet`
--
ALTER TABLE `trajet`
  ADD CONSTRAINT `trajet_ibfk_1` FOREIGN KEY (`ID_USER`) REFERENCES `utilisateur` (`ID_USER`);

--
-- Contraintes pour la table `voiture`
--
ALTER TABLE `voiture`
  ADD CONSTRAINT `voiture_ibfk_1` FOREIGN KEY (`ID_USER`) REFERENCES `utilisateur` (`ID_USER`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
