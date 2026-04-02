import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ApiEndpoints from '../const';
import  REACT_APP_API_BASE_URL  from '../base';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');

  const apiBaseUrl = REACT_APP_API_BASE_URL|| '';

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${apiBaseUrl}${ApiEndpoints.user}`);
      setUsers(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (userId) => {
    if (!window.confirm('Confirm delete this user?')) return;
    try {
      await axios.delete(`${apiBaseUrl}${ApiEndpoints.user}/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Delete failed');
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditName('');
    setEditEmail('');
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!editingUser) return;

    if (!editName.trim()) {
      setError('Name cannot be empty');
      return;
    }
    if (!editEmail.trim()) {
      setError('Email cannot be empty');
      return;
    }

    try {
      const updateBody = { name: editName.trim(), email: editEmail.trim() };
      const res = await axios.put(`${apiBaseUrl}${ApiEndpoints.user}/${editingUser.id}`, updateBody);
      setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? res.data : u)));
      setEditingUser(null);
      setEditName('');
      setEditEmail('');
      setError('');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Update failed');
    }
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '1rem' }}>
      <h2>User List</h2>

      {loading && <p>Loading users...</p>}
      {error && <p style={{color: 'red'}}>{error}</p>}

      {!loading && users.length === 0 && <p>No users yet.</p>}

      {users.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>ID</th>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Name</th>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Email</th>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{user.id}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{user.name}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{user.email}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>
                  <button onClick={() => handleEdit(user)} style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={() => handleDelete(user.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editingUser && (
        <div style={{ marginTop: 20, padding: 12, border: '1px solid #ddd', borderRadius: 6 }}>
          <h3>Update User</h3>
          <form onSubmit={handleUpdate}>
            <div style={{ marginBottom: 8 }}>
              <label htmlFor="edit-name">Name:</label>
              <input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                style={{ marginLeft: 8 }}
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <label htmlFor="edit-email">Email:</label>
              <input
                id="edit-email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                style={{ marginLeft: 8 }}
              />
            </div>
            <button type="submit" style={{ marginRight: 8 }}>Save</button>
            <button type="button" onClick={handleCancelEdit}>Cancel</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default UserList;
