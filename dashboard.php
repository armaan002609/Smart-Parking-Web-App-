<?php
include 'config.php';

$user = "student1";

$result = $conn->query("
SELECT * FROM parking_slots
WHERE booked_by='$user'
");
?>

<!DOCTYPE html>

<html>
<head>
<title>My Parking Dashboard</title>

<meta name="viewport" content="width=device-width, initial-scale=1.0">

<style>

body{
font-family:Segoe UI;
margin:0;
background:#f4f6f9;
}

/* Top Bar */

.topbar{
background:#2ecc71;
color:white;
padding:15px;
font-size:20px;
font-weight:bold;
}

/* Container */

.container{
padding:20px;
}

/* Card */

.card{
background:white;
border-radius:12px;
padding:20px;
margin-bottom:15px;
box-shadow:0 4px 12px rgba(0,0,0,0.1);
}

/* Slot Name */

.slot{
font-size:24px;
font-weight:bold;
color:#2c3e50;
}

/* Status */

.status{
margin-top:5px;
font-weight:600;
color:#f39c12;
}

/* Buttons */

.btn{
display:inline-block;
padding:10px 15px;
margin-top:15px;
border:none;
border-radius:8px;
background:#3498db;
color:white;
cursor:pointer;
font-weight:600;
}

.btn2{
background:#2ecc71;
margin-left:10px;
}

.btn:hover{
opacity:0.9;
}

/* No Slot */

.empty{
text-align:center;
padding:40px;
color:#777;
font-size:18px;
}

.cancel{
background:#e74c3c;
color:white;
}

</style>

</head>

<body>

<div class="topbar">
🚗 My Parking Dashboard
</div>

<div class="container">

<?php

if($result->num_rows > 0){

while($row = $result->fetch_assoc()){

?>

<div class="card">

<div class="slot">
Slot <?php echo $row['name']; ?>
</div>

<div class="status">
Status: <?php echo $row['status']; ?>
</div>

<div class="buttons">

<button class="btn navigate"
onclick="navigate('<?php echo $row['latitude']; ?>','<?php echo $row['longitude']; ?>')">
Navigate
</button>

<button class="btn map"
onclick="window.location.href='index.php'">
Back to Map
</button>

<button class="btn cancel"
onclick="cancelBooking('<?php echo $row['name']; ?>')">
Cancel Booking
</button>

</div>

</div>

<?php
}

}else{

?>

<div class="empty">
No parking slot booked yet.
</div>

<button class="btn btn2"
onclick="window.location.href='index.php'">
Find Parking </button>

<?php
}

?>

</div>

<script>

// Cancel booking
function cancelBooking(slot){

if(confirm("Cancel this booking?")){

fetch("cancel_booking.php",{
method:"POST",
headers:{
"Content-Type":"application/x-www-form-urlencoded"
},
body:"slot_name="+slot
})
.then(res => res.text())
.then(data => {

if(data === "success"){

alert("Booking cancelled");
location.reload();

}else{

alert("Failed to cancel booking");

}

});

}

}


// Navigate to parking slot
function navigate(lat, lng){

if(!lat || !lng){
alert("Location not available");
return;
}

navigator.geolocation.getCurrentPosition(function(position){

let userLat = position.coords.latitude;
let userLng = position.coords.longitude;

let url = "https://www.google.com/maps/dir/?api=1"
        + "&origin=" + userLat + "," + userLng
        + "&destination=" + lat + "," + lng
        + "&travelmode=driving";

window.open(url, "_blank");

});

}

</script>

<!-- <script>

function navigateToSlot(lat,lng){

window.open(
`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
);

}

</script> -->

</body>
</html>
