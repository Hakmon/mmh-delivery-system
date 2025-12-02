import axios from 'axios';
import config from '../config/config.js';

class MapsService {
  constructor() {
    this.apiKey = config.googleMaps.apiKey;
    this.baseUrl = 'https://maps.googleapis.com/maps/api';
  }

  // חישוב מרחק וזמן נסיעה בין שתי נקודות
  async calculateDistance(origin, destination) {
    try {
      const url = `${this.baseUrl}/distancematrix/json`;
      
      const response = await axios.get(url, {
        params: {
          origins: origin,
          destinations: destination,
          key: this.apiKey,
          language: 'he',
          units: 'metric',
        },
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Maps API error: ${response.data.status}`);
      }

      const element = response.data.rows[0].elements[0];

      if (element.status !== 'OK') {
        throw new Error(`Route not found: ${element.status}`);
      }

      return {
        success: true,
        distance: {
          meters: element.distance.value,
          km: (element.distance.value / 1000).toFixed(2),
          text: element.distance.text,
        },
        duration: {
          seconds: element.duration.value,
          minutes: Math.ceil(element.duration.value / 60),
          text: element.duration.text,
        },
        origin: response.data.origin_addresses[0],
        destination: response.data.destination_addresses[0],
      };
    } catch (error) {
      console.error('Error calculating distance:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // המרת כתובת ל-Lat/Lng (Geocoding)
  async geocodeAddress(address) {
    try {
      const url = `${this.baseUrl}/geocode/json`;
      
      const response = await axios.get(url, {
        params: {
          address: address,
          key: this.apiKey,
          language: 'he',
        },
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Geocoding error: ${response.data.status}`);
      }

      const result = response.data.results[0];

      return {
        success: true,
        location: {
          lat: result.geometry.location.lat,
          lng: result.geometry.location.lng,
        },
        formatted_address: result.formatted_address,
        place_id: result.place_id,
      };
    } catch (error) {
      console.error('Error geocoding address:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // המרת Lat/Lng לכתובת (Reverse Geocoding)
  async reverseGeocode(lat, lng) {
    try {
      const url = `${this.baseUrl}/geocode/json`;
      
      const response = await axios.get(url, {
        params: {
          latlng: `${lat},${lng}`,
          key: this.apiKey,
          language: 'he',
        },
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Reverse geocoding error: ${response.data.status}`);
      }

      const result = response.data.results[0];

      return {
        success: true,
        address: result.formatted_address,
        components: result.address_components,
        place_id: result.place_id,
      };
    } catch (error) {
      console.error('Error reverse geocoding:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // חיפוש כתובת עם autocomplete
  async autocomplete(input) {
    try {
      const url = `${this.baseUrl}/place/autocomplete/json`;
      
      const response = await axios.get(url, {
        params: {
          input: input,
          key: this.apiKey,
          language: 'he',
          components: 'country:il', // רק תוצאות מישראל
        },
      });

      if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
        throw new Error(`Autocomplete error: ${response.data.status}`);
      }

      return {
        success: true,
        predictions: response.data.predictions.map(p => ({
          description: p.description,
          place_id: p.place_id,
          main_text: p.structured_formatting.main_text,
          secondary_text: p.structured_formatting.secondary_text,
        })),
      };
    } catch (error) {
      console.error('Error in autocomplete:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // קבלת פרטי מקום לפי Place ID
  async getPlaceDetails(placeId) {
    try {
      const url = `${this.baseUrl}/place/details/json`;
      
      const response = await axios.get(url, {
        params: {
          place_id: placeId,
          key: this.apiKey,
          language: 'he',
          fields: 'formatted_address,geometry,name,address_components',
        },
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Place details error: ${response.data.status}`);
      }

      const result = response.data.result;

      return {
        success: true,
        name: result.name,
        address: result.formatted_address,
        location: {
          lat: result.geometry.location.lat,
          lng: result.geometry.location.lng,
        },
        address_components: result.address_components,
      };
    } catch (error) {
      console.error('Error getting place details:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // חישוב מחיר לפי מרחק
  calculatePrice(distanceKm, basePrice, pricePerKm) {
    const distance = parseFloat(distanceKm);
    const price = basePrice + (distance * pricePerKm);
    return Math.round(price * 100) / 100; // עיגול לשתי ספרות אחרי הנקודה
  }

  // חישוב עמלה
  calculateCommission(price, commissionRate) {
    return Math.round(price * (commissionRate / 100) * 100) / 100;
  }

  // חישוב תשלום לשליח
  calculateCourierPayment(customerPrice, commissionRate) {
    const commission = this.calculateCommission(customerPrice, commissionRate);
    return Math.round((customerPrice - commission) * 100) / 100;
  }

  // יצירת קישור ל-Google Maps Navigation
  getNavigationLink(lat, lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }

  // יצירת קישור ל-Waze Navigation
  getWazeLink(lat, lng) {
    return `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
  }

  // בדיקת חיבור ל-API
  async testConnection() {
    try {
      const result = await this.geocodeAddress('תל אביב, ישראל');
      return {
        success: result.success,
        connected: result.success,
      };
    } catch (error) {
      return {
        success: false,
        connected: false,
        error: error.message,
      };
    }
  }
}

export default new MapsService();
