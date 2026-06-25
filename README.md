# StoreFront Management System

A full-stack web application designed to facilitate interactions between sellers and buyers, allowing sellers to manage product listings and buyers to browse and purchase products.

## Technology Stack

*   **Backend:** Python, Django, Django REST Framework
*   **Frontend:** React.js, Vite, TypeScript, Axios
*   **Database:** SQLite (Relational)
*   **Authentication:** JWT (JSON Web Tokens) via `rest_framework_simplejwt`

## Architecture & Design Choices

The application follows a strict separation of concerns:
1.  **Backend (API):** Acts purely as a RESTful data provider and business logic enforcer. It is responsible for role-based access control (RBAC), database integrity, and inventory deduction calculations.
2.  **Frontend (UI):** Acts as the presentation layer built with React and strict TypeScript typing. It maintains its own state, consumes the REST API, and manages client-side routing (conditionally rendering based on authentication state).

**Security:** All sensitive endpoints (e.g., checkout, product creation) require a valid JWT token passed in the `Authorization: Bearer <token>` header.

## Entity-Relationship (ER) Diagram

Below is the database schema used for this project:

```mermaid
erDiagram
    USER ||--o{ PRODUCT : "sells (Seller only)"
    USER ||--o{ ORDER : "places (Buyer only)"
    ORDER ||--|{ ORDER_ITEM : "contains"
    PRODUCT ||--o{ ORDER_ITEM : "is ordered as"

    USER {
        int id PK
        string username
        string password
        string role "Enum: Seller, Buyer"
    }

    PRODUCT {
        int id PK
        string title
        text description
        decimal unit_price
        int stock_quantity
        string image_path
        int seller_id FK
        datetime created_at
    }

    ORDER {
        int id PK
        int buyer_id FK
        decimal total_amount
        datetime created_at
    }

    ORDER_ITEM {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal price_at_purchase
    }
```

## Setup Instructions

### 1. Backend Setup (Django)

1.  Navigate to the backend directory:
    ```bash
    cd storefront_project
    ```
2.  Activate the virtual environment (if available) or create a new one:
    ```bash
    python -m venv venv
    # Windows
    venv\Scripts\activate
    # Mac/Linux
    source venv/bin/activate
    ```
3.  Install dependencies (assuming `requirements.txt` exists):
    ```bash
    pip install -r requirements.txt
    ```
4.  Run database migrations:
    ```bash
    python manage.py migrate
    ```
5.  Start the development server:
    ```bash
    python manage.py runserver
    ```
    *The backend API will run at `http://127.0.0.1:8000/api/`*

### 2. Frontend Setup (React/Vite)

1.  Open a new terminal and navigate to the frontend directory:
    ```bash
    cd storefront-frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Vite development server:
    ```bash
    npm run dev
    ```
    *The frontend will run at `http://localhost:5173/` (or similar depending on Vite).*

## Testing

To run the automated test suite for the backend (which covers role-based access restrictions and inventory deductions):
```bash
cd storefront_project
python manage.py test
```
