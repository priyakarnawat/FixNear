\# FixNear – Local Service Request \& Resolution Platform



FixNear is a MERN-stack web application that connects customers who need household services with service providers who can accept and complete those requests.



\## Features



\### Customer

\- Register and log in securely.

\- Create service requests.

\- Select a service category and urgency.

\- Add a description and service address.

\- View and track submitted requests.

\- Monitor request status.



\### Service Provider

\- Register and log in as a provider.

\- View available service requests.

\- Accept or reject requests.

\- Update accepted requests to In Progress and Completed.

\- Rejected requests remain available to other providers.



\### Additional Features

\- JWT-based authentication.

\- Password hashing using bcryptjs.

\- Role-based access control.

\- Input validation and error handling.

\- MongoDB database integration.

\- Responsive user interface.



\## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | React, JavaScript, CSS, Vite |

| Backend | Node.js, Express.js |

| Database | MongoDB Atlas, Mongoose |

| Authentication | JWT, bcryptjs |

| Development Tools | VS Code, Git, GitHub, Code0 |



\## Application Architecture



```text

Customer / Service Provider

&#x20;         |

&#x20;         v

&#x20;    React Frontend

&#x20;         |

&#x20;         v

&#x20;     Express API

&#x20;         |

&#x20;         v

&#x20;Authentication Middleware

&#x20;         |

&#x20;         v

&#x20;Controllers and Models

&#x20;         |

&#x20;         v

&#x20;     MongoDB Atlas

```



\## Project Structure



```text

FixNear/

├── client/

│   ├── src/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   └── main.jsx

│   └── package.json

│

├── server/

│   ├── config/

│   │   └── db.js

│   ├── controllers/

│   │   ├── authController.js

│   │   └── requestController.js

│   ├── middleware/

│   │   └── authMiddleware.js

│   ├── models/

│   │   ├── User.js

│   │   └── ServiceRequest.js

│   ├── routes/

│   │   ├── authRoutes.js

│   │   └── requestRoutes.js

│   ├── server.js

│   └── package.json

│

└── README.md

```



\## Request Status Workflow



```text

Open → Accepted → In Progress → Completed

```



Providers can reject an open request. Rejection is specific to that provider, so the request remains open for other providers.



\## API Endpoints



\### Authentication



| Method | Endpoint | Description |

|---|---|---|

| POST | /api/auth/register | Register a user |

| POST | /api/auth/login | Log in |



\### Service Requests



| Method | Endpoint | Description |

|---|---|---|

| POST | /api/requests | Create a request |

| GET | /api/requests/my | View customer requests |

| GET | /api/requests/open | View available requests |

| GET | /api/requests/provider | View provider requests |

| PUT | /api/requests/:id/accept | Accept a request |

| PUT | /api/requests/:id/reject | Reject a request |

| PUT | /api/requests/:id/status | Update request status |



Protected endpoints require a valid JWT bearer token.



\## Installation and Setup



\### Prerequisites

\- Node.js and npm

\- MongoDB Atlas account

\- Git



\### 1. Clone the repository



```bash

git clone https://github.com/priyakarnawat/FixNear.git
cd FixNear

```



\### 2. Configure the backend



```bash

cd server

npm install

```



Create a `.env` file inside the server directory:



```env

PORT=5000

MONGO\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secret\_key

```



Start the backend:



```bash

npm run dev

```



\### 3. Configure the frontend



Open another terminal:



```bash

cd client

npm install

npm run dev

```



Open the local URL displayed by Vite, usually:



`http://localhost:5173`



\## AI-Assisted Development



AI development tools were used as assistants during the development process. Their suggestions were reviewed and evaluated before changes were applied.



\### Code0 Activities



\*\*1. Request Controller Review\*\*



\- Asked Code0 to review validation, authorization, MongoDB operations, error handling and possible bugs.

\- Reviewed its suggestions against the existing implementation.

\- Kept the existing request workflow and evaluated recommendations before applying changes.



\*\*2. Authentication Review\*\*



\- Asked Code0 to review password security, JWT handling, input validation and error handling.

\- Used the review to identify improvements in registration validation, email normalization and error handling.

\- Manually updated the authentication controller and reviewed the changes.



\*\*3. Application Architecture Review\*\*



\- Asked Code0 to examine the frontend, backend, routes, controllers, models and authentication flow.

\- Identified maintainability improvements, including separating API logic and introducing automated tests.

\- Evaluated the recommendations without blindly applying changes.



\### Development Reflection



Working on FixNear helped me understand how frontend components communicate with backend APIs, how authentication and authorization work, and how MongoDB stores and retrieves application data.



Using AI-assisted development tools helped me review code and explore possible improvements. I also learned the importance of checking suggestions, understanding the implementation and testing functionality rather than relying on generated code without review.



\## Future Improvements



\- Automated backend and frontend testing.

\- Improved API organization and centralized error handling.

\- Environment-based frontend API configuration.

\- Provider profiles and service history.

\- Notifications for request updates.


## Application Screenshots

The following screenshots demonstrate FixNear's user interface and key customer and service-provider workflows.

### 1. Login Page
![Login](screenshots/Screenshot%202026-12-19%20203655.png)

### 2. Customer Dashboard
![Customer Dashboard](screenshots/Screenshot%202026-12-19%20203733.png)

### 3. Create Service Request
![Create Request](screenshots/Screenshot%202026-12-19%20203818.png)

### 4. Customer Request Tracking
![Request Tracking](screenshots/Screenshot%202026-12-19%20203832.png)

### 5. Provider Dashboard
![Provider Dashboard](screenshots/Screenshot%202026-12-19%20203849.png)

### 6. Accept and Reject Requests
![Provider Actions](screenshots/Screenshot%202026-12-19%20203859.png)

### 7. Update Request Status
![Update Status](screenshots/Screenshot%202026-12-19%20203908.png)

### 8. Completed Service Requests
![Completed Requests](screenshots/Screenshot%202026-12-19%20203928.png)

\## Author



\*\*Priya Karnawat\*\*



Computer Engineering Student  

B.Tech Computer Science and Engineering

