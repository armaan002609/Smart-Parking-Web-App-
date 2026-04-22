// ---------------- GLOBAL VARIABLES ----------------
let allSlots = [];
let markers = [];
let selectedSlot = null;
let userLat = null;
let userLng = null;
let gpsWatcher = null;
let slots = [];

// ---------------- MAP INITIALIZATION ----------------
// (map variable must be defined in index.php before loading this file)
// Create map
var map = L.map('map', {
    zoomControl: true,
    scrollWheelZoom: true,
    minZoom: 17,
    maxZoom: 21,
    maxBounds: [
        // [30.682214103078753, 76.60301617550971], // South-West
        // [30.681638169295265, 76.61018880957728] // North-East
    ]
}).setView([30.6811, 76.6068], 19);  // Center of the campus

L.tileLayer(
'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
{
    attribution: 'Tiles © Esri',
    maxZoom: 21,
    maxNativeZoom: 19
}).addTo(map);

L.control.scale().addTo(map);

//Marking the Parking Area
var parkingZone = L.polygon([
    [30.681430386505948, 76.60598316768427],
    [30.681644913754138, 76.60598719099761],
    [30.68163125131599, 76.60665151128744],
    [30.681444405003393, 76.60665687570523]
], {
    color: "#3498db",
    fillOpacity: 0.2
}).addTo(map);

parkingZone.bindPopup("Main Parking Area");

// //Parking Slots
// var slotA1 = L.rectangle([
//     [30.681594401129765, 76.60604752715574],
//     [30.681590521665424, 76.60607233721397],
//     [30.68162446697307, 76.6060678262943],
//     [30.681627893103236, 76.60605111076164]

// ], {
//     color: "#2c3e50",
//     fillColor: "#2ecc71",
//     fillOpacity: 0.8
// }).addTo(map);

// slotA1.bindPopup("Slot A1 - Available");




// ---------------- DISPLAY SLOTS ----------------
function displaySlots(type) {

    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

allSlots.forEach(slot => {

    if (type !== "all" && slot.status !== type) return;

    // SLOT COLOR LOGIC
    let color = "#2ecc71"; // available

    if(slot.status === "reserved"){
        color = "#f39c12"; // orange
    }

    if(slot.status === "occupied"){
        color = "#e74c3c"; // red
    }

    let lat = parseFloat(slot.latitude);
    let lng = parseFloat(slot.longitude);

    let bounds = [
        [lat - 0.00002, lng - 0.00001],
        [lat + 0.00002, lng + 0.00001]
    ];

    let rectangle = L.rectangle(bounds, {
        color: "#333",
        weight: 1,
        fillColor: color,
        fillOpacity: 0.85
    }).addTo(map);

        rectangle.on("click", function() {
            selectedSlot = slot;

            document.getElementById("slotName").innerText =
                "Slot: " + slot.name;

            document.getElementById("slotStatus").innerText =
                "Status: " + slot.status;
        });

        rectangle.on("mouseover", function () {
            this.setStyle({ fillOpacity: 1 });
        });

        rectangle.on("mouseout", function () {
            this.setStyle({ fillOpacity: 0.85 });
        });

        markers.push(rectangle);
        markers.push(label);
    });
}

// ---------------- FILTER ----------------
function filterSlots(type, btn){

document.querySelectorAll(".filter-bar button")
.forEach(b => b.classList.remove("active"));

if(btn) btn.classList.add("active");

slots.forEach(slot => {

    if(type === "all"){
        map.addLayer(slot.layer);
        return;
    }

    if(slot.status === type){
        map.addLayer(slot.layer);
    }
    else{
        map.removeLayer(slot.layer);
    }

});

}

// ---------------- USER LOCATION ----------------
navigator.geolocation.getCurrentPosition(function(position) {

    userLat = position.coords.latitude;
    userLng = position.coords.longitude;

    L.marker([userLat, userLng])
        .addTo(map)
        .bindPopup("📍 You are here");

    map.setView([userLat, userLng], 16);
});

// ---------------- FIND NEAREST ----------------
function findNearest() {

    if(!userLat) return alert("Location not detected.");

    let nearest = null;
    let minDistance = Infinity;

    allSlots.forEach(slot => {

        if(slot.status !== "available") return;

        let distance = calculateDistance(
            userLat, userLng,
            slot.latitude, slot.longitude
        );

        if(distance < minDistance) {
            minDistance = distance;
            nearest = slot;
        }
    });

    if(nearest) {
        selectedSlot = nearest;
        map.setView([nearest.latitude, nearest.longitude], 18);

        document.getElementById("slotName").innerText =
            "Nearest Slot: " + nearest.name;

        document.getElementById("slotStatus").innerText =
            "Distance: " + Math.round(minDistance) + " meters";
    } else {
        alert("No available slots nearby.");
    }
}

