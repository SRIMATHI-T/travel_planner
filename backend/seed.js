const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Admin = require('./models/Admin');
const Destination = require('./models/Destination');
const Hotel = require('./models/Hotel');
const Booking = require('./models/Booking');
const Feedback = require('./models/Feedback');
const GuidePerson = require('./models/GuidePerson');
const LoginEvent = require('./models/LoginEvent');
const PendingSignup = require('./models/PendingSignup');

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wander_guide';

const seedDatabase = async () => {
  try {
    await mongoose.connect(mongoURI);
    console.log('[Seed] Connected to MongoDB');

    // Clean existing records
    await Promise.all([
      User.deleteMany({}),
      Admin.deleteMany({}),
      Destination.deleteMany({}),
      Hotel.deleteMany({}),
      Booking.deleteMany({}),
      Feedback.deleteMany({}),
      GuidePerson.deleteMany({}),
      LoginEvent.deleteMany({}),
      PendingSignup.deleteMany({}),
    ]);
    console.log('[Seed] Database wiped clean.');

    // 1. Create Admin User
    const adminUser = new User({
      name: 'Elena Rostova',
      email: 'admin@waygoquest.com',
      phone: '+91 98888 11223',
      password: 'Admin@12345',
      role: 'admin',
      status: 'active',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      bio: 'Head of Global Concierge & Operations at WayGoQuest.',
      city: 'Zurich',
      country: 'Switzerland',
    });
    await adminUser.save();

    // Additional admin alias for backwards-compatibility
    const adminUserAlias = new User({
      name: 'Elena Rostova (Alias)',
      email: 'admin@wanderguide.com',
      phone: '+91 98888 11223',
      password: 'Admin@12345',
      role: 'admin',
      status: 'active',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      bio: 'Head of Global Concierge & Operations at WayGoQuest.',
      city: 'Zurich',
      country: 'Switzerland',
    });
    await adminUserAlias.save();

    await Admin.create({
      user: adminUser._id,
      adminCode: 'ADM-998877',
      department: 'Operations',
      permissions: {
        canManageUsers: true,
        canManageBookings: true,
        canModerateFeedback: true,
        canManageDestinations: true,
        canViewAnalytics: true,
      },
      emergencyContact: '+41 79 123 4567',
    });

    // 2. Create Demo Traveler User
    const travelerUser = new User({
      name: 'Aarav Sharma',
      email: 'traveler@waygoquest.com',
      phone: '+91 98765 43210',
      password: 'Traveler@12345',
      role: 'user',
      status: 'active',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bio: 'Architectural photographer and avid alpine mountaineer.',
      city: 'Mumbai',
      country: 'India',
    });
    await travelerUser.save();

    // Additional traveler alias
    const travelerUserAlias = new User({
      name: 'Aarav Sharma (Alias)',
      email: 'traveler@wanderguide.com',
      phone: '+91 98765 43210',
      password: 'Traveler@12345',
      role: 'user',
      status: 'active',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bio: 'Architectural photographer and avid alpine mountaineer.',
      city: 'Mumbai',
      country: 'India',
    });
    await travelerUserAlias.save();

    // Additional travelers for realistic analytics
    const travelerUser2 = new User({
      name: 'Sophia Laurent',
      email: 'sophia.laurent@example.com',
      phone: '+33 6 12 34 56 78',
      password: 'Traveler@12345',
      role: 'user',
      status: 'active',
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
      city: 'Paris',
      country: 'France',
    });
    await travelerUser2.save();

    console.log('[Seed] Users and Admin seeded.');

    // 3. Destinations
    const destinationsData = [
      {
        title: 'Santorini Caldera & Oia',
        slug: 'santorini-caldera-oia',
        city: 'Santorini',
        state: 'South Aegean',
        country: 'Greece',
        category: 'Island',
        description:
          'Perched high above the azure Aegean Sea, Santorini is famed for dramatic cliffside villages, whitewashed cycladic houses, iconic blue domes, and world-renowned sunset panoramas over the submerged volcanic crater.',
        shortDescription: 'Iconic whitewashed cliffside villages and breathtaking volcanic sunsets.',
        highlights: ['Sunset at Oia Castle', 'Red Beach Volcanic Sands', 'Akrotiri Prehistoric Ruins', 'Assyrtiko Wine Tasting'],
        coverImage: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.9,
        reviewCount: 320,
        bestTimeToVisit: 'April to October',
        averageCostPerDay: 8500,
        isFeatured: true,
        isPopular: true,
        weather: { temp: '25°C', condition: 'Sunny & Breezy' },
        tags: ['Romantic', 'Beaches', 'Sunsets', 'Luxury', 'Wine'],
      },
      {
        title: 'Swiss Alps & Zermatt',
        slug: 'swiss-alps-zermatt',
        city: 'Zermatt',
        state: 'Valais',
        country: 'Switzerland',
        category: 'Mountain',
        description:
          'Surrounded by 38 soaring peaks above 4,000 meters, Zermatt offers majestic views of the iconic pyramidal Matterhorn, premier alpine ski runs, gourmet mountain chalets, and crystal clear glacier hiking trails.',
        shortDescription: 'Glacier peaks, Matterhorn views, and world-class alpine skiing.',
        highlights: ['Matterhorn Glacier Paradise', 'Gornergrat Cogwheel Train', '5 Lakes Walk', 'Helicopter Alpine Tour'],
        coverImage: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.95,
        reviewCount: 412,
        bestTimeToVisit: 'December to April (Ski) / July to September (Hiking)',
        averageCostPerDay: 14000,
        isFeatured: true,
        isPopular: true,
        weather: { temp: '14°C', condition: 'Alpine Clear' },
        tags: ['Matterhorn', 'Skiing', 'Hiking', 'Luxury Spa', 'Scenic'],
      },
      {
        title: 'Kyoto Historic Temples & Arashiyama',
        slug: 'kyoto-historic-temples-arashiyama',
        city: 'Kyoto',
        state: 'Kansai',
        country: 'Japan',
        category: 'Cultural',
        description:
          'Kyoto is Japan’s spiritual soul, home to over a thousand classical Buddhist temples, serene Zen rock gardens, lush bamboo groves, and historic geisha quarters in Gion steeped in timeless traditions.',
        shortDescription: 'Thousands of torii gates, bamboo groves, and ancient tea ceremonies.',
        highlights: ['Fushimi Inari Shrine', 'Arashiyama Bamboo Forest', 'Kinkaku-ji (Golden Pavilion)', 'Traditional Kaiseki Dining'],
        coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1528164344705-475426879c0d?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.88,
        reviewCount: 295,
        bestTimeToVisit: 'March to May (Cherry Blossoms) & October to November (Autumn Foliage)',
        averageCostPerDay: 9000,
        isFeatured: true,
        isPopular: true,
        weather: { temp: '20°C', condition: 'Pleasant & Mild' },
        tags: ['Culture', 'Temples', 'History', 'Kaiseki', 'Photography'],
      },
      {
        title: 'Bali Rainforest & Nusa Dua',
        slug: 'bali-rainforest-nusa-dua',
        city: 'Bali',
        state: 'Bali Province',
        country: 'Indonesia',
        category: 'Beach',
        description:
          'The Island of the Gods seamlessly balances emerald terraced rice paddies in Ubud, sacred cliffside temples like Uluwatu, rejuvenating holistic wellness sanctuaries, and pristine white-sand private beaches in Nusa Dua.',
        shortDescription: 'Emerald rice terraces, clifftop shrines, and tranquil beachside retreats.',
        highlights: ['Tegallalang Rice Terraces', 'Uluwatu Sunset Kecak Dance', 'Nusa Penida Boat Excursion', 'Ayurvedic Balinese Spa'],
        coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.82,
        reviewCount: 510,
        bestTimeToVisit: 'May to September',
        averageCostPerDay: 4800,
        isFeatured: true,
        isPopular: true,
        weather: { temp: '29°C', condition: 'Tropical Warm' },
        tags: ['Wellness', 'Spiritual', 'Surfing', 'Villas', 'Exotic'],
      },
      {
        title: 'Amalfi Coast & Positano',
        slug: 'amalfi-coast-positano',
        city: 'Positano',
        state: 'Campania',
        country: 'Italy',
        category: 'Beach',
        description:
          'Stretching along Italy’s southern Tyrrhenian shoreline, the Amalfi Coast dazzles with pastel villas clinging to vertical limestone cliffs, fragrant lemon groves, and chic cliffside restaurants overlooking sparkling turquoise waters.',
        shortDescription: 'Pastel cliffside villages, private yacht coves, and fresh limoncello.',
        highlights: ['Path of the Gods Hike', 'Private Capri Yacht Charter', 'Ravello Villa Gardens', 'Positano Cliffside Dining'],
        coverImage: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.92,
        reviewCount: 380,
        bestTimeToVisit: 'May to October',
        averageCostPerDay: 12000,
        isFeatured: false,
        isPopular: true,
        weather: { temp: '27°C', condition: 'Sunny' },
        tags: ['Coastal', 'Gastronomy', 'Romantic', 'Architecture', 'Yachting'],
      },
      {
        title: 'Rajasthan Royal Heritage & Udaipur',
        slug: 'rajasthan-royal-heritage-udaipur',
        city: 'Udaipur',
        state: 'Rajasthan',
        country: 'India',
        category: 'Heritage',
        description:
          'Known as the City of Lakes, Udaipur presents romantic marble palaces rising from shimmering Lake Pichola, intricate Rajput fortifications, royal courtyards, and vibrant desert artisan bazaars.',
        shortDescription: 'Lake palaces, regal fortress courtyards, and opulent royal suites.',
        highlights: ['City Palace Museum', 'Lake Pichola Sunset Boat Ride', 'Jagmandir Island Palace', 'Vintage Classic Car Museum'],
        coverImage: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.87,
        reviewCount: 260,
        bestTimeToVisit: 'October to March',
        averageCostPerDay: 5500,
        isFeatured: true,
        isPopular: true,
        weather: { temp: '24°C', condition: 'Pleasant & Clear' },
        tags: ['Palaces', 'Royalty', 'Heritage', 'Lakes', 'Handicrafts'],
      },
      {
        title: 'Maldives Overwater Atolls',
        slug: 'maldives-overwater-atolls',
        city: 'Baa Atoll',
        state: 'North Province',
        country: 'Maldives',
        category: 'Island',
        description:
          'An archipelago of coral islands in the warm Indian Ocean, the Maldives defines barefoot luxury with glass-floor overwater bungalows, bioluminescent night lagoons, and vibrant manta ray sanctuaries.',
        shortDescription: 'Private ocean overwater bungalows and kaleidoscopic coral reefs.',
        highlights: ['Hanifaru Bay Manta Snorkeling', 'Undersea Restaurant Dining', 'Sandbank Sunset Picnic', 'Sunset Dolphin Cruise'],
        coverImage: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.96,
        reviewCount: 440,
        bestTimeToVisit: 'November to April',
        averageCostPerDay: 22000,
        isFeatured: true,
        isPopular: true,
        weather: { temp: '30°C', condition: 'Tropical Sun' },
        tags: ['Overwater', 'Snorkeling', 'Honeymoon', 'Pristine', 'Reef'],
      },
      {
        title: 'Banff National Park & Lake Louise',
        slug: 'banff-national-park-lake-louise',
        city: 'Banff',
        state: 'Alberta',
        country: 'Canada',
        category: 'Mountain',
        description:
          'Located in the heart of the Canadian Rockies, Banff dazzles travelers with luminous turquoise glacial lakes, towering limestone peaks, dense evergreen forests, and abundant wildlife including elk and grizzly bears.',
        shortDescription: 'Turquoise glacial waters framed by dramatic Canadian Rocky peaks.',
        highlights: ['Canoeing on Lake Louise', 'Moraine Lake Valley of 10 Peaks', 'Banff Upper Hot Springs', 'Icefields Parkway Drive'],
        coverImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80',
        ],
        rating: 4.91,
        reviewCount: 310,
        bestTimeToVisit: 'June to September (Lakes) / December to March (Skiing)',
        averageCostPerDay: 11000,
        isFeatured: false,
        isPopular: true,
        weather: { temp: '16°C', condition: 'Crisp Mountain Breeze' },
        tags: ['Glaciers', 'Wildlife', 'Canoeing', 'National Park', 'Hiking'],
      },
    ];

    const seededDestinations = await Destination.insertMany(destinationsData);
    console.log(`[Seed] ${seededDestinations.length} destinations seeded.`);

    // 4. Hotels
    const destMap = {};
    seededDestinations.forEach((d) => {
      destMap[d.slug] = d._id;
    });

    const hotelsData = [
      {
        name: 'Canaves Oia Suites & Spa',
        slug: 'canaves-oia-suites-spa',
        destination: destMap['santorini-caldera-oia'],
        city: 'Santorini',
        address: 'Oia Cliffside Promenade, Santorini 847 02, Greece',
        starRating: 5,
        userRating: 4.9,
        reviewCount: 184,
        description:
          'Carved into the volcanic cliffs of Oia, Canaves Oia Suites offers sublime luxury with private infinity plunge pools, whitewashed cave architecture, and panoramic caldera sunset vistas.',
        images: [
          'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
        ],
        amenities: ['Free High-Speed WiFi', 'Infinity Plunge Pool', 'Caldera Sunset Deck', 'Luxury Spa', 'Gourmet Wine Bar', 'Complimentary Breakfast', '24/7 Concierge'],
        pricePerNight: 28000,
        isFeatured: true,
        policies: {
          minStayDays: 2,
          checkInTime: '15:00',
          checkOutTime: '11:00',
          cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
        },
        rooms: [
          {
            roomId: 'canaves-deluxe-suite',
            name: 'Caldera View Deluxe Suite',
            type: 'Deluxe',
            pricePerNight: 28000,
            capacity: { adults: 2, children: 1, maxGuests: 3 },
            totalRooms: 8,
            bedType: '1 King Bed',
            sizeSqFt: 450,
            amenities: ['Private Balcony', 'Outdoor Jacuzzi', 'Nespresso Bar', 'Rain Shower'],
            images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'],
            description: 'Intimate cave-style suite featuring a private veranda overlooking the Aegean Sea.',
          },
          {
            roomId: 'canaves-infinity-pool-villa',
            name: 'Exclusive Infinity Pool Villa',
            type: 'Executive Suite',
            pricePerNight: 46000,
            capacity: { adults: 4, children: 2, maxGuests: 5 },
            totalRooms: 4,
            bedType: '2 King Beds',
            sizeSqFt: 850,
            amenities: ['Private Infinity Pool', 'Wine Cellar', 'Butler Service', 'Panoramic Sundeck'],
            images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'],
            description: 'Sprawling two-bedroom residence with private heated infinity pool suspended over the caldera.',
          },
        ],
      },
      {
        name: 'The Chedi Andermatt & Alpine Chalets',
        slug: 'the-chedi-andermatt-alpine-chalets',
        destination: destMap['swiss-alps-zermatt'],
        city: 'Zermatt',
        address: 'Gotthardstrasse 4, 6490 Andermatt / Zermatt, Switzerland',
        starRating: 5,
        userRating: 4.95,
        reviewCount: 220,
        description:
          'A landmark of alpine architectural design, blending warm natural wood, dark stone, open fireplaces, and Asian aesthetic flair with direct ski-in/ski-out access and a 2,400 sq meter holistic wellness haven.',
        images: [
          'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
        ],
        amenities: ['Ski Butler Service', 'Thermal Hydrotherapy Pools', 'Michelin-starred Restaurant', 'Indoor Olympic Pool', 'Fireplace Lounges', 'Free High-Speed WiFi'],
        pricePerNight: 38000,
        isFeatured: true,
        policies: {
          minStayDays: 2,
          checkInTime: '15:00',
          checkOutTime: '12:00',
          cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
        },
        rooms: [
          {
            roomId: 'chedi-alpine-deluxe',
            name: 'Alpine Deluxe Room with Fireplace',
            type: 'Deluxe',
            pricePerNight: 38000,
            capacity: { adults: 2, children: 1, maxGuests: 3 },
            totalRooms: 12,
            bedType: '1 Hästens King Bed',
            sizeSqFt: 560,
            amenities: ['Double-sided Fireplace', 'Heated Stone Floors', 'Balcony with Mountain Views'],
            images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80'],
            description: 'Opulent alpine room with freestanding soaking tub and roaring log fireplace.',
          },
          {
            roomId: 'chedi-matterhorn-suite',
            name: 'Signature Matterhorn View Suite',
            type: 'Executive Suite',
            pricePerNight: 64000,
            capacity: { adults: 3, children: 2, maxGuests: 4 },
            totalRooms: 5,
            bedType: '1 King Bed + 1 Queen Sofa Bed',
            sizeSqFt: 980,
            amenities: ['Unobstructed Mountain Vistas', 'Private Sauna', 'Personal Sommelier Consultation'],
            images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'],
            description: 'Top-floor penthouse suite with private cedar sauna and sweeping views across alpine peaks.',
          },
        ],
      },
      {
        name: 'Hoshinoya Kyoto River Sanctuary',
        slug: 'hoshinoya-kyoto-river-sanctuary',
        destination: destMap['kyoto-historic-temples-arashiyama'],
        city: 'Kyoto',
        address: '11-2 Arashiyama Genrokuzancho, Nishikyo Ward, Kyoto, 616-0007, Japan',
        starRating: 5,
        userRating: 4.91,
        reviewCount: 165,
        description:
          'Accessible only via a gentle traditional wooden boat ride up the emerald Oi River, this historic 17th-century ryokan sanctuary offers hand-blocked wallpaper, tatami salons, and meditative river views.',
        images: [
          'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
        ],
        amenities: ['Private River Boat Transfer', 'Zen Garden Meditation', 'Seasonal Kaiseki Course', 'Hinoki Cypress Baths', 'Tea Ceremony Pavilion'],
        pricePerNight: 32000,
        isFeatured: true,
        policies: {
          minStayDays: 2,
          checkInTime: '15:00',
          checkOutTime: '12:00',
          cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
        },
        rooms: [
          {
            roomId: 'hoshinoya-tsukihashi',
            name: 'Tsukihashi Traditional River Pavilion',
            type: 'Deluxe',
            pricePerNight: 32000,
            capacity: { adults: 2, children: 1, maxGuests: 3 },
            totalRooms: 6,
            bedType: '2 Japanese Futons or Twin Low Beds',
            sizeSqFt: 520,
            amenities: ['Tatami Living Area', 'Hinoki Bathtub', 'Arashiyama Mountain View'],
            images: ['https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80'],
            description: 'Refined Japanese aesthetics with floor-to-ceiling vistas over the tranquil river gorge.',
          },
        ],
      },
      {
        name: 'The Mulia & Oceanfront Villas',
        slug: 'the-mulia-oceanfront-villas',
        destination: destMap['bali-rainforest-nusa-dua'],
        city: 'Bali',
        address: 'Jl. Raya Nusa Dua Selatan, Kawasan Sawangan, Nusa Dua, Bali 80363',
        starRating: 5,
        userRating: 4.86,
        reviewCount: 290,
        description:
          'Set along the secluded coastline of Nusa Dua, The Mulia boasts dramatic oceanfront pools flanked by stately Balinese statues, a world-class wellness spa with ice rooms, and private seaside villas.',
        images: [
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
        ],
        amenities: ['Beachfront Oasis Pool', 'Private Butler Service', 'Hydrotherapy Spa', 'Cabana Lounges', 'Water Sports Center', 'Complimentary Breakfast'],
        pricePerNight: 16500,
        isFeatured: true,
        policies: {
          minStayDays: 2,
          checkInTime: '14:00',
          checkOutTime: '12:00',
          cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
        },
        rooms: [
          {
            roomId: 'mulia-baron-ocean',
            name: 'The Baron Ocean View Suite',
            type: 'Deluxe',
            pricePerNight: 16500,
            capacity: { adults: 2, children: 2, maxGuests: 4 },
            totalRooms: 15,
            bedType: '1 Custom King Bed',
            sizeSqFt: 680,
            amenities: ['Whirlpool Jacuzzi Balcony', 'Outdoor Daybed', 'Marble Bath'],
            images: ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80'],
            description: 'Spacious ocean-facing sanctuary with an oversized jacuzzi on the private terrace.',
          },
          {
            roomId: 'mulia-mansion-villa',
            name: 'Royal Oceanfront Pool Villa',
            type: 'Family Villa',
            pricePerNight: 34000,
            capacity: { adults: 4, children: 2, maxGuests: 6 },
            totalRooms: 6,
            bedType: '2 King Bedrooms',
            sizeSqFt: 1200,
            amenities: ['Private 12m Hydrotherapy Pool', 'Dining Gazebo', 'Personal Chef'],
            images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80'],
            description: 'Palatial two-story beachfront villa with enclosed tropical garden and expansive private pool.',
          },
        ],
      },
      {
        name: 'The Leela Palace Lake Pichola',
        slug: 'the-leela-palace-lake-pichola',
        destination: destMap['rajasthan-royal-heritage-udaipur'],
        city: 'Udaipur',
        address: 'Lake Pichola, PO Box No. 125, Udaipur, Rajasthan 313001, India',
        starRating: 5,
        userRating: 4.94,
        reviewCount: 312,
        description:
          'Rising grandly beside the tranquil waters of Lake Pichola with majestic views of the City Palace, this modern palace hotel features traditional Rajasthani architecture, gold leaf frescoes, and candlelit courtyard dining.',
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=800&q=80',
        ],
        amenities: ['Royal Boat Arrival', 'Heated Outdoor Pool', 'ESPA Ayurvedic Spa', 'Heritage Folk Performances', 'Lakeview Fine Dining', 'Valet Parking'],
        pricePerNight: 24500,
        isFeatured: true,
        policies: {
          minStayDays: 2,
          checkInTime: '14:00',
          checkOutTime: '12:00',
          cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
        },
        rooms: [
          {
            roomId: 'leela-grand-heritage',
            name: 'Grand Heritage Lake View Room',
            type: 'Deluxe',
            pricePerNight: 24500,
            capacity: { adults: 2, children: 1, maxGuests: 3 },
            totalRooms: 10,
            bedType: '1 Royal King Bed',
            sizeSqFt: 580,
            amenities: ['Lake Pichola Balcony', 'Hand-knotted Carpets', 'Marble Soaking Tub'],
            images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'],
            description: 'Lavishly adorned room offering uninterrupted vistas of the Lake Palace and Aravalli hills.',
          },
          {
            roomId: 'leela-maharaja-suite',
            name: 'Maharaja Heritage Suite with Plunge Pool',
            type: 'Executive Suite',
            pricePerNight: 55000,
            capacity: { adults: 3, children: 1, maxGuests: 4 },
            totalRooms: 3,
            bedType: '1 Four-Poster King Bed',
            sizeSqFt: 1100,
            amenities: ['Private Courtyard Plunge Pool', 'Personal Butler', 'Champagne Welcome'],
            images: ['https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=800&q=80'],
            description: 'Regal suite with historical artwork, courtyards, and a private temperature-controlled plunge pool.',
          },
        ],
      },
      {
        name: 'Soneva Fushi Overwater Resplendence',
        slug: 'soneva-fushi-overwater-resplendence',
        destination: destMap['maldives-overwater-atolls'],
        city: 'Baa Atoll',
        address: 'Kunfunadhoo Island, Baa Atoll, Republic of Maldives',
        starRating: 5,
        userRating: 4.97,
        reviewCount: 378,
        description:
          'Pioneering sustainable island luxury, Soneva Fushi offers vast overwater villas equipped with private water slides straight into the Indian Ocean lagoon, retractable roofs for stargazing, and an open-air cinema under the stars.',
        images: [
          'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=800&q=80',
        ],
        amenities: ['Private Water Slide to Ocean', 'Retractable Stargazing Roof', 'Barefoot Butler (Mr./Ms. Friday)', 'Chocolatier & Ice Cream Rooms', 'Astronomical Observatory'],
        pricePerNight: 52000,
        isFeatured: true,
        policies: {
          minStayDays: 2,
          checkInTime: '14:00',
          checkOutTime: '12:00',
          cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
        },
        rooms: [
          {
            roomId: 'soneva-water-retreat-1bd',
            name: '1-Bedroom Overwater Retreat with Slide',
            type: 'Deluxe',
            pricePerNight: 52000,
            capacity: { adults: 2, children: 2, maxGuests: 4 },
            totalRooms: 8,
            bedType: '1 King Bed + Upper Deck Daybeds',
            sizeSqFt: 920,
            amenities: ['Curved Water Slide into Lagoon', 'Glass Floor Viewing Deck', 'Sunken Outdoor Seating'],
            images: ['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80'],
            description: 'Signature overwater residence with slide, private catamaran netting, and retractable roof.',
          },
        ],
      },
    ];

    const seededHotels = await Hotel.insertMany(hotelsData);
    console.log(`[Seed] ${seededHotels.length} hotels seeded.`);

    // 5. Travel Guides
    const guidesData = [
      {
        name: 'Matteo Moretti',
        title: 'UNESCO Heritage Historian & Cliff Trail Guide',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        bio: 'Born in Amalfi with a Masters in Mediterranean Archaeology. Specializing in intimate historic hikes, hidden lemon grove farm lunches, and cliffside geological wonders.',
        primaryCity: 'Positano & Amalfi',
        destinationsCovered: ['Amalfi Coast & Positano', 'Capri', 'Ravello'],
        languages: ['English', 'Italian', 'French'],
        expertise: ['Historic Architecture', 'Path of the Gods Hiking', 'Local Wine & Artisan Cooking', 'Private Yacht Itineraries'],
        experienceYears: 11,
        rating: 4.97,
        reviewCount: 142,
        hourlyRate: 1500,
        dailyRate: 8500,
        contactEmail: 'matteo.moretti@waygoquest.com',
        phone: '+39 089 875 120',
        availability: 'Available Now',
        featured: true,
        badges: ['Certified Alpine & Coastal Guide', 'UNESCO Heritage Ambassador'],
      },
      {
        name: 'Kenji Takahashi',
        title: 'Zen Monastery Scholar & Cultural Curator',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        bio: 'Third-generation Kyoto resident with profound knowledge of ancient tea houses, Zen gardens, and secret bamboo trails unknown to typical tour groups.',
        primaryCity: 'Kyoto',
        destinationsCovered: ['Kyoto Historic Temples & Arashiyama', 'Nara', 'Uji'],
        languages: ['English', 'Japanese'],
        expertise: ['Zen Philosophy & Gardens', 'Tea Ceremony Etiquette', 'Kaiseki Gastronomy', 'Samurai History'],
        experienceYears: 14,
        rating: 4.98,
        reviewCount: 189,
        hourlyRate: 1800,
        dailyRate: 9800,
        contactEmail: 'kenji.takahashi@waygoquest.com',
        phone: '+81 75 412 8890',
        availability: 'Book 2 Days in Advance',
        featured: true,
        badges: ['Master of Urasenke Tea Tradition', 'Kyoto Tourism Board Honoree'],
      },
      {
        name: 'Lukas Steiner',
        title: 'IFMGA Alpine Mountain Guide & Glacier Specialist',
        avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
        bio: 'Certified Swiss Mountain Guide with 16 years navigating the high peaks of Valais, the Matterhorn ridges, and off-piste ski mountaineering adventures.',
        primaryCity: 'Zermatt',
        destinationsCovered: ['Swiss Alps & Zermatt', 'St. Moritz', 'Jungfrau'],
        languages: ['English', 'German', 'French', 'Italian'],
        expertise: ['High-Altitude Mountaineering', 'Glacier Trekking', 'Ski Touring', 'Alpine Wildlife Photography'],
        experienceYears: 16,
        rating: 4.95,
        reviewCount: 164,
        hourlyRate: 2200,
        dailyRate: 12500,
        contactEmail: 'lukas.steiner@waygoquest.com',
        phone: '+41 27 967 4433',
        availability: 'Available Now',
        featured: true,
        badges: ['IFMGA International Mountain Guide', 'Avalanche Safety Instructor'],
      },
      {
        name: 'Kadek Wira Sukarta',
        title: 'Spiritual Heritage & Eco-Trek Guide',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
        bio: 'Deeply connected to Balinese Hindu rituals, holistic jungle foraging, sacred water purification temples, and scenic dawn volcano treks.',
        primaryCity: 'Bali',
        destinationsCovered: ['Bali Rainforest & Nusa Dua', 'Ubud', 'Mount Batur'],
        languages: ['English', 'Indonesian', 'Balinese'],
        expertise: ['Water Cleansing Ceremonies', 'Sunrise Volcano Treks', 'Jungle Botanical Foraging', 'Traditional Music'],
        experienceYears: 9,
        rating: 4.89,
        reviewCount: 128,
        hourlyRate: 1100,
        dailyRate: 5800,
        contactEmail: 'kadek.sukarta@waygoquest.com',
        phone: '+62 361 975 620',
        availability: 'Available Now',
        featured: true,
        badges: ['Eco-Tourism Conservationist', 'Cultural Storyteller'],
      },
    ];

    const seededGuides = await GuidePerson.insertMany(guidesData);
    console.log(`[Seed] ${seededGuides.length} travel guides seeded.`);

    // 6. Realistic Sample Bookings for travelerUser
    const canavesHotel = seededHotels[0];
    const chediHotel = seededHotels[1];
    const muliaHotel = seededHotels[3];

    // Booking 1: Confirmed & Paid (Upcoming)
    const checkIn1 = new Date();
    checkIn1.setDate(checkIn1.getDate() + 14); // 2 weeks ahead
    const checkOut1 = new Date();
    checkOut1.setDate(checkOut1.getDate() + 17); // 3 nights

    const booking1 = new Booking({
      bookingNumber: 'WG-2026-881201',
      user: travelerUser._id,
      hotel: canavesHotel._id,
      destination: canavesHotel.destination,
      roomType: {
        roomId: canavesHotel.rooms[0].roomId,
        name: canavesHotel.rooms[0].name,
        bedType: canavesHotel.rooms[0].bedType,
      },
      numberOfRooms: 1,
      guests: { adults: 2, children: 0, total: 2 },
      guestDetails: {
        fullName: travelerUser.name,
        email: travelerUser.email,
        phone: travelerUser.phone,
        specialRequests: 'Celebrating anniversary; upper cliff floor preferred.',
      },
      checkIn: checkIn1,
      checkOut: checkOut1,
      nights: 3,
      roomPrice: 28000,
      subtotal: 84000,
      taxesAndFees: 10080,
      totalAmount: 94080,
      currency: 'INR',
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentDetails: {
        orderId: 'order_mock_9921021',
        paymentId: 'pay_mock_7731201',
        signature: 'mock_signature_verified',
        method: 'Razorpay Gateway (Verified)',
        paidAt: new Date(),
        isMock: true,
      },
      invoiceGeneratedAt: new Date(),
    });
    await booking1.save();

    // Booking 2: Completed stay
    const checkIn2 = new Date();
    checkIn2.setDate(checkIn2.getDate() - 40);
    const checkOut2 = new Date();
    checkOut2.setDate(checkOut2.getDate() - 38);

    const booking2 = new Booking({
      bookingNumber: 'WG-2026-664192',
      user: travelerUser._id,
      hotel: chediHotel._id,
      destination: chediHotel.destination,
      roomType: {
        roomId: chediHotel.rooms[0].roomId,
        name: chediHotel.rooms[0].name,
        bedType: chediHotel.rooms[0].bedType,
      },
      numberOfRooms: 1,
      guests: { adults: 2, children: 1, total: 3 },
      guestDetails: {
        fullName: travelerUser.name,
        email: travelerUser.email,
        phone: travelerUser.phone,
        specialRequests: 'Early check-in requested.',
      },
      checkIn: checkIn2,
      checkOut: checkOut2,
      nights: 2,
      roomPrice: 38000,
      subtotal: 76000,
      taxesAndFees: 9120,
      totalAmount: 85120,
      currency: 'INR',
      status: 'completed',
      paymentStatus: 'paid',
      paymentDetails: {
        orderId: 'order_mock_442109',
        paymentId: 'pay_mock_331902',
        signature: 'mock_signature_verified',
        method: 'Razorpay Gateway (Verified)',
        paidAt: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000),
        isMock: true,
      },
      invoiceGeneratedAt: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000),
    });
    await booking2.save();

    // Booking 3: Pending reservation (Ready for payment checkout)
    const checkIn3 = new Date();
    checkIn3.setDate(checkIn3.getDate() + 30);
    const checkOut3 = new Date();
    checkOut3.setDate(checkOut3.getDate() + 33);

    const booking3 = new Booking({
      bookingNumber: 'WG-2026-902184',
      user: travelerUser._id,
      hotel: muliaHotel._id,
      destination: muliaHotel.destination,
      roomType: {
        roomId: muliaHotel.rooms[0].roomId,
        name: muliaHotel.rooms[0].name,
        bedType: muliaHotel.rooms[0].bedType,
      },
      numberOfRooms: 1,
      guests: { adults: 2, children: 0, total: 2 },
      guestDetails: {
        fullName: travelerUser.name,
        email: travelerUser.email,
        phone: travelerUser.phone,
        specialRequests: 'Vegetarian breakfast requested.',
      },
      checkIn: checkIn3,
      checkOut: checkOut3,
      nights: 3,
      roomPrice: 16500,
      subtotal: 49500,
      taxesAndFees: 5940,
      totalAmount: 55440,
      currency: 'INR',
      status: 'pending',
      paymentStatus: 'pending',
    });
    await booking3.save();

    console.log('[Seed] Sample bookings created for traveler.');

    // 7. Feedback / Reviews with aspect ratings
    const feedbackData = [
      {
        user: travelerUser._id,
        targetType: 'hotel',
        hotel: canavesHotel._id,
        destination: canavesHotel.destination,
        overallRating: 5,
        aspectRatings: {
          cleanliness: 5,
          location: 5,
          value: 4.8,
          service: 5,
          amenities: 5,
        },
        title: 'Unrivaled sunset views over the Caldera!',
        comment:
          'From the moment we arrived and were greeted with iced Assyrtiko wine, Canaves Oia exceeded all expectations. The private infinity pool suspended above the ocean offers a sunset experience that pictures cannot do justice. The concierge team took care of every catamaran booking effortlessly.',
        tripType: 'Couples',
        isApproved: true,
        adminResponse: {
          comment: 'Thank you Aarav for your kind words! It was our true pleasure hosting you at Canaves Oia Suites.',
          respondedAt: new Date(),
          adminName: 'Elena Rostova (Concierge Director)',
        },
      },
      {
        user: travelerUser2._id,
        targetType: 'destination',
        destination: destMap['swiss-alps-zermatt'],
        overallRating: 5,
        aspectRatings: {
          cleanliness: 5,
          location: 5,
          value: 4.6,
          service: 5,
          amenities: 4.9,
        },
        title: 'The Matterhorn in autumn is pure magic',
        comment:
          'Hiking the 5 Lakes Walk with the Matterhorn reflected in crystal still waters is an experience of a lifetime. The air is remarkably pure and the Swiss hospitality in Zermatt was impeccable.',
        tripType: 'Solo',
        isApproved: true,
      },
    ];

    await Feedback.insertMany(feedbackData);
    console.log('[Seed] Sample reviews seeded.');

    console.log('\n======================================================');
    console.log('✅ WAYGOQUEST DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('------------------------------------------------------');
    console.log('Admin Account:    admin@waygoquest.com / Admin@12345 (or admin@wanderguide.com)');
    console.log('Traveler Account: traveler@waygoquest.com / Traveler@12345 (or traveler@wanderguide.com)');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

seedDatabase();
