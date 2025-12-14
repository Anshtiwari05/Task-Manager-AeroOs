import React, { useState, useEffect } from 'react';
import './App.css';
import { format } from 'date-fns';
import { 
  Folder, Clock, Search, Plus, Trash2, Zap, Layout, 
  List, Terminal, Activity, ChevronRight, User, Settings 
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import confetti from 'canvas-confetti';
import { AreaChart, Area, Tooltip, ResponsiveContainer } from 'recharts';
import Tilt from 'react-parallax-tilt'; // 3D Magic Library

// --- INITIAL DATA ---
const dummyData = [
  { id: 101, title: "Design System 2.0", description: "Create glassmorphic components for the new OS.", priority: "High", status: "In-Progress", dueDate: "2025-02-12", tag: "Design", createdAt: "2025-01-25" },
  { id: 102, title: "API Optimization", description: "Reduce server latency by 40%.", priority: "Medium", status: "To-Do", dueDate: "2025-02-15", tag: "Backend", createdAt: "2025-01-26" }
];

const graphData = [
  { name: 'Mon', xp: 20 }, { name: 'Tue', xp: 45 }, { name: 'Wed', xp: 30 },
  { name: 'Thu', xp: 80 }, { name: 'Fri', xp: 50 }, { name: 'Sat', xp: 95 }, { name: 'Sun', xp: 60 },
];

// --- GAMIFICATION HELPERS ---
const getRank = (level) => {
  if (level < 3) return "Novice";
  if (level < 6) return "Hacker";
  if (level < 10) return "Cyber Lord";
  return "Tech God";
};

const TaskCard = ({ task, onDragStart, onDelete }) => {
  const getPriorityStyle = (p) => {
    if (p === 'High') return 'badge-high';
    if (p === 'Medium') return 'badge-mid';
    return 'badge-low';
  };

  return (
    // 3D TILT EFFECT - APPLE STYLE GLASS
    <Tilt 
      glareEnable={true} 
      glareMaxOpacity={0.3} 
      glareColor="#ffffff" 
      glarePosition="all" 
      glareBorderRadius="16px"
      scale={1.02} 
      transitionSpeed={2000}
      tiltMaxAngleX={8}
      tiltMaxAngleY={8}
    >
      <div 
        className="glass-card"
        draggable 
        onDragStart={(e) => onDragStart(e, task.id)}
      >
        <div className="card-top">
          <span className={`status-dot ${getPriorityStyle(task.priority)}`}></span>
          <span className="priority-text">{task.priority}</span>
          <button className="delete-btn" onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}>
            <Trash2 size={14} />
          </button>
        </div>
        
        <h4 className="card-title">{task.title}</h4>
        <p className="card-desc">{task.description}</p>
        
        <div className="card-footer">
          <div className="meta-tag">
            <Clock size={12} /> {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : 'N/A'}
          </div>
          <div className="meta-tag tag-purple">
            <Zap size={12} /> {task.tag || 'Task'}
          </div>
        </div>
      </div>
    </Tilt>
  );
};

