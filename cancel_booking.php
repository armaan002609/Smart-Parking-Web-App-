<?php
include 'config.php';

if(!isset($_POST['slot_name'])){
    echo "error";
    exit;
}

$name = $_POST['slot_name'];

$query = "UPDATE parking_slots 
SET status='available', booked_by=NULL
WHERE name='$name'";

$result = $conn->query($query);

if($result){
    echo "success";
}else{
    echo "failed";
}
?>