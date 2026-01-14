const { useEffect, useMemo, useState } = React;
const supabase = window.supabase.createClient(
  "https://tegfbampiwyyebwfxxkm.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlZ2ZiYW1waXd5eWVid2Z4eGttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5MjYzMTcsImV4cCI6MjA4MDUwMjMxN30.lxtY66VIYckyNH-Jx-j4RBF2HABUbW4dE1FYR6d9pwo"
);

const priorityColors = {
  low: "#00c839ff",
  medium: "#ffda33ff",
  high: "#ff3939ff",
};

function useAuth() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener?.subscription.unsubscribe();
    };
  }, []);

  return { session, loading };
}

function Landing({ onLogin, onRegister }) {
  const landingLayout = {
    card: {
      display: "flex",
      flexWrap: "wrap",
      gap: "32px",
      alignItems: "stretch",
    },
    textColumn: {
      flex: "1 1 520px",
      minWidth: "280px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      textAlign: "left",
    },
    textInner: {
      width: "100%",
      maxWidth: "560px",
      margin: "0 auto",
    },
    imageColumn: {
      flex: "0 1 320px",
      minWidth: "220px",
      maxWidth: "360px",
      width: "min(360px, 100%)",
      marginLeft: 0,
      alignSelf: "center",
    },
  };

  return (
    <div className="landing">
      <div className="landing-card" style={landingLayout.card}>

        <div className="landing-text" style={landingLayout.textColumn}>
          <div style={landingLayout.textInner}>
            <h1>SIRO</h1>
            <p className="tagline">Where your tasks find their orbit</p>
            <p className="body">Inspired by Sirius, the brightest star that ancient travelers used for guidance.
            We'll help you navigate your tasks with clarity, stability, and a steady shine.</p>
            <br></br>
            <div className="cta-row">
              <button className="btn primary" onClick={onRegister}>Register</button>
              <button className="btn ghost" onClick={onLogin}>Log in</button>
            </div>
          </div>
        </div>

        <div
          className="constellation"
          aria-hidden="true"
          style={landingLayout.imageColumn}
        >
          <img
            className="constellation-img"
            src="siriusb.jpg"
            alt="Sirius"
            loading="lazy"
          />
          {/*<div className="glow" />
          <div className="stars">
            {[...Array(18)].map((_, i) => (
              <span key={i} style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%` }} />
            ))}
          </div>*/}
        </div>

      </div>
    </div>
  );
}

function AuthCard({ mode = "login", onSubmit, onBack, loading }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const isLogin = mode === "login";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await onSubmit(email, password);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="card-head">
          <button className="btn link" onClick={onBack}>← Back</button>
          <h2>{isLogin ? "Login" : "Register"}</h2>
        </div>
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button className="btn primary block" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isLogin ? "Login" : "Register"}
          </button>
          {!isLogin && (
            <p className="hint">Email confirmation is required. Check your inbox to complete registration!</p>
          )}
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    </div>
  );
}

