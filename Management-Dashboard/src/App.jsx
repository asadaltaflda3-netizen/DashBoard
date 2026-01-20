import { useState, useEffect, useMemo } from 'react'
import './index.css'

function App() {
  const [projects, setProjects] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('deadline')
  const [showModal, setShowModal] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [theme, setTheme] = useState('light')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priority: 'medium',
    deadline: '',
    status: 'todo',
    progress: 0
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [animateCards, setAnimateCards] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedProjects = localStorage.getItem('projects')
    const savedTheme = localStorage.getItem('theme')
    
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects))
    }
    
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.setAttribute('data-theme', savedTheme)
    }
  }, [])

  // Save projects to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('projects', JSON.stringify(projects))
  }, [projects])

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('theme', theme)
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Toggle theme
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light')
  }

  // Check if project is overdue
  const isOverdue = (project) => {
    if (project.status === 'completed') return false
    return new Date(project.deadline) < new Date()
  }

  // Calculate project statistics
  const stats = useMemo(() => {
    const total = projects.length
    const completed = projects.filter(p => p.status === 'completed').length
    const inProgress = projects.filter(p => p.status === 'in-progress').length
    const overdue = projects.filter(p => isOverdue(p)).length
    const avgProgress = total > 0 
      ? Math.round(projects.reduce((acc, p) => acc + p.progress, 0) / total)
      : 0

    return { total, completed, inProgress, overdue, avgProgress }
  }, [projects])

  // Filter and sort projects
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = projects.filter(project => {
      const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           project.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesFilter = filterStatus === 'all' || project.status === filterStatus
      return matchesSearch && matchesFilter
    })

    // Sort projects
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          return new Date(a.deadline) - new Date(b.deadline)
        case 'priority':
          const priorityOrder = { high: 0, medium: 1, low: 2 }
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        case 'name':
          return a.name.localeCompare(b.name)
        case 'progress':
          return b.progress - a.progress
        default:
          return 0
      }
    })

    return filtered
  }, [projects, searchTerm, filterStatus, sortBy])

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))
    
    if (editingProject) {
      // Update existing project
      setProjects(prev => prev.map(p => 
        p.id === editingProject.id 
          ? { ...formData, id: editingProject.id, createdAt: editingProject.createdAt }
          : p
      ))
    } else {
      // Add new project
      const newProject = {
        ...formData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      }
      setProjects(prev => [...prev, newProject])
      setAnimateCards(true)
      setTimeout(() => setAnimateCards(false), 500)
    }

    // Reset form and close modal
    setFormData({
      name: '',
      description: '',
      priority: 'medium',
      deadline: '',
      status: 'todo',
      progress: 0
    })
    setEditingProject(null)
    setShowModal(false)
    setIsSubmitting(false)
  }

  // Handle project deletion
  const handleDelete = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      // Add fade-out animation
      const projectCard = document.querySelector(`[data-project-id="${projectId}"]`)
      if (projectCard) {
        projectCard.style.animation = 'fadeOut 0.3s ease'
        await new Promise(resolve => setTimeout(resolve, 300))
      }
      setProjects(prev => prev.filter(p => p.id !== projectId))
    }
  }

  // Handle project editing
  const handleEdit = (project) => {
    setEditingProject(project)
    setFormData({
      name: project.name,
      description: project.description,
      priority: project.priority,
      deadline: project.deadline,
      status: project.status,
      progress: project.progress
    })
    setShowModal(true)
  }

  // Update project progress
  const updateProgress = (projectId, newProgress) => {
    setProjects(prev => prev.map(p => 
      p.id === projectId 
        ? { 
            ...p, 
            progress: newProgress,
            status: newProgress === 100 ? 'completed' : newProgress > 0 ? 'in-progress' : 'todo'
          }
        : p
    ))
  }

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high'
      case 'medium': return 'priority-medium'
      case 'low': return 'priority-low'
      default: return 'priority-medium'
    }
  }

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'todo': return 'status-todo'
      case 'in-progress': return 'status-in-progress'
      case 'completed': return 'status-completed'
      default: return 'status-todo'
    }
  }

  return (
    <div className="app">
      <header>
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <div className="logo-icon">🚀</div>
              <span>Project Dashboard</span>
            </div>
            <div className="header-actions">
              <button 
                className="theme-toggle" 
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {/* Statistics Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Projects</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.completed}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.inProgress}</div>
              <div className="stat-label">In Progress</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.overdue}</div>
              <div className="stat-label">Overdue</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.avgProgress}%</div>
              <div className="stat-label">Avg Progress</div>
            </div>
          </div>

          {/* Controls Section */}
          <div className="controls-section">
            <div className="controls-grid">
              <input
                type="text"
                placeholder="Search projects..."
                className="search-box"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                className="filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="deadline">Sort by Deadline</option>
                <option value="priority">Sort by Priority</option>
                <option value="name">Sort by Name</option>
                <option value="progress">Sort by Progress</option>
              </select>
              <button
                className="add-project-btn"
                onClick={() => {
                  setEditingProject(null)
                  setFormData({
                    name: '',
                    description: '',
                    priority: 'medium',
                    deadline: '',
                    status: 'todo',
                    progress: 0
                  })
                  setShowModal(true)
                }}
              >
                <span>➕</span>
                <span>Add Project</span>
              </button>
            </div>
          </div>

          {/* Projects Grid */}
          {filteredAndSortedProjects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🎯</div>
              <div className="empty-state-title">No projects found</div>
              <div className="empty-state-text">
                {searchTerm || filterStatus !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'Get started by adding your first project'
                }
              </div>
              {!searchTerm && filterStatus === 'all' && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowModal(true)}
                >
                  Add Your First Project
                </button>
              )}
            </div>
          ) : (
            <div className="projects-grid">
              {filteredAndSortedProjects.map(project => (
                <div 
                  key={project.id} 
                  data-project-id={project.id}
                  className={`project-card ${isOverdue(project) ? 'overdue' : ''} ${project.status === 'completed' ? 'completed' : ''} ${animateCards ? 'animate-new' : ''}`}
                >
                  <div className="project-header">
                    <div>
                      <h3 className="project-title">{project.name}</h3>
                      <p className="project-description" style={{ 
                        color: 'var(--text-secondary)', 
                        fontSize: '0.875rem',
                        margin: '0.5rem 0'
                      }}>
                        {project.description}
                      </p>
                    </div>
                    <div className="project-actions">
                      <button 
                        className="action-btn"
                        onClick={() => handleEdit(project)}
                        aria-label="Edit project"
                      >
                        ✏️
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDelete(project.id)}
                        aria-label="Delete project"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="project-meta">
                    <div className="meta-item">
                      <span>⚡</span>
                      <span className={`priority-badge ${getPriorityColor(project.priority)}`}>
                        {project.priority}
                      </span>
                    </div>
                    <div className="meta-item">
                      <span>📆</span>
                      <span>{formatDate(project.deadline)}</span>
                      {isOverdue(project) && (
                        <span style={{ color: 'var(--danger-color)', marginLeft: '0.5rem' }}>
                          ⚠️ Overdue
                        </span>
                      )}
                    </div>
                    <div className="meta-item">
                      <span>📈</span>
                      <span className={`status-badge ${getStatusColor(project.status)}`}>
                        {project.status.replace('-', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="progress-section">
                    <div className="progress-header">
                      <span className="progress-label">Progress</span>
                      <span className="progress-value">{project.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className={`progress-fill ${project.progress < 30 ? 'low' : project.progress < 70 ? 'medium' : 'high'}`}
                        style={{ width: `${project.progress}%` }}
                      />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={project.progress}
                        onChange={(e) => updateProgress(project.id, parseInt(e.target.value))}
                        style={{ 
                          width: '100%', 
                          marginTop: '0.75rem',
                          cursor: 'pointer'
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add/Edit Project Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingProject ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button 
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Project Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="Enter project name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter project description"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Deadline *</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.deadline}
                  onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Progress ({formData.progress}%)</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={(e) => setFormData(prev => ({ ...prev, progress: parseInt(e.target.value) }))}
                  style={{ width: '100%' }}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="loading-spinner">⏳</span>
                      {editingProject ? 'Updating...' : 'Adding...'}
                    </span>
                  ) : (
                    <span>{editingProject ? 'Update Project' : 'Add Project'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
