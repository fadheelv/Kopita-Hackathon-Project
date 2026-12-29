# Kopita – Digital Cooperative Trust & Participation Platform

**[Open the demo](https://kopita-demo.vercel.app)**, no account needed. The data is made up.

## Overview

Kopita is a full stack web application developed during the Digital Cooperative Expo 2026 Hackathon to modernize cooperative operations through digital membership management, financial transparency, and member engagement.

The platform enables cooperative members to access savings information, transaction history, digital membership services, and participate in organizational activities through an integrated web application.

The project was selected as a **Finalist** in the **Digital Cooperative Expo 2026 Hackathon**.

---

## Business Problem

Many cooperatives still rely on manual and fragmented processes for member registration, savings management, transaction recording, and information sharing. These challenges reduce operational efficiency, limit transparency, and decrease member participation.

Kopita addresses these challenges by providing a centralized digital platform that improves cooperative transparency, streamlines administrative processes, and enhances member engagement.

---

## Solution

The system provides:

- Digital member registration
- Authentication and authorization
- Cooperative transparency dashboard
- Savings and transaction management
- Polling and voting
- Reward management
- Administrative dashboard

---

## My Role

**Full Stack Developer & System Analyst**

### Responsibilities

- Conducted business requirement analysis and translated business needs into functional system requirements.
- Designed and developed approximately **25 relational database tables** supporting cooperative operations.
- Designed system workflows and database architecture.
- Developed approximately **80% of the application**, including frontend and backend implementation.
- Integrated Supabase Authentication and PostgreSQL.
- Developed RESTful API integration.
- Collaborated with team members throughout the hackathon.

---

## Technology Stack

|     Category    |              Technologies             |
|-----------------|---------------------------------------|
| Frontend        | React, TypeScript, Tailwind CSS, Vite |
| Backend         | Supabase                              |
| Database        | PostgreSQL                            |
| Version Control | Git, GitHub                           |
| Design          | Figma                                 |

---

## System Architecture

```
React + TypeScript
        │
 REST API
        │
 Supabase
        │
 PostgreSQL
```

---

## Project Structure

```
src/
│
├── components/
├── pages/
├── hooks/
├── services/
├── utils/
├── types/
└── assets/

public/

supabase/
```

---

## Key Features

|      Feature       |          Description           |
|--------------------|--------------------------------|
| Authentication     | Secure user authentication     |
| Member Management  | Digital cooperative membership |
| Savings            | Savings information management |
| Transactions       | Transaction history            |
| Dashboard          | Transparency dashboard         |
| Voting             | Digital voting and polling     |
| Rewards            | Member reward system           |
| Administration     | Administrative management      |

## Installation

```bash
git clone https://github.com/fadheelv/Kopita-Hackathon-Project.git

cd Kopita-Hackathon-Project

npm install

# demo with made-up data, no account or keys needed
VITE_DEMO=1 npm run dev

# or with your own Supabase project
cp .env.example .env   # then fill in the values
npm run dev
```

---

## Future Improvements

- Notification system
- Mobile optimization
- Analytics dashboard
- Role-based access control
- Reporting module

---

## Team

Developed as a hackathon team project.

### My Contributions

- System Analysis
- Software Development
- Database Design
- Frontend Development
- Backend Development
- REST API Integration

---

## Achievement

**Finalist** – Digital Cooperative Expo 2026 Hackathon

---

## License

This repository is published for portfolio and educational purposes.
