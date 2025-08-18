using Microsoft.Extensions.Options;
using MongoDB.Driver;
using FinScopeBackend.Config;
using FinScopeBackend.Models;

namespace FinScopeBackend.Services
{
    public class MongoDbContext
    {
        private readonly IMongoDatabase _database;

        public MongoDbContext(IOptions<MongoDbSettings> settings)
        {
            var client = new MongoClient(settings.Value.ConnectionString);
            _database = client.GetDatabase(settings.Value.DatabaseName);
        }

        public IMongoCollection<User> Users => _database.GetCollection<User>("users");
        public IMongoCollection<Account> Accounts => _database.GetCollection<Account>("accounts");
        public IMongoCollection<Category> Categories => _database.GetCollection<Category>("categories");
        public IMongoCollection<Transaction> Transactions => _database.GetCollection<Transaction>("transactions");
        public IMongoCollection<Budget> Budgets => _database.GetCollection<Budget>("budgets");
        public IMongoCollection<Debt> Debts => _database.GetCollection<Debt>("debts");
        public IMongoCollection<Investment> Investments => _database.GetCollection<Investment>("investments");
        public IMongoCollection<Installment> Installments => _database.GetCollection<Installment>("installments");
    }
}
