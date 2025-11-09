/* eslint-disable no-unused-vars */

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Cell
} from "recharts";

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });
  const [task, setTask] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (task.trim() === "") return;
    const newTask = { id: Date.now(), text: task, status: "pending" };
    setTasks([...tasks, newTask]);
    setTask("");
  };

  const markCompleted = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id && t.status === "pending" ? { ...t, status: "completed" } : t
      )
    );
  };

  const markFailed = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id && t.status === "pending" ? { ...t, status: "failed" } : t
      )
    );
  };

  const deleteTask = (id) => {
    const today = new Date().toISOString().split("T")[0];
    const deletionData = JSON.parse(localStorage.getItem("deletions") || "{}");
    const deletedToday = deletionData[today] || 0;

    if (deletedToday >= 3) {
      setMessage("Daily delete limit reached");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    const newTasks = tasks.filter((t) => !(t.id === id && t.status === "pending"));
    setTasks(newTasks);

    deletionData[today] = deletedToday + 1;
    localStorage.setItem("deletions", JSON.stringify(deletionData));
  };

  const progress =
    tasks.length === 0
      ? 0
      : Math.round(
          (tasks.filter((t) => t.status === "completed").length / tasks.length) * 100
        );

  const statusColors = {
    pending: "text-yellow-600 ",
    completed: "text-green-600",
    failed: "text-red-500 line-through",
  };

  // Task counts
  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const failedCount = tasks.filter((t) => t.status === "failed").length;

  const chartData = [
    { name: "Pending", count: pendingCount },
    { name: "Completed", count: completedCount },
    { name: "Failed", count: failedCount },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-r from-green-200 to-blue-200 p-6">
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-3xl"
  >
    <h1 className="text-3xl font-bold text-center mb-6">Habit Tracker</h1>

    {/* Dashboard Section */}
    <div className="mb-6">
      {/* Task Counts */}
      <div className="flex justify-around mb-4 font-bold text-lg">
        <div className="text-yellow-600">Pending: {pendingCount}</div>
        <div className="text-green-600">Completed: {completedCount}</div>
        <div className="text-red-500">Failed: {failedCount}</div>
      </div>

      {/* Bar Chart */}
      <div className="w-full h-48">
<ResponsiveContainer width="100%" height="100%">
  <BarChart data={chartData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="name" />
    <YAxis allowDecimals={false} />
    <Tooltip />
    <Bar 
      dataKey="count" 
      fill="#8884d8" 
      // dynamically set color
      data={chartData}
      >
      {chartData.map((entry, index) => (
        <Cell
          key={`cell-${index}`}
          fill={
            entry.name === "Pending"
              ? "#FACC15" // yellow
              : entry.name === "Completed"
              ? "#22C55E" // green
              : "#EF4444" // red
          }
        />
      ))}
    </Bar>
  </BarChart>
</ResponsiveContainer>

      </div>
    </div>

    {/* Add Task Input */}
    <div className="flex mb-4">
      <input
        type="text"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder="Enter a task..."
        className="flex-grow border rounded-l-lg px-3 py-2 focus:outline-none"
      />
      <button
        onClick={addTask}
        className="bg-blue-500 text-white px-4 py-2 rounded-r-lg hover:bg-blue-600"
      >
        Add
      </button>
    </div>

    {/* Progress Bar */}
    <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
      <div
        className="bg-green-500 h-3 rounded-full transition-all"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
    <p className="text-sm text-gray-600 mb-4">Progress: {progress}%</p>

    {/* Daily Delete Limit Message */}
    {message && (
      <p className="text-red-500 text-center mb-2 font-medium">{message}</p>
    )}

    {/* Task List */}
    <ul className="space-y-2">
      {tasks.map((t) => (
        <motion.li
          key={t.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center justify-between bg-gray-100 p-2 rounded-lg"
        >
      <span className={`flex-grow px-2 text-2xl font-medium ${statusColors[t.status]}`}>
  {t.text} 
  {t.status === "pending" && (
    <span className="ml-2 inline-block w-3 h-3 rounded-full bg-yellow-500 animate-pulse"></span>
  )}
  {t.status === "completed" && (
    <span className="ml-2 inline-block w-3 h-3 rounded-full bg-green-500 animate-bounce"></span>
  )}
  {t.status === "failed" && (
    <span className="ml-2 inline-block w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
  )}
</span>


          {/* Complete Button */}
          <button
            onClick={() => markCompleted(t.id)}
            className="text-green-500 hover:text-green-700 ml-2"
            title="Mark Completed"
          >
            ✔
          </button>

          {/* Failed Button */}
          <button
            onClick={() => markFailed(t.id)}
            className="text-red-500 hover:text-red-700 ml-2"
            title="Mark Failed"
          >
            ✘
          </button>

          {/* Delete Button */}
          <button
            onClick={() => deleteTask(t.id)}
            className="text-gray-500 hover:text-gray-700 ml-2"
            title="Delete Task"
          >
            🗑
          </button>
        </motion.li>
      ))}
    </ul>
  </motion.div>
</div>

  );
}

