<?php
include 'config.php';

if(!isset($_POST['slot_name']) || !isset($_POST['user'])){
    echo "error";
    exit;
}

$name = $_POST['slot_name'];
$user = $_POST['user'];

$query = "UPDATE parking_slots 
SET status='reserved', booked_by='$user'
WHERE name='$name' AND status='available'";

$result = $conn->query($query);

if($result && $conn->affected_rows > 0){
    echo "success";
}else{
    echo "failed";
}
?>