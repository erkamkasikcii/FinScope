using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;
using FinScopeBackend.Services;
using FinScopeBackend.Models;
using System.Security.Claims;
using System.Threading.Tasks;

namespace FinScopeBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CategoriesController : ControllerBase
    {
        private readonly MongoDbContext _context;

        public CategoriesController(MongoDbContext context)
        {
            _context = context;
        }

        private string? GetUserId()
        {
            return User.FindFirst("id")?.Value
                ?? User.FindFirst("sub")?.Value
                ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        // GET: /api/categories
        [HttpGet]
        public async Task<IActionResult> GetMyCategories()
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var list = await _context.Categories
                .Find(c => c.UserId == userId)
                .ToListAsync();

            return Ok(list);
        }

        // GET: /api/categories/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var item = await _context.Categories
                .Find(c => c.Id == id && c.UserId == userId)
                .FirstOrDefaultAsync();

            return item is null ? NotFound() : Ok(item);
        }

        // POST: /api/categories
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateCategoryRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            if (string.IsNullOrWhiteSpace(req.Name)) return BadRequest("Name zorunlu.");
            if (string.IsNullOrWhiteSpace(req.Type)) return BadRequest("Type zorunlu.");
            var allowed = new[] { "expense", "income" };
            if (!allowed.Contains(req.Type)) return BadRequest("Type: expense | income olmalı.");

            if (!string.IsNullOrWhiteSpace(req.ParentId) && !ObjectId.TryParse(req.ParentId, out _))
                return BadRequest("ParentId geçersiz.");

            // parent varsa aynı kullanıcının mı? (opsiyonel)
            if (!string.IsNullOrWhiteSpace(req.ParentId))
            {
                var parent = await _context.Categories
                    .Find(c => c.Id == req.ParentId && c.UserId == userId)
                    .FirstOrDefaultAsync();
                if (parent is null) return BadRequest("ParentId bulunamadı veya size ait değil.");
            }

            var color = string.IsNullOrWhiteSpace(req.Color) ? "#6B46C1" : req.Color.Trim();

            var entity = new Category
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = userId,
                Name = req.Name.Trim(),
                Type = req.Type,
                Color = color,
                ParentId = string.IsNullOrWhiteSpace(req.ParentId) ? null : req.ParentId
            };

            await _context.Categories.InsertOneAsync(entity);
            return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
        }

        // PUT: /api/categories/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateCategoryRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var existing = await _context.Categories
                .Find(c => c.Id == id && c.UserId == userId)
                .FirstOrDefaultAsync();

            if (existing is null) return NotFound();

            if (!string.IsNullOrWhiteSpace(req.Name))
                existing.Name = req.Name.Trim();

            if (!string.IsNullOrWhiteSpace(req.Type))
            {
                var allowed = new[] { "expense", "income" };
                if (!allowed.Contains(req.Type)) return BadRequest("Type: expense | income olmalı.");
                existing.Type = req.Type;
            }

            if (!string.IsNullOrWhiteSpace(req.Color))
                existing.Color = req.Color.Trim();

            if (req.ParentId != null) // null verildiyse parent'ı sıfırla
            {
                if (req.ParentId == "")
                {
                    existing.ParentId = null;
                }
                else
                {
                    if (!ObjectId.TryParse(req.ParentId, out _))
                        return BadRequest("ParentId geçersiz.");

                    var parent = await _context.Categories
                        .Find(c => c.Id == req.ParentId && c.UserId == userId)
                        .FirstOrDefaultAsync();
                    if (parent is null) return BadRequest("ParentId bulunamadı veya size ait değil.");

                    existing.ParentId = req.ParentId;
                }
            }

            var res = await _context.Categories.ReplaceOneAsync(
                c => c.Id == id && c.UserId == userId, existing);

            return res.MatchedCount == 0 ? NotFound() : NoContent();
        }

        // DELETE: /api/categories/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var res = await _context.Categories.DeleteOneAsync(
                c => c.Id == id && c.UserId == userId);

            return res.DeletedCount == 0 ? NotFound() : NoContent();
        }

        // ---------------- DTO sınıfları ----------------
        public class CreateCategoryRequest
        {
            public string Name { get; set; } = null!;
            public string? ParentId { get; set; } // opsiyonel
            public string Type { get; set; } = "expense"; // expense|income
            public string Color { get; set; } = "#6B46C1"; // opsiyonel
        }

        public class UpdateCategoryRequest
        {
            public string? Name { get; set; }
            public string? ParentId { get; set; }
            public string? Type { get; set; }     // expense|income
            public string? Color { get; set; }
        }
    }
}
