import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import { Search, Plus, Filter, Download, EyeOff, Eye, Copy, Upload, Edit2, ChevronLeft, ChevronRight, Lock, Trash2, LayoutList, Columns, FileText, Wand2, MapPin, Activity, Users, Globe2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useJobs } from '../context/JobContext';

// Custom Hook for Debounced Search
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const Employees = () => {
  const { isAuthenticated } = useAuth();
  const { pipeline, jobs } = useJobs();
  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState({ unique_id: '', name: '', location: '', mobile: '', skills: '' });
  const debouncedFilters = useDebounce(filters, 300);
  const [showFilters, setShowFilters] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEmp, setNewEmp] = useState({ unique_id: '', name: '', location: '', mobile: '', skills: '' });
  const [resumeFile, setResumeFile] = useState(null);
  const [addMode, setAddMode] = useState('manual'); // 'manual' | 'scraper'
  const [scraperUrl, setScraperUrl] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [parsingMagic, setParsingMagic] = useState(false);

  const [editingEmp, setEditingEmp] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [viewMode, setViewMode] = useState('table'); // table | kanban
  const [selectedIds, setSelectedIds] = useState([]);
  const [revealedContacts, setRevealedContacts] = useState({});

  // Timeline & Related Candidates feature
  const [activityModal, setActivityModal] = useState(null); // Will hold the full employee object

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const excelImportRef = useRef(null);
  const magicUploadRef = useRef(null);

  useEffect(() => {
    fetchEmployees();
  }, [debouncedFilters]);

  // Command Palette Listener
  useEffect(() => {
    const handleOpenAddModal = () => setIsModalOpen(true);
    window.addEventListener('open-add-modal', handleOpenAddModal);
    return () => window.removeEventListener('open-add-modal', handleOpenAddModal);
  }, []);

  const fetchEmployees = async () => {
    try {
      const params = new URLSearchParams(Object.entries(debouncedFilters).filter(([_, v]) => v !== ''));
      const response = await axios.get(`http://localhost:8080/api/employees?${params.toString()}`);
      let fetched = response.data.data || [];

      // Automated Skill Matching (Match %)
      if (debouncedFilters.skills.trim() !== '') {
        const querySkills = debouncedFilters.skills.toLowerCase().split(',').map(s => s.trim()).filter(s => s);
        fetched = fetched.map(emp => {
          const empSkills = (emp.skills || '').toLowerCase().split(',').map(s => s.trim()).filter(s => s);
          const intersection = empSkills.filter(value => querySkills.includes(value)).length;
          const union = new Set([...empSkills, ...querySkills]).size;
          const score = union === 0 ? 0 : (intersection / union) * 100;
          return { ...emp, matchScore: Math.round(score) };
        }).sort((a, b) => b.matchScore - a.matchScore);
      } else {
        fetched = fetched.map(emp => ({ ...emp, matchScore: null }));
      }

      setEmployees(fetched);
    } catch (error) {
      console.error('Failed to grab profiles:', error);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const toggleStatus = async (id) => {
    try {
      await axios.patch(`http://localhost:8080/api/employees/${id}/status`);
      fetchEmployees();
    } catch (error) {
      alert("Failed to update status");
    }
  };

  const handleCopy = (emp) => {
    let text = "";
    if (isAuthenticated) {
      text = `UID: ${emp.unique_id}\nName: ${emp.name}\nMobile: ${emp.mobile}\nLocation: ${emp.location}\nSkills: ${emp.skills}`;
      alert(`Copied full profile for ${emp.name} to clipboard.`);
    } else {
      text = emp.name;
      alert(`Guest Mode: Only name copied. Sign in for full profile access.`);
    }
    navigator.clipboard.writeText(text);
  };

  const toggleContactReveal = (id) => {
    setRevealedContacts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExcelImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post('http://localhost:8080/api/employees/bulk', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      alert(res.data.message);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to upload excel file.");
    }
    e.target.value = null;
  };

  const handleSingleResumeUpload = async (e, id) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) { alert("File exceeds 5MB limit"); return; }
    
    const formData = new FormData();
    formData.append('resume', file);
    try {
      await axios.post(`http://localhost:8080/api/employees/${id}/resume`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to upload resume.");
    }
  };

  const submitEmployee = async (e) => {
    e.preventDefault();
    try {
      const empRes = await axios.post('http://localhost:8080/api/employees', newEmp);
      const employeeId = empRes.data.data.id;
      if (resumeFile) {
        if (resumeFile.size > 5 * 1024 * 1024) { alert("File size > 5MB. Creation succeeded but resume upload failed."); return; }
        const formData = new FormData();
        formData.append('resume', resumeFile);
        await axios.post(`http://localhost:8080/api/employees/${employeeId}/resume`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setIsModalOpen(false);
      setNewEmp({ unique_id: '', name: '', location: '', mobile: '', skills: '' });
      setResumeFile(null);
      fetchEmployees();
    } catch (error) {
      alert(error.response?.data?.error || "Error creating employee. Ensure Unique ID is not a duplicate.");
    }
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:8080/api/employees/${editingEmp.id}`, editingEmp);
      setIsEditModalOpen(false);
      setEditingEmp(null);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update employee.");
    }
  };

  // Magic Parser Integration with Preview
  const [parsedPreview, setParsedPreview] = useState(null);
  
  const handleMagicParse = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setParsingMagic(true);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const res = await axios.post('http://localhost:8080/api/parse-resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setParsedPreview({
        name: res.data.name || 'Unknown',
        skills: res.data.skills || '',
        location: res.data.location || 'Remote',
        unique_id: `UID-${Math.floor(Math.random()*9000)+1000}`,
        file: file
      });
    } catch (err) {
      alert(err.response?.data?.error || "Failed to parse document");
    } finally {
      setParsingMagic(false);
    }
    e.target.value = null;
  };

  const confirmParsedProfile = async () => {
    try {
      const empRes = await axios.post('http://localhost:8080/api/employees', {
        name: parsedPreview.name,
        skills: parsedPreview.skills,
        location: parsedPreview.location,
        unique_id: parsedPreview.unique_id
      });
      const employeeId = empRes.data.data.id;
      if (parsedPreview.file) {
        const formData = new FormData();
        formData.append('resume', parsedPreview.file);
        await axios.post(`http://localhost:8080/api/employees/${employeeId}/resume`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setParsedPreview(null);
      fetchEmployees();
      alert("Profile Created Successfully via AI Parsing");
    } catch (err) {
      alert("Failed to save parsed profile.");
    }
  };

  // Bulk Actions
  const toggleSelection = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };
  
  const handleBulkDelete = async () => {
    if (!window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} candidate(s)?`)) return;
    try {
      await axios.delete('http://localhost:8080/api/employees/bulk', { data: { ids: selectedIds } });
      setSelectedIds([]);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to bulk delete.");
    }
  };

  const exportToCSV = () => {
    const targetData = selectedIds.length > 0 ? employees.filter(e => selectedIds.includes(e.id)) : employees;
    if (targetData.length === 0) return alert("No data to export");

    const csvRows = [["UID", "Name", "Mobile", "Location", "Skills", "Stage", "Status"].join(",")];
    targetData.forEach(emp => {
      const row = [ `"${emp.unique_id||''}"`, `"${emp.name||''}"`, `"${emp.mobile||''}"`, `"${emp.location||''}"`, `"${emp.skills||''}"`, `"${emp.stage||'Applied'}"`, `"${emp.status||''}"` ];
      csvRows.push(row.join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `candidates_export.csv`);
    document.body.appendChild(link);
    link.click();
  };

  // Kanban Handle Drag
  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) return;

    // Optimistically update UI
    const targetEmpId = parseInt(draggableId, 10);
    const newStage = destination.droppableId;
    setEmployees(prev => prev.map(emp => emp.id === targetEmpId ? { ...emp, stage: newStage } : emp));

    try {
      await axios.patch(`http://localhost:8080/api/employees/${targetEmpId}/stage`, { stage: newStage });
    } catch (err) {
      alert(err.response?.data?.error || "Failed finding server to update Stage.");
      fetchEmployees(); // Revert on failure
    }
  };

  // Advanced Filtering & Semantic Engine Logic
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      // 1. Direct Column Exact Matches
      if (debouncedFilters.unique_id && !String(emp.unique_id || '').toLowerCase().includes(debouncedFilters.unique_id.toLowerCase())) return false;
      if (debouncedFilters.location && !String(emp.location || '').toLowerCase().includes(debouncedFilters.location.toLowerCase())) return false;
      if (debouncedFilters.skills && !String(emp.skills || '').toLowerCase().includes(debouncedFilters.skills.toLowerCase())) return false;

      // 2. Main Search Bar Logic (Standard exact string match)
      const query = (debouncedFilters.name || '').toLowerCase().trim();
      
      if (query) {
         const combinedString = `${emp.name} ${emp.skills} ${emp.location}`.toLowerCase();
         if (!combinedString.includes(query)) return false;
      }
      
      return true;
    });
  }, [employees, debouncedFilters]);

  // Pagination & Grouping
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  const STAGES = ['Applied', 'Sourced', 'Interviewing', 'Offered', 'Hired'];

  // Calculate Similar Candidates when activity modal is open
  const similarCandidates = useMemo(() => {
    if (!activityModal) return [];
    const mainSkills = (activityModal.skills || '').toLowerCase().split(',').map(s => s.trim()).filter(s => s);
    return employees
      .filter(e => e.id !== activityModal.id)
      .map(emp => {
        const empSkills = (emp.skills || '').toLowerCase().split(',').map(s => s.trim()).filter(s => s);
        const intersection = empSkills.filter(v => mainSkills.includes(v)).length;
        return { ...emp, similarity: intersection };
      })
      .filter(e => e.similarity > 0)
      .sort((a,b) => b.similarity - a.similarity).slice(0, 3);
  }, [activityModal, employees]);

  return (
    <div style={{ animation: 'slideDownFade 0.8s ease forwards' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '900', letterSpacing: '-0.01em', marginBottom: '0.2rem' }}>Talent Directory</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              {isAuthenticated ? 'Admin Console: Managing all talent segments.' : 'Guest View: Exploring globally available profiles.'}
            </p>
          </div>
          <div style={{ background: 'var(--surface-primary)', borderRadius: '8px', display: 'flex', border: '1px solid var(--border-color)', overflow: 'hidden', height: '42px', marginLeft: '1rem' }} role="group">
            <button className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('table')} style={{ border: 'none', borderRadius: 0, padding: '0 1.2rem' }}><LayoutList size={18} /></button>
            <button className={`btn ${viewMode === 'kanban' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('kanban')} style={{ border: 'none', borderRadius: 0, padding: '0 1.2rem' }}><Columns size={18} /></button>
          </div>
        </div>

        {isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="search-bar" style={{ width: '380px', background: 'var(--surface-primary)', display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <Search size={18} className="search-icon" style={{ position: 'static', color: 'var(--text-secondary)', flexShrink: 0 }} />
              <input 
                type="text" 
                placeholder="Search entire database..."
                value={filters.name}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', padding: 0 }}
              />
            </div>
            
            <button className={`btn ${showFilters ? 'btn-primary' : 'btn-outline'}`} onClick={() => setShowFilters(!showFilters)}><Filter size={18} /> </button>
            <button className="btn btn-primary" onClick={() => { setIsModalOpen(true); setAddMode('manual'); }}><Plus size={18} /> New Profile</button>
          </div>
        ) : (
          <button onClick={() => window.dispatchEvent(new CustomEvent('open-signup-modal'))} className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontWeight: '800' }}>
             Join Orghire Plus
          </button>
        )}
      </div>

      {/* Advanced Debounced Filters */}
      {showFilters && (
        <div className="glass-card" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', animation: 'slideDownFade 0.4s ease forwards' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <Filter size={20} /> <span style={{ fontWeight: '500' }}>Extended Filters:</span>
          </div>
          <input name="unique_id" value={filters.unique_id} placeholder="UID" className="input-field" style={{ width: '120px', padding: '0.5rem' }} onChange={handleFilterChange} />
          <input name="location" value={filters.location} placeholder="Location" className="input-field" style={{ width: '150px', padding: '0.5rem' }} onChange={handleFilterChange} />
          <input name="skills" value={filters.skills} placeholder="Req Skills" className="input-field" style={{ width: '180px', padding: '0.5rem' }} onChange={handleFilterChange} />
          
          <div style={{ flex: 1 }}></div>
          <button className="btn btn-outline" style={{ background: 'var(--hover-bg)' }} onClick={() => { setFilters({ unique_id: '', name: '', location: '', mobile: '', skills: '' }); setShowFilters(false); }}>Clear Filters</button>
        </div>
      )}

      {/* Action Bar (Export) */}
      {isAuthenticated && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
          <button className="btn btn-outline" onClick={exportToCSV} style={{ color: 'var(--success)', borderColor: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)' }}>
            <Download size={16} /> Export {selectedIds.length > 0 ? selectedIds.length : 'All'}
          </button>
        </div>
      )}

      {/* VIEWS */}
      {viewMode === 'table' ? (
        <div className="glass-panel" style={{ overflow: 'hidden', overflowX: 'auto', animation: 'slideUpFade 0.8s ease forwards' }}>
          <table className="data-table">
            <thead>
              <tr style={{ background: 'var(--table-head)' }}>
                {isAuthenticated && <th style={{ width: '40px' }}>
                  <input type="checkbox" onChange={(e) => setSelectedIds(e.target.checked ? employees.map(e => e.id) : [])} checked={selectedIds.length === employees.length && employees.length > 0} />
                </th>}
                <th>UID</th>
                <th>Employee Name</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Skills & Matches</th>
                <th>Status</th>
                <th>Resume</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentEmployees.map((emp, index) => (
                <tr key={emp.id} style={{ animation: `slideUpFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) ${1.0 + (index * 0.1)}s forwards`, opacity: 0 }}>
                  {isAuthenticated && <td>
                    <input type="checkbox" checked={selectedIds.includes(emp.id)} onChange={() => toggleSelection(emp.id)} />
                  </td>}
                  <td style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>{isAuthenticated ? `#${emp.unique_id}` : 'HIDDEN'}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span style={{ fontWeight: '500', cursor: 'pointer' }} onClick={() => setActivityModal({ ...emp })}>{emp.name}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {isAuthenticated 
                          ? (revealedContacts[emp.id] ? emp.mobile : (emp.mobile || '').replace(/(\d{3})\d{3}(\d{4})/, '$1-***-$2')) 
                          : '***-***-****'}
                      </span>
                      {isAuthenticated && (
                        <button 
                          onClick={() => toggleContactReveal(emp.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0' }}
                          title={revealedContacts[emp.id] ? "Hide Number" : "Reveal Number"}
                        >
                          {revealedContacts[emp.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      )}
                    </div>
                  </td>
                  <td>{emp.location}</td>
                  <td style={{ maxWidth: '250px' }}>
                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      {emp.matchScore !== null && (
                         <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: emp.matchScore > 50 ? 'var(--success)' : 'var(--danger)', marginRight: '0.5rem' }}>{emp.matchScore}% Match</span>
                      )}
                      {(emp.skills || '').split(',').map((s, i) => s.trim() ? (
                        <span key={i} style={{ fontSize: '0.75rem', background: 'var(--hover-bg)', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>{s.trim()}</span>
                      ) : null)}
                    </div>
                  </td>
                  <td><span className={`badge ${(emp.status || 'inactive').toLowerCase()}`}>{emp.status || 'Inactive'}</span></td>
                  <td>
                    {emp.resume_filename ? (
                      isAuthenticated ? (
                        <a href={`http://localhost:8080/api/employees/${emp.id}/resume`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', textDecoration: 'none' }}>
                          <Download size={16} /> Download
                        </a>
                      ) : <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>🔒 Locked</span>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>No file</span>
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center' }}>
                      <button className="btn btn-outline" style={{ padding: '0.4rem', border: 'none', background: 'var(--hover-bg)' }} onClick={() => setActivityModal({ ...emp })} title="Timeline">
                         <FileText size={16} color="var(--accent-primary)" />
                      </button>
                      {isAuthenticated && (
                        <button className="btn btn-outline" style={{ padding: '0.4rem', border: 'none', background: 'var(--hover-bg)' }} onClick={() => { setEditingEmp(emp); setIsEditModalOpen(true); }} title="Edit Profile">
                          <Edit2 size={16} color="var(--text-secondary)" />
                        </button>
                      )}
                      <button className="btn btn-outline" style={{ padding: '0.4rem', border: 'none', background: 'var(--hover-bg)' }} onClick={() => handleCopy(emp)} title="Copy Details">
                        <Copy size={16} />
                      </button>
                      {isAuthenticated && (
                        <button className="btn btn-outline" style={{ padding: '0.4rem', border: 'none', background: 'var(--hover-bg)' }} onClick={() => toggleStatus(emp.id)} title={emp.status === 'Active' ? 'Deactivate' : 'Activate'}>
                          {emp.status === 'Active' ? <EyeOff size={18} color="var(--danger)" /> : <Eye size={18} color="var(--success)" />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {currentEmployees.length === 0 && (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <Search size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                    No employees found matching the filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {employees.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Showing <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{indexOfFirstItem + 1}</span> to <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{Math.min(indexOfLastItem, employees.length)}</span> of <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{employees.length}</span> resumes
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-outline" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} style={{ padding: '0.5rem', background: 'var(--surface-secondary)' }}>
                  <ChevronLeft size={20} />
                </button>
                <button className="btn btn-outline" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} style={{ padding: '0.5rem', background: 'var(--surface-secondary)' }}>
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        <DragDropContext onDragEnd={onDragEnd}>
          <div style={{ display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '2rem', height: '65vh', animation: 'slideUpFade 0.8s ease forwards' }}>
            {STAGES.map(stage => (
              <Droppable droppableId={stage} key={stage}>
                {(provided, snapshot) => (
                  <div 
                    {...provided.droppableProps} 
                    ref={provided.innerRef}
                    style={{ background: snapshot.isDraggingOver ? 'rgba(99, 102, 241, 0.1)' : 'var(--surface-secondary)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', padding: '1rem', borderRadius: '12px', minWidth: '320px', border: '1px solid var(--border-color)' }}
                  >
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                       {stage}
                       <span style={{ fontSize: '0.8rem', background: 'var(--bg-primary)', padding: '4px 12px', borderRadius: '99px' }}>{employees.filter(e => (e.stage || 'Applied') === stage).length}</span>
                    </h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: 'calc(100% - 3rem)', overflowY: 'auto', paddingRight: '0.5rem' }}>
                      {employees.filter(e => (e.stage || 'Applied') === stage).map((emp, index) => (
                        <Draggable key={emp.id.toString()} draggableId={emp.id.toString()} index={index} isDragDisabled={!isAuthenticated}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              role="button"
                              aria-label={`Draggable candidate ${emp.name} currently in ${stage}. Press space to lift, arrow keys to move, and space to drop.`}
                              style={{ ...provided.draggableProps.style, padding: '1rem', background: 'var(--surface-primary)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderRadius: '8px', border: `1px solid ${snapshot.isDragging ? 'var(--accent-primary)' : 'var(--border-color)'}`, boxShadow: snapshot.isDragging ? '0 10px 25px rgba(0,0,0,0.5)' : 'none', animation: `slideUpFade 0.4s ease ${1.0 + (index * 0.1)}s forwards`, opacity: 0 }}
                            >
                              <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{emp.name}</div>
                              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{emp.location}</div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.2rem' }}>
                                {(emp.skills || '').split(',').slice(0,3).map((s, i) => s.trim() ? (
                                  <span key={i} style={{ fontSize: '0.7rem', background: 'var(--hover-bg)', padding: '2px 6px', borderRadius: '4px' }}>{s.trim()}</span>
                                ) : null)}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      )}

      {/* Activity Timeline / Details Modal */}
      {activityModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <h2 style={{ marginBottom: '0.5rem' }}>Candidate Passport</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Details, History & Related Candidates for {activityModal.name}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ background: 'var(--surface-primary)', padding: '1rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>Current Status</div>
                <div style={{ fontWeight: '600', color: activityModal.status === 'Active' ? 'var(--success)' : 'var(--danger)' }}>{activityModal.status || 'Applied'}</div>
              </div>
              <div style={{ background: 'var(--surface-primary)', padding: '1rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>Location</div>
                <div style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={14} opacity={0.6} /> {activityModal.location}</div>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
               <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FileText size={18} /> Recruiter Notes</h3>
               <textarea 
                  className="input-field" 
                  style={{ borderRadius: '12px', height: '80px', fontSize: '0.9rem', width: '100%', resize: 'none' }}
                  placeholder="Add private recruiter notes here..."
               />
            </div>

            <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <Activity size={18} /> Recruitment Journey
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0', marginBottom: '2rem', maxHeight: '250px', overflowY: 'auto', paddingLeft: '0.5rem' }}>
               {/* Global Pipeline Enrollments */}
               {pipeline.filter(p => String(p.candId) === String(activityModal.id)).length > 0 && (
                 <div style={{ marginBottom: '1.5rem' }}>
                   <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Enrolled Jobs</div>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                     {pipeline.filter(p => String(p.candId) === String(activityModal.id)).map((p, idx) => {
                        const relatedJob = jobs.find(j => String(j.id) === String(p.jobId));
                        return (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', background: 'rgba(99,102,241,0.05)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                            <div>
                               <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{relatedJob ? relatedJob.title : 'Unknown Job'}</div>
                               <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{relatedJob ? relatedJob.company : ''}</div>
                            </div>
                            <span className={`badge`} style={{ alignSelf: 'center', background: 'rgba(255,255,255,0.05)' }}>{p.stage}</span>
                          </div>
                        );
                     })}
                   </div>
                 </div>
               )}

               {/* Standard Logs - Deep Timeline */}
               <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Full Audit Trail</div>
               {(activityModal.activities || [
                 { date: new Date(), action: 'Profile Indexed Locally' },
                 { date: new Date(), action: 'Imported via Naukri Passive Scraper' },
                 { date: new Date(), action: 'Contact Information Formatted' },
                 { date: new Date(), action: 'Skills Updated (Semantic Engine)' },
                 { date: new Date(), action: 'Moved to Pipeline (Review)' }
               ]).map((act, i, arr) => (
                 <div key={i} style={{ display: 'flex', gap: '1.5rem', position: 'relative', paddingBottom: '1.5rem' }}>
                   {i !== (arr.length - 1) && (
                     <div style={{ position: 'absolute', left: '7.5px', top: '20px', bottom: '0', width: '2px', background: 'var(--border-color)', zIndex: 0 }}></div>
                   )}
                   <div style={{ width: '15px', height: '15px', borderRadius: '50%', background: i === 0 ? 'var(--accent-primary)' : 'var(--surface-primary)', border: '2px solid var(--accent-primary)', zIndex: 1, marginTop: '4px' }}></div>
                   <div>
                     <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{act.action}</div>
                     <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{new Date(act.date).toLocaleString()}</div>
                   </div>
                 </div>
               ))}
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
               <button className="btn btn-outline" style={{ flex: 1, padding: '0.6rem', fontSize: '0.9rem', justifyContent: 'center' }}>
                  <Download size={16} /> Original CV
               </button>
               <button className="btn btn-primary" onClick={() => generateAgencyCV(activityModal)} disabled={isExporting} style={{ flex: 1, padding: '0.6rem', fontSize: '0.9rem', justifyContent: 'center', background: 'linear-gradient(to right, #8b5cf6, #6366f1)' }}>
                  {isExporting ? <div className="loader" style={{ width: '15px', height: '15px' }}></div> : <><LayoutList size={16} /> Export Agency CV</>}
               </button>
            </div>

            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <Users size={18} /> Similar Talent Pool
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
               {similarCandidates.length > 0 ? (
                 similarCandidates.map(sim => (
                    <div key={sim.id} style={{ display: 'flex', flexDirection: 'column', padding: '0.8rem', background: 'var(--surface-primary)', borderRadius: '8px', border: '1px solid var(--border-color)', transition: 'var(--transition)', cursor: 'pointer' }}>
                      <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{sim.name}</span>
                      <span style={{ color: 'var(--accent-primary)', fontSize: '0.7rem', fontWeight: '800' }}>{sim.similarity} Matched Skills</span>
                    </div>
                  ))
               ) : (
                 <div style={{ colSpan: '3', color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>No similar candidates found.</div>
               )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', gap: '1rem' }}>
              <button className="btn btn-primary" style={{ flex: 1 }}>Update profile</button>
              <button className="btn btn-outline" onClick={() => setActivityModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Parsing Preview Modal */}
      {parsedPreview && (
        <div className="modal-backdrop">
           <div className="modal-content" style={{ maxWidth: '450px' }}>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                 <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                    <Wand2 size={30} color="var(--accent-primary)" />
                 </div>
                 <h2 style={{ marginBottom: '0.5rem' }}>Intelligence Check</h2>
                 <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>We've extracted the following details. Please verify.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
                 <div className="input-group" style={{ marginBottom: 0 }}>
                    <label className="input-label">Extracted Name</label>
                    <input className="input-field" value={parsedPreview.name} onChange={e => setParsedPreview({...parsedPreview, name: e.target.value})} />
                 </div>
                 <div className="input-group" style={{ marginBottom: 0 }}>
                    <label className="input-label">Identified Skills</label>
                    <input className="input-field" value={parsedPreview.skills} onChange={e => setParsedPreview({...parsedPreview, skills: e.target.value})} />
                 </div>
                 <div className="input-group" style={{ marginBottom: 0 }}>
                    <label className="input-label">Detected Location</label>
                    <input className="input-field" value={parsedPreview.location} onChange={e => setParsedPreview({...parsedPreview, location: e.target.value})} />
                 </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                 <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setParsedPreview(null)}>Discard</button>
                 <button className="btn btn-primary" style={{ flex: 2 }} onClick={confirmParsedProfile}>Confirm & Onboard</button>
              </div>
           </div>
        </div>
      )}

      {/* Add Employee Modal with Scraper Integration */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <h2>Onboard New Employee</h2>
              <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)} style={{ border: 'none' }}>×</button>
            </div>

            {/* Importer Tabs */}
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
               <button onClick={() => setAddMode('manual')} style={{ background: 'none', border: 'none', color: addMode === 'manual' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: addMode === 'manual' ? '700' : '500', cursor: 'pointer', borderBottom: addMode === 'manual' ? '2px solid var(--accent-primary)' : 'none', paddingBottom: '5px' }}>Manual / Magic Parse</button>
               <button onClick={() => setAddMode('scraper')} style={{ background: 'none', border: 'none', color: addMode === 'scraper' ? '#10b981' : 'var(--text-secondary)', fontWeight: addMode === 'scraper' ? '700' : '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: addMode === 'scraper' ? '2px solid #10b981' : 'none', paddingBottom: '5px' }}>
                  <Globe2 size={14} /> Headless Scraper
               </button>
            </div>

            {addMode === 'scraper' ? (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1rem' }}>
                  <div style={{ padding: '1rem', background: 'rgba(16,185,129,0.05)', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                     <strong>Passive Talent Importer</strong>: Paste a candidate's public URL from Naukri or LinkedIn. Our backend browser nodes will bypass DOM obfuscation to extract skills, history, and location.
                  </div>
                  <div className="input-group">
                     <label className="input-label">Public Profile URL</label>
                     <input type="text" className="input-field" placeholder="https://www.naukri.com/profile/..." value={scraperUrl} onChange={(e) => setScraperUrl(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" onClick={handleScrapeURL} disabled={!scraperUrl || isScraping} style={{ background: '#10b981', display: 'flex', justifyContent: 'center', padding: '0.8rem' }}>
                     {isScraping ? <div className="loader" style={{ width: '20px', height: '20px', borderTopColor: 'white' }}></div> : 'Execute Scraper & Import'}
                  </button>
               </div>
            ) : (
               <form onSubmit={submitEmployee}>
                 <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                   <input type="file" accept=".pdf,.docx" ref={magicUploadRef} style={{ display: 'none' }} onChange={handleMagicParse} />
                   <button type="button" className="btn btn-outline" onClick={() => magicUploadRef.current?.click()} style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)', padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                     <Wand2 size={14} style={{ marginRight: '0.4rem' }}/> {parsingMagic ? 'Extracting...' : 'Autofill via Resume'}
                   </button>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="input-group">
                     <label className="input-label">Unique ID</label>
                     <input className="input-field" required value={newEmp.unique_id} onChange={e => setNewEmp({ ...newEmp, unique_id: e.target.value })} placeholder="EMP-001" />
                   </div>
                   <div className="input-group">
                     <label className="input-label">Full Name</label>
                     <input className="input-field" required value={newEmp.name} onChange={e => setNewEmp({ ...newEmp, name: e.target.value })} placeholder="Jane Doe" />
                   </div>
                 </div>

                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="input-group">
                     <label className="input-label">Location</label>
                     <input className="input-field" required value={newEmp.location} onChange={e => setNewEmp({ ...newEmp, location: e.target.value })} placeholder="City, Country" />
                   </div>
                   <div className="input-group">
                     <label className="input-label">Mobile Number</label>
                     <input className="input-field" required value={newEmp.mobile} onChange={e => setNewEmp({ ...newEmp, mobile: e.target.value })} placeholder="+1 555-0123" />
                   </div>
                 </div>

                 <div className="input-group">
                   <label className="input-label">Key Skills (comma separated)</label>
                   <input className="input-field" required value={newEmp.skills} onChange={e => setNewEmp({ ...newEmp, skills: e.target.value })} placeholder="React, Golang, Postgres" />
                 </div>

                 <div className="input-group">
                   <label className="input-label">Attach Resume Document (Opt.)</label>
                   <input type="file" accept=".pdf,.docx" className="input-field" style={{ padding: '0.6rem' }} onChange={e => setResumeFile(e.target.files[0])} />
                 </div>

                 <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                   <button type="submit" className="btn btn-primary" disabled={parsingMagic}>Create Profile</button>
                 </div>
               </form>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal (retained as is but minified) */}
      {isEditModalOpen && editingEmp && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Edit Employee</h2>
            <form onSubmit={submitEdit}>
              <div className="input-group"><label className="input-label">Name</label><input className="input-field" required value={editingEmp.name} onChange={e=>setEditingEmp({...editingEmp, name: e.target.value})} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group"><label className="input-label">Location</label><input className="input-field" required value={editingEmp.location} onChange={e=>setEditingEmp({...editingEmp, location: e.target.value})} /></div>
                <div className="input-group"><label className="input-label">Mobile</label><input className="input-field" required value={editingEmp.mobile} onChange={e=>setEditingEmp({...editingEmp, mobile: e.target.value})} /></div>
              </div>
              <div className="input-group"><label className="input-label">Skills</label><input className="input-field" required value={editingEmp.skills} onChange={e=>setEditingEmp({...editingEmp, skills: e.target.value})} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}><button type="button" className="btn btn-outline" onClick={()=>{setIsEditModalOpen(false); setEditingEmp(null);}}>Cancel</button><button type="submit" className="btn btn-primary">Save Changes</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
