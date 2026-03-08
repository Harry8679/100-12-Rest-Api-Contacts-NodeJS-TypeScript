# Créer un contact
curl -X POST http://localhost:3000/api/contacts \\
  -H "Content-Type: application/json" \\
  -d '{
    "firstName": "Harry",
    "lastName":  "Mezui",
    "email":     "harry@example.com",
    "phone":     "+33612345678",
    "group":     "work",
    "tags":      ["nodejs", "dev"],
    "address":   { "street": "1 rue de la Paix", "city": "Paris", "country": "France", "zip": "75001" }
  }'

# Lister tous les contacts
curl http://localhost:3000/api/contacts

# Recherche
curl "http://localhost:3000/api/contacts?search=harry"

# Filtrer par groupe
curl "http://localhost:3000/api/contacts?group=work"

# Filtrer par ville
curl "http://localhost:3000/api/contacts?city=Paris"

# Trier par nom décroissant
curl "http://localhost:3000/api/contacts?sortBy=lastName&order=desc"

# Stats
curl http://localhost:3000/api/contacts/stats

# Toggle favori
curl -X PATCH http://localhost:3000/api/contacts/{id}/favorite

# Ajouter un tag
curl -X POST http://localhost:3000/api/contacts/{id}/tags \\
  -H "Content-Type: application/json" \\
  -d '{"tag": "vip"}'

# Supprimer un tag
curl -X DELETE http://localhost:3000/api/contacts/{id}/tags/vip