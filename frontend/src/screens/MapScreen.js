import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  ZoomControl,
} from "react-leaflet";
import { USER_ADDRESS_MAP_CONFIRM } from "../constants/userConstants";
import { useNavigate } from "react-router-dom";

const center = {
  lat: 11,
  lng: 100,
};

export default function MapScreen() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const userSignin = useSelector((state) => state.userSignin);
  const { userInfo } = userSignin;

  const [mapCenter, setMapCenter] = useState(center);
  const [mapMarker, setMapMarker] = useState(center);
  const [mapZoom, setMapZoom] = useState(2);

  const getUserCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser");
    } else {
      navigator.geolocation.getCurrentPosition((position) => {
        setMapCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setMapMarker({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      });
    }
  };

  useEffect(() => {
    getUserCurrentLocation();
  }, []);

  function DraggableMarker() {
    const [draggable, setDraggable] = useState(true);
    const markerRef = useRef(null);
    const eventHandlers = useMemo(
      () => ({
        dragend() {
          const marker = markerRef.current;
          if (marker != null) {
            setMapMarker(marker.getLatLng());
          }
        },
      }),
      []
    );

    return (
      <Marker
        draggable={draggable}
        eventHandlers={eventHandlers}
        position={mapMarker}
        ref={markerRef}
      >
        <Popup minWidth={90}>
          LAT: {mapMarker.lat} <br /> LNG: {mapMarker.lng}
        </Popup>
      </Marker>
    );
  }

  const onConfirm = () => {
    dispatch({
      type: USER_ADDRESS_MAP_CONFIRM,
      payload: {
        lat: mapMarker.lat,
        lng: mapMarker.lng,
      },
    });
    // alert("Location Selected Successfully");
    navigate("/shipping");
  };

  return (
    <div>
      {userInfo && userInfo.token && (
        <div className="map">
          <MapContainer center={mapCenter} zoom={mapZoom} zoomControl={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <DraggableMarker />
            <button
              type="button"
              className="primary map-btn"
              onClick={onConfirm}
            >
              Confirm
            </button>
            <ZoomControl position="topright" />
          </MapContainer>
        </div>
      )}
    </div>
  );
}
