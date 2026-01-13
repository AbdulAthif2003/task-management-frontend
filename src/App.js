import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [remark, setRemark] = useState("");
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("CREATED");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = () => {
    axios
      .get("http://localhost:8081/api/tasks")
      .then((res) => setTasks(res.data))
      .catch((err) => console.error(err));
  };

  const resetForm = () => {
    setTitle("");
    setDeadline("");
    setRemark("");
    setEditId(null);
    fetchTasks();
  };

  const saveTask = () => {
    if (!title || !deadline) {
      alert("Title and deadline are required");
      return;
    }

    const payload = {
      title,
      deadline,
      remark,
      status: "PENDING",
    };

    if (editId) {
      axios
        .put(`http://localhost:8081/api/tasks/${editId}`, payload)
        .then(resetForm);
    } else {
      axios
        .post("http://localhost:8081/api/tasks", payload)
        .then(resetForm);
    }
  };

  const editTask = (task) => {
    setEditId(task.id);
    setTitle(task.title);
    setDeadline(task.deadline);
    setRemark(task.remark || "");
  };

  const deleteTask = (id) => {
    if (window.confirm("Delete this task?")) {
      axios
        .delete(`http://localhost:8081/api/tasks/${id}`)
        .then(fetchTasks);
    }
  };

  const completeTask = (id) => {
    axios
      .put(`http://localhost:8081/api/tasks/${id}/status?status=COMPLETED`)
      .then(fetchTasks);
  };

  const processedTasks = tasks
    .filter((task) => {
      if (filter === "ALL") return true;
      return task.status === filter;
    })
    .sort((a, b) => {
      if (sortBy === "DEADLINE") {
        return new Date(a.deadline) - new Date(b.deadline);
      }
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

  return (
    <div className="container py-4">
      <h1 className="app-title">📝 Task Manager</h1>

      {/* Add / Edit Task */}
      <div className="card p-4 mb-4">
        <div className="row g-3">
          <div className="col-md-4">
            <input
              className="form-control input-box"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <input
              type="date"
              className="form-control input-box"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          <div className="col-md-5">
            <input
              className="form-control input-box"
              placeholder="Remark (optional)"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
          </div>

          <div className="col-md-12 d-grid">
            <button className="btn btn-violet" onClick={saveTask}>
              {editId ? "Update Task" : "Add Task"}
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-md-3">
          <select
            className="form-select filter-box"
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="ALL">All</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="col-md-3">
          <select
            className="form-select filter-box"
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="CREATED">Sort by Created</option>
            <option value="DEADLINE">Sort by Deadline</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {processedTasks.map((task) => (
        <div
          key={task.id}
          className={`card p-3 mb-3 task-card ${
            task.status === "COMPLETED" ? "task-completed" : ""
          }`}
        >
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <h5>{task.title}</h5>
              <p className="deadline">Deadline: {task.deadline}</p>
              {task.remark && <p><b>Remark:</b> {task.remark}</p>}
              <small>Status: {task.status}</small>
            </div>

            <div>
              {task.status === "PENDING" && (
                <button
                  className="btn btn-violet btn-sm me-2"
                  onClick={() => completeTask(task.id)}
                >
                  Complete
                </button>
              )}

              <button
                className="btn btn-secondary btn-sm me-2"
                onClick={() => editTask(task)}
              >
                Edit
              </button>

              <button
                className="btn btn-danger btn-sm"
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
