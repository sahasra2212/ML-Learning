
import { useState, useEffect } from 'react'
import api from './api'
import './App.css'

const navigation = [
  { name: 'Dashboard', icon: '◫' },
  { name: 'My Applications', icon: '▤' },
  { name: 'Resume Library', icon: '▧' },
  { name: 'AI Assistant', icon: '✧' },
  { name: 'Analytics', icon: '▥' },
]

function App() {
  // APPLICATION SEARCH AND FILTER
const [searchTerm, setSearchTerm] = useState('')
const [selectedStatus, setSelectedStatus] = useState('All')
  const [activePage, setActivePage] = useState('Dashboard')
  const [applications, setApplications] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
// RESUME LIBRARY STATE
const [resumes, setResumes] = useState([])
const [resumeLoading, setResumeLoading] = useState(false)
const [resumeName, setResumeName] = useState('')
const [selectedFile, setSelectedFile] = useState(null)
 const [formData, setFormData] = useState({
  company: '',
  role: '',
  date: '',
  deadline: '',
  applicationLink: '',
  source: '',
  notes: '',
  status: 'Saved',
  resumeId: '',
})

  // FETCH APPLICATIONS FROM MONGODB
  useEffect(() => {
    async function fetchApplications() {
      try {
        setLoading(true)

        const response = await api.get('/applications')

        const fetchedApplications = response.data.applications.map(
          (application) => ({
            ...application,
            color: 'purple',
            initials: application.company.charAt(0).toUpperCase(),
          })
        )

        setApplications(fetchedApplications)

        console.log('Applications fetched successfully!')
      } catch (error) {
        console.error('Error fetching applications:', error)
        alert('Unable to fetch applications from the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])
  // FETCH RESUMES FROM MONGODB
useEffect(() => {
  async function fetchResumes() {
    try {
      setResumeLoading(true)

      const response = await api.get('/resumes')

      setResumes(response.data.resumes || [])

      console.log('Resumes fetched successfully!')
    } catch (error) {
      console.error('Error fetching resumes:', error)
      alert('Unable to fetch resumes from the server.')
    } finally {
      setResumeLoading(false)
    }
  }

  if (activePage === 'Resume Library') {
    fetchResumes()
  }
}, [activePage])

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  
function resetForm() {
  setFormData({
    company: '',
    role: '',
    date: '',
    deadline: '',
    applicationLink: '',
    source: '',
    notes: '',
    status: 'Saved',
    resumeId: '',
  })

  setEditingId(null)
  setShowModal(false)
}


  // ADD OR UPDATE APPLICATION
  async function handleSubmit(event) {
    event.preventDefault()

    const companyName = formData.company.trim()
    const jobRole = formData.role.trim()

    if (!companyName || !jobRole) {
      return
    }

   const applicationData = {
  company: companyName,
  role: jobRole,
  date: formData.date,
  deadline: formData.deadline,
  applicationLink: formData.applicationLink,
  source: formData.source,
  notes: formData.notes,
  status: formData.status,
  resumeId: formData.resumeId || null,
}

    try {
      if (editingId !== null) {
        const response = await api.put(
          `/applications/${editingId}`,
          applicationData
        )

        const updatedApplication = {
          ...response.data.application,
          color: 'purple',
          initials: companyName.charAt(0).toUpperCase(),
        }

        setApplications((previous) =>
          previous.map((application) =>
            application._id === editingId
              ? updatedApplication
              : application
          )
        )

        alert('Application updated successfully!')
      } else {
        const response = await api.post(
          '/applications',
          applicationData
        )

        const savedApplication = {
          ...response.data.application,
          color: 'purple',
          initials: companyName.charAt(0).toUpperCase(),
        }

        setApplications((previous) => [
          savedApplication,
          ...previous,
        ])

        alert('Application added successfully!')
      }

      resetForm()
    } catch (error) {
      console.error('Error saving application:', error)

      alert(
        error.response?.data?.message ||
        'Unable to save application. Please try again.'
      )
    }
  }

  // EDIT APPLICATION
  function handleEdit(application) {
  setEditingId(application._id)

  setFormData({
    company: application.company,
    role: application.role,
    date: application.date || '',
    deadline: application.deadline || '',
    applicationLink: application.applicationLink || '',
    source: application.source || '',
    notes: application.notes || '',
    status: application.status || 'Saved',
    resumeId: application.resumeId?._id || application.resumeId || '',
  })

  setShowModal(true)
}
  // DELETE APPLICATION
  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this application?'
    )

    if (!confirmed) {
      return
    }

    try {
      await api.delete(`/applications/${id}`)

      setApplications((previous) =>
        previous.filter((application) => application._id !== id)
      )

      alert('Application deleted successfully!')
    } catch (error) {
      console.error('Error deleting application:', error)

      alert(
        error.response?.data?.message ||
        'Unable to delete application. Please try again.'
      )
    }
  }
  
  // UPLOAD RESUME
  async function handleResumeUpload(event) {
    event.preventDefault()

    if (!resumeName.trim()) {
      alert('Please enter a resume name.')
      return
    }

    if (!selectedFile) {
      alert('Please select a PDF file.')
      return
    }

    const resumeFormData = new FormData()

    resumeFormData.append('name', resumeName.trim())
    resumeFormData.append('resume', selectedFile)

    try {
      const response = await api.post(
        '/resumes/upload',
        resumeFormData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )

      setResumes((previous) => [
        response.data.resume,
        ...previous,
      ])

      setResumeName('')
      setSelectedFile(null)

      alert('Resume uploaded successfully!')
    } catch (error) {
      console.error('Error uploading resume:', error)

      alert(
        error.response?.data?.message ||
        'Unable to upload resume. Please try again.'
      )
    }
  }

  // FORMAT DATE
  function formatDate(date) {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
  }

  // DEADLINE STATUS
  function getDeadlineStatus(deadline) {
    if (!deadline) return ''

    const today = new Date()

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const tomorrowString = [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, '0'),
      String(tomorrow.getDate()).padStart(2, '0'),
    ].join('-')

    if (deadline < todayString) return 'Overdue'
    if (deadline === todayString) return 'Due Today'
    if (deadline === tomorrowString) return 'Due Tomorrow'

    return 'Upcoming'
  }

  // APPLICATION STATISTICS
  const totalApplications = applications.length
  const savedCount = applications.filter(
  (app) => app.status === 'Saved'
).length
  const interviewCount = applications.filter(
    (app) => app.status === 'Interview'
  ).length

  const appliedCount = applications.filter(
    (app) => app.status === 'Applied'
  ).length

  const offerCount = applications.filter(
    (app) => app.status === 'Offer'
  ).length

  const underReviewCount = applications.filter(
    (app) => app.status === 'Under Review'
  ).length

  const rejectedCount = applications.filter(
    (app) => app.status === 'Rejected'
  ).length

  const activeCount = totalApplications - rejectedCount
  // ANALYTICS CALCULATIONS
const submittedCount =
  appliedCount +
  interviewCount +
  offerCount +
  underReviewCount +
  rejectedCount

const interviewRate = submittedCount
  ? ((interviewCount + offerCount) / submittedCount) * 100
  : 0

const offerRate = submittedCount
  ? (offerCount / submittedCount) * 100
  : 0

  // MONTHLY APPLICATION ACTIVITY
const monthlyActivity = Array.from({ length: 6 }, (_, index) => {
  const date = new Date()
  date.setDate(1)
  date.setMonth(date.getMonth() - (5 - index))

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')

  const monthKey = `${year}-${month}`

  const count = applications.filter(
    (app) => app.date && app.date.startsWith(monthKey)
  ).length

  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    count,
  }
})
  // TODAY'S DATE
  const today = new Date()

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  // UPCOMING APPLICATION DEADLINES
  const upcomingApplications = applications
    .filter((application) =>
      application.deadline &&
      application.deadline >= todayString
    )
    .sort((a, b) =>
      a.deadline.localeCompare(b.deadline)
    )

  // DEADLINE STATISTICS
  const upcomingDeadlineCount = applications.filter(
    (application) =>
      application.deadline &&
      application.deadline > todayString
  ).length

  const dueTodayCount = applications.filter(
    (application) =>
      application.deadline === todayString
  ).length

  const overdueCount = applications.filter(
    (application) =>
      application.deadline &&
      application.deadline < todayString
  ).length

  // CHART CALCULATIONS
  
  // CHART CALCULATIONS
  const savedPercentage = totalApplications
    ? (savedCount / totalApplications) * 100
    : 0

  const appliedPercentage = totalApplications
    ? (appliedCount / totalApplications) * 100
    : 0

  const interviewPercentage = totalApplications
    ? (interviewCount / totalApplications) * 100
    : 0

  const offerPercentage = totalApplications
    ? (offerCount / totalApplications) * 100
    : 0

  const reviewPercentage = totalApplications
    ? (underReviewCount / totalApplications) * 100
    : 0

  const rejectedPercentage = totalApplications
    ? (rejectedCount / totalApplications) * 100
    : 0

  const chartBackground = `conic-gradient(
    #a78bfa 0% ${savedPercentage}%,
    #765ce6 ${savedPercentage}% ${savedPercentage + appliedPercentage}%,
    #f1a45c ${savedPercentage + appliedPercentage}% ${savedPercentage + appliedPercentage + interviewPercentage}%,
    #42b987 ${savedPercentage + appliedPercentage + interviewPercentage}% ${savedPercentage + appliedPercentage + interviewPercentage + offerPercentage}%,
    #4c86dc ${savedPercentage + appliedPercentage + interviewPercentage + offerPercentage}% ${savedPercentage + appliedPercentage + interviewPercentage + offerPercentage + reviewPercentage}%,
    #e57373 ${savedPercentage + appliedPercentage + interviewPercentage + offerPercentage + reviewPercentage}% 100%
  )`


  // OPEN ADD APPLICATION MODAL
  
  // OPEN ADD OPPORTUNITY MODAL
  function openAddModal() {
    setEditingId(null)

    setFormData({
      company: '',
      role: '',
      date: '',
      deadline: '',
      applicationLink: '',
      source: '',
      notes: '',
      status: 'Saved',
      resumeId: '',
    })

    setShowModal(true)
  }

  const filteredApplications = applications.filter((application) => {
  const search = searchTerm.toLowerCase().trim()

  const matchesSearch =
    application.company.toLowerCase().includes(search) ||
    application.role.toLowerCase().includes(search)

  const matchesStatus =
    selectedStatus === 'All' ||
    application.status === selectedStatus

  return matchesSearch && matchesStatus
})

  return (
    
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">A</div>
          <span>ApplyTrack</span>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">WORKSPACE</p>

          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}

              {item.name === 'AI Assistant' && (
                <span className="new-label">NEW</span>
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">

          <button
            className={`nav-item ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            onClick={() => setActivePage('Settings')}
          >
            <span className="nav-icon">⚙</span>
            Settings
          </button>

          <div className="profile">
            <div className="profile-avatar">S</div>

            <div className="profile-details">
              <strong>My Account</strong>
              <span>Student Account</span>
            </div>

            <span className="profile-menu">•••</span>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <button
              className="notification-button"
              aria-label="Notifications"
            >
              ♧
              <span className="notification-dot"></span>
            </button>

            <div className="top-avatar">S</div>
          </div>
        </header>

        {/* MY APPLICATIONS PAGE */}
        
        {activePage === 'My Applications' ? (

          <div className="dashboard-content">

            <section className="welcome-section">
              <div>
                <h1>My Applications</h1>

                <p className="welcome-description">
                  Manage and track all your job applications in one place.
                </p>
              </div>

              <button
                className="add-button"
                onClick={openAddModal}
              >
                <span>+</span> Add Application
              </button>
            </section>


             

            

            <section className="panel applications-panel">

              <div className="panel-heading applications-heading">
                <div>
                  <h3>All Applications</h3>
                  <p>
                    {totalApplications} applications tracked
                  </p>
                </div>
              </div>
              <div className="application-filters">

  <input
    type="text"
    placeholder="Search company or job role..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    value={selectedStatus}
    onChange={(e) => setSelectedStatus(e.target.value)}
  >
    <option value="All">All Statuses</option>
    <option value="Saved">Saved</option>
    <option value="Applied">Applied</option>
    <option value="Interview">Interview</option>
    <option value="Under Review">Under Review</option>
    <option value="Rejected">Rejected</option>
    <option value="Offer">Offer</option>
  </select>

</div>

              <div className="table-wrapper">
                <table>

                  <thead>
                    <tr>
                      <th>COMPANY</th>
                      <th>JOB ROLE</th>
                      <th>DATE APPLIED</th>
                      <th>DEADLINE</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  
<tbody>
  {loading ? (
    <tr>
      <td colSpan="6" className="empty-message">
        Loading applications...
      </td>
    </tr>
  ) : applications.length === 0 ? (
    <tr>
      <td colSpan="6" className="empty-message">
        No applications yet. Click Add Application to get started.
      </td>
    </tr>
  ) : filteredApplications.length === 0 ? (
    <tr>
      <td colSpan="6" className="empty-message">
        No matching applications found. Try a different search or filter.
      </td>
    </tr>
  ) : (
    filteredApplications.map((application) => (

                        <tr key={application._id}>

                          <td>
                            <div className="company-cell">
                              <div className={`company-logo ${application.color}`}>
                                {application.initials}
                              </div>

                              <strong>{application.company}</strong>
                            </div>
                          </td>

                          <td>{application.role}</td>

                          <td>{formatDate(application.date)}</td>

                          <td>
                            {application.deadline ? (
                              <div>
                                <div>
                                  {formatDate(application.deadline)}
                                </div>

                                <small
                                  className={`deadline-status ${getDeadlineStatus(
                                    application.deadline
                                  ).toLowerCase().replace(' ', '-')}`}
                                >
                                  {getDeadlineStatus(application.deadline)}
                                </small>
                              </div>
                            ) : (
                              '-'
                            )}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${application.status
                                .toLowerCase()
                                .replace(' ', '-')}`}
                            >
                              {application.status}
                            </span>
                          </td>

                          <td>
                            <div className="action-buttons">

                              <button
                                className="edit-button"
                                onClick={() => handleEdit(application)}
                                title="Edit application"
                              >
                                ✎ Edit
                              </button>

                              <button
                                className="delete-button"
                                onClick={() => handleDelete(application._id)}
                                title="Delete application"
                              >
                                × Delete
                              </button>

                            </div>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>

                </table>
              </div>
            </section>

            <footer className="dashboard-footer">
              Made for your next opportunity <span>✦</span>
            </footer>

                   </div>

        ) : activePage === 'Resume Library' ? (

          <div className="dashboard-content">

            <section className="welcome-section">
              <div>
                <h1>Resume Library</h1>

                <p className="welcome-description">
                  Store and manage all your resume versions in one place.
                </p>
              </div>
            </section>
             
{/* RESUME UPLOAD FORM */}
            {/* RESUME UPLOAD FORM */}
            <section className="panel applications-panel">
              <div className="panel-heading">
                <div>
                  <h3>Upload New Resume</h3>
                  <p>Upload and store your resume versions (PDF only, max 5 MB).</p>
                </div>
              </div>

              <form onSubmit={handleResumeUpload}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px',
                  padding: '20px'
                }}>
                  <div>
                    <label>Resume Name</label>
                    <input
                      type="text"
                      placeholder="Example: Google SDE Resume"
                      value={resumeName}
                      onChange={(event) => setResumeName(event.target.value)}
                    />
                  </div>

                  <div>
                    <label>Select PDF Resume</label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(event) =>
                        setSelectedFile(event.target.files[0] || null)
                      }
                    />
                  </div>

                  <button type="submit" className="add-button">
                    + Upload Resume
                  </button>
                </div>
              </form>
            </section>


            <section className="panel applications-panel">

              <div className="panel-heading applications-heading">
                <div>
                  <h3>My Resumes</h3>
                  <p>{resumes.length} resumes saved</p>
                </div>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>RESUME NAME</th>
                      <th>FILE NAME</th>
                      <th>UPLOAD DATE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {resumeLoading ? (
                      <tr>
                        <td colSpan="3" className="empty-message">
                          Loading resumes...
                        </td>
                      </tr>
                    ) : resumes.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="empty-message">
                          No resumes uploaded yet.
                        </td>
                      </tr>
                    ) : (
                      resumes.map((resume) => (
                        <tr key={resume._id}>
                          <td><strong>{resume.name}</strong></td>
                          <td>{resume.originalFilename}</td>
                          <td>
                            {new Date(resume.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </section>

            <footer className="dashboard-footer">
              Made for your next opportunity <span>✦</span>
            </footer>

          
          </div>

        ) : activePage === 'Analytics' ? (

          <div className="dashboard-content">

            <section className="welcome-section">
              <div>
                <h1>Application Analytics</h1>
                <p className="welcome-description">
                  Understand your application progress and success rates.
                </p>
              </div>
            </section>

            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Applications</span>
                  <span className="stat-icon violet">▤</span>
                </div>
                <h2>{totalApplications}</h2>
                <p>All tracked applications</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Submitted Applications</span>
                  <span className="stat-icon blue">↗</span>
                </div>
                <h2>{submittedCount}</h2>
                <p>Excluding saved applications</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Interview Rate</span>
                  <span className="stat-icon orange">▣</span>
                </div>
                <h2>{interviewRate.toFixed(1)}%</h2>
                <p>Reached interview or offer</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Offer Rate</span>
                  <span className="stat-icon green">✓</span>
                </div>
                <h2>{offerRate.toFixed(1)}%</h2>
                <p>Applications resulting in offers</p>
              </div>

            </section>

            <section className="panel applications-panel">
              <div className="panel-heading">
                <div>
                  <h3>Application Status Breakdown</h3>
                  <p>Current distribution of your applications</p>
                </div>
              </div>

              <div style={{
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px'
              }}>

                {[
  { name: 'Saved', count: savedCount, color: '#a78bfa' },
  { name: 'Applied', count: appliedCount, color: '#765ce6' },
  { name: 'Interview', count: interviewCount, color: '#f1a45c' },
  { name: 'Offer', count: offerCount, color: '#42b987' },
  { name: 'Under Review', count: underReviewCount, color: '#54a6df' },
  { name: 'Rejected', count: rejectedCount, color: '#e47785' }
].map((item) => (
                  <div key={item.name}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}>
                      <strong>{item.name}</strong>
                      <span>{item.count} applications</span>
                    </div>

                    <div style={{
                      height: '9px',
                      background: '#eeeef3',
                      borderRadius: '10px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${totalApplications ? (item.count / totalApplications) * 100 : 0}%`,
                        height: '100%',
                      background: item.color,
                        borderRadius: '10px'
                      }} />
                    </div>
                  </div>
                ))}

              </div>
            </section>

            <section className="panel applications-panel">
              <div className="panel-heading">
                <div>
                  <h3>Monthly Application Activity</h3>
                  <p>Your application activity over the last six months</p>
                </div>
              </div>

              <div style={{
                padding: '24px',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-around',
                gap: '16px',
                minHeight: '220px'
              }}>
                {monthlyActivity.map((item) => (
                  <div
                    key={item.month}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <strong>{item.count}</strong>

                    <div style={{
                      width: '100%',
                      maxWidth: '55px',
                      height: `${Math.max(
                        (item.count / Math.max(
                          ...monthlyActivity.map((m) => m.count),
                          1
                        )) * 130,
                        5
                      )}px`,
                      background: '#765ce6',
                      borderRadius: '8px 8px 0 0'
                    }} />

                    <span>{item.month}</span>
                  </div>
                ))}
              </div>
            </section>


            <footer className="dashboard-footer">
              Made for your next opportunity <span>✦</span>
            </footer>

          </div>

        ) : (

          /* DASHBOARD PAGE */
          <div className="dashboard-content">

            {/* WELCOME SECTION */}
            <section className="welcome-section">
              <div>
                <p className="date-label">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: '2-digit',
                    year: 'numeric',
                  }).toUpperCase()}
                </p>

                <h1>Welcome back! <span>👋</span></h1>

                <p className="welcome-description">
                  Here's what's happening with your job applications today.
                </p>
              </div>

              <button
                className="add-button"
                onClick={openAddModal}
              >
                <span>+</span> Add Application
              </button>
            </section>

            {/* ORIGINAL STATISTICS */}
            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Applications</span>
                  <span className="stat-icon violet">▤</span>
                </div>
                <h2>{totalApplications}</h2>
                <p>All tracked applications</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Applied</span>
                  <span className="stat-icon blue">↗</span>
                </div>
                <h2>{appliedCount}</h2>
                <p>{activeCount} active applications</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Interviews</span>
                  <span className="stat-icon orange">▣</span>
                </div>
                <h2>{interviewCount}</h2>
                <p>Interview opportunities</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Offers</span>
                  <span className="stat-icon green">✓</span>
                </div>
                <h2>{offerCount}</h2>
                <p>Congratulations!</p>
              </div>

            </section>

            {/* DEADLINE STATISTICS */}
            <section className="stats-grid deadline-stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Upcoming Deadlines</span>
                  <span className="stat-icon violet">▤</span>
                </div>
                <h2>{upcomingDeadlineCount}</h2>
                <p>Deadlines approaching</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Due Today</span>
                  <span className="stat-icon orange">◷</span>
                </div>
                <h2>{dueTodayCount}</h2>
                <p>Applications due today</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Overdue</span>
                  <span className="stat-icon blue">!</span>
                </div>
                <h2>{overdueCount}</h2>
                <p>Past application deadlines</p>
              </div>

            </section>

            {/* OVERVIEW AND REMINDERS */}
            <section className="middle-grid">

              <div className="panel status-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Application Overview</h3>
                    <p>Track your application progress</p>
                  </div>

                  <button className="more-button">•••</button>
                </div>

                <div className="overview-content">

                  <div
                    className="donut-chart"
                    style={{
                      background: totalApplications
                        ? chartBackground
                        : '#e9eaf0',
                    }}
                  >
                    <div className="donut-center">
                      <strong>{totalApplications}</strong>
                      <span>Total</span>
                    </div>
                  </div>

                  <div className="legend">
                    <div>
  <i className="dot saved-dot"></i>
  <span>Saved</span>
  <strong>{savedCount}</strong>
</div>

                    <div>
                      <i className="dot applied-dot"></i>
                      <span>Applied</span>
                      <strong>{appliedCount}</strong>
                    </div>

                    <div>
                      <i className="dot interview-dot"></i>
                      <span>Interview</span>
                      <strong>{interviewCount}</strong>
                    </div>

                    <div>
                      <i className="dot offer-dot"></i>
                      <span>Offers</span>
                      <strong>{offerCount}</strong>
                    </div>

                    <div>
                      <i className="dot review-dot"></i>
                      <span>Under Review</span>
                      <strong>{underReviewCount}</strong>
                    </div>

                    <div>
                      <i className="dot rejected-dot"></i>
                      <span>Rejected</span>
                      <strong>{rejectedCount}</strong>
                    </div>

                  </div>
                </div>
              </div>

              {/* UPCOMING REMINDERS */}
              <div className="panel reminder-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Upcoming Reminders</h3>
                    <p>Stay on top of your schedule</p>
                  </div>

                  <span className="reminder-icon">♧</span>
                </div>

                {upcomingApplications.length === 0 ? (
                  <div className="reminder-item">
                    <div className="reminder-details">
                      <strong>No upcoming deadlines</strong>
                      <span>You're all caught up!</span>
                    </div>
                  </div>
                ) : (
                  upcomingApplications.slice(0, 2).map((application) => {
                    const deadlineDate = new Date(
                      `${application.deadline}T00:00:00`
                    )

                    return (
                      <div
                        className="reminder-item"
                        key={application._id}
                      >
                        <div className="reminder-date">
                          <strong>{deadlineDate.getDate()}</strong>
                          <span>
                            {deadlineDate.toLocaleString('en-US', {
                              month: 'short',
                            }).toUpperCase()}
                          </span>
                        </div>

                        <div className="reminder-details">
                          <strong>{application.company}</strong>
                          <span>{application.role}</span>

                          <small
                            className={`deadline-status ${getDeadlineStatus(
                              application.deadline
                            ).toLowerCase().replace(' ', '-')}`}
                          >
                            {getDeadlineStatus(application.deadline)}
                          </small>
                        </div>
                      </div>
                    )
                  })
                )}

              </div>

            </section>

            {/* RECENT APPLICATIONS */}
            <section className="panel applications-panel">

              <div className="panel-heading applications-heading">
                <div>
                  <h3>Recent Applications</h3>
                  <p>Keep track of your latest job applications</p>
                </div>

                <button
                  className="view-all-button"
                  onClick={() => setActivePage('My Applications')}
                >
                  View all →
                </button>
              </div>

              <div className="table-wrapper">
                <table>

                  <thead>
                    <tr>
                      <th>COMPANY</th>
                      <th>JOB ROLE</th>
                      <th>DATE APPLIED</th>




                      <th>DEADLINE</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="empty-message">
                          Loading applications...
                        </td>
                      </tr>
                    ) : applications.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="empty-message">
                          No applications yet. Click Add Application to get started.
                        </td>
                      </tr>
                    ) : (
                      applications.slice(0, 5).map((application) => (
                        <tr key={application._id}>

                          <td>
                            <div className="company-cell">
                              <div className={`company-logo ${application.color}`}>
                                {application.initials}
                              </div>

                              <strong>{application.company}</strong>
                            </div>
                          </td>

                          <td>{application.role}</td>

                          <td>{formatDate(application.date)}</td>

                          <td>
                            {application.deadline ? (
                              <div>
                                <div>{formatDate(application.deadline)}</div>

                                <small
                                  className={`deadline-status ${getDeadlineStatus(
                                    application.deadline
                                  ).toLowerCase().replace(' ', '-')}`}
                                >
                                  {getDeadlineStatus(application.deadline)}
                                </small>
                              </div>
                            ) : (
                              '-'
                            )}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${application.status
                                .toLowerCase()
                                .replace(' ', '-')}`}
                            >
                              {application.status}
                            </span>
                          </td>

                          <td>
                            <div className="action-buttons">

                              <button
                                className="edit-button"
                                onClick={() => handleEdit(application)}
                                title="Edit application"
                              >
                                ✎ Edit
                              </button>

                              <button
                                className="delete-button"
                                onClick={() => handleDelete(application._id)}
                                title="Delete application"
                              >
                                × Delete
                              </button>

                            </div>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>

                </table>
              </div>
            </section>

            <footer className="dashboard-footer">
              Made for your next opportunity <span>✦</span>
            </footer>

          </div>

        )}

      </main>

      {/* ADD / EDIT APPLICATION MODAL */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) resetForm()
          }}
        >
          <div className="application-modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingId !== null
                    ? 'Edit Application'
                    : 'Add New Application'}
                </h2>

                <p>
                  {editingId !== null
                    ? 'Update your application details.'
                    : 'Keep track of your next opportunity.'}
                </p>
              </div>

              <button
                type="button"
                className="close-modal"
                onClick={resetForm}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            
<form onSubmit={handleSubmit}>

  <div className="form-group">
    <label htmlFor="company">Company Name</label>
    <input
      id="company"
      type="text"
      name="company"
      placeholder="e.g. Google"
      value={formData.company}
      onChange={handleInputChange}
      required
    />
  </div>

  <div className="form-group">
    <label htmlFor="role">Job Role</label>
    <input
      id="role"
      type="text"
      name="role"
      placeholder="e.g. Software Engineering Intern"
      value={formData.role}
      onChange={handleInputChange}
      required
    />
  </div>

  <div className="form-group">
    <label htmlFor="applicationLink">Opportunity Link</label>
    <input
      id="applicationLink"
      type="url"
      name="applicationLink"
      placeholder="https://company.com/careers"
      value={formData.applicationLink}
      onChange={handleInputChange}
    />
  </div>

  <div className="form-group">
    <label htmlFor="source">Source</label>
    <select
      id="source"
      name="source"
      value={formData.source}
      onChange={handleInputChange}
    >
      <option value="">Select source</option>
      <option value="LinkedIn">LinkedIn</option>
      <option value="Naukri">Naukri</option>
      <option value="Company Website">Company Website</option>
      <option value="Internshala">Internshala</option>
      <option value="Wellfound">Wellfound</option>
      <option value="Referral">Referral</option>
      <option value="College">College</option>
      <option value="Other">Other</option>
    </select>
  </div>

  <div className="form-group">
    <label htmlFor="date">Application Date (Optional)</label>
    <input
      id="date"
      type="date"
      name="date"
      value={formData.date}
      onChange={handleInputChange}
    />
  </div>

  <div className="form-group">
    <label htmlFor="deadline">Application Deadline</label>
    <input
      id="deadline"
      type="date"
      name="deadline"
      value={formData.deadline}
      onChange={handleInputChange}
    />
  </div>

  <div className="form-group">
    <label htmlFor="status">Opportunity Status</label>
    <select
      id="status"
      name="status"
      value={formData.status}
      onChange={handleInputChange}
    >
      <option value="Saved">Saved</option>
      <option value="Applied">Applied</option>
      <option value="Interview">Interview</option>
      <option value="Under Review">Under Review</option>
      <option value="Rejected">Rejected</option>
      <option value="Offer">Offer</option>
    </select>
  </div>

  <div className="form-group">
    <label htmlFor="resumeId">Select Resume</label>
    <select
      id="resumeId"
      name="resumeId"
      value={formData.resumeId}
      onChange={handleInputChange}
    >
      <option value="">No resume selected</option>

      {resumes.map((resume) => (
        <option key={resume._id} value={resume._id}>
          {resume.name}
        </option>
      ))}
    </select>

    {resumes.length === 0 && (
      <small>
        No resumes available. Upload a resume in Resume Library first.
      </small>
    )}
  </div>

  <div className="form-group">
    <label htmlFor="notes">Notes</label>
    <textarea
      id="notes"
      name="notes"
      placeholder="Add eligibility criteria, skills required, reminders, or other details..."
      value={formData.notes}
      onChange={handleInputChange}
      rows="3"
    />
  </div>

  <div className="modal-actions">
    <button
      type="button"
      className="cancel-button"
      onClick={resetForm}
    >
      Cancel
    </button>

    <button type="submit" className="save-button">
      {editingId !== null
        ? 'Update Opportunity'
        : 'Save Opportunity'}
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
