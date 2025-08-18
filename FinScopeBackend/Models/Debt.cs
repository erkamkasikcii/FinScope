using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace FinScopeBackend.Models
{
    public class Debt
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonElement("UserId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = null!;

        [BsonElement("Type")]
        public string Type { get; set; } = null!; // debt veya credit

        [BsonElement("Person")]
        public string Person { get; set; } = null!;

        [BsonElement("Amount")]
        public decimal Amount { get; set; }

        [BsonElement("DueDate")]
        public DateTime DueDate { get; set; }

        [BsonElement("Note")]
        [BsonIgnoreIfNull]
        public string? Note { get; set; }

        [BsonElement("CreatedAt")]
        public DateTime CreatedAt { get; set; }
    }
}
