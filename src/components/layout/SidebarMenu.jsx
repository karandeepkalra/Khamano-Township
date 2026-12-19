import { useRef, useState } from 'react';
import { PROJECT_DATA } from '../../data/projectData';
import { NEARBY_CATEGORIES } from '../../data/nearbyPlacesData';
import { CONNECTIVITY_DESTINATIONS } from '../../data/connectivityData';
import { AMENITIES_DATA } from '../../data/amenitiesData';
import {
  MapPinIcon,
  BusIcon,
  SparklesIcon,
  BuildingIcon,
  PoolIcon,
  TreesIcon,
  TrophyIcon,
  ZapIcon,
  ChevronDownIcon,
} from '../icons/NavIcons';
import './SidebarMenu.css';

const RAIL_ITEMS = [
  { id: 'nearby', label: 'Nearby', Icon: MapPinIcon },
  { id: 'connectivity', label: 'Connectivity', Icon: BusIcon },
  { id: 'amenities', label: 'Amenities', Icon: SparklesIcon },
  { id: 'balcony', label: 'Balcony View', Icon: BuildingIcon },
];

const AMENITY_ICON_MAP = {
  clubhouse: BuildingIcon,
  pool: PoolIcon,
  tennis: TrophyIcon,
  tt: TrophyIcon,
  pickleball: TrophyIcon,
  basketball: TrophyIcon,
  gardens: TreesIcon,
  ev: ZapIcon,
};

export function SidebarMenu({
  activeNearbyCategory,
  nearbyPlaces = [],
  selectedPlace = null,
  onOpenNearby,
  onSelectNearbyCategory,
  onSelectPlace,
  onOpenConnectivity,
  onSelectConnectivity,
  onOpenModal,
  activeRoute = null,
  onShowRoute,
  onResetRoute,
  isRouting = false,
}) {
  const [activeTab, setActiveTab] = useState(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef(null);

  const handleRailClick = (id) => {
    if (id === 'balcony') {
      onOpenModal('balcony');
      return;
    }
    if (id === 'nearby' && onOpenNearby) {
      onOpenNearby();
    }
    if (id === 'connectivity' && onOpenConnectivity) {
      onOpenConnectivity();
    }
    setActiveTab((prev) => (prev === id ? null : id));
  };

  const activeTitle = RAIL_ITEMS.find((item) => item.id === activeTab)?.label || '';

  return (
    <div className="sidebar-rail-wrapper">
      <nav className="sidebar-icon-rail" aria-label="Map Sections">
        {RAIL_ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`sidebar-rail-btn${activeTab === id ? ' active' : ''}`}
            onClick={() => handleRailClick(id)}
            data-tooltip={label}
            aria-label={label}
          >
            <Icon />
          </button>
        ))}
      </nav>

      {activeTab && (
        <aside
          className="sidebar-detail-panel"
          style={
            dragOffset > 0
              ? {
                  transform: `translate(-50%, ${dragOffset}px)`,
                  transition: isDragging ? 'none' : 'transform 0.2s ease',
                }
              : { transition: isDragging ? 'none' : 'transform 0.2s ease' }
          }
        >
          <div
            className="sidebar-sheet-handle"
            role="separator"
            aria-label="Slide down to close"
            onPointerDown={(e) => {
              dragStartYRef.current = e.clientY;
              setIsDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!isDragging || dragStartYRef.current === null) return;
              const delta = Math.max(0, e.clientY - dragStartYRef.current);
              setDragOffset(delta);
              document.documentElement.style.setProperty('--sheet-drag-offset', `${delta}px`);
            }}
            onPointerUp={() => {
              if (!isDragging) return;
              setIsDragging(false);
              dragStartYRef.current = null;
              document.documentElement.style.setProperty('--sheet-drag-offset', '0px');
              if (dragOffset > 80) {
                setDragOffset(0);
                setActiveTab(null);
              } else {
                setDragOffset(0);
              }
            }}
            onPointerCancel={() => {
              setIsDragging(false);
              dragStartYRef.current = null;
              setDragOffset(0);
              document.documentElement.style.setProperty('--sheet-drag-offset', '0px');
            }}
          />
          <div className="sidebar-panel-header">
            <div>
              <h2>{activeTitle}</h2>
              <span>{PROJECT_DATA.name}</span>
            </div>
            <button
              type="button"
              className="sidebar-panel-close"
              onClick={() => setActiveTab(null)}
              aria-label="Close panel"
              title="Close panel"
            >
              <ChevronDownIcon rotated />
            </button>
          </div>

          <div className="sidebar-panel-list">
            {activeTab === 'nearby' &&
              NEARBY_CATEGORIES.map((cat) => {
                const isExpanded = activeNearbyCategory === cat.id;
                return (
                  <div key={cat.id}>
                    <button
                      type="button"
                      className={`sidebar-panel-item${isExpanded ? ' active' : ''}`}
                      onClick={() => onSelectNearbyCategory(cat.id)}
                    >
                      <span className="sidebar-item-icon">
                        <MapPinIcon />
                      </span>
                      <span style={{ flex: 1 }}>{cat.label}</span>
                      <ChevronDownIcon rotated={isExpanded} />
                    </button>
                    {isExpanded && nearbyPlaces.length > 0 && (
                      <div className="sidebar-sublist">
                        {nearbyPlaces.map((place) => {
                          const isSelected = selectedPlace?.id === place.id;
                          return (
                            <div
                              key={place.id}
                              role="button"
                              tabIndex={0}
                              className={`sidebar-sublist-item${isSelected ? ' active' : ''}`}
                              onClick={() => onSelectPlace(place)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onSelectPlace(place);
                                }
                              }}
                            >
                              <span style={{ color: '#ef4444' }}>●</span>
                              <span style={{ flex: 1 }}>{place.name}</span>
                              {isSelected && onShowRoute && (
                                <button
                                  type="button"
                                  className="sidebar-route-btn"
                                  disabled={isRouting}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (activeRoute) {
                                      onResetRoute?.();
                                    } else {
                                      onShowRoute();
                                    }
                                  }}
                                >
                                  {isRouting ? '...' : activeRoute ? 'Hide' : 'Route'}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

            {activeTab === 'connectivity' &&
              CONNECTIVITY_DESTINATIONS.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  className="sidebar-panel-item"
                  onClick={() => onSelectConnectivity(dest)}
                >
                  <span className="sidebar-item-icon">
                    <MapPinIcon />
                  </span>
                  <span>{dest.name}</span>
                </button>
              ))}

            {activeTab === 'amenities' &&
              AMENITIES_DATA.map((item) => {
                const Icon = AMENITY_ICON_MAP[item.id] || SparklesIcon;
                return (
                  <div
                    key={item.id}
                    className="sidebar-panel-item"
                    style={{ cursor: 'default' }}
                  >
                    <span className="sidebar-item-icon">
                      <Icon />
                    </span>
                    <span>{item.name}</span>
                  </div>
                );
              })}
          </div>
        </aside>
      )}
    </div>
  );
}
