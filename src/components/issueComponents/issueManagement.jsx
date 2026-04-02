import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ApiEndpoints from '../const';
import REACT_APP_API_BASE_URL  from '../base';

const IssueManagement = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [issues, setIssues] = useState([]);
  const [currentIssue, setCurrentIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentMessage, setCommentMessage] = useState('');
  const [commentUserId, setCommentUserId] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('OPEN');
  const [priority, setPriority] = useState('MEDIUM');
  const [assignedTo, setAssignedTo] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const apiBaseUrl = REACT_APP_API_BASE_URL;

  const fetchUsers = async () => {
    try {
      const resp = await axios.get(`${apiBaseUrl}${ApiEndpoints.user}`);
      setUsers(resp.data || []);
    } catch (err) {
      console.error('Failed to load users', err);
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const resp = await axios.get(`${apiBaseUrl}${ApiEndpoints.projects}`);
      setProjects(resp.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchIssues = async (projectId) => {
    if (!projectId) return;
    setLoading(true);
    setError('');
    try {
      const resp = await axios.get(`${apiBaseUrl}${ApiEndpoints.projects}/${projectId}/issues`);
      setIssues(resp.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to fetch issues');
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchIssueComments = async (issueId) => {
    if (!issueId) {
      setComments([]);
      return;
    }
    setLoading(true);
    setError('');

    try {
      const resp = await axios.get(`${apiBaseUrl}${ApiEndpoints.issues}/${issueId}/comments`);
      setComments(resp.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to fetch issue comments');
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchIssueDetails = async (issueId) => {
    setLoading(true);
    setError('');
    try {
      const resp = await axios.get(`${apiBaseUrl}${ApiEndpoints.issues}/${issueId}`);
      setCurrentIssue(resp.data);
      await fetchIssueComments(issueId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to fetch issue details');
      setCurrentIssue(null);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (event) => {
    event.preventDefault();

    if (!currentIssue?.id) {
      setError('Select an issue first');
      return;
    }
    if (!commentMessage.trim()) {
      setError('Comment message is required');
      return;
    }
    if (!commentUserId.trim()) {
      setError('Comment user id is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        user_id: Number(commentUserId),
        message: commentMessage.trim(),
      };

      await axios.post(`${apiBaseUrl}${ApiEndpoints.issues}/${currentIssue.id}/comments`, payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      setCommentMessage('');
      setCommentUserId('');
      fetchIssueComments(currentIssue.id);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const createIssue = async (event) => {
    event.preventDefault();
    if (!selectedProjectId) {
      setError('Select a project first');
      return;
    }
    if (!title.trim()) {
      setError('Issue title is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        project_id: Number(selectedProjectId),
        assigned_to: assignedTo ? Number(assignedTo) : null,
      };

      await axios.post(`${apiBaseUrl}${ApiEndpoints.issues}`, payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      setTitle('');
      setDescription('');
      setStatus('OPEN');
      setPriority('MEDIUM');
      setAssignedTo('');

      fetchIssues(selectedProjectId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to create issue');
    } finally {
      setLoading(false);
    }
  };

  const updateIssueStatus = async (issueId, nextStatus) => {
    setError('');
    setLoading(true);
    try {
      await axios.put(`${apiBaseUrl}${ApiEndpoints.issues}/${issueId}/status`, { status: nextStatus });
      fetchIssues(selectedProjectId);
      if (currentIssue?.id === issueId) fetchIssueDetails(issueId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to update issue status');
    } finally {
      setLoading(false);
    }
  };

  const assignIssue = async (issueId, userId) => {
    if (!userId) {
      setError('assigned_to must be a user id');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await axios.put(`${apiBaseUrl}${ApiEndpoints.issues}/${issueId}/assign`, { assigned_to: Number(userId) });
      fetchIssues(selectedProjectId);
      if (currentIssue?.id === issueId) fetchIssueDetails(issueId);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to assign issue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchIssues(selectedProjectId);
      setCurrentIssue(null);
    }
  }, [selectedProjectId]);

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 16 }}>
      <h2>Issue Management</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <section style={{ marginBottom: 20 }}>
        <label>
          Select project:
          <select value={selectedProjectId} onChange={(e) => setSelectedProjectId(e.target.value)} style={{ marginLeft: 8 }}>
            <option value="">-- Choose project --</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
      </section>

      <section style={{ marginBottom: 20 }}>
        <h3>Create Issue</h3>
        <form onSubmit={createIssue} style={{ display: 'grid', gap: 8, maxWidth: 600 }}>
          <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="OPEN">OPEN</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="DONE">DONE</option>
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
            <input type="number" placeholder="Assigned to (user id)" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} />
          </div>

          <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Issue'}</button>
        </form>
      </section>

      <section style={{ marginBottom: 20 }}>
        <h3>issues for selected project</h3>
        {loading && <p>Loading...</p>}
        {!loading && issues.length === 0 && <p>No issues found.</p>}
        {issues.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>ID</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Title</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Status</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Priority</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Assigned</th>
                <th style={{ border: '1px solid #ccc', padding: 8 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue.id}>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{issue.id}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{issue.title}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{issue.status}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{issue.priority}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8 }}>{issue.assigned_to || '-'}</td>
                  <td style={{ border: '1px solid #ccc', padding: 8, display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 4 }}>
                    <button onClick={() => fetchIssueDetails(issue.id)}>Detail</button>
                    <button onClick={() => updateIssueStatus(issue.id, 'IN_PROGRESS')}>In Progress</button>
                    <button onClick={() => updateIssueStatus(issue.id, 'DONE')}>Done</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {currentIssue && (
        <section>
          <h3>Issue Details</h3>
          <p><strong>ID:</strong> {currentIssue.id}</p>
          <p><strong>Title:</strong> {currentIssue.title}</p>
          <p><strong>Description:</strong> {currentIssue.description}</p>
          <p><strong>Status:</strong> {currentIssue.status}</p>
          <p><strong>Priority:</strong> {currentIssue.priority}</p>
          <p><strong>Project ID:</strong> {currentIssue.project_id}</p>
          <p><strong>Assigned to:</strong> {currentIssue.assigned_to || '-'}</p>
          <p><strong>Created at:</strong> {currentIssue.created_at || '-'}</p>

          <div style={{ marginTop: 8 }}>
            <label>
              assign to user id:
              <input
                type="number"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                style={{ marginLeft: 8 }}
              />
            </label>
            <button style={{ marginLeft: 8 }} onClick={() => assignIssue(currentIssue.id, assignedTo)}>
              Assign
            </button>
          </div>

          <section style={{ marginTop: 16, borderTop: '1px solid #ddd', paddingTop: 12 }}>
            <h4>Comments</h4>

            <form onSubmit={addComment} style={{ display: 'grid', gap: 8, maxWidth: 560, marginBottom: 12 }}>
              <textarea
                placeholder="Comment message"
                value={commentMessage}
                onChange={(e) => setCommentMessage(e.target.value)}
                rows={3}
              />
              <input
                type="number"
                placeholder="User ID"
                value={commentUserId}
                onChange={(e) => setCommentUserId(e.target.value)}
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Saving comment...' : 'Add Comment'}
              </button>
            </form>

            {!loading && comments.length === 0 && <p>No comments yet.</p>}
            {comments.length > 0 && (
              <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
                {comments.map((comment) => (
                  <li key={comment.id} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
                    <p style={{ margin: 0 }}><strong>{comment.user_id}</strong> said:</p>
                    <p style={{ margin: '4px 0' }}>{comment.message}</p>
                    <em style={{ fontSize: '0.85em', color: '#666' }}>{comment.created_at || '-'}</em>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </section>
      )}
    </div>
  );
};

export default IssueManagement;
