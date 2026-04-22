<?php
include '../config.php';

$name = $_POST['name'];
$area_name = $_POST['area_name'];
$slot_type = $_POST['slot_type'];
$lat = $_POST['latitude'];
$lng = $_POST['longitude'];

$conn->query("INSERT INTO parking_slots 
(name, area_name, slot_type, latitude, longitude, status)
VALUES 
('$name', '$area_name', '$slot_type', '$lat', '$lng', 'available')");

header("Location: add_slot.php");
?>