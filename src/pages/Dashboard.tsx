import React, { useEffect, useRef, useState } from 'react';
import { auth } from '../firebase'; // adjust path if needed
import { signOut } from 'firebase/auth';

declare global {
  interface Window {
    google: any;
  }
}

const Dashboard: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [_map, setMap] = useState<any>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null);
  const [places, setPlaces] = useState<string[]>(['', '']); // at least origin & destination
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  useEffect(() => {
    if (window.google && mapRef.current) {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 28.6139, lng: 77.2090 }, // New Delhi default
        zoom: 7,
      });

      const directionsRendererInstance = new window.google.maps.DirectionsRenderer();
      directionsRendererInstance.setMap(mapInstance);

      setMap(mapInstance);
      setDirectionsRenderer(directionsRendererInstance);
    }
  }, []);

  const handlePlaceChange = (index: number, value: string) => {
    const updated = [...places];
    updated[index] = value;
    setPlaces(updated);
  };

  const addPlaceField = () => {
    setPlaces([...places, '']);
  };

  const removePlaceField = (index: number) => {
    if (places.length > 2) {
      const updated = [...places];
      updated.splice(index, 1);
      setPlaces(updated);
    }
  };

  const calculateRoute = async () => {
    if (places.length < 2 || !places[0] || !places[places.length - 1]) {
      alert('Please provide both origin and destination');
      return;
    }

    setIsCalculating(true);

    const origin = places[0];
    const destination = places[places.length - 1];
    const waypoints = places.slice(1, -1).map((location) => ({
      location,
      stopover: true,
    }));

    const directionsService = new window.google.maps.DirectionsService();

    directionsService.route(
      {
        origin,
        destination,
        waypoints,
        travelMode: window.google.maps.TravelMode.DRIVING,
        optimizeWaypoints: true,
      },
      (result: any, status: string) => {
        setIsCalculating(false);
        if (status === 'OK') {
          directionsRenderer.setDirections(result);
        } else {
          alert('Route calculation failed: ' + status);
        }
      }
    );
  };

  const clearRoute = () => {
    directionsRenderer.setDirections({ routes: [] });
    setPlaces(['', '']);
  };

  const logout = async () => {
    await signOut(auth);
    window.location.href = '/';
  };

  const getPlaceholder = (index: number) => {
    if (index === 0) return '🏠 Enter starting point';
    if (index === places.length - 1) return '🎯 Enter destination';
    return `📍 Waypoint ${index}`;
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h1 style={styles.title}>🗺️ RouteOptimizer</h1>
          <p style={styles.subtitle}>Plan your perfect route</p>
        </div>
        <button onClick={logout} style={styles.logoutButton}>
          <span style={styles.logoutIcon}>🚪</span>
          Logout
        </button>
      </div>

      {/* Controls Panel */}
      <div style={styles.controlsPanel}>
        <div style={styles.placesSection}>
          <h3 style={styles.sectionTitle}>📍 Route Points</h3>
          
          {places.map((place, index) => (
            <div key={index} style={styles.placeRow}>
              <div style={styles.placeNumber}>
                {index === 0 ? 'A' : index === places.length - 1 ? 'B' : index + 1}
              </div>
              
              <input
                type="text"
                placeholder={getPlaceholder(index)}
                value={place}
                onChange={(e) => handlePlaceChange(index, e.target.value)}
                style={styles.placeInput}
              />
              
              {index !== 0 && index !== places.length - 1 && (
                <button 
                  onClick={() => removePlaceField(index)}
                  style={styles.removeButton}
                  title="Remove waypoint"
                >
                  ❌
                </button>
              )}
            </div>
          ))}

          <div style={styles.buttonGroup}>
            <button onClick={addPlaceField} style={styles.addButton}>
              ➕ Add Waypoint
            </button>
            
            <button 
              onClick={calculateRoute} 
              disabled={isCalculating}
              style={{
                ...styles.calculateButton,
                opacity: isCalculating ? 0.7 : 1,
                cursor: isCalculating ? 'not-allowed' : 'pointer'
              }}
            >
              {isCalculating ? (
                <>
                  <span style={styles.spinner}></span>
                  Calculating...
                </>
              ) : (
                <>🚗 Calculate Route</>
              )}
            </button>
            
            <button onClick={clearRoute} style={styles.clearButton}>
              🗑️ Clear
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div style={styles.mapContainer}>
        <div ref={mapRef} style={styles.map} />
      </div>

      {/* Loading spinner CSS */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    padding: '0'
  },

  header: {
    backgroundColor: '#fff',
    padding: '1rem 2rem',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  },

  headerLeft: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.25rem'
  },

  title: {
    margin: '0',
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1e293b'
  },

  subtitle: {
    margin: '0',
    fontSize: '0.875rem',
    color: '#64748b'
  },

  logoutButton: {
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'background-color 0.2s'
  },

  logoutIcon: {
    fontSize: '1rem'
  },

  controlsPanel: {
    backgroundColor: '#fff',
    margin: '1rem',
    padding: '1.5rem',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    border: '1px solid #e2e8f0'
  },

  placesSection: {
    marginBottom: '0'
  },

  sectionTitle: {
    margin: '0 0 1rem 0',
    fontSize: '1.125rem',
    fontWeight: '600',
    color: '#374151'
  },

  placeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '0.75rem'
  },

  placeNumber: {
    width: '2rem',
    height: '2rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.875rem',
    fontWeight: '600',
    flexShrink: 0
  },

  placeInput: {
    flex: 1,
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    outline: 'none',
    transition: 'border-color 0.2s'
  },

  removeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem',
    fontSize: '0.875rem',
    borderRadius: '0.25rem',
    transition: 'background-color 0.2s'
  },

  buttonGroup: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '1rem',
    flexWrap: 'wrap' as const
  },

  addButton: {
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  },

  calculateButton: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'background-color 0.2s'
  },

  clearButton: {
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  },

  mapContainer: {
    margin: '1rem',
    backgroundColor: '#fff',
    borderRadius: '0.75rem',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    border: '1px solid #e2e8f0'
  },

  map: {
    width: '100%',
    height: '70vh',
    minHeight: '400px'
  },

  spinner: {
    width: '1rem',
    height: '1rem',
    border: '2px solid transparent',
    borderTop: '2px solid currentColor',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  }
};

export default Dashboard;