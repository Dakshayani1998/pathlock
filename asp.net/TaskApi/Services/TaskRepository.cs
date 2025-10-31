using System;
using System.Collections.Generic;
using System.Linq;
using TaskApi.Models;

namespace TaskApi.Services
{
    public class TaskRepository
    {
        private readonly List<TaskItem> _tasks = new();

        public IEnumerable<TaskItem> GetAll() => _tasks;

        public TaskItem? Get(Guid id) => _tasks.FirstOrDefault(t => t.Id == id);

        public TaskItem Add(TaskItem task)
        {
            task.Id = Guid.NewGuid();
            _tasks.Add(task);
            return task;
        }

        public bool Update(Guid id, TaskItem updated)
        {
            var existing = Get(id);
            if (existing == null) return false;
            existing.Description = updated.Description;
            existing.IsCompleted = updated.IsCompleted;
            return true;
        }

        public bool Delete(Guid id)
        {
            var existing = Get(id);
            if (existing == null) return false;
            _tasks.Remove(existing);
            return true;
        }
    }
}
