\# SkillSwap – Skill Discovery and Exchange Platform



SkillSwap is a web-based platform that helps people discover skills, share what they can teach, and connect with others to exchange knowledge.



\*\*Live Demo:\*\* https://skillswap-demo.pntr.dev  

\*\*GitHub:\*\* https://github.com/tanuja293/SkillSwap



\## Technologies Used



\- \*\*Frontend:\*\* React, JavaScript, HTML, CSS, Vite

\- \*\*Backend:\*\* PHP

\- \*\*Database:\*\* MySQL

\- \*\*Hosting:\*\* HostPeppy shared hosting

\- \*\*Version Control:\*\* Git and GitHub



\## Features



\- Browse available skills across different categories.

\- Search, filter, and sort skills.

\- Submit a skill exchange request.

\- View community skill exchange submissions.

\- Send connection requests to other members.

\- View and manage connection requests through My Connections.

\- Responsive interface for desktop and mobile devices.

\- Dark mode support.



\## Project Structure



```text

SkillSwap/

├── frontend/

│   ├── src/

│   ├── index.html

│   ├── package.json

│   └── vite.config.js

├── php-api/

│   ├── index.php

│   └── live-api-upload/

├── database/

│   └── schema.sql

├── README.md

└── SUBMISSION.docx

```



\## Installation and Local Setup



\### Prerequisites



Install the following:



\- Git

\- Node.js LTS and npm

\- PHP with PDO MySQL support

\- MySQL 8 or compatible MariaDB

\- A code editor such as VS Code



\### 1. Clone the repository



```bash

git clone https://github.com/tanuja293/SkillSwap.git

cd SkillSwap

```



\### 2. Set up the database



Create a MySQL database and import:



```text

database/schema.sql

```



Configure your local database connection using the private PHP configuration file. Do not upload database credentials to GitHub.



\### 3. Start the PHP API



Configure the PHP API to connect to your local MySQL database and start the PHP development server using your local PHP setup.



\### 4. Start the React frontend



Open a second terminal:



```bash

cd frontend

npm install

npm run dev

```



Open the local URL displayed by Vite in your browser.



\## Database



The application uses MySQL to store:



\- Skills

\- Skill exchange submissions

\- Connection requests



The database schema is available in `database/schema.sql`.



\## API Functionality



The PHP backend provides API functionality for:



\- Retrieving available skills.

\- Submitting skill exchange requests.

\- Retrieving community submissions.

\- Creating and managing connection requests.



The frontend communicates with the backend through API requests.



\## Deployment



SkillSwap is deployed using HostPeppy shared

