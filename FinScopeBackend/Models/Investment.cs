using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace FinScopeBackend.Models
{
    public class Investment
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonElement("UserId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = null!;

        [BsonElement("Amount")]
        public decimal Amount { get; set; }

        [BsonElement("Years")]
        public int Years { get; set; }

        [BsonElement("ExpectedInflation")]
        public decimal ExpectedInflation { get; set; }

        [BsonElement("FutureValue")]
        public decimal FutureValue { get; set; }

        [BsonElement("CreatedAt")]
        public DateTime CreatedAt { get; set; }
    }
}