function Navbar({ userEmail, onLogout, onShowAll, onShowListSelect, lists, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="nav">
      <div className="logo">
        <a href="http://127.0.0.1:5500/index.html">SIRO</a>
      </div>
      <div className="slogan">where your tasks find their orbit</div>
      <nav>
        <div className="dropdown">
          <button
            className="btn link"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            View Lists ▾
          </button>
          {open && (
            <div className="dropdown-menu">
              {lists.length === 0 && <div className="dropdown-item muted">No lists yet</div>}
              {lists.map((list) => (
                <button
                  key={list.id}
                  className="dropdown-item"
                  onClick={() => {
                    onShowListSelect(list);
                    setOpen(false);
                  }}
                >
                  {list.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="btn link" onClick={onShowAll}>All Tasks</button>
      </nav>
      <div className="nav-right">
        <button
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-pressed={theme === "light"}
          title="Toggle theme"
        >
          <span className="toggle-label">{theme === "light" ? "Light" : "Dark"}</span>
          <span className="track">
            <span className="thumb" />
          </span>
        </button>
        <span className="user">{userEmail}</span>
        <button className="btn ghost" onClick={onLogout}>Logout</button>
      </div>
    </header>
  );
}

function TaskCard({ task, onToggle, onDelete, onEdit }) {
  const color = priorityColors[task.priority] || priorityColors.low;
  return (
    <div className={`task-card ${task.completed ? "done" : ""}`}>
      <div className="task-main">
        <div className="dot" style={{ backgroundColor: color }} />
        <div>
          <div className="title-row">
            <h4>{task.title}</h4>
            {task.list_name && <span className="pill">List: {task.list_name}</span>}
          </div>
          {task.description && <p className="desc">{task.description}</p>}
        </div>
      </div>
      <div className="task-actions">
        {onEdit && (
          <button className="icon-btn" title="Edit" onClick={() => onEdit(task)}>
            Edit
          </button>
        )}
        <button className="icon-btn" title="Toggle complete" onClick={() => onToggle(task)}>
          {task.completed ? "Incomplete" : "Complete"}
        </button>
        <button className="icon-btn" title="Delete" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </div>
  );
}

function TaskModal({ open, task, lists, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("low");
  const [listId, setListId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title || "");
      setDescription(task.description || "");
      setPriority(task.priority || "low");
      setListId(task.list_id ? String(task.list_id) : "");
      setError("");
    }
  }, [task]);

  if (!open || !task) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    await onSave({
      id: task.id,
      title: title.trim(),
      description: description.trim(),
      priority,
      list_id: listId || null,
    }).catch((err) => setError(err.message));
  };

  const overlayStyle = {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "16px",
  };

  const cardStyle = {
    maxWidth: "520px",
    width: "100%",
    background: "var(--edit-panel)",
    borderRadius: "24px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow)",
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div className="edit-panel" style={cardStyle} onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <h3>Edit Task</h3>
          <button className="btn ghost" type="button" onClick={onClose}>Close</button>
        </div>
        <form className="stack" onSubmit={handleSubmit}>
          <label>
            Name
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task name" />
          </label>
          <label>
            Description
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional" />
          </label>
          <label>
            Priority
            <div className="priority-row">
              {["low", "medium", "high"].map((p) => (
                <button
                  type="button"
                  key={p}
                  className={`pill selectable ${priority === p ? "active" : ""}`}
                  onClick={() => setPriority(p)}
                >
                  <span className="dot" style={{ backgroundColor: priorityColors[p] || priorityColors.low }} /> {p}
                </button>
              ))}
            </div>
          </label>
          <label>
            Assign to List
            <select value={listId} onChange={(e) => setListId(e.target.value)}>
              <option value="">No list selected</option>
              {lists.map((list) => (
                <option key={list.id} value={list.id}>{list.name}</option>
              ))}
            </select>
          </label>
          <button className="btn primary block" type="submit">Save Changes</button>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    </div>
  );
}

function ListModal({ open, list, onClose, onSave }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (list) {
      setName(list.name || "");
      setError("");
    }
  }, [list]);

  if (!open || !list) return null;

  const overlayStyle = {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "16px",
  };

  const cardStyle = {
    maxWidth: "420px",
    width: "100%",
    background: "var(--edit-panel)",
    borderRadius: "20px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow)",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    await onSave({ id: list.id, name: name.trim() }).catch((err) => setError(err.message));
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div className="edit-panel" style={cardStyle} onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <h3>Edit List</h3>
          <button className="btn ghost" type="button" onClick={onClose}>Close</button>
        </div>
        <form className="stack" onSubmit={handleSubmit}>
          <label>
            List name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="List name" />
          </label>
          <button className="btn primary block" type="submit">Save</button>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    </div>
  );
}

function TaskForm({ lists, onAdd }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("low");
  const [listId, setListId] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    try {
      await onAdd({
        title: title.trim(),
        description: description.trim(),
        priority,
        list_id: listId || null,
      });
      setTitle("");
      setDescription("");
      setPriority("low");
      setListId("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="panel">
      <h3>Add New Task</h3>
      <form className="stack" onSubmit={handleSubmit}>
        <label>
          Name
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="enter the task you want to complete" />
        </label>
        <label>
          Description
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="add an optional description to your task" />
        </label>
        <label>
          Priority
          <div className="priority-row">
            {["low", "medium", "high"].map((p) => (
              <button
                type="button"
                key={p}
                className={`pill selectable ${priority === p ? "active" : ""}`}
                onClick={() => setPriority(p)}
              >
                <span className="dot" style={{ backgroundColor: priorityColors[p] || priorityColors.low }} /> {p}
              </button>
            ))}
          </div>
        </label>
        <label>
          Assign to List
          <select value={listId} onChange={(e) => setListId(e.target.value)}>
            <option value="">no list assigned</option>
            {lists.map((list) => (
              <option key={list.id} value={list.id}>{list.name}</option>
            ))}
          </select>
        </label>
        <button className="btn primary block" type="submit">Add</button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}

function ListForm({ onAdd }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    try {
      await onAdd(name.trim());
      setName("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="list-form" onSubmit={handleSubmit}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="List name" />
      <button className="btn primary" type="submit">Add list</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

function ListsPanel({ lists, onSelectList, onEditList, onDeleteList }) {
  return (
    <div className="panel lists">
      <div className="list-items">
        {lists.map((list) => (
          <div key={list.id} className="list-item">
            <div
              style={{ display: "flex", alignItems: "center", gap: "8px", flex: "1 1 auto", cursor: "pointer" }}
              onClick={() => onSelectList(list)}
            >
              <span style={{ flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{list.name}</span>
              /*<span className="chevron">›</span>*/
            </div>
            <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
              <button className="icon-btn" onClick={() => onEditList(list)} title="Edit list name">Edit</button>
              <button className="icon-btn" onClick={() => onDeleteList(list)} title="Delete list">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard({
  tasks,
  lists,
  onToggleTask,
  onDeleteTask,
  onAddTask,
  onAddList,
  onSelectList,
  onEditList,
  onDeleteList,
  completionMessages,
  onEditTask,
}) {
  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="dashboard">
      <div className="grid two">
        <CompletedOrbit tasks={done} messages={completionMessages} />
        <TaskForm lists={lists} onAdd={onAddTask} />
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>Tasks</h3>
          <span className="chip">{pending.length} open</span>
        </div>
        <div className="stack">
          {pending.map((task) => (
            <TaskCard key={task.id} task={task} onToggle={onToggleTask} onDelete={onDeleteTask} onEdit={onEditTask} />
          ))}
          {pending.length === 0 && <p className="muted">No tasks yet. Add one!</p>}
        </div>
      </div>

      <div className="grid two">
        <div className="panel">
          <h3>Completed Tasks</h3>
          <div className="stack">
            {done.map((task) => (
              <TaskCard key={task.id} task={task} onToggle={onToggleTask} onDelete={onDeleteTask} onEdit={onEditTask} />
            ))}
            {done.length === 0 && <p className="muted">Nothing completed yet.</p>}
          </div>
        </div>
        <div className="panel">
          <h3>Lists</h3>
          <ListForm onAdd={onAddList} />
          <ListsPanel lists={lists} onSelectList={onSelectList} onEditList={onEditList} onDeleteList={onDeleteList} />
        </div>
      </div>
    </div>
  );
}

function ListView({ list, tasks, onBack, onToggleTask, onDeleteTask, onEditTask }) {
  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="dashboard">
      <div className="panel list-header">
        <div>
          <h2>Tasks in “{list.name}”</h2>
          <p className="muted">Stay on target.</p>
        </div>
        <button className="btn ghost" onClick={onBack}>← All Tasks</button>
      </div>

      <div className="panel">
        <h3>All Tasks</h3>
        <div className="stack">
          {pending.map((task) => (
            <TaskCard key={task.id} task={task} onToggle={onToggleTask} onDelete={onDeleteTask} onEdit={onEditTask} />
          ))}
          {pending.length === 0 && <p className="muted">No open tasks in this list.</p>}
        </div>
      </div>

      <div className="panel">
        <h3>Completed Tasks</h3>
        <div className="stack">
          {done.map((task) => (
            <TaskCard key={task.id} task={task} onToggle={onToggleTask} onDelete={onDeleteTask} onEdit={onEditTask} />
          ))}
          {done.length === 0 && <p className="muted">Nothing completed here yet.</p>}
        </div>
      </div>
    </div>
  );
}

function AllTasksView({ tasks, onBack, onToggleTask, onDeleteTask, onEditTask }) {
  return (
    <div className="dashboard">
      <div className="panel list-header">
        <div>
          <h2>All Tasks</h2>
          <p className="muted">Edit, complete, or delete any task.</p>
        </div>
        <button className="btn ghost" onClick={onBack}>← Back</button>
      </div>

      <div className="panel">
        <h3>All Tasks</h3>
        <div className="stack">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={onToggleTask}
              onDelete={onDeleteTask}
              onEdit={onEditTask}
            />
          ))}
          {tasks.length === 0 && <p className="muted">No tasks yet.</p>}
        </div>
      </div>
    </div>
  );
}

function CompletedOrbit({ tasks, messages }) {
  if (!tasks.length) {
    return (
      <div className="panel orbit-panel empty-orbit">
        <p className="muted">Complete tasks to see them orbit here.</p>
      </div>
    );
  }

  return (
    <div className="panel orbit-panel">
      {messages.length > 0 && (
        <div className="orbit-message">
          {messages.map((m, idx) => (
            <div key={`${m}-${idx}`}>{m}</div>
          ))}
        </div>
      )}
      <div className="orbit-container">
        <div className="star" />
        {tasks.map((task, idx) => (
          <div
            key={task.id}
            className="planet"
            style={{ animationDuration: `${14 + idx * 2}s`, transform: `rotate(${idx * 25}deg)` }}
          >
            <span className="planet-name">{task.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const { session, loading } = useAuth();
  const user = session?.user;
  const [view, setView] = useState("landing"); // landing | login | register | dashboard | list | all
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [currentList, setCurrentList] = useState(null);
  const [busy, setBusy] = useState(false);
  const [completionMessages, setCompletionMessages] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [editingList, setEditingList] = useState(null);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const saved = localStorage.getItem("siro-theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    localStorage.setItem("siro-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (session) {
      setView("dashboard");
      fetchLists();
      fetchTasks();
    } else if (!loading) {
      setView("landing");
    }
  }, [session, loading]);

  const fetchLists = async () => {
    const { data, error } = await supabase
      .from("task_lists")
      .select("id, name, created_at")
      .order("created_at", { ascending: true });
    if (!error) setLists(data || []);
  };

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("id, title, description, priority, completed, list_id, created_at, task_lists(name)")
      .order("created_at", { ascending: false });
    if (!error) {
      const normalized = (data || []).map((t) => ({
        ...t,
        list_name: t.task_lists?.name || null,
      }));
      setTasks(normalized);
    }
  };

  const handleRegister = async (email, password) => {
    setBusy(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) throw error;
    alert("Registration submitted. Please check your email to confirm your account.");
    setView("login");
  };

  const handleLogin = async (email, password) => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) throw error;
    setView("dashboard");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setLists([]);
    setTasks([]);
    setCurrentList(null);
    setView("landing");
  };

  const handleAddList = async (name) => {
    if (!user) throw new Error("Not signed in");
    const { data, error } = await supabase
      .from("task_lists")
      .insert([{ name, user_id: user.id }])
      .select()
      .single();
    if (error) throw error;
    setLists((prev) => [...prev, data]);
  };

  const handleAddTask = async ({ title, description, priority, list_id }) => {
    if (!user) throw new Error("Not signed in");
    const { data, error } = await supabase
      .from("tasks")
      .insert([{ title, description, priority, list_id: list_id ? Number(list_id) : null, user_id: user.id }])
      .select("id, title, description, priority, completed, list_id, created_at, task_lists(name)")
      .single();
    if (error) throw error;
    setTasks((prev) => [
      { ...data, list_name: data.task_lists?.name || null },
      ...prev,
    ]);
  };

  const handleToggleTask = async (task) => {
    const { error } = await supabase
      .from("tasks")
      .update({ completed: !task.completed })
      .eq("id", task.id);
    if (!error) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)),
      );
      if (!task.completed) {
        setCompletionMessages((prev) => [...prev, `"${task.title}" joined the orbit!`]);
      }
    }
  };

  const handleDeleteTask = async (taskId) => {
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);
    if (!error) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
  };

  const handleSaveTaskChanges = async ({ id, title, description, priority, list_id }) => {
    const { data, error } = await supabase
      .from("tasks")
      .update({
        title,
        description,
        priority,
        list_id: list_id ? Number(list_id) : null,
      })
      .eq("id", id)
      .select("id, title, description, priority, completed, list_id, task_lists(name)")
      .single();
    if (error) throw error;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, ...data, list_name: data.task_lists?.name || null } : t,
      ),
    );
    setEditingTask(null);
  };

  const handleEditList = (list) => {
    setEditingList(list);
  };

  const handleSaveListName = async ({ id, name }) => {
    const { data, error } = await supabase
      .from("task_lists")
      .update({ name })
      .eq("id", id)
      .select("id, name")
      .single();
    if (error) throw error;
    setLists((prev) => prev.map((l) => (l.id === id ? { ...l, name: data.name } : l)));
    setTasks((prev) => prev.map((t) => (t.list_id === id ? { ...t, list_name: data.name } : t)));
    if (currentList?.id === id) {
      setCurrentList({ ...currentList, name: data.name });
    }
    setEditingList(null);
  };

  const handleDeleteList = async (list) => {
    await supabase.from("tasks").update({ list_id: null }).eq("list_id", list.id);
    const { error } = await supabase.from("task_lists").delete().eq("id", list.id);
    if (error) throw error;
    setLists((prev) => prev.filter((l) => l.id !== list.id));
    setTasks((prev) => prev.map((t) => (t.list_id === list.id ? { ...t, list_id: null, list_name: null } : t)));
    if (currentList?.id === list.id) {
      setCurrentList(null);
      setView("dashboard");
    }
  };

  const filteredTasks = useMemo(() => {
    if (!currentList) return tasks;
    return tasks.filter((t) => t.list_id === currentList.id);
  }, [tasks, currentList]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="page">
      {session && (
        <Navbar
          userEmail={user?.email}
          onLogout={handleLogout}
          onShowAll={() => { setCurrentList(null); setView("all"); }}
          onShowListSelect={(list) => { setCurrentList(list); setView("list"); }}
          lists={lists}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        />
      )}

      {!session && view === "landing" && (
        <Landing onLogin={() => setView("login")} onRegister={() => setView("register")} />
      )}

      {!session && view === "login" && (
        <AuthCard mode="login" onSubmit={handleLogin} onBack={() => setView("landing")} loading={busy} />
      )}

      {!session && view === "register" && (
        <AuthCard mode="register" onSubmit={handleRegister} onBack={() => setView("landing")} loading={busy} />
      )}

      {session && view === "dashboard" && !currentList && (
        <Dashboard
          tasks={tasks}
          lists={lists}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onAddTask={handleAddTask}
          onAddList={handleAddList}
          onSelectList={(list) => { setCurrentList(list); setView("list"); }}
          onEditList={handleEditList}
          onDeleteList={handleDeleteList}
          completionMessages={completionMessages}
          onEditTask={handleEditTask}
        />
      )}

      {session && view === "list" && currentList && (
        <ListView
          list={currentList}
          tasks={filteredTasks}
          onBack={() => { setCurrentList(null); setView("dashboard"); }}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
        />
      )}

      {session && view === "all" && (
        <AllTasksView
          tasks={tasks}
          onBack={() => { setCurrentList(null); setView("dashboard"); }}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
        />
      )}

      <ListModal
        open={Boolean(editingList)}
        list={editingList}
        onClose={() => setEditingList(null)}
        onSave={handleSaveListName}
      />

      <TaskModal
        open={Boolean(editingTask)}
        task={editingTask}
        lists={lists}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveTaskChanges}
      />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