// ---------------- BOOK SLOT ----------------
function bookSlot(){

    if(!selectedSlot){
        alert("Select a slot first.");
        return;
    }

    fetch("book_slot.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "slot_name=" + selectedSlot.name
    })
    .then(res => res.text())
    .then(data => {

        console.log("Server Response:", data);

        if(data === "success"){
            alert("Slot booked successfully!");
            loadSlots();
        }
        else if(data === "not_found"){
            alert("Slot not found in database.");
        }
        else if(data === "db_error"){
            alert("Database error.");
        }
        else{
            alert("Booking failed.");
        }

    });

}

// -------- SLOT LABEL FUNCTION --------
function addSlotLabel(coords, label) {

    let lat = (coords[0][0] + coords[2][0]) / 2;
    let lng = (coords[0][1] + coords[2][1]) / 2;

    let icon = L.divIcon({
        className: "slot-label",
        html: label,
        iconSize: [20,20]
    });

    L.marker([lat, lng], { icon: icon, interactive:false }).addTo(map);
}


// ================= ROW A =================

let startLat1 = 30.681455651513605;
let startLat2 = 30.681433020115705;
let startLat3 = 30.6814289053155;

let startLng1 = 76.60598523746926;
let startLng2 = 76.60601075508442;
let startLng3 = 76.60600676795703;

let gap1 = 0.000025;

for (let i = 0; i < 23; i++) {

    let offset = i * gap1;

    let coords = [
        [startLat1, startLng1 + offset],
        [startLat2, startLng1 + offset],
        [startLat3, startLng2 + offset],
        [startLat1, startLng3 + offset]
    ];

let slot = L.rectangle(coords, {
    color: "#2c3e50",
    fillColor: "#2ecc71",
    fillOpacity: 0.8
}).addTo(map);

slots.push({
    name: "A" + (i+1),   // change for B,C,D rows
    layer: slot,
    status: "available"
});

    slot.bindPopup("Slot A" + (i+1) + " - Available");

    addSlotLabel(coords, "A" + (i+1));

    slot.on("click", function(){

        selectedSlot = {
            id: "A" + (i+1),
            latitude: coords[0][0],
            longitude: coords[0][1],
            status: "available"
        };

        document.getElementById("slotName").innerText =
            "Slot: A" + (i+1);

        document.getElementById("slotStatus").innerText =
            "Status: Available";

    });

    for (let i = 0; i < 23; i++) {

    let offset = i * gap1;

    let coords = [
        [startLat1, startLng1 + offset],
        [startLat2, startLng1 + offset],
        [startLat3, startLng2 + offset],
        [startLat1, startLng3 + offset]
    ];

let slot = L.rectangle(coords, {
    color: "#2c3e50",
    fillColor: "#2ecc71",
    fillOpacity: 0.8
}).addTo(map);

slots.push({
    layer: slot,
    status: "available"
});

    slot.bindPopup("Slot A" + (i+1) + " - Available");

    addSlotLabel(coords, "A" + (i+1));

slot.on("click", function(){

    let slotName = "A" + (i + 1); // change for B,C,D rows

    selectedSlot = {
        name: slotName
    };

    document.getElementById("slotName").innerText = "Slot: " + slotName;
    document.getElementById("slotStatus").innerText = "Ready to book";

});

}

}



// ================= ROW B =================

let baseCoords1 = [
    [30.681498619681573, 76.60607559895343],
    [30.681500926426842, 76.60609638607233],
    [30.681530914110354, 76.60609571552009],
    [30.68153149079647, 76.60607358729675]
];

let gap2 = 0.000025;

for (let i = 0; i < 18; i++) {

    let coords = baseCoords1.map(coord => {
        return [coord[0], coord[1] + (i * gap2)];
    });

let slot = L.rectangle(coords, {
    color: "#2c3e50",
    fillColor: "#2ecc71",
    fillOpacity: 0.8
}).addTo(map);

slots.push({
    name: "B" + (i+1),   // change for B,C,D rows
    layer: slot,
    status: "available"
});

    slot.bindPopup("Slot B" + (i + 1) + " - Available");

    addSlotLabel(coords, "B" + (i + 1));

    slot.on("click", function(){

    let slotName = "B" + (i + 1); // change for B,C,D rows

    selectedSlot = {
        name: slotName
    };

    document.getElementById("slotName").innerText = "Slot: " + slotName;
    document.getElementById("slotStatus").innerText = "Ready to book";

});
}



// ================= ROW C =================

let baseCoords2 = [
    [30.681594401129765, 76.60604752715574],
    [30.681590521665424, 76.60607233721397],
    [30.68162446697307, 76.6060678262943],
    [30.681627893103236, 76.60605111076164]
];

