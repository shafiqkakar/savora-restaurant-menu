# 🍽️ SAVORA — Dynamic Restaurant Management System

<p align="center">
  <strong>A Modern Full-Stack Restaurant Website & Management Platform</strong>
</p>

<p align="center">
  Built with Next.js, TypeScript, Tailwind CSS, and Neon PostgreSQL.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Database-Neon_PostgreSQL-00E599?logo=postgresql" alt="Neon PostgreSQL" />
</p>

---

## 📖 About the Project

**SAVORA** is a dynamic, full-stack restaurant website designed to provide a smooth online food-ordering experience and an organized restaurant management system.

Customers can explore the restaurant menu, browse food categories, add items to their cart, and place orders. Administrators can manage menu items, monitor orders, view analytics, and manage restaurant operations through a secure dashboard.

Unlike a static website, SAVORA uses a PostgreSQL database to store and retrieve menu and order information dynamically.

## ✨ Key Features
## 📸 Application Screenshots

### Customer Homepage
![SAVORA Homepage](screenshots/homepage.png)

### Restaurant Menu
![SAVORA Menu Management](screenshots/menu.png)

### Admin Dashboard
![SAVORA Admin Dashboard](screenshots/admin-dashboard.png)

### Orders Management
![SAVORA Orders Management](screenshots/orders.png)

### 🌐 Customer Website

- Modern and responsive restaurant interface.
- Dynamic menu items fetched from the database.
- Food categories and menu browsing.
- Food images, descriptions, and prices.
- Add items to the shopping cart.
- Place customer orders.
- View personal order history.
- Access order details and invoices.

### 🔐 Admin Dashboard

- Secure administrator authentication.
- Dashboard overview with important statistics.
- Complete menu management (CRUD).
- Add, edit, and delete menu items.
- Manage menu categories.
- Search, filter, and sort menu records.
- Manage food availability.
- View and manage customer orders.
- Update order statuses.
- View detailed order information.
- Analytics and restaurant statistics.
- Security and account settings.

### 🗄️ Database Management

- PostgreSQL database hosted on Neon.
- Persistent storage for menu items.
- Customer order records.
- Individual order item records.
- Relational connection between orders and order items.
- Dynamic database operations through server-side API routes.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React.js | User interface development |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive styling |
| Neon PostgreSQL | Cloud database |
| Better Auth | Authentication |
| Git & GitHub | Version control |
| Vercel | Deployment platform |

---

## 🏗️ Application Architecture

SAVORA follows a full-stack architecture:

```text
          CUSTOMER / ADMIN
                 |
                 v
        NEXT.JS FRONTEND
                 |
                 v
        SERVER-SIDE API
                 |
          +------+------+
          |             |
          v             v
     AUTHENTICATION   DATABASE
          |             |
          v             v
      ADMIN ACCESS   NEON DB
                        |
              +---------+---------+
              |         |         |
              v         v         v
          MENU ITEMS  ORDERS  ORDER ITEMS
```

The frontend communicates with server-side API routes, which handle authentication, validation, and database operations.

---

## 🗃️ Database Structure

SAVORA uses Neon PostgreSQL for persistent data storage.

### 1. `menu_items`

Stores restaurant menu information.

| Column | Description |
|---|---|
| id | Unique menu item ID |
| name | Food item name |
| price | Food item price |
| description | Item description |
| image_url | Food image URL |
| category | Menu category |

### 2. `orders`

Stores customer order information.

| Column | Description |
|---|---|
| id | Unique order ID |
| customer_name | Customer name |
| address | Delivery address |
| total_amount | Total order amount |
| status | Current order status |
| created_at | Order creation date |

### 3. `order_items`

Stores individual items associated with an order.

| Column | Description |
|---|---|
| id | Unique order item ID |
| order_id | Associated order ID |
| menu_item_id | Related menu item ID |
| item_name | Ordered item name |
| quantity | Number of items |
| price | Item price at order time |

*Note: Refer to the actual NeonDB schema for exact column types, additional columns, and constraints.*

---

## 📁 Project Structure

The project follows the Next.js App Router structure.

```text
restaurant-menu/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── components/
│   │   │   └── AdminDashboard.tsx
│   │   │
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── menu/
│   │   │   ├── orders/
│   │   │   └── upload/
│   │   │
│   │   ├── login/
│   │   ├── register/
│   │   ├── my-orders/
│   │   ├── waiter/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   └── lib/
│
├── .env.local
├── .gitignore
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

*The structure above is an overview. Additional files and folders may exist in the actual project.*

---

## 🚀 Getting Started

Follow these steps to run SAVORA locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Neon PostgreSQL account

### 1. Clone the Repository

```bash
git clone https://github.com/shafiqkakar/savora-restaurant-menu.git
```

### 2. Navigate to the Project

```bash
cd savora-restaurant-menu
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add the environment variables required by your project configuration, including your Neon database connection string and authentication secrets.

```env
DATABASE_URL=your_neon_database_connection_string
```

Add any other required variables using the exact names defined in your application.

**Important:** Never share your actual database credentials or authentication secrets publicly.

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Open the Website

Visit:

```text
http://localhost:3000
```

---

## 🔒 Security Considerations

SAVORA includes security-focused application features:

- Protected administrator access.
- Server-side authentication checks.
- Secure session handling.
- Authentication requirements for menu management operations.
- Server-side validation for API requests.
- Database credentials stored in environment variables.
- Restricted access to administrative functionality.

---

## 🧪 Production Build

To check the application before deployment, run:

```bash
npm run build
```

To start the production server locally after a successful build:

```bash
npm run start
```

## ☁️ Deployment
SAVORA is designed to be deployed using **Vercel**.
Deployment workflow:
1. Push the latest project code to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Connect the Neon PostgreSQL database.
5. Deploy the application.
6. Test customer and administrator functionality.
**Repository:**
https://github.com/shafiqkakar/savora-restaurant-menu
**Live Website:**
*Add your Vercel deployment URL here after deployment.*
## 🎯 Project Objectives
The main objectives of SAVORA are:
- Develop a complete dynamic restaurant website.
- Understand full-stack web development.
- Implement database connectivity using PostgreSQL.
- Build secure authentication functionality.
- Develop CRUD operations for menu management.
- Implement customer ordering functionality.
- Understand API development and server-side processing.
- Gain practical experience with GitHub and Vercel deployment.
## 🔮 Future Enhancements
Potential future improvements include:
- Online payment gateway integration.
- Customer reviews and ratings.
- Advanced sales reports.
- Order notifications.
- Improved customer profiles.
- Additional restaurant management features.

## 👨‍💻 Developer

**Project:** SAVORA — Dynamic Restaurant Website
**Project Type:** Full-Stack Web Application
**Repository:** [GitHub Repository](https://github.com/shafiqkakar/savora-restaurant-menu)

<p align="center">
  <strong>SAVORA — Bringing a Better Digital Dining Experience.</strong>
</p>