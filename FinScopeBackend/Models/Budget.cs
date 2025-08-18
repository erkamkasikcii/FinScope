using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Collections.Generic;

namespace FinScopeBackend.Models
{
    public class Budget
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonElement("UserId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = null!;

        [BsonElement("Period")]
        public string Period { get; set; } = null!; // Örn: "2025-08"

        [BsonElement("TotalLimit")]
        public decimal TotalLimit { get; set; }

        [BsonElement("CategoryLimits")]
        public List<CategoryLimit> CategoryLimits { get; set; } = new();
    }

    public class CategoryLimit
    {
        [BsonElement("CategoryId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string CategoryId { get; set; } = null!;

        [BsonElement("Limit")]
        public decimal Limit { get; set; }
    }
}
