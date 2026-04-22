<?php include 'config.php'; ?>
<!DOCTYPE html>
<html>
<head>
    <title>Smart Parking</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"/>
    <link rel="stylesheet" href="assets/style.css">
    
</head>
<body>

<!-- TOP BAR -->
<div class="topbar">
    🚗 SmartParking
</div>

<!-- SEARCH BAR -->
<div class="search-box">
    <input type="text" placeholder="Search location...">
</div>

<div class="filter-bar">

<button onclick="filterSlots('all', this)" class="active">
All
</button>

<button onclick="filterSlots('available', this)">
Available
</button>

<button onclick="filterSlots('occupied', this)">
Occupied
</button>



</div>

<!-- MAP -->
<div id="map"></div>

<!-- BOTTOM ACTION PANEL -->
<div class="bottom-panel" id="bottomPanel">

    <div class="drag-handle" onclick="togglePanel()"></div>

    <div style="display:flex; justify-content:space-between;">
        <h3 id="slotName">Find Parking</h3>
        <button onclick="togglePanel()" style="border:none;background:none;font-size:18px;cursor:pointer;">
            ▼
        </button>
    </div>


    <p id="slotStatus">Select a slot or find nearest</p>

    <div class="actions">
        <button onclick="resetView()">Find Parking</button>
        <button onclick="bookSlot()">Book</button>
        <button onclick="findNearest()">Nearest</button>
        <!-- <button onclick="navigateToSlot()">Navigate</button>
        <button onclick="filterSlots('all', this)">All</button>
        <button onclick="filterSlots('available', this)">Available</button>
        <button onclick="filterSlots('occupied', this)">Occupied</button> -->
        <button onclick="window.location.href='dashboard.php'">
My Parking
</button>
    </div>

</div>

<script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
<script src="assets/script.js"></script>

<script>



</body>
</html>