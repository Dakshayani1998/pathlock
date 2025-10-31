using System.ComponentModel.DataAnnotations;

namespace MiniPM.Api.Models
{
    public class User
    {
        public int Id { get; set; }
        [Required, MaxLength(100)] public string Username { get; set; } = null!;
        [Required] public string PasswordHash { get; set; } = null!;
    }
}
