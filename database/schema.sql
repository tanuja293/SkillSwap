CREATE DATABASE IF NOT EXISTS skillswap;
USE skillswap;
CREATE TABLE IF NOT EXISTS skills(id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(60) NOT NULL UNIQUE,
 category VARCHAR(40) NOT NULL, description VARCHAR(200) NOT NULL);
CREATE TABLE IF NOT EXISTS submissions(id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(60) NOT NULL,
 teach VARCHAR(60) NOT NULL, learn VARCHAR(60) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
INSERT IGNORE INTO skills(name,category,description) VALUES
('Web development','Technology','Build pages with HTML, CSS and JavaScript.'),
('Public speaking','Communication','Structure a talk and deliver it calmly.'),
('Graphic design','Creative','Make posters and logos that read clearly.'),
('Video editing','Creative','Cut footage into a short, watchable story.'),
('Photography','Creative','Use light and framing to take better shots.'),
('Spoken English','Communication','Practise everyday and interview conversation.'),
('Excel basics','Technology','Organise data with formulas and charts.'),
('Java programming','Technology','Learn classes, objects and problem solving.');
