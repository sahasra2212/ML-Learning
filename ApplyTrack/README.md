# ApplyTrack – Job & Internship Application Tracker

ApplyTrack is a web-based job and internship application management platform that helps students organize their applications, manage resume versions, track recruitment progress, and monitor application deadlines from one centralized dashboard.

## Features

- **Dashboard:** View application statistics, recent applications, upcoming deadlines, and application status distribution.
- **Application Management:** Add, edit, delete, and manage job and internship applications.
- **Application Status Tracking:** Track applications through Saved, Applied, Interview, Under Review, Rejected, and Offer stages.
- **Resume Library:** Upload, view, download, and delete resumes.
- **Resume Association:** Associate specific resume versions with individual job applications.
- **Analytics Dashboard:** View application statistics, status breakdowns, and six-month application activity.
- **Search and Filtering:** Search applications by company or job role and filter by application status.
- **Deadline Tracking:** Monitor upcoming, due-today, and overdue application deadlines.

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend development and build |
| CSS | User interface styling |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| Axios | API communication |
| Multer | Resume file uploads |

## Project Structure

```text
ApplyTrack/
├── backend/
│   ├── models/
│   │   ├── Application.js
│   │   └── Resume.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── resumeRoutes.js
│   ├── uploads/
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sahasra2212/ML-Learning.git
cd ML-Learning/ApplyTrack
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
```

Replace the MongoDB placeholder with your own connection string.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5001`

Health check:

`http://localhost:5001/api/health`

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Open:

`http://localhost:5173`

By default, the frontend communicates with the backend at `http://localhost:5001/api`.

For deployment, configure the frontend environment variable:

```env
VITE_API_URL=your_deployed_backend_api_url
```

## Application Workflow

1. Add a job or internship opportunity.
2. Save company details, role, application date, and deadline.
3. Upload different resume versions to the Resume Library.
4. Associate the appropriate resume with each application.
5. Update application status as the recruitment process progresses.
6. Use search and filters to find specific applications.
7. Monitor application progress through dashboard analytics.

## Future Enhancements

- AI-powered resume analysis.
- Skill-gap identification based on job descriptions.
- Intelligent application insights.
- Automated deadline reminders.
- Interview preparation assistance.

## Author

**Veluguri Sahasra**

Computer Science and Engineering Student

GitHub: [@sahasra2212](https://github.com/sahasra2212)

LinkedIn: [Veluguri Sahasra](https://www.linkedin.com/in/sahasra-veluguri/)

---

*ApplyTrack – Organize your applications. Track your progress. Stay career-ready.*