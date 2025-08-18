using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using MongoDB.Bson;
using FinScopeBackend.Services;
using FinScopeBackend.Models;
using System.Threading.Tasks;

namespace FinScopeBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AccountsController : ControllerBase
    {
        private readonly MongoDbContext _context;

        public AccountsController(MongoDbContext context)
        {
            _context = context;
        }

        private string? GetUserId() => User.FindFirst("id")?.Value;

        // GET: /api/accounts
        [HttpGet]
        public async Task<IActionResult> GetMyAccounts()
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var list = await _context.Accounts
                .Find(a => a.UserId == userId)
                .ToListAsync();

            return Ok(list);
        }

        // GET: /api/accounts/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var item = await _context.Accounts
                .Find(a => a.Id == id && a.UserId == userId)
                .FirstOrDefaultAsync();

            if (item is null) return NotFound();
            return Ok(item);
        }

        // POST: /api/accounts
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateAccountRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            // Basit validasyonlar
            var allowedTypes = new[] { "cash", "bank", "credit_card" };
            if (string.IsNullOrWhiteSpace(req.Name)) return BadRequest("Name zorunlu.");
            if (string.IsNullOrWhiteSpace(req.Type) || Array.IndexOf(allowedTypes, req.Type) < 0)
                return BadRequest("Type: cash | bank | credit_card olmalı.");
            if (string.IsNullOrWhiteSpace(req.Currency) || req.Currency.Length != 3)
                return BadRequest("Currency 3 harf olmalı (örn: TRY).");

            var entity = new Account
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = userId,
                Name = req.Name.Trim(),
                Type = req.Type,
                Currency = req.Currency.ToUpperInvariant(),
                BillingDay = req.BillingDay
            };

            await _context.Accounts.InsertOneAsync(entity);
            return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
        }

        // PUT: /api/accounts/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateAccountRequest req)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var existing = await _context.Accounts
                .Find(a => a.Id == id && a.UserId == userId)
                .FirstOrDefaultAsync();

            if (existing is null) return NotFound();

            if (!string.IsNullOrWhiteSpace(req.Name))
                existing.Name = req.Name.Trim();

            if (!string.IsNullOrWhiteSpace(req.Type))
            {
                var allowedTypes = new[] { "cash", "bank", "credit_card" };
                if (Array.IndexOf(allowedTypes, req.Type) < 0)
                    return BadRequest("Type: cash | bank | credit_card olmalı.");
                existing.Type = req.Type;
            }

            if (!string.IsNullOrWhiteSpace(req.Currency))
            {
                if (req.Currency.Length != 3)
                    return BadRequest("Currency 3 harf olmalı.");
                existing.Currency = req.Currency.ToUpperInvariant();
            }

            if (req.BillingDay.HasValue)
            {
                if (req.BillingDay < 1 || req.BillingDay > 28)
                    return BadRequest("BillingDay 1-28 arası olmalı.");
                existing.BillingDay = req.BillingDay;
            }

            var result = await _context.Accounts.ReplaceOneAsync(
                a => a.Id == id && a.UserId == userId,
                existing);

            if (result.MatchedCount == 0) return NotFound();
            return NoContent();
        }

        // DELETE: /api/accounts/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();
            if (!ObjectId.TryParse(id, out _)) return BadRequest("Geçersiz id.");

            var result = await _context.Accounts.DeleteOneAsync(a => a.Id == id && a.UserId == userId);
            if (result.DeletedCount == 0) return NotFound();
            return NoContent();
        }

        public class CreateAccountRequest
        {
            public string Name { get; set; } = null!;
            public string Type { get; set; } = null!; // cash | bank | credit_card
            public string Currency { get; set; } = "TRY";
            public int? BillingDay { get; set; } // (kredi kartı ise) 1-28
        }

        public class UpdateAccountRequest
        {
            public string? Name { get; set; }
            public string? Type { get; set; } // cash | bank | credit_card
            public string? Currency { get; set; }
            public int? BillingDay { get; set; }
        }
    }
}
