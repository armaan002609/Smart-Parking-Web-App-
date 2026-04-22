<?php
include 'config.php';

header("Content-Type: application/json");

// Optional: filter by area (future ready)
$area_filter = "";
if(isset($_GET['area_id']) && $_GET['area_id'] != "all") {
    $area_id = intval($_GET['area_id']);
    $area_filter = "WHERE area_id = $area_id";
}

$query = "SELECT id, name, latitude, longitude, status 
          FROM parking_slots 
          $area_filter";

$result = $conn->query($query);

$slots = [];

while($row = $result->fetch_assoc()) {
    $slots[] = $row;
}

echo json_encode($slots);
?>