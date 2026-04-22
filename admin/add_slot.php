<?php include '../config.php'; ?>
<!DOCTYPE html>
<html>
<head>
    <title>University Parking Admin</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"/>

    <style>
        body { margin:0; font-family: Arial; background:#f4f6f9; }

        .topbar {
            background:#2ecc71;
            color:white;
            padding:15px;
            font-size:20px;
            font-weight:bold;
        }

        #map {
            height: 65vh;
        }

        .form-box {
            padding:15px;
            background:white;
            box-shadow:0 2px 10px rgba(0,0,0,0.1);
        }

        input, select, button {
            padding:8px;
            margin:5px;
        }

        button {
            background:#2ecc71;
            border:none;
            color:white;
            cursor:pointer;
        }

        button:hover {
            background:#27ae60;
        }
    </style>
</head>
<body>

<div class="topbar">🎓 University Parking - Admin Panel</div>

<div id="map"></div>

<div class="form-box">
    <form method="POST" action="save_slot.php">

        <input type="text" name="name" placeholder="Slot Name (A1, B2...)" required>

        <select name="area_name" required>
            <option value="">Select Parking Area</option>
            <option value="Library">Library Parking</option>
            <option value="Engineering Block">Engineering Block</option>
            <option value="Hostel">Hostel Parking</option>
            <option value="Admin Block">Admin Block</option>
        </select>

        <select name="slot_type">
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
        </select>

        <input type="text" name="latitude" id="lat" placeholder="Latitude" required readonly>
        <input type="text" name="longitude" id="lng" placeholder="Longitude" required readonly>

        <button type="submit">Save Slot</button>
    </form>
</div>

<script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>

<script>
var map = L.map('map').setView([30.7333, 76.7794], 16);

L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CartoDB',
    subdomains: 'abcd',
    maxZoom: 19
}).addTo(map);

var marker;

// Show existing slots
fetch("../get_slots.php")
.then(res => res.json())
.then(data => {
    data.forEach(slot => {

        let color = slot.status === "available" ? "green" :
                    slot.status === "reserved" ? "orange" : "red";

        L.circleMarker([slot.latitude, slot.longitude], {
            color: color,
            radius: 8
        }).addTo(map);
    });
});

// Click to select GPS
map.on('click', function(e) {

    if(marker) {
        map.removeLayer(marker);
    }

    marker = L.marker(e.latlng, { draggable:true }).addTo(map);

    document.getElementById("lat").value = e.latlng.lat;
    document.getElementById("lng").value = e.latlng.lng;

    marker.on('dragend', function(event) {
        var pos = event.target.getLatLng();
        document.getElementById("lat").value = pos.lat;
        document.getElementById("lng").value = pos.lng;
    });
});
</script>

</body>
</html>