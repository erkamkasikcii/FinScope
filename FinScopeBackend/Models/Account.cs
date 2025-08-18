using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace FinScopeBackend.Models
{
    public class Account
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonElement("UserId")]
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = null!;

        [BsonElement("Name")]
        public string Name { get; set; } = null!;

        [BsonElement("Type")]
        public string Type { get; set; } = null!; // cash, bank, credit_card

        [BsonElement("Currency")]
        public string Currency { get; set; } = "TRY";

        [BsonElement("BillingDay")]
        [BsonIgnoreIfNull]
        public int? BillingDay { get; set; }
    }
}
