using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace FinScopeBackend.Models
{
    public class Category
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonElement("UserId")]
        [BsonRepresentation(BsonType.ObjectId)]   // <--- EKLE (kritik)
        public string UserId { get; set; } = null!;

        [BsonElement("Name")]
        public string Name { get; set; } = null!;

        [BsonElement("Type")]
        public string Type { get; set; } = "expense";

        [BsonElement("Color")]
        [BsonIgnoreIfNull]
        public string? Color { get; set; }

        [BsonElement("ParentId")]
        [BsonIgnoreIfNull]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? ParentId { get; set; }
    }
}
