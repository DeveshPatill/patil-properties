
from app import create_app
from app.extensions import db
from app.models import Property


properties_data = [
    {
        "title": "The Grand Residence",
        "location": "Bandra West, Mumbai",
        "price": 28000000,
        "price_label": "₹2.8 Cr",
        "listing_type": "buy",
        "bedrooms": 3,
        "bathrooms": 3,
        "area_sqft": 1850,
        "image_url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
        "description": "A premium residence in Bandra West, Mumbai."
    },
    {
        "title": "Serene Luxury Villa",
        "location": "Lonavala, Maharashtra",
        "price": 15000000,
        "price_label": "₹1.5 Cr",
        "listing_type": "buy",
        "bedrooms": 4,
        "bathrooms": 4,
        "area_sqft": 2400,
        "image_url": "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85",
        "description": "A spacious luxury villa in Lonavala."
    },
    {
        "title": "Modern City Apartment",
        "location": "Powai, Mumbai",
        "price": 65000,
        "price_label": "₹65,000/month",
        "listing_type": "rent",
        "bedrooms": 2,
        "bathrooms": 2,
        "area_sqft": 1100,
        "image_url": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
        "description": "A modern apartment available for rent in Powai."
    },
    {
        "title": "The Palm Estate",
        "location": "Alibaug, Maharashtra",
        "price": 32000000,
        "price_label": "₹3.2 Cr",
        "listing_type": "buy",
        "bedrooms": 5,
        "bathrooms": 5,
        "area_sqft": 3200,
        "image_url": "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",
        "description": "An expansive estate in Alibaug."
    },
    {
        "title": "Elegant Family Home",
        "location": "Thane, Mumbai",
        "price": 45000,
        "price_label": "₹45,000/month",
        "listing_type": "rent",
        "bedrooms": 3,
        "bathrooms": 2,
        "area_sqft": 1400,
        "image_url": "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1000&q=85",
        "description": "A comfortable family home available for rent in Thane."
    },
    {
        "title": "Contemporary Mansion",
        "location": "Juhu, Mumbai",
        "price": 55000000,
        "price_label": "₹5.5 Cr",
        "listing_type": "buy",
        "bedrooms": 4,
        "bathrooms": 4,
        "area_sqft": 3000,
        "image_url": "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1000&q=85",
        "description": "A contemporary mansion in Juhu, Mumbai."
    }
]


app = create_app()

with app.app_context():
    added_count = 0

    for item in properties_data:
        existing = Property.query.filter_by(
            title=item["title"]
        ).first()

        if existing:
            print(f"Already exists: {item['title']}")
            continue

        db.session.add(Property(**item))
        added_count += 1

    db.session.commit()

    total_count = Property.query.count()

    print(f"\nAdded properties: {added_count}")
    print(f"Total properties in database: {total_count}")
