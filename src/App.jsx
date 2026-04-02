
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from 'react-router-dom';
import UserRegisterForm from './components/userComponents/userRegisterForm';
import UserList from './components/userComponents/userList';
import ProjectManagement from './components/projectComponents/projectManagement';
import IssueManagement from './components/issueComponents/issueManagement';

function App() {
  const handleRegisterSuccess = (result) => {
    console.log('Registered:', result);
  };

  return (
    <Router>
      <div className="App" style={{ padding: 16 }}>
        <nav style={{ marginBottom: 18 }}>
          <Link to="/" style={{ marginRight: 10 }}>
            Home
          </Link>
          <Link to="/register" style={{ marginRight: 10 }}>
            Register
          </Link>
          <Link to="/users" style={{ marginRight: 10 }}>
            User List
          </Link>
          <Link to="/projects">Project Management</Link>
          <Link to="/issues" style={{ marginLeft: 10 }}>
            Issue Management
          </Link>
        </nav>

        <Routes>
          <Route
            path="/register"
            element={<UserRegisterForm onSuccess={handleRegisterSuccess} />}
          />
          <Route
            path="/users"
            element={<UserList />}
          />
          <Route
            path="/projects"
            element={<ProjectManagement />}
          />
          <Route
            path="/issues"
            element={<IssueManagement />}
          />
          <Route
            path="/"
            element={<div>Welcome to Product App to manage your projects and issues.</div>}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
