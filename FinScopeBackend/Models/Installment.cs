using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;
using System.Collections.Generic;

namespace FinScopeBackend.Models
{
    [BsonIgnoreExtraElements] // Belgede fazladan alan varsa sorun çıkarma
    public class Installment
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonElement("UserId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = null!;

        [BsonElement("AccountId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string AccountId { get; set; } = null!;

        [BsonElement("SourceTransactionId")]
        [BsonRepresentation(BsonType.ObjectId)]
        [BsonIgnoreIfNull]
        public string? SourceTransactionId { get; set; }

        [BsonElement("Title")]
        public string Title { get; set; } = null!;

        [BsonElement("StartDate")]
        public DateTime StartDate { get; set; } = DateTime.UtcNow;

        [BsonElement("Months")]
        public int Months { get; set; }

        [BsonElement("Amount")]
        public decimal Amount { get; set; }

        [BsonElement("Currency")]
        public string Currency { get; set; } = "TRY";

        [BsonElement("Schedule")]
        public List<InstallmentSchedule> Schedule { get; set; } = new();

        [BsonElement("CreatedAt")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [BsonElement("UpdatedAt")]
        [BsonIgnoreIfNull]
        public DateTime? UpdatedAt { get; set; }
    }

    [BsonIgnoreExtraElements]
    public class InstallmentSchedule
    {
        [BsonElement("DueDate")]
        public DateTime DueDate { get; set; }

        [BsonElement("InstallmentNo")]
        public int InstallmentNo { get; set; }

        [BsonElement("Amount")]
        public decimal Amount { get; set; }

        // pending | paid | skipped
        [BsonElement("Status")]
        public string Status { get; set; } = "pending";

        [BsonElement("PaidTransactionId")]
        [BsonRepresentation(BsonType.ObjectId)]
        [BsonIgnoreIfNull]
        public string? PaidTransactionId { get; set; }
    }
}