function App() {
  const [allTasks, setAllTasks] = useState(() => {
    const saved = localStorage.getItem('ultraTaskManager');
    return saved ? JSON.parse(saved) : dummyData;
  });

  // GAMER STATS
  const [xp, setXp] = useState(() => parseInt(localStorage.getItem('userXP')) || 10);
  const [level, setLevel] = useState(() => parseInt(localStorage.getItem('userLevel')) || 1);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', priority: 'Medium', dueDate: '', tag: 'Work' });
  const [draggedItem, setDraggedItem] = useState(null);

  useEffect(() => { 
    localStorage.setItem('ultraTaskManager', JSON.stringify(allTasks));
    localStorage.setItem('userXP', xp);
    localStorage.setItem('userLevel', level);
  }, [allTasks, xp, level]);

  const handleDragStart = (e, id) => { setDraggedItem(id); e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver = (e) => e.preventDefault();
  
  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    if (newStatus === 'Completed') {
      const task = allTasks.find(t => t.id === draggedItem);
      if (task && task.status !== 'Completed') {
        const newXp = xp + 50;
        if (newXp >= 100) {
          setLevel(l => l + 1);
          setXp(newXp - 100);
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#FF0099', '#493240'] });
          toast.success(`LEVEL UP! Welcome to Level ${level + 1}`);
        } else {
          setXp(newXp);
          confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
          toast.success("+50 XP Gained!");
        }
      }
    }
    const updatedList = allTasks.map(item => item.id === draggedItem ? { ...item, status: newStatus } : item);
    setAllTasks(updatedList);
    setDraggedItem(null);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if(!formData.title) return;
    const newTask = { id: Date.now(), ...formData, status: 'To-Do', createdAt: new Date().toISOString() };
    setAllTasks([...allTasks, newTask]);
    setShowModal(false);
    setFormData({ title: '', description: '', priority: 'Medium', dueDate: '', tag: 'Work' });
    toast.success("New Protocol Added");
  };

  const handleDelete = (id) => {
    setAllTasks(allTasks.filter(t => t.id !== id));
    toast.error("Task Deleted");
  };

  const filteredTasks = allTasks.filter(task => 
    task.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="os-container">
      <Toaster theme="dark" position="bottom-center" />
      
      {/* SIDEBAR - GLASS STYLE */}
      <aside className="glass-sidebar">
        <div className="brand">
          <div className="logo-icon"><Layout size={24} color="white" /></div>
          <h2>AERO<span className="gradient-text">OS</span></h2>
        </div>

        {/* GAMER PROFILE */}
        <div className="gamer-card">
          <div className="profile-row">
            <div className="avatar">AP</div>
            <div className="user-details">
              <h3>Atharva P.</h3>
              <span className="rank-badge">{getRank(level)}</span>
            </div>
            <div className="level-circle">{level}</div>
          </div>
          <div className="xp-container">
            <div className="xp-bar">
              <div className="xp-fill" style={{width: `${xp}%`}}></div>
            </div>
            <span className="xp-info">{xp}/100 XP</span>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="nav-menu">
          <button className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <Folder size={18} /> Dashboard
          </button>
          <button className={`nav-btn ${activeTab === 'mytasks' ? 'active' : ''}`} onClick={() => setActiveTab('mytasks')}>
            <List size={18} /> My List
          </button>
          <button className={`nav-btn ${activeTab === 'activity' ? 'active' : ''}`} onClick={() => setActiveTab('activity')}>
            <Terminal size={18} /> Logs
          </button>
        </nav>

        {/* MINI GRAPH */}
        <div className="mini-graph">
          <h4>Activity Flow</h4>
          <div style={{ width: '100%', height: 80 }}>
            <ResponsiveContainer>
              <AreaChart data={graphData}>
                <defs>
                  <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d2ff" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#00d2ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="xp" stroke="#00d2ff" strokeWidth={2} fill="url(#colorXp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="os-main">
        <header className="glass-header">
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search Universe..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} 
            />
          </div>
          <button className="add-task-btn" onClick={() => setShowModal(true)}>
            <Plus size={20} /> Create
          </button>
        </header>

        {/* DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <div className="board-layout">
            {['To-Do', 'In-Progress', 'Completed'].map(col => (
              <div 
                key={col} 
                className="board-col"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col)}
              >
                <div className="col-header">
                  <h3>{col}</h3>
                  <span className="count-bubble">{filteredTasks.filter(t => t.status === col).length}</span>
                </div>
                <div className="col-body">
                  {filteredTasks.filter(t => t.status === col).map(task => (
                    <TaskCard key={task.id} task={task} onDragStart={handleDragStart} onDelete={handleDelete} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TABLE VIEW */}
        {activeTab === 'mytasks' && (
          <div className="table-container fade-in">
             <h2>My Protocols</h2>
             <div className="glass-table">
               <div className="t-head">
                 <span>Task</span><span>Status</span><span>Priority</span><span>Due</span>
               </div>
               {filteredTasks.map(t => (
                 <div key={t.id} className="t-row">
                   <span>{t.title}</span>
                   <span><span className={`status-pill ${t.status.toLowerCase()}`}>{t.status}</span></span>
                   <span className={t.priority === 'High' ? 'red-text' : 'green-text'}>{t.priority}</span>
                   <span>{t.dueDate || 'N/A'}</span>
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* LOGS VIEW */}
        {activeTab === 'activity' && (
          <div className="logs-container fade-in">
            <h2>System Logs</h2>
            <div className="terminal-box">
              <p className="log-line">  Initializing AeroOS v2.0...</p>
              <p className="log-line">  User Authenticated: Level {level} {getRank(level)}</p>
              {allTasks.map(t => (
                 <p key={t.id} className="log-line success">  Protocol "{t.title}" registered successfully.</p>
              ))}
              <span className="cursor">_</span>
            </div>
          </div>
        )}
      </main>

      {/* MODAL */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="glass-modal">
            <h3>New Mission</h3>
            <form onSubmit={handleAddTask}>
              <input autoFocus placeholder="Task Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              <div className="row">
                <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
                <input type="date" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
              </div>
              <div className="actions">
                <button type="button" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="primary">Launch</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;