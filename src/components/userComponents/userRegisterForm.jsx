import React, { useState } from 'react';
import axios from 'axios';
import './userRegisterForm.css';
import ApiEndpoints from '../const';
import  REACT_APP_API_BASE_URL  from '../base';


const UserRegisterForm = ({ onSubmit, onSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBaseUrl = REACT_APP_API_BASE_URL;

  // Example .env entry:
  // REACT_APP_API_BASE_URL=http://localhost:8000
  console.log('API Base URL:', apiBaseUrl);

  const validateEmail = (value) => {
    // simple email regex
    return /^\S+@\S+\.\S+$/.test(value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (!email.trim() || !validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setLoading(true);

    const user = { name: name.trim(), email: email.trim() };

    try {
        console.log('Submitting user:', ApiEndpoints);
      const response = await axios.post(`${apiBaseUrl}${ApiEndpoints.user}`, user, {
        headers: { 'Content-Type': 'application/json' },
      });

      const result = response.data;

      setName('');
      setEmail('');
      setError('');
      setSuccess('User registered successfully!');

      if (onSubmit) {
        onSubmit(user);
      }
      if (onSuccess) {
        onSuccess(result);
      }

    } catch (err) {
      const message = err?.response?.data?.message || err.message || 'Unable to register user';
      setError(message);
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-register-form">
      <h2>User Registration</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="user-name">Name</label>
          <input
            id="user-name"
            type="text"
            value={name}
            onChange={(e) => {
            setName(e.target.value);
            setError('');
            setSuccess('');
          }}
            placeholder="Enter your name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="user-email">Email</label>
          <input
            id="user-email"
            type="email"
            value={email}
            onChange={(e) => {
            setEmail(e.target.value);
            setError('');
            setSuccess('');
          }}
            placeholder="Enter your email"
            required
          />
        </div>

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  );
};

export default UserRegisterForm;


