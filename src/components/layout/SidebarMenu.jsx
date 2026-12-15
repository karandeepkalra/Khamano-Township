import { useState } from 'react';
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
  { id: 'sitePlan', label: 'Site Plan', Icon: MapPinIcon },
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
}) {
  const [activeTab, setActiveTab] = useState(null);

  const handleRailClick = (id) => {
    if (id === 'balcony') {
      onOpenModal('balcony');
      return;
    }
    if (id === 'sitePlan') {
      onOpenModal('sitePlan');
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
        <aside className="sidebar-detail-panel">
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
                        {nearbyPlaces.map((place) => (
                          <button
                            key={place.id}
                            type="button"
                            className={`sidebar-sublist-item${
                              selectedPlace?.id === place.id ? ' active' : ''
                            }`}
                            onClick={() => onSelectPlace(place)}
                          >
                            <span style={{ color: '#ef4444' }}>●</span>
                            <span>{place.name}</span>
                          </button>
                        ))}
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
