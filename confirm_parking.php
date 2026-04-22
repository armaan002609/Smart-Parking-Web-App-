<?php
include 'config.php';
header("Content-Type: application/json");

if(!isset($_POST['slot_id'])) {
    echo json_encode(["status"=>"error"]);
    exit;
}

$slot_id = intval($_POST['slot_id']);

$conn->query("UPDATE parking_slots SET status='reserved' WHERE id=$slot_id");

echo json_encode(["status"=>"success"]);
?>