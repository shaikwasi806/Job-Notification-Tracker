import React, { useState, useEffect } from 'react';
import './App.css';

// Simulated job data generator
const generateJobs = () => {
  const companies = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Adobe', 'Salesforce', 'Oracle', 'IBM'];
  const roles = ['Software Engineer', 'Senior Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer'];
  const locations = ['Bangalore', 'Hyderabad', 'Pune', 'Mumbai', 'Delhi'];
  const skills = ['React', 'Node.js', 'Python', 'Java', 'TypeScript', 'AWS', 'Docker', 'Kubernetes'];

  return Array.from({ length: 15 }, (_, i) => ({
    id: `job-${i + 1}`,
    company: companies[Math.floor(Math.random() * companies.length)],
    role: roles[Math.floor(Math.random() * roles.length)],
    location: locations[Math.floor(Math.random() * locations.length)],
    salary: `₹${Math.floor(Math.random() * 20 + 10)} LPA`,
    experience: `${Math.floor(Math.random() * 5 + 1)}-${Math.floor(Math.random() * 3 + 5)} years`,
    skills: Array.from({ length: 3 }, () => skills[Math.floor(Math.random() * skills.length)]),
    postedDate: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
    matchScore: Math.floor(Math.random() * 40 + 60), // 60-100%
    status: 'new'
  }));
};

