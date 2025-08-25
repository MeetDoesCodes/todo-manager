import React, { useState, useEffect } from "react";
import "./App.css";

import {
  FaHome,
  FaTasks,
  FaCheckCircle,
  FaHourglassHalf,
  FaInfoCircle,
  FaSun,
  FaMoon,
  FaTrash,
  FaPlus,
} from "react-icons/fa";
import { db } from "./firebase"; // Your firebase.js should export initialized Firestore
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [page, setPage] = useState("home");
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [filter, setFilter] = useState("all");

  const tasksCollection = collection(db, "tasks");

  // Load tasks from Firebase on mount
  useEffect(() => {
    const fetchTasks = async () => {
      const querySnapshot = await getDocs(tasksCollection);
      const tasksData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(tasksData);
    };
    fetchTasks();
  }, []);

  // Add a task
  const addTask = async () => {
    if (!newTask.trim()) return;
    const task = {
      text: newTask,
      completed: false,
      date,
      time,
    };
    const docRef = await addDoc(tasksCollection, task);
    setTasks([...tasks, { ...task, id: docRef.id }]);
    setNewTask("");
    setDate("");
    setTime("");
  };

  // Toggle completion
  const toggleTask = async (id) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const taskRef = doc(db, "tasks", id);
    await updateDoc(taskRef, { completed: !task.completed });
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  // Delete a task
  const deleteTask = async (id) => {
    const taskRef = doc(db, "tasks", id);
    await deleteDoc(taskRef);
    setTasks(tasks.filter((t) => t.id !== id));
  };

  // Clear all tasks
  const clearTasks = async () => {
    for (const task of tasks) {
      const taskRef = doc(db, "tasks", task.id);
      await deleteDoc(taskRef);
    }
    setTasks([]);
  };

  // Filtered tasks
  const filteredTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "pending") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  // Task meta (overdue / soon)
  const getBadge = (task) => {
    if (task.completed) return <span className="badge done">Done</span>;
    if (task.date && task.time) {
      const taskDate = new Date(`${task.date}T${task.time}`);
      const now = new Date();
      if (taskDate < now) return <span className="badge overdue">Overdue</span>;
      if ((taskDate - now) / (1000 * 60 * 60) < 6)
        return <span className="badge soon">Soon</span>;
    }
    return null;
  };

  // Stats
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  // Pages
  const renderPage = () => {
    switch (page) {
      case "home":
        return (
          <div className="page home-page">
            <div className="hero-section">
              <div className="hero-icon">📝</div>
              <h1 className="hero-title">Task Manager</h1>
              <p className="hero-subtitle">
                Organize your day, stay productive, and manage your tasks with ease.
              </p>
            </div>

            <div className="stats-grid">
              <div className="stat-card orange">
                <div className="stat-icon">📋</div>
                <p className="stat-value">{total}</p>
                <p className="stat-label">Total Tasks</p>
              </div>
              <div className="stat-card green">
                <div className="stat-icon">✅</div>
                <p className="stat-value">{completed}</p>
                <p className="stat-label">Completed</p>
              </div>
              <div className="stat-card blue">
                <div className="stat-icon">⏳</div>
                <p className="stat-value">{pending}</p>
                <p className="stat-label">Pending</p>
              </div>
            </div>

            <div className="tips-grid">
              <div className="tip-card">
                <div className="tip-icon">✨</div>
                <p className="tip-title">Stay Focused</p>
                <p className="tip-desc">
                  Break large tasks into smaller, actionable steps.
                </p>
              </div>
              <div className="tip-card">
                <div className="tip-icon">⏰</div>
                <p className="tip-title">Use Deadlines</p>
                <p className="tip-desc">
                  Add due dates to tasks to stay on top of priorities.
                </p>
              </div>
              <div className="tip-card">
                <div className="tip-icon">💡</div>
                <p className="tip-title">Review Often</p>
                <p className="tip-desc">
                  Check pending tasks and update them daily.
                </p>
              </div>
            </div>
          </div>
        );

      case "tasks":
        return (
          <div className="page tasks-page">
            <h1 className="page-title">Tasks</h1>

            {/* Add Task Card */}
            <div className="add-task-card">
              <div className="add-task-content">
                <input
                  type="text"
                  className="task-input"
                  placeholder="Enter a new task..."
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                />
                <div className="datetime-inputs">
                  <input
                    type="date"
                    className="date-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  <input
                    type="time"
                    className="time-input"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
                <button
                  className="add-btn"
                  onClick={addTask}
                  disabled={!newTask.trim()}
                >
                  <FaPlus /> Add Task
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="filters-section">
              <div className="filter-buttons">
                <button
                  className={`filter-btn ${filter === "all" ? "active" : ""}`}
                  onClick={() => setFilter("all")}
                >
                  All
                </button>
                <button
                  className={`filter-btn ${filter === "pending" ? "active" : ""}`}
                  onClick={() => setFilter("pending")}
                >
                  Pending
                </button>
                <button
                  className={`filter-btn ${filter === "completed" ? "active" : ""}`}
                  onClick={() => setFilter("completed")}
                >
                  Completed
                </button>
              </div>
              <button
                className="clear-btn"
                onClick={clearTasks}
                disabled={tasks.length === 0}
              >
                Clear All
              </button>
            </div>

            {/* Task List */}
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p className="empty-text">No tasks found</p>
              </div>
            ) : (
              <div className="task-list">
                {filteredTasks.map((task) => (
                  <div key={task.id} className="task-item">
                    <div className="task-content">
                      <div className="task-left">
                        <div
                          className={`checkbox ${task.completed ? "checked" : ""}`}
                          onClick={() => toggleTask(task.id)}
                        >
                          {task.completed && <span className="checkmark">✓</span>}
                        </div>
                        <div className="task-details">
                          <p
                            className={`task-text ${task.completed ? "completed" : ""}`}
                          >
                            {task.text}
                          </p>
                          <div className="task-meta">
                            {task.date && task.time ? (
                              <span className="task-date">
                                {task.date} {task.time}
                              </span>
                            ) : (
                              <span className="no-deadline">No deadline</span>
                            )}
                            {getBadge(task)}
                          </div>
                        </div>
                      </div>
                      <button
                        className="delete-btn"
                        onClick={() => deleteTask(task.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case "about":
        return (
          <div className="page about-page">
            <div className="about-content">
              <div className="about-hero">
                <div className="about-icon">ℹ️</div>
                <h1 className="about-title">About Task Manager</h1>
                <p className="about-subtitle">
                  This app helps you stay organized by managing your tasks, deadlines, and productivity all in one place.
                </p>
              </div>
              <div className="features-grid">
                <div className="feature-card">
                  <div className="feature-icon">✅</div>
                  <p className="feature-title">Task Tracking</p>
                  <p className="feature-desc">
                    Easily manage pending and completed tasks.
                  </p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">⏰</div>
                  <p className="feature-title">Deadlines</p>
                  <p className="feature-desc">
                    Add date and time to keep track of important deadlines.
                  </p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">🌙</div>
                  <p className="feature-title">Dark Mode</p>
                  <p className="feature-desc">
                    Switch themes for a comfortable viewing experience.
                  </p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">📊</div>
                  <p className="feature-title">Statistics</p>
                  <p className="feature-desc">
                    Get quick insights into total, pending, and completed tasks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>
      <div className="background-effects">
        <div className="bg-orb bg-orb-1"></div>
        <div className="bg-orb bg-orb-2"></div>
      </div>

      <nav className="navbar">
        <div className="nav-content">
          <div className="nav-items">
            <button
              className={`nav-btn ${page === "home" ? "active" : ""}`}
              onClick={() => setPage("home")}
            >
              <FaHome className="nav-icon" />
              <span className="nav-label">Home</span>
            </button>
            <button
              className={`nav-btn ${page === "tasks" ? "active" : ""}`}
              onClick={() => setPage("tasks")}
            >
              <FaTasks className="nav-icon" />
              <span className="nav-label">Tasks</span>
            </button>
            <button
              className={`nav-btn ${page === "about" ? "active" : ""}`}
              onClick={() => setPage("about")}
            >
              <FaInfoCircle className="nav-icon" />
              <span className="nav-label">About</span>
            </button>
          </div>
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <FaSun className="theme-icon" /> : <FaMoon className="theme-icon" />}
          </button>
        </div>
      </nav>

      <main className="main-content">{renderPage()}</main>
    </div>
  );
}

export default App;
