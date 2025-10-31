using System.ComponentModel.DataAnnotations;

namespace MiniPM.Api.Models
{
    public class Project
    {
        public int Id { get; set; }

        [Required, StringLength(100, MinimumLength = 3)]
        public string Title { get; set; } = null!;

        public string? Description { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // owner
        public int OwnerId { get; set; }
        public User? Owner { get; set; }

        public List<TaskItem> Tasks { get; set; } = new();
    }
}
