
import { useState, useEffect } from "react";
import {
  Factory,
  LayoutDashboard,
  FolderKanban,
  Activity,
  ShieldCheck,
  Truck,
  Package,
  FileText,
  ClipboardCheck,
  AlertTriangle,
  TrendingUp,
  Plus,
  RefreshCw
} from "lucide-react";

const API = "http://localhost:8080/api";

function App() {
  const [active, setActive] = useState("Dashboard");
  const [dashboard, setDashboard] = useState({
    activeProjects: 0,
    productionOutput: 0,
    qualityScore: 0,
    openIssues: 0
  });

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    manager: "",
    status: "In Progress",
    progress: 0
  });

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Projects", icon: FolderKanban },
    { name: "Production", icon: Activity },
    { name: "Quality", icon: ShieldCheck },
    { name: "Supply Chain", icon: Package },
    { name: "Logistics", icon: Truck },
    { name: "Documents", icon: FileText },
    { name: "Audits", icon: ClipboardCheck }
  ];

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashboardResponse, projectsResponse] = await Promise.all([
        fetch(`${API}/dashboard`),
        fetch(`${API}/projects`)
      ]);

      if (!dashboardResponse.ok || !projectsResponse.ok) {
        throw new Error("Backend request failed");
      }

      const dashboardData = await dashboardResponse.json();
      const projectData = await projectsResponse.json();

      setDashboard(dashboardData);
      setProjects(projectData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addProject = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error("Could not add project");
      }

      setForm({
        name: "",
        manager: "",
        status: "In Progress",
        progress: 0
      });

      setShowForm(false);
      await loadData();
    } catch (error) {
      alert("Unable to add project. Check whether the Java backend is running.");
    }
  };

  const stats = [
    {
      title: "Active Projects",
      value: dashboard.activeProjects,
      change: "+12%",
      icon: Factory
    },
    {
      title: "Production Output",
      value: Number(dashboard.productionOutput).toLocaleString(),
      change: "+8.5%",
      icon: TrendingUp
    },
    {
      title: "Quality Score",
      value: `${dashboard.qualityScore}%`,
      change: "+2.4%",
      icon: ClipboardCheck
    },
    {
      title: "Open Issues",
      value: dashboard.openIssues,
      change: "-4.2%",
      icon: AlertTriangle
    }
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Factory size={25} /></div>
          <div>
            <h2>FactoryIQ</h2>
            <span>MANUFACTURING EXCELLENCE</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? "active" : ""}`}
                onClick={() => setActive(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">DP</div>
            <div>
              <strong>Administrator</strong>
              <small>Factory Manager</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{active}</strong>
          </div>

          <div className="topbar-right">
            <span className="online-dot"></span>
            <span>System Online</span>
            <button className="refresh-btn" onClick={loadData}>
              <RefreshCw size={17} /> Refresh
            </button>
          </div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div>
              <h1>{active === "Dashboard" ? "Manufacturing Overview" : active}</h1>
              <p>Monitor and manage your manufacturing operations.</p>
            </div>
            {active === "Projects" && (
              <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
                <Plus size={18} /> Add Project
              </button>
            )}
          </div>

          {active === "Dashboard" && (
            <>
              <div className="stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div className="stat-card" key={stat.title}>
                      <div className="stat-top">
                        <span>{stat.title}</span>
                        <div className="stat-icon"><Icon size={20} /></div>
                      </div>
                      <h2>{stat.value}</h2>
                      <span className="positive">{stat.change} from last month</span>
                    </div>
                  );
                })}
              </div>

              <div className="dashboard-grid">
                <div className="panel production-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Production Performance</h3>
                      <p>Weekly production overview</p>
                    </div>
                    <span className="period">This Week</span>
                  </div>

                  <div className="chart">
                    {[45, 65, 52, 85, 70, 95, 78].map((height, index) => (
                      <div className="chart-column" key={index}>
                        <div
                          className="chart-bar"
                          style={{ height: `${height}%` }}
                        ></div>
                        <small>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</small>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel quality-panel">
                  <h3>Quality Performance</h3>
                  <p>Overall quality score</p>
                  <div className="quality-circle">
                    <div>
                      <strong>{dashboard.qualityScore}%</strong>
                      <small>Quality Score</small>
                    </div>
                  </div>
                  <span className="positive">Excellent performance</span>
                </div>
              </div>
            </>
          )}

          {(active === "Dashboard" || active === "Projects") && (
            <div className="panel projects-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Projects</h3>
                  <p>Project progress and status</p>
                </div>
                <button className="text-btn" onClick={() => setActive("Projects")}>
                  View All
                </button>
              </div>

              {showForm && active === "Projects" && (
                <form className="project-form" onSubmit={addProject}>
                  <input
                    placeholder="Project name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                  <input
                    placeholder="Manager name"
                    value={form.manager}
                    onChange={(e) => setForm({ ...form, manager: e.target.value })}
                    required
                  />
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option>In Progress</option>
                    <option>On Track</option>
                    <option>Review</option>
                    <option>Completed</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Progress %"
                    value={form.progress}
                    onChange={(e) => setForm({ ...form, progress: e.target.value })}
                    required
                  />
                  <button className="primary-btn" type="submit">Save Project</button>
                </form>
              )}

              {loading ? (
                <p className="empty-message">Loading projects...</p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>PROJECT NAME</th>
                        <th>MANAGER</th>
                        <th>STATUS</th>
                        <th>PROGRESS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((project) => (
                        <tr key={project.id}>
                          <td><strong>{project.name}</strong></td>
                          <td>{project.manager}</td>
                          <td>
                            <span className={`status ${project.status === "On Track" ? "green" : "blue"}`}>
                              {project.status}
                            </span>
                          </td>
                          <td>
                            <div className="progress-cell">
                              <div className="progress-track">
                                <div
                                  className="progress-fill"
                                  style={{ width: `${project.progress}%` }}
                                ></div>
                              </div>
                              <span>{project.progress}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {projects.length === 0 && (
                        <tr><td colSpan="4">No projects found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {active !== "Dashboard" && active !== "Projects" && (
            <div className="panel module-panel">
              <div className="module-icon"><Factory size={35} /></div>
              <h2>{active} Management</h2>
              <p>This module is ready for future manufacturing workflow integration.</p>
              <span className="status blue">Module preview</span>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
