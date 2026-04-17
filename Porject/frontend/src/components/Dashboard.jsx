import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Users, CheckCircle, Activity, BarChart2, Download, Book, Plus, Moon, Sun, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, LineChart, Line, ReferenceLine } from 'recharts';
import api from '../api/axios';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [adminData, setAdminData] = useState([]);
  const [facultyData, setFacultyData] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview');

  // Modals / Modes
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [studentForm, setStudentForm] = useState({ name: '', email: '', password: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  
  const [isMarkMode, setIsMarkMode] = useState(false);
  const [markDate, setMarkDate] = useState(new Date().toISOString().split('T')[0]);
  const [markTimeSlot, setMarkTimeSlot] = useState('09:00 - 10:00');
  const [attendanceDraft, setAttendanceDraft] = useState({}); // { studentId: 'present' | 'absent' }

  const timeSlots = [
    "08:00 - 09:00", "09:00 - 10:00", "10:00 - 11:00", 
    "11:00 - 12:00", "12:00 - 13:00", "14:00 - 15:00", 
    "15:00 - 16:00", "16:00 - 17:00"
  ];

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      if (user?.role === 'student') {
        fetchStudentStats();
        fetchStudentAttendance();
      } else if (user?.role === 'main_admin' || user?.role === 'faculty') {
        fetchAdminStats();
      }
    }
  }, [user, selectedSubject]);

  useEffect(() => {
    if (user?.role === 'main_admin') {
      fetchFaculty();
    }
  }, [user]);

  useEffect(() => {
    if (isMarkMode && markDate && selectedSubject && adminData.length > 0) {
      const fetchDateAttendance = async () => {
        try {
          const res = await api.get(`/attendance/date/${markDate}?subject=${selectedSubject}&timeSlot=${markTimeSlot}`);
          let draft = {};
          adminData.forEach(item => {
            draft[item.user._id] = 'present'; // Default to present
          });
          res.data.forEach(record => {
            const studentId = record.student?._id || record.student;
            if (studentId && draft[studentId] !== undefined) {
              draft[studentId] = record.status;
            }
          });
          setAttendanceDraft(draft);
        } catch (error) {
          console.error("Error fetching date attendance:", error);
        }
      };
      fetchDateAttendance();
    }
  }, [markDate, markTimeSlot, isMarkMode, selectedSubject, adminData]);

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data);
      if (res.data.length > 0) {
        setSelectedSubject(res.data[0].code);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudentStats = async () => {
    try {
      const res = await api.get(`/stats/student/${user._id || user.id}?subject=${selectedSubject}`);
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudentAttendance = async () => {
    try {
      const res = await api.get(`/attendance/student/${user._id || user.id}?subject=${selectedSubject}`);
      setAttendanceRecords(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const res = await api.get(`/stats/all?subject=${selectedSubject}`);
      setAdminData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFaculty = async () => {
    try {
      const res = await api.get('/auth/faculty');
      setFacultyData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubject = async () => {
    const code = window.prompt("Enter University Subject Code (e.g. CS101):");
    if (!code) return;
    const name = window.prompt("Enter Subject Name (e.g. Intro to Programming):");
    if (!name) return;

    try {
      const res = await api.post('/subjects', { code: code.toUpperCase(), name });
      setSubjects([...subjects, res.data]);
      alert("Subject added successfully");
    } catch (err) {
      alert("Error adding subject");
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', { ...studentForm, role: studentForm.role || 'student' });
      alert("User created successfully!");
      setShowAddStudent(false);
      setStudentForm({ name: '', email: '', password: '', role: 'student' });
      fetchAdminStats();
      if (user?.role === 'main_admin') fetchFaculty();
    } catch (error) {
      alert(error.response?.data?.msg || "Error creating student");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return alert("New passwords do not match!");
    }
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      alert(res.data.msg);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      alert(error.response?.data?.msg || "Error changing password");
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to remove this student?")) return;
    try {
      await api.delete(`/auth/student/${id}`);
      fetchAdminStats();
      alert("Student removed successfully");
    } catch (err) {
      alert("Error removing student");
    }
  };

  const handleDeleteFaculty = async (id) => {
    if (!window.confirm("Are you sure you want to remove this faculty member?")) return;
    try {
      await api.delete(`/auth/student/${id}`);
      fetchFaculty();
      alert("Faculty removed successfully");
    } catch (err) {
      alert("Error removing faculty");
    }
  };

  const handleDeleteSubject = async (code, e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete ${code}?`)) return;
    try {
      await api.delete(`/subjects/${code}`);
      const newSubjects = subjects.filter(s => s.code !== code);
      setSubjects(newSubjects);
      if (selectedSubject === code) {
        setSelectedSubject(newSubjects.length > 0 ? newSubjects[0].code : null);
      }
      alert("Subject removed successfully");
    } catch (err) {
      alert("Error removing subject");
    }
  };

  const startMarkMode = () => {
    setIsMarkMode(true);
    // Draft initialization will be handled by the useEffect above
  };

  const toggleAttendance = (id) => {
    setAttendanceDraft(prev => ({
      ...prev,
      [id]: prev[id] === 'present' ? 'absent' : 'present'
    }));
  };

  const submitBulkAttendance = async () => {
    if (!markDate) return alert("Date is required");
    const records = Object.keys(attendanceDraft).map(studentId => ({
      studentId,
      status: attendanceDraft[studentId]
    }));

    try {
      await api.post('/attendance/mark', { date: markDate, records, subject: selectedSubject, timeSlot: markTimeSlot });
      alert("Attendance Saved for all students!");
      setIsMarkMode(false);
      fetchAdminStats();
    } catch (error) {
      alert("Failed to mark attendance");
    }
  };

  const sortedRecords = [...attendanceRecords].sort((a, b) => new Date(a.date) - new Date(b.date));
  let runningTotal = 0;
  let runningPresent = 0;

  const pointsData = sortedRecords.map(r => {
    runningTotal++;
    if (r.status === 'present') runningPresent++;
    return {
      date: new Date(r.date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}),
      percentage: parseFloat(((runningPresent / runningTotal) * 100).toFixed(1))
    };
  });

  const downloadStudentCSV = () => {
    if (!attendanceRecords || attendanceRecords.length === 0) return alert("No records to download");
    let csvContent = "data:text/csv;charset=utf-8,Date,Time,Subject,Status\n";
    attendanceRecords.forEach(row => {
      const d = new Date(row.date).toLocaleDateString();
      csvContent += `${d},${row.timeSlot || 'N/A'},${row.subject || 'General'},${row.status}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Attendance_${selectedSubject}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAdminCSV = () => {
    if (!adminData || adminData.length === 0) return alert("No students to download");
    let csvContent = "data:text/csv;charset=utf-8,Student Name,Email,Subject,Total Classes,Present,Absent,Percentage\n";
    adminData.forEach(row => {
      csvContent += `${row.user.name},${row.user.email},${selectedSubject},${row.stats.totalClasses},${row.stats.presentClasses},${row.stats.absentClasses},${row.stats.percentage}%\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Overview_${selectedSubject}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Find the nice name currently selected
  const selectedSubjectObj = subjects.find(s => s.code === selectedSubject);
  const displaySubjectName = selectedSubjectObj ? `${selectedSubjectObj.code} - ${selectedSubjectObj.name}` : selectedSubject;

  return (
    <div className="dashboard-layout">
      {/* Modal - Add Student */}
      {showAddStudent && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="glass-panel" style={{ background: 'var(--panel-bg)' }}>
            <h2>Create New User</h2>
            <form onSubmit={handleCreateStudent}>
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" required value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input className="form-control" type="email" required value={studentForm.email} onChange={e => setStudentForm({...studentForm, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Temporary Password</label>
                <input className="form-control" type="password" required value={studentForm.password} onChange={e => setStudentForm({...studentForm, password: e.target.value})} />
              </div>
              {user?.role === 'main_admin' && (
                <div className="form-group">
                  <label>Role</label>
                  <select className="form-control" value={studentForm.role || 'student'} onChange={e => setStudentForm({...studentForm, role: e.target.value})}>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                  </select>
                </div>
              )}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn">Create User</button>
                <button type="button" className="btn-outline" onClick={() => setShowAddStudent(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <nav className="navbar">
        <div className="nav-brand">
          <Activity color="var(--primary-color)" /> KITSW Portal
        </div>
        <div className="nav-links">
          <button 
            onClick={toggleTheme} 
            style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}
            title="Toggle Light/Dark Theme"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <span style={{ fontSize: '0.875rem' }}>Signed in as <strong>{user?.name}</strong> ({user?.role})</span>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <div className="layout-container">
        <aside className="sidebar">
          <div className="sidebar-nav">
            {user?.role === 'student' ? (
              <>
                <div className={`sidebar-link ${activeTab === 'Overview' ? 'active' : ''}`} onClick={() => setActiveTab('Overview')}>Dashboard Overview</div>
                <div className={`sidebar-link ${activeTab === 'Predictor' ? 'active' : ''}`} onClick={() => setActiveTab('Predictor')}>Attendance Predictor</div>
                <div className={`sidebar-link ${activeTab === 'Absent Classes' ? 'active' : ''}`} onClick={() => setActiveTab('Absent Classes')}>Absent Classes</div>
                <div className={`sidebar-link ${activeTab === 'Reports' ? 'active' : ''}`} onClick={() => setActiveTab('Reports')}>Reports</div>
                <div className={`sidebar-link ${activeTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTab('Settings')}>Settings</div>
              </>
            ) : user?.role === 'faculty' ? (
              <>
                <div className={`sidebar-link ${activeTab === 'Overview' ? 'active' : ''}`} onClick={() => setActiveTab('Overview')}>Class Overview</div>
                <div className={`sidebar-link ${activeTab === 'Reports' ? 'active' : ''}`} onClick={() => setActiveTab('Reports')}>Reports</div>
                <div className={`sidebar-link ${activeTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTab('Settings')}>Settings</div>
              </>
            ) : (
              <>
                <div className={`sidebar-link ${activeTab === 'Overview' ? 'active' : ''}`} onClick={() => setActiveTab('Overview')}>Class Overview</div>
                <div className={`sidebar-link ${activeTab === 'Detention List' ? 'active' : ''}`} onClick={() => setActiveTab('Detention List')}>Detention List</div>
                <div className={`sidebar-link ${activeTab === 'Manage Faculty' ? 'active' : ''}`} onClick={() => setActiveTab('Manage Faculty')}>Manage Faculty</div>
                <div className={`sidebar-link ${activeTab === 'Reports' ? 'active' : ''}`} onClick={() => setActiveTab('Reports')}>Reports</div>
                <div className={`sidebar-link ${activeTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTab('Settings')}>Settings</div>
              </>
            )}
          </div>
        </aside>

        <main className="page-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <h2 style={{ margin: 0 }}>{activeTab}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <select className="form-control" style={{ width: 'auto', padding: '0.4rem 2rem 0.4rem 0.75rem' }} value={selectedSubject || ''} onChange={e => setSelectedSubject(e.target.value)}>
                  {subjects.map(s => <option key={s.code} value={s.code}>{s.code} - {s.name}</option>)}
                </select>
                {(user?.role === 'main_admin' || user?.role === 'faculty') && (
                  <>
                    <button onClick={handleAddSubject} className="btn-outline" style={{ padding: '0.4rem', border: 'none' }} title="Add Subject"><Plus size={18}/></button>
                    {selectedSubject && (
                      <button onClick={(e) => handleDeleteSubject(selectedSubject, e)} className="btn-outline" style={{ padding: '0.4rem', border: 'none', color: 'var(--danger)' }} title="Delete Subject"><Trash2 size={18}/></button>
                    )}
                  </>
                )}
              </div>
            </div>
            
            {selectedSubject && user?.role !== 'student' && (
              <div style={{ display: 'flex', gap: '1rem' }}>
                {!isMarkMode && activeTab === 'Overview' && (
                  <>
                    <button className="btn-outline" style={{ width: 'auto'}} onClick={() => setShowAddStudent(true)}>
                      + Add User
                    </button>
                    <button className="btn" style={{ width: 'auto' }} onClick={startMarkMode}>
                      Mark / Edit Attendance
                    </button>
                  </>
                )}
                {isMarkMode && activeTab === 'Overview' && (
                  <>
                     <input 
                       type="date" 
                       className="form-control" 
                       style={{ width: 'auto' }} 
                       value={markDate} 
                       onChange={e => setMarkDate(e.target.value)} 
                     />
                     <select 
                       className="form-control" 
                       style={{ width: 'auto' }} 
                       value={markTimeSlot} 
                       onChange={e => setMarkTimeSlot(e.target.value)}
                     >
                       {timeSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                     </select>
                     <button className="btn-outline" style={{ width: 'auto' }} onClick={() => setIsMarkMode(false)}>
                       Cancel
                     </button>
                     <button className="btn" style={{ width: 'auto', background: 'var(--success)' }} onClick={submitBulkAttendance}>
                       Save Attendance
                     </button>
                  </>
                )}
              </div>
            )}
          </div>

          {activeTab !== 'Settings' ? (
            user?.role === 'student' && stats ? (
              <>
                {activeTab === 'Overview' && (
                <>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-title"><CheckCircle size={16} className="mb-1 text-success"/> Total Present</div>
                    <div className="stat-value text-success">{stats.presentClasses}</div>
                    <div className="stat-desc">Out of {stats.totalClasses} classes</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-title">Current Attendance</div>
                    <div className={`stat-value ${stats.percentage >= 75 ? 'text-success' : 'text-danger'}`}>
                      {stats.percentage}%
                    </div>
                    <div className="stat-desc">Target: 75% minimum requirement</div>
                  </div>
                </div>

                {stats.totalClasses > 0 && (
                  <div className="glass-panel" style={{ padding: '1.5rem', width: '100%', marginTop: '1.5rem' }}>
                    <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Cumulative Attendance Trend</h4>
                    <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={pointsData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--panel-border)" vertical={false} />
                          <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} stroke="var(--text-muted)" fontSize={12} tickFormatter={(val) => `${val}%`} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'var(--panel-bg)', borderColor: 'var(--panel-border)', color: 'var(--text-main)', borderRadius: '0.5rem' }} 
                            labelStyle={{ color: 'var(--text-main)', fontWeight: 'bold' }} 
                            formatter={(value) => [`${value}%`, 'Overall Attendance']}
                          />
                          <ReferenceLine y={75} stroke="var(--danger)" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '75% Target', fill: 'var(--danger)', fontSize: 12, dy: -10 }} />
                          <Line type="monotone" dataKey="percentage" stroke="var(--success)" strokeWidth={3} dot={{ r: 4, fill: 'var(--panel-bg)', stroke: 'var(--success)', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
                </>
              )}

              {activeTab === 'Predictor' && (
                <div className="stat-card" style={{ maxWidth: '600px' }}>
                  <div className="stat-title"><BarChart2 size={16} className="mb-1 text-warning"/> Attendance Predictor</div>
                  <div className="stat-value text-warning" style={{ fontSize: '1.25rem', marginTop: '0.5rem', color: 'var(--text-main)', fontStyle: 'normal' }}>
                    {stats.predictionMessage}
                  </div>
                  <div className="stat-desc">Calculated to maintain a 75% average attendance.</div>
                </div>
              )}

              {activeTab === 'Absent Classes' && (
                <div className="glass-panel" style={{ maxWidth: '100%', padding: '1.5rem' }}>
                  <h3>Absent Classes History</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="attendance-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceRecords.filter(r => r.status === 'absent').map(record => (
                          <tr key={record._id}>
                            <td>{new Date(record.date).toLocaleDateString()}</td>
                            <td>{record.timeSlot}</td>
                            <td>
                              <span className="badge badge-absent">{record.status}</span>
                            </td>
                          </tr>
                        ))}
                        {attendanceRecords.filter(r => r.status === 'absent').length === 0 && (
                          <tr><td colSpan="3" style={{ textAlign: 'center' }}>No absent records found. Great job!</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'Reports' && (
                <div className="glass-panel" style={{ maxWidth: '100%', padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>Full Attendance History</h3>
                    <button className="btn-outline" style={{width: 'auto'}} onClick={downloadStudentCSV}>
                      <Download size={16} className="mr-2" style={{marginRight:'0.5rem'}} /> Download Report
                    </button>
                  </div>
                  <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
                    <table className="attendance-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceRecords.map(record => (
                          <tr key={record._id}>
                            <td>{new Date(record.date).toLocaleDateString()}</td>
                            <td>{record.timeSlot}</td>
                            <td>
                              <span className={`badge ${record.status === 'present' ? 'badge-present' : 'badge-absent'}`}>
                                {record.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {attendanceRecords.length === 0 && (
                          <tr><td colSpan="3" style={{ textAlign: 'center' }}>No attendance records found.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : (user?.role === 'main_admin' || user?.role === 'faculty') ? (
            <>
            {activeTab === 'Overview' && (
              <div className="glass-panel" style={{ maxWidth: '100%', padding: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table className="attendance-table">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Email</th>
                        {!isMarkMode && <th>Current %</th>}
                        {!isMarkMode && <th>Classes Attended</th>}
                        {!isMarkMode && <th style={{ textAlign: 'center' }}>Actions</th>}
                        {isMarkMode && <th style={{ textAlign: 'center' }}>Attendance Status</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {adminData.map(data => (
                        <tr key={data.user._id}>
                          <td style={{ fontWeight: 500 }}>{data.user.name}</td>
                          <td className="text-muted">{data.user.email}</td>
                          
                          {!isMarkMode ? (
                            <>
                              <td className={data.stats.percentage >= 75 ? 'text-success' : 'text-danger'}>
                                {data.stats.percentage}%
                              </td>
                              <td>{data.stats.presentClasses} / {data.stats.totalClasses}</td>
                              <td style={{ textAlign: 'center' }}>
                                <button 
                                  onClick={() => handleDeleteStudent(data.user._id)}
                                  className="btn-outline"
                                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                                >
                                  Remove
                                </button>
                              </td>
                            </>
                          ) : (
                            <td style={{ textAlign: 'center' }}>
                              <button 
                                onClick={() => toggleAttendance(data.user._id)}
                                className={`badge ${attendanceDraft[data.user._id] === 'present' ? 'badge-present' : 'badge-absent'}`}
                                style={{ width: '80px', cursor: 'pointer', padding: '0.5rem' }}
                              >
                                {attendanceDraft[data.user._id]}
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                      {adminData.length === 0 && (
                        <tr><td colSpan="5" style={{ textAlign: 'center' }}>No students found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'Detention List' && user?.role === 'main_admin' && !isMarkMode && (
              <div className="glass-panel" style={{ maxWidth: '100%', padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: 'var(--danger)' }}>Potential Detention List (Below 75%)</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="attendance-table">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Email</th>
                        <th>Current %</th>
                        <th>Classes Attended</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminData.filter(d => d.stats.totalClasses > 0 && d.stats.percentage < 75).map(data => (
                        <tr key={`detention-${data.user._id}`}>
                          <td style={{ fontWeight: 500 }}>{data.user.name}</td>
                          <td className="text-muted">{data.user.email}</td>
                          <td className="text-danger">{data.stats.percentage}%</td>
                          <td>{data.stats.presentClasses} / {data.stats.totalClasses}</td>
                        </tr>
                      ))}
                      {adminData.filter(d => d.stats.totalClasses > 0 && d.stats.percentage < 75).length === 0 && (
                        <tr><td colSpan="4" style={{ textAlign: 'center', fontWeight: 500, color: 'var(--success)' }}>No students currently at risk of detention.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'Manage Faculty' && user?.role === 'main_admin' && !isMarkMode && (
              <div className="glass-panel" style={{ maxWidth: '100%', padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Manage Faculty</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="attendance-table">
                    <thead>
                      <tr>
                        <th>Faculty Name</th>
                        <th>Email</th>
                        <th style={{ textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {facultyData.map(fac => (
                        <tr key={fac._id}>
                          <td style={{ fontWeight: 500 }}>{fac.name}</td>
                          <td className="text-muted">{fac.email}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button 
                              onClick={() => handleDeleteFaculty(fac._id)}
                              className="btn-outline"
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                      {facultyData.length === 0 && (
                        <tr><td colSpan="3" style={{ textAlign: 'center' }}>No faculty found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'Reports' && (
              <div className="glass-panel" style={{ maxWidth: '100%', padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: 0 }}>Class Attendance Report</h3>
                  <button className="btn-outline" style={{width: 'auto'}} onClick={downloadAdminCSV}>
                    <Download size={16} className="mr-2" style={{marginRight:'0.5rem'}} /> Download Export
                  </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="attendance-table">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Email</th>
                        <th>Current %</th>
                        <th>Classes Attended</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminData.map(data => (
                        <tr key={`report-${data.user._id}`}>
                          <td style={{ fontWeight: 500 }}>{data.user.name}</td>
                          <td className="text-muted">{data.user.email}</td>
                          <td className={data.stats.percentage >= 75 ? 'text-success' : 'text-danger'}>
                            {data.stats.percentage}%
                          </td>
                          <td>{data.stats.presentClasses} / {data.stats.totalClasses}</td>
                        </tr>
                      ))}
                      {adminData.length === 0 && (
                        <tr><td colSpan="4" style={{ textAlign: 'center' }}>No data to report.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            </>
          ) : (
            <div>Loading Dashboard... or no subject selected.</div>
          )) : (
            <div className="glass-panel" style={{ maxWidth: '400px', padding: '1.5rem', marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>Change Password</h3>
              <form onSubmit={handleChangePassword}>
                <div className="form-group">
                  <label>Current Password</label>
                  <input className="form-control" type="password" required value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input className="form-control" type="password" required value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input className="form-control" type="password" required value={passwordForm.confirmPassword} onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} />
                </div>
                <button type="submit" className="btn">Update Password</button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