let gap3 = 0.000025;

for (let i = 0; i < 20; i++) {

    let coords = baseCoords2.map(coord => {
        return [coord[0], coord[1] + (i * gap3)];
    });

let slot = L.rectangle(coords, {
    color: "#2c3e50",
    fillColor: "#2ecc71",
    fillOpacity: 0.8
}).addTo(map);

slots.push({
    name: "C" + (i+1),   // change for B,C,D rows
    layer: slot,
    status: "available"
});

    slot.bindPopup("Slot C" + (i + 1) + " - Available");

    addSlotLabel(coords, "C" + (i + 1));

    slot.on("click", function(){

    let slotName = "C" + (i + 1); // change for B,C,D rows

    selectedSlot = {
        name: slotName
    };

    document.getElementById("slotName").innerText = "Slot: " + slotName;
    document.getElementById("slotStatus").innerText = "Ready to book";

});
}



// ================= ROW D =================

let baseCoords4 = [
[30.681504848076767, 76.60597940683217],
[30.68150004747959,  76.60600412702184],
[30.681530908457205, 76.60600173474544],
[30.68152953685842,  76.60598259653405]
];

let gap4 = 0.000035;

for (let i = 0; i < 3; i++) {

    let coords = baseCoords4.map(coord => {
        return [coord[0] + (i * gap4), coord[1]];
    });

let slot = L.rectangle(coords, {
    color: "#2c3e50",
    fillColor: "#2ecc71",
    fillOpacity: 0.8
}).addTo(map);

slots.push({
    name: "D" + (i+1),   // change for B,C,D rows
    layer: slot,
    status: "available"
});

    slot.bindPopup("Slot D" + (3 - i) + " - Available");

    addSlotLabel(coords, "D" + (3 - i));

    slot.on("click", function(){

    let slotName = "D" + (i + 1); // change for B,C,D rows

    selectedSlot = {
        name: slotName
    };

    document.getElementById("slotName").innerText = "Slot: " + slotName;
    document.getElementById("slotStatus").innerText = "Ready to book";

});
}

