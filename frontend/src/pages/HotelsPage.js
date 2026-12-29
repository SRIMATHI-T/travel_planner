import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Building2, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import HotelCard from '../components/HotelCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { getHotels } from '../services/hotelService';
import '../styles/hotels.css';

const HotelsPage = () => {
  const [searchParams] = useSearchParams();
  const initialDestination = searchParams.get('destinationId') || '';
  const initialCity = searchParams.get('city') || '';

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialCity);
  const [starRating, setStarRating] = useState('all');
  const [sort, setSort] = useState('featured');
  const [amenity, setAmenity] = useState('all');

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const res = await getHotels({
        search: search || undefined,
        destinationId: initialDestination || undefined,
        starRating: starRating !== 'all' ? starRating : undefined,
        amenity: amenity !== 'all' ? amenity : undefined,
        sort,
      });
      if (res.success) {
        setHotels(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching hotels:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, [starRating, sort, amenity]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHotels();
  };

  return (
    <div>
      {/* Header */}
      <div className="hotels-header">
        <div className="container">
          <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--primary-300)' }}>
            Sanctuaries of Comfort & Elegance
          </span>
          <h1>Luxury Hotels & Resorts</h1>
          <p style={{ maxWidth: '640px', margin: '0 auto', color: 'rgba(255,255,255,0.85)', fontSize: '1.1rem' }}>
            Handpicked 5-star properties offering private infinity pools, Michelin dining, spa wellness, and panoramic ocean and mountain vistas.
          </p>
        </div>
      </div>

      <div className="container">
        {/* Filter Bar */}
        <div className="filter-bar">
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hotel name, city, location..."
                className="form-control"
                style={{ paddingLeft: '38px' }}
              />
              <Search
                size={18}
                color="var(--slate-400)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>

          {/* Star Rating Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>Star Rating:</label>
            <select
              value={starRating}
              onChange={(e) => setStarRating(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 14px' }}
            >
              <option value="all">All Star Categories</option>
              <option value="5">5-Star Luxury Only</option>
              <option value="4">4-Star & Above</option>
            </select>
          </div>

          {/* Amenities Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>Amenity:</label>
            <select
              value={amenity}
              onChange={(e) => setAmenity(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 14px' }}
            >
              <option value="all">Any Amenity</option>
              <option value="Infinity Plunge Pool">Infinity Pool</option>
              <option value="Luxury Spa">Luxury Spa</option>
              <option value="Free High-Speed WiFi">High-Speed WiFi</option>
              <option value="Complimentary Breakfast">Complimentary Breakfast</option>
            </select>
          </div>

          {/* Sort By */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>Sort By:</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 14px' }}
            >
              <option value="featured">Featured Picks</option>
              <option value="rating">Guest Rating</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Notice on Minimum Stay */}
        <div className="stay-notice" style={{ maxWidth: '800px', margin: '0 auto 32px auto' }}>
          <ShieldCheck size={18} />
          <span>
            Notice: All WayGoQuest premier properties uphold a minimum stay requirement of two (2) nights to deliver an authentic, restorative retreat.
          </span>
        </div>

        {/* Hotel Grid */}
        {loading ? (
          <LoadingSpinner text="Searching available hotels & resorts..." />
        ) : hotels.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No hotels found"
            message="We could not find any hotels matching your criteria. Try adjusting your search query or filters."
            actionText="View All Properties"
            onAction={() => {
              setSearch('');
              setStarRating('all');
              setAmenity('all');
              setSort('featured');
            }}
          />
        ) : (
          <div className="cards-grid" style={{ marginBottom: '60px' }}>
            {hotels.map((hotel) => (
              <HotelCard key={hotel._id} hotel={hotel} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelsPage;
