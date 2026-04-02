import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ApiEndpoints from '../const';
import  REACT_APP_API_BASE_URL  from '../base';

const ProjectManagement = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [createdBy, setCreatedBy] = useState('');

  const apiBaseUrl = REACT_APP_API_BASE_URL;

  const fetchUsers = async () => {
    setError('');
    try {
      const response = await axios.get(`${apiBaseUrl}${ApiEndpoints.user}`);
      setUsers(response.data || []);
    } catch (err) {
      console.error('Failed to load users', err);
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${apiBaseUrl}${ApiEndpoints.projects}`);
      setProjects(response.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectDetail = async (projectId) => {
    setLoading(true);
    setError('');
    setDetail(null);

    try {
      const response = await axios.get(`${apiBaseUrl}${ApiEndpoints.projects}/${projectId}`);
      setDetail(response.data);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    if (!createdBy.trim()) {
      setError('created_by is required.');
      return;
    }

    setLoading(true);
    setError('');

    const payload = {
      name: name.trim(),
      description: description.trim(),
      created_by: Number(createdBy),
    };

    try {
      await axios.post(`${apiBaseUrl}${ApiEndpoints.projects}`, payload, {
        headers: { 'Content-Type': 'application/json' },
      });
      setName('');
      setDescription('');
      setCreatedBy('');
      fetchProjects();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '1rem' }}>
      <h2>Project Management</h2>

      <section style={{ marginBottom: 20 }}>
        <h3>Create Project</h3>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={createProject} style={{ display: 'grid', gap: '8px', maxWidth: 560 }}>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          <input
            type="number"
            placeholder="Created by (user id)"
            value={createdBy}
            onChange={(e) => setCreatedBy(e.target.value)}
          />
          <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Project'}</button>
        </form>
      </section>

      <section style={{ marginBottom: 20 }}>
        <h3>Project List</h3>
        {loading && <p>Loading projects...</p>}
        {projects.length === 0 && !loading && <p>No projects found.</p>}

        {projects.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>ID</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Name</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Created At</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Created by</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{project.id}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{project.name}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{project.created_at || '-'}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{project.created_by}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>
                    <button onClick={() => fetchProjectDetail(project.id)}>Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {detail && (
        <section style={{ marginTop: 20 }}>
          <h3>Project Details</h3>
          <p><strong>ID:</strong> {detail.id}</p>
          <p><strong>Name:</strong> {detail.name}</p>
          <p><strong>Description:</strong> {detail.description}</p>
          <p><strong>Created by:</strong> {detail.created_by}</p>
          <p><strong>Created at:</strong> {detail.created_at}</p>
        </section>
      )}
    </div>
  );
};

export default ProjectManagement;