function App() {
  const [currentRoute, setCurrentRoute] = useState(window.location.hash || '#/jt/01-setup');
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem('jobPreferences');
    return saved ? JSON.parse(saved) : {
      skills: '',
      minExperience: '',
      maxExperience: '',
      location: '',
      minSalary: ''
    };
  });

  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState(() => {
    const saved = localStorage.getItem('savedJobs');
    return saved ? JSON.parse(saved) : [];
  });

  const [jobStatuses, setJobStatuses] = useState(() => {
    const saved = localStorage.getItem('jobStatuses');
    return saved ? JSON.parse(saved) : {};
  });

  const [statusFilter, setStatusFilter] = useState('all');
  const [showOnlyMatches, setShowOnlyMatches] = useState(false);

  const [digest, setDigest] = useState(() => {
    const saved = localStorage.getItem('dailyDigest');
    if (saved) {
      const parsed = JSON.parse(saved);
      const today = new Date().toDateString();
      if (parsed.date === today) {
        return parsed.jobs;
      }
    }
    return [];
  });

  const [testChecklist, setTestChecklist] = useState(() => {
    const saved = localStorage.getItem('testChecklist');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(window.location.hash || '#/jt/01-setup');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (jobs.length === 0) {
      setJobs(generateJobs());
    }
  }, [jobs.length]);

  useEffect(() => {
    localStorage.setItem('jobPreferences', JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
  }, [savedJobs]);

  useEffect(() => {
    localStorage.setItem('jobStatuses', JSON.stringify(jobStatuses));
  }, [jobStatuses]);

  useEffect(() => {
    localStorage.setItem('testChecklist', JSON.stringify(testChecklist));
  }, [testChecklist]);

  const calculateMatchScore = (job) => {
    let score = 0;
    const userSkills = preferences.skills.toLowerCase().split(',').map(s => s.trim());
    const jobSkills = job.skills.map(s => s.toLowerCase());

    const matchingSkills = userSkills.filter(skill =>
      jobSkills.some(jobSkill => jobSkill.includes(skill) || skill.includes(jobSkill))
    );

    score = Math.round((matchingSkills.length / Math.max(userSkills.length, 1)) * 100);
    return Math.min(score, 100);
  };

  const generateDigest = () => {
    const jobsWithScores = jobs.map(job => ({
      ...job,
      matchScore: calculateMatchScore(job)
    }));

    const topJobs = jobsWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);

    const digestData = {
      date: new Date().toDateString(),
      jobs: topJobs
    };

    localStorage.setItem('dailyDigest', JSON.stringify(digestData));
    setDigest(topJobs);

    showToast(`Daily Digest generated! Top 10 jobs by match score.`);
  };

  const updateJobStatus = (jobId, status) => {
    setJobStatuses(prev => ({
      ...prev,
      [jobId]: status
    }));
    showToast(`Job status updated to "${status}"`);
  };

  const showToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  const getFilteredJobs = () => {
    let filtered = jobs;

    if (showOnlyMatches) {
      filtered = filtered.filter(job => calculateMatchScore(job) >= 70);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(job => (jobStatuses[job.id] || 'new') === statusFilter);
    }

    return filtered;
  };

  const toggleTestItem = (itemKey) => {
    setTestChecklist(prev => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }));
  };

  const resetTestChecklist = () => {
    setTestChecklist({});
    showToast('Test checklist reset!');
  };

  const testItems = [
    { key: 'preferences', label: 'Preferences persist after refresh', tooltip: 'Set preferences, refresh page, check if they remain' },
    { key: 'matchScore', label: 'Match score calculates correctly', tooltip: 'Enter skills in preferences, verify job match scores are accurate' },
    { key: 'toggleMatches', label: '"Show only matches" toggle works', tooltip: 'Toggle the switch and verify only high-match jobs appear' },
    { key: 'saveJob', label: 'Save job persists after refresh', tooltip: 'Save a job, refresh page, check saved jobs list' },
    { key: 'applyTab', label: 'Apply opens in new tab', tooltip: 'Click apply button and verify it opens in new tab' },
    { key: 'statusPersist', label: 'Status update persists after refresh', tooltip: 'Update job status, refresh, verify status remains' },
    { key: 'statusFilter', label: 'Status filter works correctly', tooltip: 'Change status filter and verify jobs are filtered' },
    { key: 'digestTop10', label: 'Digest generates top 10 by score', tooltip: 'Generate digest and verify it shows 10 highest-match jobs' },
    { key: 'digestPersist', label: 'Digest persists for the day', tooltip: 'Generate digest, refresh, verify same digest appears' },
    { key: 'noErrors', label: 'No console errors on main pages', tooltip: 'Navigate through all pages and check browser console' }
  ];

  const passedTests = Object.values(testChecklist).filter(Boolean).length;
  const allTestsPassed = passedTests === testItems.length;

  const renderContent = () => {
    switch (currentRoute) {
      case '#/jt/01-setup':
        return (
          <div className="page">
            <h1>🎯 Step 1: Design System Setup</h1>
            <div className="card">
              <h2>Premium SaaS Design Philosophy</h2>
              <p>✅ Calm, intentional, coherent design established</p>
              <p>✅ Color palette: Off-white background, deep red accents</p>
              <p>✅ Typography: Serif headings, sans-serif body</p>
              <p>✅ Consistent spacing scale (8px, 16px, 24px, 40px, 64px)</p>
            </div>
            <button onClick={() => window.location.hash = '#/jt/02-routes'} className="btn-primary">
              Continue to Routes →
            </button>
          </div>
        );

      case '#/jt/02-routes':
        return (
          <div className="page">
            <h1>🗺️ Step 2: Route Skeleton</h1>
            <div className="card">
              <h2>Application Routes</h2>
              <div className="route-list">
                <div className="route-item">✅ /jt/01-setup - Design System</div>
                <div className="route-item">✅ /jt/02-routes - Route Overview</div>
                <div className="route-item">✅ /jt/03-problem - Problem Statement</div>
                <div className="route-item">✅ /jt/04-market - Market Research</div>
                <div className="route-item">✅ /jt/05-architecture - Architecture & Preferences</div>
                <div className="route-item">✅ /jt/06-digest - Daily Digest</div>
                <div className="route-item">✅ /jt/07-test - Test Checklist</div>
                <div className="route-item">✅ /jt/08-ship - Ship & Deploy</div>
              </div>
            </div>
            <button onClick={() => window.location.hash = '#/jt/03-problem'} className="btn-primary">
              Continue to Problem Statement →
            </button>
          </div>
        );

      case '#/jt/03-problem':
        return (
          <div className="page">
            <h1>⚡ Step 3: Problem Statement</h1>
            <div className="card">
              <h2>The Challenge</h2>
              <p className="problem-text">
                Job seekers receive <strong>hundreds of notifications</strong> daily across platforms (LinkedIn, Naukri, Indeed).
                <br /><br />
                <strong>Problems:</strong>
              </p>
              <ul className="problem-list">
                <li>Notification fatigue and overwhelm</li>
                <li>Missing relevant opportunities in the noise</li>
                <li>No intelligent matching or filtering</li>
                <li>Manual tracking across multiple platforms</li>
              </ul>

              <h2 style={{ marginTop: '40px' }}>Our Solution</h2>
              <p className="solution-text">
                An intelligent <strong>Job Notification Tracker</strong> that:
              </p>
              <ul className="solution-list">
                <li>✨ Aggregates all notifications in one place</li>
                <li>🎯 Matches jobs to your preferences intelligently</li>
                <li>📊 Generates daily digest of top opportunities</li>
                <li>🔔 Tracks application status and progress</li>
              </ul>
            </div>
            <button onClick={() => window.location.hash = '#/jt/04-market'} className="btn-primary">
              Continue to Market Research →
            </button>
          </div>
        );

      case '#/jt/04-market':
        return (
          <div className="page">
            <h1>📊 Step 4: Market Research & Data</h1>
            <div className="card">
              <h2>Sample Job Postings</h2>
              <p>Generated {jobs.length} realistic job postings with:</p>
              <ul>
                <li>Company names (Google, Microsoft, Amazon...)</li>
                <li>Role titles (Software Engineer, Frontend Developer...)</li>
                <li>Locations (Bangalore, Hyderabad, Pune...)</li>
                <li>Skills (React, Node.js, Python, AWS...)</li>
                <li>Salary ranges and experience requirements</li>
              </ul>

              <div className="job-preview">
                {jobs.slice(0, 3).map(job => (
                  <div key={job.id} className="job-card-mini">
                    <h3>{job.role}</h3>
                    <p><strong>{job.company}</strong> • {job.location}</p>
                    <p>{job.salary} • {job.experience}</p>
                    <p className="skills-mini">{job.skills.join(', ')}</p>
                  </div>
                ))}
              </div>
            </div>
            <button onClick={() => window.location.hash = '#/jt/05-architecture'} className="btn-primary">
              Continue to Architecture →
            </button>
          </div>
        );

      case '#/jt/05-architecture':
        return (
          <div className="page">
            <h1>🏗️ Step 5: Architecture & Preferences</h1>

            <div className="card">
              <h2>Set Your Preferences</h2>
              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input
                  type="text"
                  value={preferences.skills}
                  onChange={(e) => setPreferences({ ...preferences, skills: e.target.value })}
                  placeholder="e.g., React, Node.js, Python"
                  className="input-field"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Min Experience (years)</label>
                  <input
                    type="number"
                    value={preferences.minExperience}
                    onChange={(e) => setPreferences({ ...preferences, minExperience: e.target.value })}
                    placeholder="e.g., 2"
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label>Max Experience (years)</label>
                  <input
                    type="number"
                    value={preferences.maxExperience}
                    onChange={(e) => setPreferences({ ...preferences, maxExperience: e.target.value })}
                    placeholder="e.g., 5"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Preferred Location</label>
                <input
                  type="text"
                  value={preferences.location}
                  onChange={(e) => setPreferences({ ...preferences, location: e.target.value })}
                  placeholder="e.g., Bangalore"
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Minimum Salary (LPA)</label>
                <input
                  type="number"
                  value={preferences.minSalary}
                  onChange={(e) => setPreferences({ ...preferences, minSalary: e.target.value })}
                  placeholder="e.g., 10"
                  className="input-field"
                />
              </div>

              <p className="info-text">✅ Preferences are automatically saved to localStorage</p>
            </div>

            <div className="card">
              <h2>Job Dashboard</h2>

              <div className="controls">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={showOnlyMatches}
                    onChange={(e) => setShowOnlyMatches(e.target.checked)}
                  />
                  <span>Show only high matches (≥70%)</span>
                </label>

                <div className="filter-group">
                  <label>Status Filter:</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="select-field"
                  >
                    <option value="all">All</option>
                    <option value="new">New</option>
                    <option value="applied">Applied</option>
                    <option value="interviewing">Interviewing</option>
                    <option value="rejected">Rejected</option>
                    <option value="accepted">Accepted</option>
                  </select>
                </div>
              </div>

              <div className="job-list">
                {getFilteredJobs().map(job => {
                  const score = calculateMatchScore(job);
                  const status = jobStatuses[job.id] || 'new';
                  const isSaved = savedJobs.includes(job.id);

                  return (
                    <div key={job.id} className="job-card">
                      <div className="job-header">
                        <div>
                          <h3>{job.role}</h3>
                          <p className="company">{job.company} • {job.location}</p>
                        </div>
                        <div className={`match-badge ${score >= 80 ? 'high' : score >= 60 ? 'medium' : 'low'}`}>
                          {score}% match
                        </div>
                      </div>

                      <p className="job-details">{job.salary} • {job.experience}</p>
                      <p className="skills">Skills: {job.skills.join(', ')}</p>
                      <p className="posted">Posted: {job.postedDate}</p>

                      <div className="job-actions">
                        <button
                          onClick={() => {
                            if (isSaved) {
                              setSavedJobs(savedJobs.filter(id => id !== job.id));
                              showToast('Job removed from saved');
                            } else {
                              setSavedJobs([...savedJobs, job.id]);
                              showToast('Job saved!');
                            }
                          }}
                          className={isSaved ? 'btn-secondary' : 'btn-outline'}
                        >
                          {isSaved ? '❤️ Saved' : '🤍 Save'}
                        </button>

                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(job.company + ' ' + job.role + ' careers')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                        >
                          Apply →
                        </a>

                        <select
                          value={status}
                          onChange={(e) => updateJobStatus(job.id, e.target.value)}
                          className="status-select"
                        >
                          <option value="new">New</option>
                          <option value="applied">Applied</option>
                          <option value="interviewing">Interviewing</option>
                          <option value="rejected">Rejected</option>
                          <option value="accepted">Accepted</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={() => window.location.hash = '#/jt/06-digest'} className="btn-primary">
              Continue to Daily Digest →
            </button>
          </div>
        );

      case '#/jt/06-digest':
        return (
          <div className="page">
            <h1>📬 Step 6: Daily Digest</h1>

            <div className="card">
              <h2>Generate Daily Digest</h2>
              <p>Get the top 10 jobs matched to your preferences, delivered once per day.</p>
              <button onClick={generateDigest} className="btn-primary">
                Generate Today's Digest 🎯
              </button>

              {digest.length > 0 && (
                <div className="digest-info">
                  <p>✅ Digest generated and persisted for today</p>
                  <p className="info-text">Refresh the page - your digest will still be here!</p>
                </div>
              )}
            </div>

            {digest.length > 0 && (
              <div className="card">
                <h2>Top 10 Matched Jobs</h2>
                <div className="digest-list">
                  {digest.map((job, index) => (
                    <div key={job.id} className="digest-item">
                      <div className="digest-rank">#{index + 1}</div>
                      <div className="digest-content">
                        <h3>{job.role}</h3>
                        <p>{job.company} • {job.location}</p>
                        <p className="skills-mini">{job.skills.join(', ')}</p>
                      </div>
                      <div className={`match-badge ${job.matchScore >= 80 ? 'high' : 'medium'}`}>
                        {job.matchScore}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Object.keys(jobStatuses).length > 0 && (
              <div className="card">
                <h2>Recent Status Updates</h2>
                <div className="status-updates">
                  {Object.entries(jobStatuses).slice(0, 5).map(([jobId, status]) => {
                    const job = jobs.find(j => j.id === jobId);
                    if (!job) return null;
                    return (
                      <div key={jobId} className="status-update-item">
                        <div>
                          <strong>{job.role}</strong> at {job.company}
                        </div>
                        <div className={`status-badge status-${status}`}>
                          {status}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <button onClick={() => window.location.hash = '#/jt/07-test'} className="btn-primary">
              Continue to Test Checklist →
            </button>
          </div>
        );

      case '#/jt/07-test':
        return (
          <div className="page">
            <h1>✅ Step 7: Test Checklist</h1>

            <div className="card">
              <div className="test-summary">
                <h2>Tests Passed: {passedTests} / {testItems.length}</h2>
                {!allTestsPassed && (
                  <div className="warning-banner">
                    ⚠️ Resolve all issues before shipping.
                  </div>
                )}
                {allTestsPassed && (
                  <div className="success-banner">
                    🎉 All tests passed! Ready to ship.
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <h2>Test Items</h2>
              <div className="checklist">
                {testItems.map(item => (
                  <div key={item.key} className="checklist-item">
                    <label className="checklist-label">
                      <input
                        type="checkbox"
                        checked={testChecklist[item.key] || false}
                        onChange={() => toggleTestItem(item.key)}
                        className="checklist-checkbox"
                      />
                      <span className="checklist-text">{item.label}</span>
                    </label>
                    <div className="tooltip-wrapper">
                      <span className="tooltip-icon">?</span>
                      <div className="tooltip-content">{item.tooltip}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={resetTestChecklist} className="btn-outline" style={{ marginTop: '24px' }}>
                Reset Test Status
              </button>
            </div>

            <button
              onClick={() => window.location.hash = '#/jt/08-ship'}
              className="btn-primary"
            >
              Continue to Ship →
            </button>
          </div>
        );

      case '#/jt/08-ship':
        if (!allTestsPassed) {
          return (
            <div className="page">
              <h1>🚢 Step 8: Ship & Deploy</h1>

              <div className="card locked-card">
                <div className="lock-icon">🔒</div>
                <h2>Ship Route Locked</h2>
                <p className="lock-message">
                  You must complete all test checklist items before shipping.
                </p>
                <p className="lock-status">
                  Tests Passed: {passedTests} / {testItems.length}
                </p>
                <button
                  onClick={() => window.location.hash = '#/jt/07-test'}
                  className="btn-primary"
                >
                  ← Back to Test Checklist
                </button>
              </div>
            </div>
          );
        }

        return (
          <div className="page">
            <h1>🚢 Step 8: Ship & Deploy</h1>

            <div className="card success-card">
              <div className="success-icon">🎉</div>
              <h2>Ready to Ship!</h2>
              <p>All tests have passed. Your Job Notification Tracker is ready for deployment.</p>

              <div className="ship-checklist">
                <h3>Pre-deployment Checklist:</h3>
                <ul>
                  <li>✅ All test items verified</li>
                  <li>✅ Preferences persistence working</li>
                  <li>✅ Match scoring accurate</li>
                  <li>✅ Status tracking functional</li>
                  <li>✅ Daily digest generating correctly</li>
                  <li>✅ No console errors</li>
                </ul>
              </div>

              <div className="ship-actions">
                <button className="btn-primary btn-large">
                  🚀 Deploy to Production
                </button>
                <button
                  onClick={() => window.location.hash = '#/jt/05-architecture'}
                  className="btn-secondary"
                >
                  View Dashboard
                </button>
              </div>
            </div>

            <div className="card">
              <h2>Application Summary</h2>
              <div className="summary-grid">
                <div className="summary-item">
                  <div className="summary-value">{jobs.length}</div>
                  <div className="summary-label">Total Jobs</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{savedJobs.length}</div>
                  <div className="summary-label">Saved Jobs</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{Object.keys(jobStatuses).length}</div>
                  <div className="summary-label">Tracked Applications</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{digest.length}</div>
                  <div className="summary-label">Digest Items</div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="page">
            <h1>404 - Page Not Found</h1>
            <button onClick={() => window.location.hash = '#/jt/01-setup'} className="btn-primary">
              Go to Home
            </button>
          </div>
        );
    }
  };

  return (
    <div className="App">
      <nav className="navbar">
        <div className="nav-brand">
          <h1>💼 Job Notification Tracker</h1>
        </div>
        <div className="nav-links">
          <a href="#/jt/01-setup" className={currentRoute === '#/jt/01-setup' ? 'active' : ''}>Setup</a>
          <a href="#/jt/02-routes" className={currentRoute === '#/jt/02-routes' ? 'active' : ''}>Routes</a>
          <a href="#/jt/03-problem" className={currentRoute === '#/jt/03-problem' ? 'active' : ''}>Problem</a>
          <a href="#/jt/04-market" className={currentRoute === '#/jt/04-market' ? 'active' : ''}>Market</a>
          <a href="#/jt/05-architecture" className={currentRoute === '#/jt/05-architecture' ? 'active' : ''}>Dashboard</a>
          <a href="#/jt/06-digest" className={currentRoute === '#/jt/06-digest' ? 'active' : ''}>Digest</a>
          <a href="#/jt/07-test" className={currentRoute === '#/jt/07-test' ? 'active' : ''}>
            Test {allTestsPassed && '✓'}
          </a>
          <a href="#/jt/08-ship" className={currentRoute === '#/jt/08-ship' ? 'active' : ''}>
            Ship {allTestsPassed ? '✓' : '🔒'}
          </a>
        </div>
      </nav>

      <main className="main-content">
        {renderContent()}
      </main>

      <footer className="footer">
        <p>© 2026 Job Notification Tracker - Built with React</p>
      </footer>
    </div>
  );
}

export default App;
