Product Inventory Management System

A full-stack inventory management application built with React, Node.js, Express, and SQLite.


 Project Structure

 inventory-management-app/
├── backend/
│   ├── uploads/              
│   ├── server.js             
│   ├── db.js                 
│   ├── routes/
│   │   └── products.js       
│   ├── middleware/
│   │   └── upload.js         
│   ├── package.json          
│   ├── .env                  
│   └── inventory.db          
│
├── frontend/
│   ├── public/
│   │   └── index.html       
│   ├── src/
│   │   ├── api.js            
│   │   ├── App.js            
│   │   ├── index.js          
│   │   ├── styles.css        
│   │   └── components/
│   │       ├── Header.js           
│   │       ├── ProductTable.js     
│   │       ├── ProductRow.js       
│   │       ├── ImportExport.js    
│   │       ├── HistorySidebar.js   
│   │       └── EditModal.js        
│   └── package.json         
│      
└── README.md              

Backend Setup
 
Go to backend folder
cd backend

Install dependencies
npm install

.env.example 

PORT=5000
DB_URL=./inventory.db

Start backend
npm start


Backend runs at:
http://localhost:5000


Frontend Setup

Go to frontend
cd frontend

Install dependencies
npm install

Start React app
npm start


Frontend runs at:
http://localhost:3000


API Endpoints

| Method | Endpoint            | Description      |
| ------ | ------------------- | ---------------- |
| GET    | `/api/products`     | Get all products |
| POST   | `/api/products`     | Add product      |
| PUT    | `/api/products/:id` | Update product   |
| DELETE | `/api/products/:id` | Delete product   |

CSV Import
POST /api/products/import

CSV Export
GET /api/products/export

History
GET /api/products/:id/history

Technologies Used

Frontend

React.js
Fetch API / Axios
CSS (Custom)

Backend

Node.js
Express.js
SQLite3 / MySQL
Multer
CSV-Parser
JSON2CSV
 