# Government Employee Information System (GEIS)

A modern, professional, and responsive web-based Government Employee Information System built with ReactJS frontend and PHP backend.

## 🚀 Features

### 👨‍💼 Admin Features
- **Dashboard Overview**: System statistics, charts, and recent activities
- **HR Staff Management**: Create, update, and manage HR accounts
- **Employee Management**: Comprehensive employee record management
- **System Reports**: Generate PDF/Excel reports with analytics
- **Audit Logs**: Monitor all system activities and user actions
- **System Settings**: Configure system-wide preferences and security

### 👩‍💼 HR Staff Features
- **HR Dashboard**: Department statistics and hiring trends
- **Employee Management**: Add, edit, and manage employee records
- **Employee Search**: Advanced search and filtering capabilities
- **Document Management**: Upload and organize HR documents
- **Department Reports**: Generate department-specific reports

### 👨‍💻 Employee Features
- **Personal Dashboard**: Overview of personal information and activities
- **Profile Management**: View and update personal information
- **Document Access**: Download payslips, certificates, and forms
- **Request System**: Submit leave requests and profile updates
- **Settings**: Manage account preferences and notifications

## 🛠️ Tech Stack

### Frontend
- **ReactJS** with Vite for fast development
- **Tailwind CSS** for modern styling
- **Framer Motion** for smooth animations
- **Lucide React** for beautiful icons
- **React Router** for navigation
- **React Hook Form** for form handling
- **Recharts** for data visualization

### Backend
- **PHP** with RESTful API structure
- **MySQL** database
- **JWT** authentication (ready for implementation)

## 🎨 Design Features

- **Professional Government Theme**: Blue, white, and gold color palette
- **Fully Responsive**: Desktop, tablet, and mobile optimized
- **Modern UI Components**: Cards, buttons, forms with hover effects
- **Dark/Light Mode**: Theme switching capability
- **Accessibility Compliant**: WCAG guidelines followed

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- PHP (v7.4 or higher)
- MySQL/MariaDB
- XAMPP/WAMP/LAMP stack (recommended)

### Frontend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Open http://localhost:5173 in your browser

### Backend Setup

1. **Database Setup**
   - Start your MySQL server (via XAMPP or standalone)
   - Create a new database named `database`
   - Import the schema: `backend/database/schema.sql`

2. **PHP Configuration**
   - Place the `backend` folder in your web server directory
   - Update database credentials in `backend/config/database.php`
   - Ensure PHP extensions are enabled: PDO, PDO_MySQL

3. **API Endpoints**
   - Authentication: `http://localhost/backend/api/auth/login.php`
   - (Additional endpoints can be added as needed)

## 🔐 Demo Accounts

The system comes with pre-configured demo accounts:

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| **Admin** | admin@gov.ph | admin123 | Full system access |
| **HR Staff** | hr@gov.ph | hr123 | Employee management |
| **Employee** | employee@gov.ph | emp123 | Personal portal |

## 🏗️ Project Structure

```
system/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Basic UI elements
│   │   └── layout/         # Layout components
│   ├── contexts/           # React contexts
│   ├── pages/              # Page components
│   │   ├── admin/          # Admin dashboard pages
│   │   ├── hr/             # HR dashboard pages
│   │   └── employee/       # Employee portal pages
│   └── assets/             # Static assets
├── backend/
│   ├── api/                # API endpoints
│   ├── config/             # Configuration files
│   └── database/           # Database schema
└── public/                 # Public assets
```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Key Features Implementation

1. **Role-Based Access Control (RBAC)**
   - Protected routes based on user roles
   - Dynamic navigation menus
   - Permission-based UI rendering

2. **Responsive Design**
   - Mobile-first approach
   - Flexible grid layouts
   - Touch-friendly interfaces

3. **Modern UX/UI**
   - Smooth animations and transitions
   - Loading states and feedback
   - Professional color scheme

4. **Data Visualization**
   - Interactive charts and graphs
   - Statistical dashboards
   - Export capabilities

## 🚀 Deployment

### Frontend Deployment
```bash
npm run build
# Deploy the 'dist' folder to your web server
```

### Backend Deployment
1. Upload PHP files to your web server
2. Configure database connection
3. Set up proper file permissions
4. Configure CORS for production

## 🔒 Security Features

- **Authentication**: Secure login system
- **Authorization**: Role-based access control
- **Data Validation**: Input sanitization and validation
- **Audit Logging**: Track all user activities
- **Session Management**: Secure session handling

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is developed for government use and follows applicable data privacy and security regulations.

## 📞 Support

For technical support or questions:
- Create an issue in the repository
- Contact the development team
- Refer to the documentation

---

**Government Employee Information System (GEIS)**  
*Modern • Secure • Efficient*