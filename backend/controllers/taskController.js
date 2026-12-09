const Task = require("../models/Task");
const getUserId = (req) => req.user.id || req.user._id;


// 1. View all tasks for this student
const getTasks = async (req, res) => {
    try {
      const tasks = await Task.find({
        user: getUserId(req)
      });
  
      res.status(200).json(tasks);
  
    } catch (error) {
      res.status(500).json({
        message: "Failed to load tasks",
        error: error.message
      });
    }
  };


  // 2. Add a new task
const createTask = async (req, res) => {
    try {
      const { title, dueDate } = req.body;
  
      if (!title || typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Task title is required"
        });
      }
  
      const newTask = await Task.create({
        user: getUserId(req),
        title: title.trim(),
        dueDate: dueDate || undefined
      });
  
      res.status(201).json(newTask);
  
    } catch (error) {
      res.status(500).json({
        message: "Failed to add task",
        error: error.message
      });
    }
  };


// 3. Update an existing task
const updateTask = async (req, res) => {
    try {
      const { id } = req.params;
      const { title, dueDate, completed } = req.body;
  
      const updates = {};
  
      if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
          return res.status(400).json({
            message: "Task title cannot be empty"
          });
        }
  
        updates.title = title.trim();
      }
  
      if (dueDate !== undefined) {
        updates.dueDate = dueDate || null;
      }
  
      if (completed !== undefined) {
        if (typeof completed !== "boolean") {
          return res.status(400).json({
            message: "Invalid completion status"
          });
        }
  
        updates.completed = completed;
      }
  
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No updates provided"
        });
      }
  
      const updatedTask = await Task.findOneAndUpdate(
        { _id: id, user: getUserId(req) },
        updates,
        { new: true, runValidators: true }
      );
  
      if (!updatedTask) {
        return res.status(404).json({
          message: "Task not found"
        });
      }
  
      res.status(200).json(updatedTask);
  
    } catch (error) {
      res.status(500).json({
        message: "Failed to update task",
        error: error.message
      });
    }
  };
  

// 4. Delete an existing task
const deleteTask = async (req, res) => {
    try {
      const { id } = req.params;
  
      const deletedTask = await Task.findOneAndDelete({
        _id: id,
        user: getUserId(req)
      });
  
      if (!deletedTask) {
        return res.status(404).json({
          message: "Task not found"
        });
      }
  
      res.status(200).json({
        message: "Task deleted",
        id
      });
  
    } catch (error) {
      res.status(500).json({
        message: "Failed to delete task",
        error: error.message
      });
    }
  };
  
  module.exports = {
    getTasks,
    createTask,
    updateTask,
    deleteTask
  };