// ---------------- NAVIGATE ----------------
function navigateToSlot() {

    if(!selectedSlot) return alert("Select a slot.");

    window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${selectedSlot.latitude},${selectedSlot.longitude}`
    );

    startGPSVerification();
}

// ---------------- GPS VERIFICATION ----------------
function startGPSVerification() {

    if(gpsWatcher) return; // prevent duplicate watchers

    gpsWatcher = navigator.geolocation.watchPosition(function(position) {

        if(!selectedSlot) return;

        let distance = calculateDistance(
            position.coords.latitude,
            position.coords.longitude,
            selectedSlot.latitude,
            selectedSlot.longitude
        );

        // if(distance < 10) {

        //     // fetch("confirm_parking.php", {
        //     //     method: "POST",
        //     //     headers: { "Content-Type": "application/x-www-form-urlencoded" },
        //     //     body: "slot_id=" + selectedSlot.id
        //     // })
        //     .then(res => res.json())
        //     .then(data => {
        //         if(data.status === "success") {
        //             alert("✅ Parking Confirmed!");
        //             navigator.geolocation.clearWatch(gpsWatcher);
        //             gpsWatcher = null;
        //             loadSlots();
        //         }
        //     });
        // }
    });
}

// ---------------- RESET ----------------
function resetView() {

    selectedSlot = null;

    document.getElementById("slotName").innerText = "Find Parking";
    document.getElementById("slotStatus").innerText =
        "Showing campus parking area";

    // Move map to parking zone
    if (parkingZone) {
        map.fitBounds(parkingZone.getBounds(), {
            padding: [50, 50],
            maxZoom: 20
        });
    }

}

// ---------------- DISTANCE (HAVERSINE) ----------------
function calculateDistance(lat1, lon1, lat2, lon2) {

    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1*Math.PI/180) *
        Math.cos(lat2*Math.PI/180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c * 1000;
}

// ---------------- INITIAL LOAD ----------------
// loadSlots();

function togglePanel() {
    const panel = document.getElementById("bottomPanel");
    panel.classList.toggle("collapsed");
}







// ================= USER LOCATION =================

navigator.geolocation.getCurrentPosition(function(position) {

    let userLat = position.coords.latitude;
    let userLng = position.coords.longitude;

    L.marker([userLat, userLng])
        .addTo(map)
        .bindPopup("📍 You are here");

    map.setView([userLat, userLng], 19);
});

// -------------------- LOAD SLOTS --------------------
function loadSlots() {
    fetch("get_slots.php")
    .then(res => res.json())
    .then(data => {
        allSlots = data;
        // displaySlots("all");
    });
}

// function displaySlots(type) {

//     // Remove old layers
//     markers.forEach(layer => {
//         map.removeLayer(layer);
//     });

//     markers = [];

//     if (!allSlots || allSlots.length === 0) return;

//     allSlots.forEach(slot => {

//         if (type !== "all" && slot.status !== type) return;

//         let color = "#2ecc71";
//         if (slot.status === "reserved") color = "#f39c12";
//         if (slot.status === "occupied") color = "#e74c3c";

//         let lat = parseFloat(slot.latitude);
//         let lng = parseFloat(slot.longitude);

//         let bounds = [
//             [lat - 0.00002, lng - 0.00001],
//             [lat + 0.00002, lng + 0.00001]
//         ];

//         let rectangle = L.rectangle(bounds, {
//             color: "#333",
//             weight: 1,
//             fillColor: color,
//             fillOpacity: 0.8
//         }).addTo(map);

//         rectangle.on("click", function() {
//             selectedSlot = slot;
//             document.getElementById("slotName").innerText =
//                 "Slot: " + slot.name;
//             document.getElementById("slotStatus").innerText =
//                 "Status: " + slot.status;
//         });

//         markers.push(rectangle);
//     });
// }

loadSlots();

// -------------------- BOOK SLOT --------------------
function bookSlot(){

    if(!selectedSlot){
        alert("Select a slot first.");
        return;
    }

    let user = "student1"; // later from login system

    fetch("book_slot.php",{
        method:"POST",
        headers:{
            "Content-Type":"application/x-www-form-urlencoded"
        },
        body:"slot_name="+selectedSlot.name+"&user="+user
    })
    .then(res=>res.text())
    .then(data=>{

        if(data === "success"){
            alert("Slot booked successfully!");
            loadSlots();
        }
        else{
            alert("Booking failed");
        }

    });
    selectedSlot.layer.setStyle({
    fillColor: "#e74c3c"
});

selectedSlot.status = "occupied";

}

// -------------------- FIND NEAREST --------------------
function findNearest() {

    if(!userLat) return alert("Location not detected.");

    let nearest = null;
    let minDist = Infinity;

    allSlots.forEach(slot => {

        if(slot.status !== "available") return;

        let dist = calculateDistance(
            userLat, userLng,
            slot.latitude, slot.longitude
        );

        if(dist < minDist) {
            minDist = dist;
            nearest = slot;
        }
    });

    if(nearest) {
        selectedSlot = nearest;
        map.setView([nearest.latitude, nearest.longitude], 18);
        alert("Nearest slot: " + nearest.name);
    } else {
        alert("No available slots.");
    }
}

fetch("confirm_parking.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "slot_id=" + selectedSlot.id
})
.then(res => res.json())
.then(data => {
    if(data.status === "success") {
        alert("✅ Parking Confirmed!");
        loadSlots();
    } else {
        alert(data.message);
    }
});

// -------------------- NAVIGATE --------------------
function navigateToSlot(){

if(!selectedSlot){
alert("Select a slot first");
return;
}

navigator.geolocation.getCurrentPosition(function(position){

let origin =
position.coords.latitude + "," + position.coords.longitude;

let destination =
selectedSlot.latitude + "," + selectedSlot.longitude;

let url =
"https://www.google.com/maps/dir/?api=1"
+ "&origin=" + origin
+ "&destination=" + destination
+ "&travelmode=driving";

window.location.href = url;

}, function(error){

alert("Location permission required for navigation");

});

}

// -------------------- DISTANCE FUNCTION --------------------
function calculateDistance(lat1, lon1, lat2, lon2) {

    const R = 6371;
    const dLat = (lat2-lat1) * Math.PI/180;
    const dLon = (lon2-lon1) * Math.PI/180;

    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1*Math.PI/180) *
        Math.cos(lat2*Math.PI/180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c * 1000;
}

// -------------------- FILTER --------------------
function filterSlots(type, btn){

    // Remove active class from all buttons
    document.querySelectorAll(".filter-bar button")
    .forEach(button => button.classList.remove("active"));

    // Add active class to clicked button
    if(btn){
        btn.classList.add("active");
    }

    // Display filtered slots
    displaySlots(type);

}

// // -------------------- RESET --------------------
// function resetView() {
//     map.setView([userLat, userLng], 16);
//     displaySlots("all");
// }

function togglePanel() {
    const panel = document.getElementById("bottomPanel");
    panel.classList.toggle("closed");
}

function cancelBooking(slot){

if(confirm("Cancel this booking?")){

fetch("cancel_booking.php",{
method:"POST",
headers:{
"Content-Type":"application/x-www-form-urlencoded"
},
body:"slot_name="+slot
})
.then(res=>res.text())
.then(data=>{

if(data==="success"){

alert("Booking cancelled");

location.reload();

}else{

alert("Failed to cancel booking");

}

});

}

}