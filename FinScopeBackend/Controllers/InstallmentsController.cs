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
    public class InstallmentsController : ControllerBase
    {
        private readonly MongoDbContext _context;
        public InstallmentsController(MongoDbContext context) => _context = context;

        private string? GetUserId() =>
            User.FindFirst("id")?.Value
            ?? User.FindFirst("sub")?.Value
            ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        // GET: /api/installments?from=&to=
        [HttpGet]
        public async Task<IActionResult> GetMyInstallments([FromQuery] DateTime? from = null, [FromQuery] DateTime? to = null)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var filter = Builders<Installment>.Filter.Eq(i => i.UserId, userId);
            if (from.HasValue) filter &= Builders<Installment>.Filter.Gte(i => i.StartDate, from.Value);
            if (to.HasValue) filter &= Builders<Installment>.Filter.Lte(i => i.StartDate, to.Value);

            var list = await _context.Installments.Find(filter)
                .SortByDescending(i => i.StartDate)
                .ToListAsync();

            return Ok(list);
        }

        // GET: /api/installments/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var item = await _context.Installments
                .Find(i => i.Id == id && i.UserId == userId)
                .FirstOrDefaultAsync();

            return item is null ? NotFound() : Ok(item);
        }

        // POST: /api/installments
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateInstallmentRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            // ---- Validasyon
            if (!ObjectId.TryParse(req.AccountId, out _)) return BadRequest("AccountId geçersiz.");
            if (string.IsNullOrWhiteSpace(req.Title)) return BadRequest("Title zorunlu.");
            if (req.Months <= 0) return BadRequest("Months > 0 olmalı.");
            if (req.Amount <= 0) return BadRequest("Amount > 0 olmalı.");
            var currency = string.IsNullOrWhiteSpace(req.Currency) ? "TRY" : req.Currency!.Trim().ToUpperInvariant();

            // hesap sahipliği
            var acc = await _context.Accounts
                .Find(a => a.Id == req.AccountId && a.UserId == userId)
                .FirstOrDefaultAsync();
            if (acc is null) return BadRequest("AccountId bulunamadı veya size ait değil.");

            var now = DateTime.UtcNow;
            var startDate = req.StartDate ?? now;

            // --- Schedule oluşturma
            var schedule = new List<InstallmentSchedule>();
            if (req.Schedule is not null && req.Schedule.Count > 0)
            {
                schedule = req.Schedule; // kullanıcı gönderirse
            }
            else
            {
                var monthlyAmount = Math.Round(req.Amount / req.Months, 2);
                var currentDate = startDate;

                for (int i = 1; i <= req.Months; i++)
                {
                    schedule.Add(new InstallmentSchedule
                    {
                        InstallmentNo = i,
                        Amount = monthlyAmount,
                        DueDate = currentDate,
                        Status = "pending"
                    });

                    currentDate = currentDate.AddMonths(1);
                }
            }

            var entity = new Installment
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = userId,
                AccountId = req.AccountId,
                SourceTransactionId = string.IsNullOrWhiteSpace(req.SourceTransactionId) ? null : req.SourceTransactionId,
                Title = req.Title.Trim(),
                StartDate = startDate,
                Months = req.Months,
                Amount = req.Amount,
                Currency = currency,
                Schedule = schedule,
                CreatedAt = now,
                UpdatedAt = null
            };

            await _context.Installments.InsertOneAsync(entity);
            return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
        }

        // PUT: /api/installments/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateInstallmentRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var existing = await _context.Installments
                .Find(i => i.Id == id && i.UserId == userId)
                .FirstOrDefaultAsync();
            if (existing is null) return NotFound();

            if (!string.IsNullOrWhiteSpace(req.AccountId))
            {
                if (!ObjectId.TryParse(req.AccountId, out _)) return BadRequest("AccountId geçersiz.");
                var acc = await _context.Accounts.Find(a => a.Id == req.AccountId && a.UserId == userId).FirstOrDefaultAsync();
                if (acc is null) return BadRequest("AccountId bulunamadı veya size ait değil.");
                existing.AccountId = req.AccountId;
            }

            if (!string.IsNullOrWhiteSpace(req.SourceTransactionId))
            {
                if (!ObjectId.TryParse(req.SourceTransactionId, out _)) return BadRequest("SourceTransactionId geçersiz.");
                existing.SourceTransactionId = req.SourceTransactionId;
            }

            if (!string.IsNullOrWhiteSpace(req.Title)) existing.Title = req.Title!.Trim();
            if (req.StartDate.HasValue) existing.StartDate = req.StartDate.Value;
            if (req.Months.HasValue)
            {
                if (req.Months.Value <= 0) return BadRequest("Months > 0 olmalı.");
                existing.Months = req.Months.Value;
            }
            if (req.Amount.HasValue)
            {
                if (req.Amount.Value <= 0) return BadRequest("Amount > 0 olmalı.");
                existing.Amount = req.Amount.Value;
            }
            if (!string.IsNullOrWhiteSpace(req.Currency)) existing.Currency = req.Currency!.Trim().ToUpperInvariant();

            // --- Schedule güncelleme
            if (req.Schedule is not null && req.Schedule.Count > 0)
            {
                existing.Schedule = req.Schedule;
            }
            else if (req.Months.HasValue || req.Amount.HasValue)
            {
                // Amount veya Months değiştiyse Schedule’u yeniden oluştur
                var monthlyAmount = Math.Round(existing.Amount / existing.Months, 2);
                var currentDate = existing.StartDate;

                var newSchedule = new List<InstallmentSchedule>();
                for (int i = 1; i <= existing.Months; i++)
                {
                    newSchedule.Add(new InstallmentSchedule
                    {
                        InstallmentNo = i,
                        Amount = monthlyAmount,
                        DueDate = currentDate,
                        Status = "pending"
                    });

                    currentDate = currentDate.AddMonths(1);
                }
                existing.Schedule = newSchedule;
            }

            existing.UpdatedAt = DateTime.UtcNow;

            var res = await _context.Installments.ReplaceOneAsync(i => i.Id == id && i.UserId == userId, existing);
            return res.MatchedCount == 0 ? NotFound() : NoContent();
        }

        // DELETE: /api/installments/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var res = await _context.Installments.DeleteOneAsync(i => i.Id == id && i.UserId == userId);
            return res.DeletedCount == 0 ? NotFound() : NoContent();
        }

        // ---------- DTOs ----------
        public class CreateInstallmentRequest
        {
            public string AccountId { get; set; } = null!;
            public string? SourceTransactionId { get; set; }
            public string Title { get; set; } = null!;
            public DateTime? StartDate { get; set; }
            public int Months { get; set; }
            public decimal Amount { get; set; }
            public string? Currency { get; set; } = "TRY";
            public List<InstallmentSchedule>? Schedule { get; set; }
        }

        public class UpdateInstallmentRequest
        {
            public string? AccountId { get; set; }
            public string? SourceTransactionId { get; set; }
            public string? Title { get; set; }
            public DateTime? StartDate { get; set; }
            public int? Months { get; set; }
            public decimal? Amount { get; set; }
            public string? Currency { get; set; }
            public List<InstallmentSchedule>? Schedule { get; set; }
        }
    }
}
