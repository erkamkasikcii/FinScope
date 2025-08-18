using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace FinScopeBackend.Models
{
    public class Transaction
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonElement("UserId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = null!;

        [BsonElement("Type")]
        public string Type { get; set; } = null!; // income veya expense

        [BsonElement("AccountId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string AccountId { get; set; } = null!;

        [BsonElement("CategoryId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string CategoryId { get; set; } = null!;

        [BsonElement("Amount")]
        public decimal Amount { get; set; }

        [BsonElement("Currency")]
        public string Currency { get; set; } = "TRY";

        [BsonElement("Date")]
        public DateTime Date { get; set; }

        [BsonElement("Note")]
        [BsonIgnoreIfNull]
        public string? Note { get; set; }

        [BsonElement("CreatedAt")]
        public DateTime CreatedAt { get; set; }

        [BsonElement("UpdatedAt")]
        public DateTime UpdatedAt { get; set; }
    }
}
