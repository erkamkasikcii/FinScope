using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;
using FinScopeBackend.Services;
using FinScopeBackend.Models;
using System.Security.Claims;

namespace FinScopeBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TransactionsController : ControllerBase
    {
        private readonly MongoDbContext _context;
        public TransactionsController(MongoDbContext context) => _context = context;

        // Sadeleştirilmiş versiyon -> sadece "sub" claim’i okunuyor
        private string? GetUserId()
        {
            return User.FindFirst("sub")?.Value;
        }

        // ---- READ ----
        [HttpGet]
        public async Task<IActionResult> GetMyTransactions([FromQuery] DateTime? from = null, [FromQuery] DateTime? to = null)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var filter = Builders<Transaction>.Filter.Eq(t => t.UserId, userId);
            if (from.HasValue) filter &= Builders<Transaction>.Filter.Gte(t => t.Date, from.Value);
            if (to.HasValue)   filter &= Builders<Transaction>.Filter.Lte(t => t.Date, to.Value);

            var list = await _context.Transactions.Find(filter)
                .SortByDescending(t => t.Date)
                .ToListAsync();

            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var item = await _context.Transactions
                .Find(t => t.Id == id && t.UserId == userId)
                .FirstOrDefaultAsync();

            return item is null ? NotFound() : Ok(item);
        }

        // ---- CREATE ----
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateTransactionRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            // Validasyon
            if (!ObjectId.TryParse(req.AccountId, out _))
                return BadRequest("AccountId geçersiz.");
            if (!ObjectId.TryParse(req.CategoryId, out _))
                return BadRequest("CategoryId geçersiz.");
            if (req.Amount == 0) return BadRequest("Amount 0 olamaz.");
            var allowedTypes = new[] { "expense", "income" };
            if (string.IsNullOrWhiteSpace(req.Type) || !allowedTypes.Contains(req.Type))
                return BadRequest("Type: expense | income olmalı.");

            // Sahiplik
            var acc = await _context.Accounts
                .Find(a => a.Id == req.AccountId && a.UserId == userId)
                .FirstOrDefaultAsync();
            if (acc is null) return BadRequest("AccountId bulunamadı veya size ait değil.");

            var cat = await _context.Categories
                .Find(c => c.Id == req.CategoryId && c.UserId == userId)
                .FirstOrDefaultAsync();
            if (cat is null) return BadRequest("CategoryId bulunamadı veya size ait değil.");

            var date = req.Date ?? DateTime.UtcNow;

            var entity = new Transaction
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = userId,
                AccountId = req.AccountId,
                CategoryId = req.CategoryId,
                Amount = req.Amount,
                Type = req.Type,        // "expense" | "income"
                Date = date,
                Note = string.IsNullOrWhiteSpace(req.Note) ? null : req.Note.Trim()
            };

            await _context.Transactions.InsertOneAsync(entity);
            return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
        }

        // ---- UPDATE ----
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateTransactionRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var existing = await _context.Transactions
                .Find(t => t.Id == id && t.UserId == userId)
                .FirstOrDefaultAsync();
            if (existing is null) return NotFound();

            if (!string.IsNullOrWhiteSpace(req.AccountId))
            {
                if (!ObjectId.TryParse(req.AccountId, out _))
                    return BadRequest("AccountId geçersiz.");
                var acc = await _context.Accounts
                    .Find(a => a.Id == req.AccountId && a.UserId == userId)
                    .FirstOrDefaultAsync();
                if (acc is null) return BadRequest("AccountId bulunamadı veya size ait değil.");
                existing.AccountId = req.AccountId;
            }

            if (!string.IsNullOrWhiteSpace(req.CategoryId))
            {
                if (!ObjectId.TryParse(req.CategoryId, out _))
                    return BadRequest("CategoryId geçersiz.");
                var cat = await _context.Categories
                    .Find(c => c.Id == req.CategoryId && c.UserId == userId)
                    .FirstOrDefaultAsync();
                if (cat is null) return BadRequest("CategoryId bulunamadı veya size ait değil.");
                existing.CategoryId = req.CategoryId;
            }

            if (req.Amount.HasValue) existing.Amount = req.Amount.Value;

            if (!string.IsNullOrWhiteSpace(req.Type))
            {
                var allowedTypes = new[] { "expense", "income" };
                if (!allowedTypes.Contains(req.Type))
                    return BadRequest("Type: expense | income olmalı.");
                existing.Type = req.Type;
            }

            if (req.Date.HasValue) existing.Date = req.Date.Value;
            if (req.Note is not null) existing.Note = string.IsNullOrWhiteSpace(req.Note) ? null : req.Note.Trim();

            var res = await _context.Transactions.ReplaceOneAsync(
                t => t.Id == id && t.UserId == userId, existing);

            return res.MatchedCount == 0 ? NotFound() : NoContent();
        }

        // ---- DELETE ----
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var res = await _context.Transactions.DeleteOneAsync(
                t => t.Id == id && t.UserId == userId);

            return res.DeletedCount == 0 ? NotFound() : NoContent();
        }

        // ---- DTOs ----
        public class CreateTransactionRequest
        {
            public string AccountId { get; set; } = null!;
            public string CategoryId { get; set; } = null!;
            public decimal Amount { get; set; }
            public string Type { get; set; } = null!;     // expense | income
            public DateTime? Date { get; set; }
            public string? Note { get; set; }
        }

        public class UpdateTransactionRequest
        {
            public string? AccountId { get; set; }
            public string? CategoryId { get; set; }
            public decimal? Amount { get; set; }
            public string? Type { get; set; }             // expense | income
            public DateTime? Date { get; set; }
            public string? Note { get; set; }
        }
    }
}
