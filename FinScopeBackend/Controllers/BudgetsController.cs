using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;
using FinScopeBackend.Services;
using FinScopeBackend.Models;
using System.Security.Claims;
using System.Text.RegularExpressions;

namespace FinScopeBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BudgetsController : ControllerBase
    {
        private readonly MongoDbContext _context;
        public BudgetsController(MongoDbContext context) => _context = context;

        private string? GetUserId() =>
            User.FindFirst("id")?.Value
            ?? User.FindFirst("sub")?.Value
            ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        // GET: /api/budgets
        [HttpGet]
        public async Task<IActionResult> GetMyBudgets([FromQuery] string? period = null)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var filter = Builders<Budget>.Filter.Eq(b => b.UserId, userId);
            if (!string.IsNullOrWhiteSpace(period))
                filter &= Builders<Budget>.Filter.Eq(b => b.Period, period);

            var list = await _context.Budgets.Find(filter).ToListAsync();
            return Ok(list);
        }

        // GET: /api/budgets/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var item = await _context.Budgets
                .Find(b => b.Id == id && b.UserId == userId)
                .FirstOrDefaultAsync();

            return item is null ? NotFound() : Ok(item);
        }

        // POST: /api/budgets
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBudgetRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            // --- Validasyon ---
            if (string.IsNullOrWhiteSpace(req.Period))
                return BadRequest("Period zorunlu (örn: 2025-08).");
            if (!Regex.IsMatch(req.Period, @"^\d{4}-\d{2}$"))
                return BadRequest("Period formatı YYYY-MM olmalı.");

            if (req.TotalLimit < 0)
                return BadRequest("TotalLimit negatif olamaz.");

            if (req.CategoryLimits is null) req.CategoryLimits = new();
            // kategori limitleri: id geçerli mi, limit >= 0 mı, tekrar yok mu, sahiplik kontrolü
            var seen = new HashSet<string>();
            foreach (var cl in req.CategoryLimits)
            {
                if (!ObjectId.TryParse(cl.CategoryId, out _))
                    return BadRequest($"Geçersiz CategoryId: {cl.CategoryId}");
                if (cl.Limit < 0)
                    return BadRequest("Kategori limiti negatif olamaz.");
                if (!seen.Add(cl.CategoryId))
                    return BadRequest("Aynı CategoryId birden fazla kez verilmiş.");

                var cat = await _context.Categories
                    .Find(c => c.Id == cl.CategoryId && c.UserId == userId)
                    .FirstOrDefaultAsync();
                if (cat is null)
                    return BadRequest($"CategoryId bulunamadı veya size ait değil: {cl.CategoryId}");
            }

            // aynı dönem için 1 bütçe kuralı (istersen kaldır)
            var exists = await _context.Budgets
                .Find(b => b.UserId == userId && b.Period == req.Period)
                .AnyAsync();
            if (exists) return Conflict("Bu dönem için zaten bir bütçe var.");

            var entity = new Budget
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = userId,
                Period = req.Period,
                TotalLimit = req.TotalLimit,
                CategoryLimits = req.CategoryLimits
                    .Select(x => new CategoryLimit { CategoryId = x.CategoryId, Limit = x.Limit })
                    .ToList()
            };

            await _context.Budgets.InsertOneAsync(entity);
            return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
        }

        // PUT: /api/budgets/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateBudgetRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var existing = await _context.Budgets
                .Find(b => b.Id == id && b.UserId == userId)
                .FirstOrDefaultAsync();
            if (existing is null) return NotFound();

            if (req.Period is not null)
            {
                if (!Regex.IsMatch(req.Period, @"^\d{4}-\d{2}$"))
                    return BadRequest("Period formatı YYYY-MM olmalı.");
                // aynı dönem çakışması
                var clash = await _context.Budgets
                    .Find(b => b.UserId == userId && b.Period == req.Period && b.Id != id)
                    .AnyAsync();
                if (clash) return Conflict("Bu dönem için başka bir bütçe zaten var.");
                existing.Period = req.Period;
            }

            if (req.TotalLimit is not null)
            {
                if (req.TotalLimit < 0) return BadRequest("TotalLimit negatif olamaz.");
                existing.TotalLimit = req.TotalLimit.Value;
            }

            if (req.CategoryLimits is not null)
            {
                var seen = new HashSet<string>();
                foreach (var cl in req.CategoryLimits)
                {
                    if (!ObjectId.TryParse(cl.CategoryId, out _))
                        return BadRequest($"Geçersiz CategoryId: {cl.CategoryId}");
                    if (cl.Limit < 0)
                        return BadRequest("Kategori limiti negatif olamaz.");
                    if (!seen.Add(cl.CategoryId))
                        return BadRequest("Aynı CategoryId birden fazla kez verilmiş.");

                    var cat = await _context.Categories
                        .Find(c => c.Id == cl.CategoryId && c.UserId == userId)
                        .FirstOrDefaultAsync();
                    if (cat is null)
                        return BadRequest($"CategoryId bulunamadı veya size ait değil: {cl.CategoryId}");
                }
                existing.CategoryLimits = req.CategoryLimits
                    .Select(x => new CategoryLimit { CategoryId = x.CategoryId, Limit = x.Limit })
                    .ToList();
            }

            var res = await _context.Budgets.ReplaceOneAsync(
                b => b.Id == id && b.UserId == userId, existing);

            return res.MatchedCount == 0 ? NotFound() : NoContent();
        }

        // DELETE: /api/budgets/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var res = await _context.Budgets.DeleteOneAsync(
                b => b.Id == id && b.UserId == userId);

            return res.DeletedCount == 0 ? NotFound() : NoContent();
        }

        // ------- DTO'lar --------
        public class CreateBudgetRequest
        {
            public string Period { get; set; } = null!;          // "YYYY-MM"
            public decimal TotalLimit { get; set; } = 0;
            public List<CategoryLimitDto>? CategoryLimits { get; set; }
        }

        public class UpdateBudgetRequest
        {
            public string? Period { get; set; }                  // "YYYY-MM"
            public decimal? TotalLimit { get; set; }
            public List<CategoryLimitDto>? CategoryLimits { get; set; }
        }

        public class CategoryLimitDto
        {
            public string CategoryId { get; set; } = null!;
            public decimal Limit { get; set; }
        }
    }
}
