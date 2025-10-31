using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MiniPM.Api.Data;
using MiniPM.Api.Models;

namespace MiniPM.Api.Controllers
{
    [Authorize]
    [ApiController]
    public class TasksController : ControllerBase
    {
        private readonly AppDbContext _db;
        public TasksController(AppDbContext db) => _db = db;

        private int CurrentUserId => int.Parse(User.FindFirst("id")!.Value);

        [HttpPost("api/projects/{projectId}/tasks")]
        public async Task<IActionResult> Create(int projectId, TaskItem dto)
        {
            var project = await _db.Projects.FirstOrDefaultAsync(p => p.Id == projectId && p.OwnerId == CurrentUserId);
            if (project == null) return NotFound("Project not found or not yours");

            dto.ProjectId = projectId;
            _db.Tasks.Add(dto);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = dto.Id }, dto);
        }

        [HttpPut("api/tasks/{taskId}")]
        public async Task<IActionResult> Update(int taskId, TaskItem updated)
        {
            var task = await _db.Tasks.Include(t => t.Project).FirstOrDefaultAsync(t => t.Id == taskId);
            if (task == null || task.Project!.OwnerId != CurrentUserId) return NotFound();

            task.Title = updated.Title;
            task.DueDate = updated.DueDate;
            task.IsCompleted = updated.IsCompleted;

            await _db.SaveChangesAsync();
            return Ok(task);
        }

        [HttpDelete("api/tasks/{taskId}")]
        public async Task<IActionResult> Delete(int taskId)
        {
            var task = await _db.Tasks.Include(t => t.Project).FirstOrDefaultAsync(t => t.Id == taskId);
            if (task == null || task.Project!.OwnerId != CurrentUserId) return NotFound();

            _db.Tasks.Remove(task);
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("api/tasks/{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var task = await _db.Tasks.Include(t => t.Project).FirstOrDefaultAsync(t => t.Id == id);
            if (task == null || task.Project!.OwnerId != CurrentUserId) return NotFound();
            return Ok(task);
        }
    }
}
